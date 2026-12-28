import { createHash } from 'node:crypto';
import { getSql, type Sql } from '@/lib/db';
import {
  BOT_NAME, DEFAULT_PROTECTION, RULES_TEXT, anonIdFor,
  type ChatRole, type ChatRoomId, type ProtectionSettings,
} from './bot';

/**
 * Discussion-room persistence on Neon Postgres (server-only).
 * Tables are created lazily on first use, mirroring ensureAuthSchema.
 */

export const CHAT_ROOM_LABELS: Record<ChatRoomId, string> = {
  physics: 'Physics',
  chemistry: 'Chemistry',
  maths: 'Mathematics',
  biology: 'Biology',
  general: 'General',
};

let schemaPromise: Promise<void> | null = null;

export function ensureChatSchema(sql: Sql): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS chat_messages (
          id BIGSERIAL PRIMARY KEY,
          room TEXT NOT NULL,
          kind TEXT NOT NULL CHECK (kind IN ('user', 'bot', 'deleted', 'system')),
          author_id UUID REFERENCES users(id) ON DELETE SET NULL,
          author_name TEXT NOT NULL,
          body TEXT NOT NULL DEFAULT '',
          reason TEXT,
          anonymous BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`CREATE INDEX IF NOT EXISTS chat_messages_room_idx ON chat_messages (room, id)`;
      await sql`CREATE INDEX IF NOT EXISTS chat_messages_author_idx ON chat_messages (author_id, created_at DESC)`;
      await sql`
        CREATE TABLE IF NOT EXISTS chat_roles (
          user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'moderator', 'member')),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS chat_moderation (
          user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          strikes INTEGER NOT NULL DEFAULT 0,
          muted_until TIMESTAMPTZ,
          banned BOOLEAN NOT NULL DEFAULT false,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS chat_reports (
          id BIGSERIAL PRIMARY KEY,
          message_id BIGINT NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
          reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          UNIQUE (message_id, reporter_id)
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS chat_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          settings JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
        INSERT INTO chat_settings (id, settings) VALUES (1, ${JSON.stringify(DEFAULT_PROTECTION)}::jsonb)
        ON CONFLICT (id) DO NOTHING`;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

export interface ChatUserRow {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
}

export function displayNameOf(u: { full_name: string | null; email: string }): string {
  return u.full_name?.trim() || u.email.split('@')[0];
}

/** Owner = platform admin or CHAT_OWNER_EMAIL; then chat_roles; else member. */
export async function effectiveRole(sql: Sql, u: ChatUserRow): Promise<ChatRole> {
  const rows = (await sql`SELECT role FROM chat_roles WHERE user_id = ${u.id} LIMIT 1`) as { role: ChatRole }[];
  if (rows[0]?.role) return rows[0].role;
  const ownerEmail = (process.env.CHAT_OWNER_EMAIL ?? '').trim().toLowerCase();
  if (u.role === 'admin' || (ownerEmail && u.email.toLowerCase() === ownerEmail)) return 'owner';
  return 'member';
}

export interface ModerationRow {
  strikes: number;
  mutedUntil: string | null;
  banned: boolean;
}

export async function getModeration(sql: Sql, userId: string): Promise<ModerationRow> {
  const rows = (await sql`
    SELECT strikes, muted_until, banned FROM chat_moderation WHERE user_id = ${userId} LIMIT 1
  `) as { strikes: number; muted_until: string | null; banned: boolean }[];
  const r = rows[0];
  return { strikes: r?.strikes ?? 0, mutedUntil: r?.muted_until ?? null, banned: r?.banned ?? false };
}

export async function setModeration(sql: Sql, userId: string, patch: Partial<ModerationRow>): Promise<void> {
  const current = await getModeration(sql, userId);
  const next = { ...current, ...patch };
  await sql`
    INSERT INTO chat_moderation (user_id, strikes, muted_until, banned, updated_at)
    VALUES (${userId}, ${next.strikes}, ${next.mutedUntil}, ${next.banned}, now())
    ON CONFLICT (user_id) DO UPDATE SET
      strikes = EXCLUDED.strikes,
      muted_until = EXCLUDED.muted_until,
      banned = EXCLUDED.banned,
      updated_at = now()`;
}

export async function getProtectionSettings(sql: Sql): Promise<ProtectionSettings> {
  const rows = (await sql`SELECT settings FROM chat_settings WHERE id = 1 LIMIT 1`) as { settings: Partial<ProtectionSettings> }[];
  return { ...DEFAULT_PROTECTION, ...(rows[0]?.settings ?? {}) };
}

export async function saveProtectionSettings(sql: Sql, settings: ProtectionSettings): Promise<void> {
  await sql`
    INSERT INTO chat_settings (id, settings, updated_at) VALUES (1, ${JSON.stringify(settings)}::jsonb, now())
    ON CONFLICT (id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = now()`;
}

export interface ChatMessageRow {
  id: string;
  kind: 'user' | 'bot' | 'deleted' | 'system';
  author_id: string | null;
  author_name: string;
  body: string;
  reason: string | null;
  anonymous: boolean;
  created_at: string;
}

export interface ChatMember {
  id: string;
  name: string;
  role: ChatRole;
  strikes: number;
  mutedUntil: string | null;
  banned: boolean;
}

export async function insertBotMessage(sql: Sql, room: ChatRoomId, body: string): Promise<void> {
  await sql`
    INSERT INTO chat_messages (room, kind, author_id, author_name, body)
    VALUES (${room}, 'bot', NULL, ${BOT_NAME}, ${body})`;
}

/** A fresh room starts with one bot welcome/rules message — seeded once. */
export async function ensureRoomSeeded(sql: Sql, room: ChatRoomId): Promise<void> {
  const rows = (await sql`SELECT COUNT(*)::int AS n FROM chat_messages WHERE room = ${room}`) as { n: number }[];
  if ((rows[0]?.n ?? 0) > 0) return;
  await insertBotMessage(
    sql,
    room,
    `Welcome to the ${CHAT_ROOM_LABELS[room]} room.\n${RULES_TEXT}`,
  );
}

export async function listRoomMessages(sql: Sql, room: ChatRoomId, limit = 100): Promise<ChatMessageRow[]> {
  const rows = (await sql`
    SELECT id, kind, author_id, author_name, body, reason, anonymous, created_at
    FROM chat_messages WHERE room = ${room} ORDER BY id DESC LIMIT ${limit}
  `) as ChatMessageRow[];
  return rows.reverse();
}

export async function listMembers(sql: Sql): Promise<ChatMember[]> {
  const rows = (await sql`
    SELECT u.id, u.full_name, u.email, u.role AS profile_role,
           cr.role AS chat_role, cm.strikes, cm.muted_until, cm.banned
    FROM users u
    LEFT JOIN chat_roles cr ON cr.user_id = u.id
    LEFT JOIN chat_moderation cm ON cm.user_id = u.id
    WHERE cr.role IS NOT NULL
       OR EXISTS (SELECT 1 FROM chat_messages m WHERE m.author_id = u.id AND m.kind = 'user')
    ORDER BY u.full_name NULLS LAST, u.email
    LIMIT 200
  `) as {
    id: string; full_name: string | null; email: string; profile_role: string;
    chat_role: ChatRole | null; strikes: number | null; muted_until: string | null; banned: boolean | null;
  }[];
  const ownerEmail = (process.env.CHAT_OWNER_EMAIL ?? '').trim().toLowerCase();
  return rows.map((r) => ({
    id: r.id,
    name: displayNameOf(r),
    role: r.chat_role ?? (r.profile_role === 'admin' || (ownerEmail && r.email.toLowerCase() === ownerEmail) ? 'owner' : 'member'),
    strikes: r.strikes ?? 0,
    mutedUntil: r.muted_until,
    banned: r.banned ?? false,
  }));
}

const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

export function serializeMessage(row: ChatMessageRow, myUserId: string) {
  return {
    id: String(row.id),
    kind: row.kind,
    author: row.kind === 'bot' ? BOT_NAME : row.anonymous && row.author_id ? anonIdFor(row.author_id) : row.author_name,
    authorId: row.author_id,
    body: row.body,
    reason: row.reason ?? undefined,
    time: timeFmt.format(new Date(row.created_at)).toUpperCase(),
    mine: !!row.author_id && row.author_id === myUserId,
    createdAt: row.created_at,
  };
}

export function hashForSeed(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

export { getSql };
