import { NextResponse } from 'next/server';

/**
 * Legacy Supabase auth callback. Auth now lives on Neon
 * (/api/auth/*), so old email/OAuth links land here and are sent to
 * the login page with an explanation instead of erroring.
 */
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/login?error=link`);
}
