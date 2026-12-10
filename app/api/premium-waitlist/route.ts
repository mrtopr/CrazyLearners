import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';

/**
 * Premium founding-waitlist storage on Neon Postgres.
 *
 * POST { name, email, exam } — upserts by email (re-joining updates the
 * row instead of duplicating), returns the live waitlist position.
 * GET — configuration check + total count only (never exposes emails).
 *
 * Fail-soft like the rest of the app: without DATABASE_URL (or on any
 * DB error) it reports stored:false and the client keeps its
 * localStorage copy, so the form can never break.
 */

type Sql = ReturnType<typeof neon>;

function getSql(): Sql | null {
  // The Vercel↔Neon integration may expose the connection under plain
  // names (DATABASE_URL, POSTGRES_URL…) or project-prefixed ones
  // (CRAZY_LEARNERS_DATABASE_URL…). Accept exact names first, then any
  // env var whose name ends in DATABASE_URL / POSTGRES_URL.
  const exact = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.NEON_DATABASE_URL,
    process.env.DATABASE_URL_UNPOOLED,
  ];
  let url = exact.find((v) => v?.trim())?.trim() || '';
  if (!url) {
    const prefixedDb = Object.entries(process.env).find(
      ([k, v]) => /(^|_)DATABASE_URL$/.test(k) && v?.trim(),
    );
    const prefixedPg = Object.entries(process.env).find(
      ([k, v]) => /(^|_)POSTGRES_URL$/.test(k) && v?.trim(),
    );
    url = (prefixedDb?.[1] || prefixedPg?.[1] || '').trim();
  }
  if (!url) return null;
  try {
    return neon(url);
  } catch {
    return null;
  }
}

async function ensureTable(sql: Sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS premium_waitlist (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      exam TEXT NOT NULL DEFAULT 'JEE Main',
      source TEXT NOT NULL DEFAULT 'premium-page',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json(
      { ok: false, stored: false, reason: 'not-configured' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const name = String(body?.name || '').trim().slice(0, 80);
    const email = String(body?.email || '').trim().toLowerCase().slice(0, 254);
    const exam = String(body?.exam || 'JEE Main').trim().slice(0, 80) || 'JEE Main';

    if (name.length < 2 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, stored: false, reason: 'invalid' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    await ensureTable(sql);
    await sql`
      INSERT INTO premium_waitlist (name, email, exam)
      VALUES (${name}, ${email}, ${exam})
      ON CONFLICT (email)
      DO UPDATE SET name = EXCLUDED.name, exam = EXCLUDED.exam, updated_at = now()
      RETURNING id`;
    const rows = (await sql`SELECT COUNT(*)::int AS count FROM premium_waitlist`) as Array<{ count: number }>;
    const position = Number(rows?.[0]?.count ?? 0) || null;

    return NextResponse.json(
      { ok: true, stored: true, position },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('Premium waitlist insert failed:', err);
    return NextResponse.json(
      { ok: false, stored: false, reason: 'db-error' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export async function GET() {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json(
      { configured: false, count: null },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
  try {
    await ensureTable(sql);
    const rows = (await sql`SELECT COUNT(*)::int AS count FROM premium_waitlist`) as Array<{ count: number }>;
    return NextResponse.json(
      { configured: true, count: Number(rows?.[0]?.count ?? 0) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('Premium waitlist count failed:', err);
    return NextResponse.json(
      { configured: false, count: null },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
