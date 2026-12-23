import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from './lib/auth-session-cookie';

/**
 * Signed-in students landing on `/` go straight to their study desk.
 * The session cookie is an opaque token (validated against Neon by
 * /api/auth routes), so this stays a zero-DB-check fast path.
 */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/' && request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
