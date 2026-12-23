import { cookies } from 'next/headers';
import { randomBytes, scrypt, createHash, timingSafeEqual } from 'node:crypto';
import { getSql, type Sql } from './db';
import { SESSION_COOKIE } from './auth-session-cookie';

export { SESSION_COOKIE };

/**
 * Server-side auth on Neon Postgres (replaces Supabase Auth).
 * Passwords are hashed with scrypt; sessions are opaque random tokens whose
 * SHA-256 hash is stored in the `sessions` table (cookie: `cl-session`).
 * This module is server-only — never import it from a client component.
 */

function scryptAsync(
  password: string,
  salt: Buffer,
  keylen: number,
  options?: { N: number; r: number; p: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options ?? {}, (err, derived) =>
      err ? reject(err) : resolve(derived as Buffer),
    );
  });
}

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface PublicUser {
  id: string;
  email: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  stream: string | null;
  class_grade: number | null;
  target_year: number | null;
  role: string;
  created_at: string;
  updated_at: string;
}

type UserRow = UserProfile & {
  password_hash: string | null;
  google_sub: string | null;
  auth_provider: string | null;
};

export class AuthError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let schemaPromise: Promise<void> | null = null;

/** Creates auth/sync tables on first use. Idempotent; safe to call per request. */
export function ensureAuthSchema(sql: Sql): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT,
          google_sub TEXT UNIQUE,
          auth_provider TEXT NOT NULL DEFAULT 'password',
          full_name TEXT,
          stream TEXT CHECK (stream IS NULL OR stream IN ('JEE', 'NEET', 'Both', 'Foundation')),
          class_grade INTEGER CHECK (class_grade IS NULL OR class_grade IN (9, 10, 11, 12)),
          target_year INTEGER,
          role TEXT NOT NULL DEFAULT 'student',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS sessions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`CREATE INDEX IF NOT EXISTS sessions_token_idx ON sessions (token_hash)`;
      await sql`CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id)`;
      await sql`
        CREATE TABLE IF NOT EXISTS srs_progress (
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          card_key TEXT NOT NULL,
          box INTEGER NOT NULL CHECK (box BETWEEN 1 AND 5),
          due_on DATE NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL,
          client_id TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          PRIMARY KEY (user_id, card_key)
        )`;
      await sql`CREATE INDEX IF NOT EXISTS srs_progress_user_due_idx ON srs_progress (user_id, due_on)`;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD_LENGTH = 6;

