import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ShellNav } from '@/components/ShellNav';
import { LogoutButton } from '@/components/LogoutButton';
import { SESSION_COOKIE, parseSessionCookie } from '@/lib/auth';

const roleLabel = {
  washer: 'Washer',
  owner: 'Owner/Admin',
  society: 'Society'
} as const;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const raw = cookies().get(SESSION_COOKIE)?.value;
  const session = parseSessionCookie(raw);
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  });

  if (!session) {
    redirect('/login');
  }

  return (
    <main className="app-shell">
      <header className="topbar glass-card">
        <div className="topbar-meta">
          <h2>WasherOS Demo</h2>
          <p>{roleLabel[session.role]} Portal</p>
        </div>
        <span className="date-chip">{today}</span>
        <LogoutButton />
      </header>
      <section className="content-wrap">{children}</section>
      <ShellNav role={session.role} />
    </main>
  );
}
