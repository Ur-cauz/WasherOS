'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DemoRole } from '@/lib/auth';

const PAGES: Record<DemoRole, Array<[string, string]>> = {
  washer: [['/dashboard', 'Today'], ['/scan', 'Wash a car']],
  owner: [['/cars/add', 'Add a car'], ['/invoices', 'Invoices'], ['/reports', 'Money']],
  society: []
};

export function ShellNav({ role }: { role: DemoRole }) {
  const pathname = usePathname();
  if (!PAGES[role].length) return null;
  return (
    <nav aria-label="Pages">
      {PAGES[role].map(([href, label]) => <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}
