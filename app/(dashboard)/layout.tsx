import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/LogoutButton';
import { ShellNav } from '@/components/ShellNav';
import { SESSION_COOKIE, parseSessionCookie } from '@/lib/auth';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = parseSessionCookie((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect('/login');

  return (
    <>
      <header>
        <span className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/sticker.svg" width={50} height={50} alt="" />WasherOS
        </span>
        <ShellNav role={session.role} />
        <LogoutButton />
      </header>
      <main>{children}</main>
    </>
  );
}
