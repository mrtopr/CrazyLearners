import { NextResponse } from 'next/server';
import { getCurrentUserRow } from '@/lib/auth-server';
import { getSql } from '@/lib/db';
import { ROLE_RANK, type ProtectionSettings } from '@/lib/chat/bot';
import {
  effectiveRole, ensureChatSchema, getProtectionSettings, saveProtectionSettings,
} from '@/lib/chat/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };
const err = (status: number, error: string, code: string) =>
  NextResponse.json({ ok: false, error, code }, { status, headers: HEADERS });

const BOOL_KEYS = ['profanity', 'links', 'phones', 'flood'] as const;

export async function POST(request: Request) {
  const sql = getSql();
  if (!sql) return err(503, 'Chat is temporarily unavailable.', 'not-configured');
  const me = await getCurrentUserRow();
  if (!me) return err(401, 'You are not signed in.', 'unauthorized');
  await ensureChatSchema(sql);

  const role = await effectiveRole(sql, me);
  if (ROLE_RANK[role] < 2) return err(403, 'Protection settings are for Admins and the Owner only.', 'forbidden');

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return err(400, 'Invalid settings.', 'invalid');

  const current = await getProtectionSettings(sql);
  const next: ProtectionSettings = { ...current };
  for (const key of BOOL_KEYS) {
    if (typeof body[key] === 'boolean') next[key] = body[key];
  }
  if (body.slowModeSec !== undefined) {
    const sec = Number(body.slowModeSec);
    if (!Number.isFinite(sec)) return err(400, 'Invalid slow mode value.', 'invalid');
    next.slowModeSec = Math.min(300, Math.max(0, Math.trunc(sec)));
  }

  await saveProtectionSettings(sql, next);
  return NextResponse.json({ ok: true, settings: next }, { headers: HEADERS });
}
