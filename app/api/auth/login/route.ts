import { NextResponse } from 'next/server';
import { loginWithPassword, AuthError } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const { user, profile } = await loginWithPassword(body?.email, body?.password);
    return NextResponse.json({ ok: true, user, profile }, { headers: HEADERS });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: err.status, headers: HEADERS },
      );
    }
    console.error('Login failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not sign you in right now. Please try again.', code: 'server-error' },
      { status: 500, headers: HEADERS },
    );
  }
}
