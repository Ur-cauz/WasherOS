import { NextRequest, NextResponse } from 'next/server';
import { DemoRole, SESSION_COOKIE, encodeSession, isDemoRole } from '@/lib/auth';
import { readBody } from '@/lib/guard';
import { isValidMobile } from '@/lib/validators';

export async function POST(request: NextRequest) {
  const body = await readBody(request);
  const mobile = String(body.mobile || '').trim();
  const role = String(body.role || '').trim();

  if (!isValidMobile(mobile)) {
    return NextResponse.json({ success: false, message: 'Enter a mobile number with 10 digits.' }, { status: 400 });
  }

  if (!isDemoRole(role)) {
    return NextResponse.json({ success: false, message: 'Choose a role.' }, { status: 400 });
  }

  const response = NextResponse.json({ success: true, mobile, role: role as DemoRole });
  response.cookies.set(SESSION_COOKIE, encodeSession({ mobile, role: role as DemoRole }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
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
