'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DemoRole } from '@/lib/auth';

const navByRole: Record<DemoRole, Array<{ href: string; label: string; short: string }>> = {
  washer: [
    { href: '/dashboard', label: 'Dashboard', short: 'DB' },
    { href: '/scan', label: 'Scan', short: 'SC' }
  ],
  owner: [
    { href: '/cars/add', label: 'Add Car', short: 'AC' },
    { href: '/invoices', label: 'Invoices', short: 'IN' },
    { href: '/reports', label: 'Reports', short: 'RP' }
  ],
  society: [{ href: '/invoices', label: 'Invoices', short: 'IN' }]
};

export function ShellNav({ role }: { role: DemoRole }) {
  const pathname = usePathname();
  const nav = navByRole[role];

  return (
    <nav className="bottom-nav" data-count={nav.length}>
      {nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={pathname === item.href || pathname.startsWith(`${item.href}/`) ? 'nav-item active' : 'nav-item'}
        >
          <span className="nav-badge">{item.short}</span>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
