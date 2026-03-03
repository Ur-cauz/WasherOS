export type DemoRole = 'washer' | 'owner' | 'society';

export const SESSION_COOKIE = 'washeros_demo_session';

export interface DemoSession {
  mobile: string;
  role: DemoRole;
}

const allowedRoles: DemoRole[] = ['washer', 'owner', 'society'];

export function isDemoRole(input: string): input is DemoRole {
  return allowedRoles.includes(input as DemoRole);
}

export function encodeSession(session: DemoSession) {
  return `${session.mobile}:${session.role}`;
}

export function parseSessionCookie(value?: string | null): DemoSession | null {
  if (!value) return null;
  const [mobile, role] = value.split(':');
  if (!mobile || !role || !isDemoRole(role)) return null;
  return { mobile, role };
}

export function defaultRouteForRole(role: DemoRole) {
  if (role === 'washer') return '/dashboard';
  if (role === 'owner') return '/cars/add';
  return '/invoices';
}

export function isRouteAllowed(role: DemoRole, pathname: string) {
  if (role === 'washer') {
    return pathname === '/dashboard' || pathname.startsWith('/scan');
  }

  if (role === 'owner') {
    return pathname.startsWith('/cars') || pathname.startsWith('/invoices') || pathname.startsWith('/reports');
  }

  return pathname.startsWith('/invoices');
}
