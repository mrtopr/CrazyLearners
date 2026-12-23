import { NextResponse } from 'next/server';
import { getSql } from '@/lib/db';
import { getCurrentUserRow, ensureAuthSchema } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };
const MAX_ENTRIES = 5000;

interface SrsRow {
  card_key: string;
  box: number;
  due_on: string;
  updated_at: string;
  client_id: string;
}

function unauthorized() {
  return NextResponse.json(
    { ok: false, error: 'You are not signed in.', code: 'unauthorized' },
    { status: 401, headers: HEADERS },
  );
}

/** GET: all SRS rows for the signed-in user. PUT: upsert entries (LWW merge happens client-side). */
export async function GET() {
  const sql = getSql();
  if (!sql) return unauthorized();
  const user = await getCurrentUserRow();
  if (!user) return unauthorized();
  try {
    await ensureAuthSchema(sql);
    const rows = (await sql`
      SELECT card_key, box, due_on::text AS due_on, updated_at, client_id
      FROM srs_progress WHERE user_id = ${user.id}
      ORDER BY card_key`) as SrsRow[];
    return NextResponse.json({ ok: true, entries: rows }, { headers: HEADERS });
  } catch (err) {
    console.error('SRS load failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not load synced progress.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}

interface PushEntry {
  card_key?: unknown;
  box?: unknown;
  due_on?: unknown;
  updated_at?: unknown;
  client_id?: unknown;
}

export async function PUT(request: Request) {
  const sql = getSql();
  if (!sql) return unauthorized();
  const user = await getCurrentUserRow();
  if (!user) return unauthorized();
  try {
    const body = await request.json().catch(() => null);
    const rawEntries: PushEntry[] = Array.isArray(body?.entries) ? body.entries : [];
    const valid: Array<{ card_key: string; box: number; due_on: string; updated_at: string; client_id: string }> = [];
    for (const e of rawEntries.slice(0, MAX_ENTRIES)) {
      const cardKey = String(e?.card_key ?? '').trim();
      const box = Number(e?.box);
      const dueOn = String(e?.due_on ?? '').slice(0, 10);
      const updatedAt = String(e?.updated_at ?? '');
      const clientId = String(e?.client_id ?? '').trim();
      if (!cardKey || cardKey.length > 512) continue;
      if (!Number.isInteger(box) || box < 1 || box > 5) continue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn)) continue;
      if (!updatedAt || Number.isNaN(Date.parse(updatedAt))) continue;
      if (!clientId || clientId.length > 128) continue;
      valid.push({ card_key: cardKey, box, due_on: dueOn, updated_at: updatedAt, client_id: clientId });
    }
    if (valid.length === 0) {
      return NextResponse.json({ ok: true, saved: 0 }, { headers: HEADERS });
    }
    await ensureAuthSchema(sql);
    for (const e of valid) {
      await sql`
        INSERT INTO srs_progress (user_id, card_key, box, due_on, updated_at, client_id)
        VALUES (${user.id}, ${e.card_key}, ${e.box}, ${e.due_on}, ${e.updated_at}, ${e.client_id})
        ON CONFLICT (user_id, card_key)
        DO UPDATE SET box = EXCLUDED.box, due_on = EXCLUDED.due_on,
                      updated_at = EXCLUDED.updated_at, client_id = EXCLUDED.client_id`;
    }
    return NextResponse.json({ ok: true, saved: valid.length }, { headers: HEADERS });
  } catch (err) {
    console.error('SRS push failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not save synced progress.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}
