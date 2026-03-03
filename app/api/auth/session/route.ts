import { NextRequest, NextResponse } from 'next/server';
import { DemoRole, SESSION_COOKIE, encodeSession, isDemoRole } from '@/lib/auth';
import { isValidMobile } from '@/lib/validators';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const mobile = String(body.mobile || '').trim();
  const role = String(body.role || '').trim();

  if (!isValidMobile(mobile)) {
    return NextResponse.json({ success: false, message: 'Enter a valid 10-digit mobile number.' }, { status: 400 });
  }

  if (!isDemoRole(role)) {
    return NextResponse.json({ success: false, message: 'Choose a valid role.' }, { status: 400 });
  }

  const response = NextResponse.json({ success: true, mobile, role: role as DemoRole });
  response.cookies.set(SESSION_COOKIE, encodeSession({ mobile, role: role as DemoRole }), {
    httpOnly: false,
    sameSite: 'lax',
    secure: false,
    maxAge: 60 * 60 * 24 * 7,
    path: '/'
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, '', { maxAge: 0, path: '/' });
  return response;
}