export function normalizeEmail(value: unknown): string {
  return String(value ?? '').trim().toLowerCase().slice(0, 254);
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$16384$8$1$${salt.toString('base64')}$${derived.toString('base64')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = stored.split('$');
    if (scheme !== 'scrypt') return false;
    const salt = Buffer.from(saltB64, 'base64');
    const expected = Buffer.from(hashB64, 'base64');
    const derived = (await scryptAsync(password, salt, expected.length, {
      N: Number(n) || 16384,
      r: Number(r) || 8,
      p: Number(p) || 1,
    })) as Buffer;
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// Pre-computed throwaway hash so unknown-email logins take similar time.
let dummyHashPromise: Promise<string> | null = null;
function dummyHash(): Promise<string> {
  dummyHashPromise ??= hashPassword('dummy-password-for-timing');
  return dummyHashPromise;
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function toPublicUser(row: UserRow): PublicUser {
  return { id: row.id, email: row.email };
}

export function toProfile(row: UserRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    stream: row.stream,
    class_grade: row.class_grade,
    target_year: row.target_year,
    role: row.role,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function findByEmail(sql: Sql, email: string): Promise<UserRow | null> {
  const rows = (await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`) as UserRow[];
  return rows[0] ?? null;
}

export async function signupWithPassword(
  emailRaw: unknown,
  passwordRaw: unknown,
): Promise<{ user: PublicUser; profile: UserProfile }> {
  const email = normalizeEmail(emailRaw);
  const password = String(passwordRaw ?? '');
  if (!EMAIL_RE.test(email)) {
    throw new AuthError(400, 'invalid-email', 'Enter a valid email address.');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(400, 'weak-password', `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const sql = getSql();
  if (!sql) throw new AuthError(503, 'not-configured', 'Sign-in is temporarily unavailable.');
  await ensureAuthSchema(sql);

  const existing = await findByEmail(sql, email);
  if (existing) {
    throw new AuthError(409, 'email-exists', 'An account with this email already exists. Try signing in instead.');
  }
  const passwordHash = await hashPassword(password);
  const fullName = email.split('@')[0];
  const rows = (await sql`
    INSERT INTO users (email, password_hash, full_name)
    VALUES (${email}, ${passwordHash}, ${fullName})
    RETURNING *`) as UserRow[];
  const row = rows[0];
  await createSession(sql, row.id);
  return { user: toPublicUser(row), profile: toProfile(row) };
}

export async function loginWithPassword(
  emailRaw: unknown,
  passwordRaw: unknown,
): Promise<{ user: PublicUser; profile: UserProfile }> {
  const email = normalizeEmail(emailRaw);
  const password = String(passwordRaw ?? '');
  const sql = getSql();
  if (!sql) throw new AuthError(503, 'not-configured', 'Sign-in is temporarily unavailable.');
  await ensureAuthSchema(sql);

  const row = await findByEmail(sql, email);
  const ok = await verifyPassword(password, row?.password_hash || (await dummyHash()));
  if (!row || !row.password_hash || !ok) {
    throw new AuthError(401, 'invalid-credentials', 'Incorrect email or password.');
  }
  await createSession(sql, row.id);
  return { user: toPublicUser(row), profile: toProfile(row) };
}

/** Google OAuth callback: link by google_sub first, then by verified email. */
export async function upsertGoogleUser(info: {
  sub: string;
  email: string;
  name?: string | null;
}): Promise<{ user: PublicUser; profile: UserProfile }> {
  const sql = getSql();
  if (!sql) throw new AuthError(503, 'not-configured', 'Sign-in is temporarily unavailable.');
  await ensureAuthSchema(sql);
  const email = normalizeEmail(info.email);

  const bySub = (await sql`SELECT * FROM users WHERE google_sub = ${info.sub} LIMIT 1`) as UserRow[];
  let row = bySub[0] ?? null;
  if (!row) {
    const byEmail = await findByEmail(sql, email);
    if (byEmail) {
      const rows = (await sql`
        UPDATE users SET google_sub = ${info.sub}, updated_at = now()
        WHERE id = ${byEmail.id} RETURNING *`) as UserRow[];
      row = rows[0];
    }
  }
  if (!row) {
    const rows = (await sql`
      INSERT INTO users (email, google_sub, auth_provider, full_name)
      VALUES (${email}, ${info.sub}, 'google', ${info.name?.trim() || email.split('@')[0]})
      RETURNING *`) as UserRow[];
    row = rows[0];
  }
  await createSession(sql, row.id);
  return { user: toPublicUser(row), profile: toProfile(row) };
}

export async function createSession(sql: Sql, userId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await sql`
    INSERT INTO sessions (user_id, token_hash, expires_at)
    VALUES (${userId}, ${hashToken(token)}, ${expiresAt})`;
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function destroySession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    const sql = getSql();
    if (token && sql) {
      await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
    }
    cookieStore.delete(SESSION_COOKIE);
  } catch {
    // Fail soft: clearing the cookie below still signs the browser out.
  }
}

/** Current signed-in user row (includes password_hash — server use only). */
export async function getCurrentUserRow(): Promise<UserRow | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null; // guests never touch the DB
  const sql = getSql();
  if (!sql) return null;
  try {
    await ensureAuthSchema(sql);
    const rows = (await sql`
      SELECT u.* FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ${hashToken(token)} AND s.expires_at > now()
      LIMIT 1`) as UserRow[];
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

const PROFILE_STREAMS = ['JEE', 'NEET', 'Both', 'Foundation'];

export async function updateUserProfile(
  userId: string,
  patch: Record<string, unknown>,
): Promise<UserProfile> {
  const sql = getSql();
  if (!sql) throw new AuthError(503, 'not-configured', 'Profile sync is unavailable.');
  await ensureAuthSchema(sql);

  const fullName =
    typeof patch.full_name === 'string' && patch.full_name.trim()
      ? patch.full_name.trim().slice(0, 120)
      : null;
  const stream =
    typeof patch.stream === 'string' && PROFILE_STREAMS.includes(patch.stream)
      ? patch.stream
      : null;
  const classGrade =
    typeof patch.class_grade === 'number' && [9, 10, 11, 12].includes(patch.class_grade)
      ? patch.class_grade
      : null;
  const targetYear =
    typeof patch.target_year === 'number' && patch.target_year >= 2000 && patch.target_year <= 2100
      ? Math.trunc(patch.target_year)
      : null;

  const rows = (await sql`
    UPDATE users SET
      full_name = COALESCE(${fullName}, full_name),
      stream = COALESCE(${stream}, stream),
      class_grade = COALESCE(${classGrade}, class_grade),
      target_year = COALESCE(${targetYear}, target_year),
      updated_at = now()
    WHERE id = ${userId}
    RETURNING *`) as UserRow[];
  if (!rows[0]) throw new AuthError(404, 'user-not-found', 'Account not found.');
  return toProfile(rows[0]);
}
