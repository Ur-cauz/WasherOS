import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, defaultRouteForRole, parseSessionCookie } from '@/lib/auth';

export default async function HomePage() {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = parseSessionCookie(raw);
  redirect(session ? defaultRouteForRole(session.role) : '/login');
}
