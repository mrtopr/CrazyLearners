import { NextResponse } from 'next/server';
import { getCurrentUserRow, toPublicUser, toProfile } from '@/lib/auth-server';
import { isDatabaseConfigured } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, configured: false, user: null, profile: null },
      { headers: HEADERS },
    );
  }
  const row = await getCurrentUserRow();
  if (!row) {
    return NextResponse.json(
      { ok: false, configured: true, user: null, profile: null },
      { status: 401, headers: HEADERS },
    );
  }
  return NextResponse.json(
    { ok: true, configured: true, user: toPublicUser(row), profile: toProfile(row) },
    { headers: HEADERS },
  );
}
