import { NextResponse } from 'next/server';
import { getSql, type Sql } from '@/lib/db';
import { getCurrentUserRow } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };

let schemaPromise: Promise<void> | null = null;

function ensureTasksSchema(sql: Sql): Promise<void> {
  schemaPromise ??= (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS focus_tasks (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        subject TEXT,
        est_pomodoros INTEGER NOT NULL DEFAULT 1 CHECK (est_pomodoros BETWEEN 1 AND 24),
        done_pomodoros INTEGER NOT NULL DEFAULT 0,
        is_done BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    await sql`CREATE INDEX IF NOT EXISTS focus_tasks_user_idx ON focus_tasks (user_id, created_at)`;
  })().catch((err) => {
    schemaPromise = null;
    throw err;
  });
  return schemaPromise;
}

function unauthorized() {
  return NextResponse.json(
    { ok: false, error: 'You are not signed in.', code: 'unauthorized' },
    { status: 401, headers: HEADERS },
  );
}

interface TaskRow {
  id: string;
  title: string;
  subject: string | null;
  est_pomodoros: number;
  done_pomodoros: number;
  is_done: boolean;
  created_at: string;
  updated_at: string;
}

/** GET: the signed-in user's focus tasks. */
export async function GET() {
  const sql = getSql();
  if (!sql) return unauthorized();
  const user = await getCurrentUserRow();
  if (!user) return unauthorized();
  try {
    await ensureTasksSchema(sql);
    const rows = (await sql`
      SELECT id, title, subject, est_pomodoros, done_pomodoros, is_done, created_at, updated_at FROM focus_tasks
      WHERE user_id = ${user.id}
      ORDER BY created_at ASC`) as unknown as TaskRow[];
    return NextResponse.json({ ok: true, tasks: rows }, { headers: HEADERS });
  } catch (err) {
    console.error('Focus tasks load failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not load your tasks.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

/** POST: create a task (client-generated id). */
export async function POST(request: Request) {
  const sql = getSql();
  if (!sql) return unauthorized();
  const user = await getCurrentUserRow();
  if (!user) return unauthorized();
  try {
    const body = await request.json().catch(() => null);
    const id = String(body?.id ?? '').trim();
    const title = String(body?.title ?? '').trim().slice(0, 120);
    if (!id || !title) {
      return NextResponse.json(
        { ok: false, error: 'Task title is required.', code: 'invalid' },
        { status: 400, headers: HEADERS },
      );
    }
    const subject = body?.subject ? String(body.subject).trim().slice(0, 40) : null;
    const est = clampInt(body?.est_pomodoros, 1, 24, 1);
    await ensureTasksSchema(sql);
    const rows = (await sql`
      INSERT INTO focus_tasks (id, user_id, title, subject, est_pomodoros)
      VALUES (${id}, ${user.id}, ${title}, ${subject}, ${est})
      ON CONFLICT (id) DO NOTHING
      RETURNING id, title, subject, est_pomodoros, done_pomodoros, is_done, created_at, updated_at`) as unknown as TaskRow[];
    if (rows[0]) {
      return NextResponse.json({ ok: true, task: rows[0] }, { headers: HEADERS });
    }
    const existing = (await sql`
      SELECT id, title, subject, est_pomodoros, done_pomodoros, is_done, created_at, updated_at FROM focus_tasks
      WHERE id = ${id} AND user_id = ${user.id} LIMIT 1`) as unknown as TaskRow[];
    return NextResponse.json({ ok: true, task: existing[0] ?? null }, { headers: HEADERS });
  } catch (err) {
    console.error('Focus task create failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not save the task.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}

/** PATCH: update own task fields. */
export async function PATCH(request: Request) {
  const sql = getSql();
  if (!sql) return unauthorized();
  const user = await getCurrentUserRow();
  if (!user) return unauthorized();
  try {
    const body = await request.json().catch(() => null);
    const id = String(body?.id ?? '').trim();
    if (!id) {
      return NextResponse.json(
        { ok: false, error: 'Task id is required.', code: 'invalid' },
        { status: 400, headers: HEADERS },
      );
    }
    await ensureTasksSchema(sql);
    const existing = (await sql`
      SELECT id, title, subject, est_pomodoros, done_pomodoros, is_done, created_at, updated_at FROM focus_tasks
      WHERE id = ${id} AND user_id = ${user.id} LIMIT 1`) as unknown as TaskRow[];
    const cur = existing[0];
    if (!cur) {
      return NextResponse.json(
        { ok: false, error: 'Task not found.', code: 'not-found' },
        { status: 404, headers: HEADERS },
      );
    }
    const title =
      typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 120) : cur.title;
    const subject =
      body.subject === undefined ? cur.subject : body.subject ? String(body.subject).trim().slice(0, 40) : null;
    const est = body.est_pomodoros === undefined ? cur.est_pomodoros : clampInt(body.est_pomodoros, 1, 24, cur.est_pomodoros);
    const done =
      body.done_pomodoros === undefined ? cur.done_pomodoros : clampInt(body.done_pomodoros, 0, 1000, cur.done_pomodoros);
    const isDone = typeof body.is_done === 'boolean' ? body.is_done : cur.is_done;
    const rows = (await sql`
      UPDATE focus_tasks
      SET title = ${title}, subject = ${subject}, est_pomodoros = ${est},
          done_pomodoros = ${done}, is_done = ${isDone}, updated_at = now()
      WHERE id = ${id} AND user_id = ${user.id}
      RETURNING id, title, subject, est_pomodoros, done_pomodoros, is_done, created_at, updated_at`) as unknown as TaskRow[];
    return NextResponse.json({ ok: true, task: rows[0] ?? null }, { headers: HEADERS });
  } catch (err) {
    console.error('Focus task update failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not update the task.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}

/** DELETE: remove own task by id (body or ?id=). */
export async function DELETE(request: Request) {
  const sql = getSql();
  if (!sql) return unauthorized();
  const user = await getCurrentUserRow();
  if (!user) return unauthorized();
  try {
    const url = new URL(request.url);
    const body = await request.json().catch(() => null);
    const id = String(body?.id ?? url.searchParams.get('id') ?? '').trim();
    if (!id) {
      return NextResponse.json(
        { ok: false, error: 'Task id is required.', code: 'invalid' },
        { status: 400, headers: HEADERS },
      );
    }
    await ensureTasksSchema(sql);
    await sql`DELETE FROM focus_tasks WHERE id = ${id} AND user_id = ${user.id}`;
    return NextResponse.json({ ok: true }, { headers: HEADERS });
  } catch (err) {
    console.error('Focus task delete failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not delete the task.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}
