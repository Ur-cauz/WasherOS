import { NextRequest, NextResponse } from 'next/server';
import { DemoRole, SESSION_COOKIE, parseSessionCookie } from './auth';

// Returns who is asking, or the refusal to send back.
export function allow(request: NextRequest, ...roles: DemoRole[]) {
  const session = parseSessionCookie(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return { refusal: NextResponse.json({ message: 'Sign in first.' }, { status: 401 }) };
  if (!roles.includes(session.role)) return { refusal: NextResponse.json({ message: 'Your role cannot do that.' }, { status: 403 }) };
  return { session };
}

export async function readBody(request: NextRequest): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  return body && typeof body === 'object' ? body : {};
}
