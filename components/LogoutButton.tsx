'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();
  const leave = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => undefined);
    router.replace('/login');
    router.refresh();
  };
  return <button className="quiet" onClick={leave}>Sign out</button>;
}
