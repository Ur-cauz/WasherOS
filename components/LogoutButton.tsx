'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    localStorage.removeItem('washeros_mobile');
    localStorage.removeItem('washeros_role');
    router.push('/login');
    router.refresh();
  };

  return (
    <button className="btn btn-ghost" onClick={logout} type="button">
      Logout
    </button>
  );
}
