'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/lib/api-client';
import { APP_NAME } from '@/lib/constants';
import { DemoRole } from '@/lib/auth';
import { sanitizeDigits } from '@/lib/validators';

const roles: Array<{ id: DemoRole; title: string; subtitle: string }> = [
  { id: 'washer', title: 'Washer', subtitle: 'Dashboard + Scan only' },
  { id: 'owner', title: 'Owner/Admin', subtitle: 'Cars, invoices, reports' },
  { id: 'society', title: 'Society', subtitle: 'Invoices only' }
];

export default function LoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState<DemoRole>('washer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiFetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, role })
      });

      localStorage.setItem('washeros_mobile', mobile);
      localStorage.setItem('washeros_role', role);
      router.push(role === 'washer' ? '/dashboard' : role === 'owner' ? '/cars/add' : '/invoices');
      router.refresh();
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-wrap">
      <div className="auth-glow" />
      <section className="auth-card glass-card fade-in">
        <span className="eyebrow">Demo Access</span>
        <h1>{APP_NAME}</h1>
        <p>Login using mobile and choose the portal role for this demo session.</p>

        <form onSubmit={submit} className="stack-gap">
          <label htmlFor="mobile">Mobile Number</label>
          <input
            id="mobile"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(sanitizeDigits(e.target.value))}
            placeholder="Enter 10-digit mobile"
            required
          />

          <div className="role-grid">
            {roles.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={role === item.id ? 'role-option active' : 'role-option'}
              >
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </button>
            ))}
          </div>

          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : `Enter as ${role === 'washer' ? 'Washer' : role === 'owner' ? 'Owner/Admin' : 'Society'}`}
          </button>
        </form>
      </section>
    </main>
  );
}
