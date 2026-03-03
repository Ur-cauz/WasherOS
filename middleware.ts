import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, defaultRouteForRole, isRouteAllowed, parseSessionCookie } from '@/lib/auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname === '/manifest.json' || pathname === '/sw.js') {
    return NextResponse.next();
  }

  const isProtected =
    pathname === '/dashboard' ||
    pathname.startsWith('/cars') ||
    pathname.startsWith('/scan') ||
    pathname.startsWith('/invoices') ||
    pathname.startsWith('/reports');

  const session = parseSessionCookie(request.cookies.get(SESSION_COOKIE)?.value);

  if (isProtected && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL(defaultRouteForRole(session.role), request.url));
  }

  if (session && isProtected && !isRouteAllowed(session.role, pathname)) {
    return NextResponse.redirect(new URL(defaultRouteForRole(session.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
