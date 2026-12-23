import { NextResponse } from 'next/server';
import { getCurrentUserRow, updateUserProfile, AuthError } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };

export async function PATCH(request: Request) {
  try {
    const row = await getCurrentUserRow();
    if (!row) {
      return NextResponse.json(
        { ok: false, error: 'You are not signed in.', code: 'unauthorized' },
        { status: 401, headers: HEADERS },
      );
    }
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Invalid profile data.', code: 'invalid' },
        { status: 400, headers: HEADERS },
      );
    }
    const profile = await updateUserProfile(row.id, body as Record<string, unknown>);
    return NextResponse.json({ ok: true, profile }, { headers: HEADERS });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: err.status, headers: HEADERS },
      );
    }
    console.error('Profile update failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not save your profile right now.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}
