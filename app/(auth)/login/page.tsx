'use client';

import { FormEvent, useState } from 'react';
import { DemoRole, defaultRouteForRole } from '@/lib/auth';
import { messageOf, post } from '@/lib/useApi';
import { sanitizeDigits } from '@/lib/validators';

const ROLES: Array<[DemoRole, string, string]> = [
  ['washer', 'Washer', 'Sees today’s cars and marks them as washed'],
  ['owner', 'Owner', 'Adds cars, sends invoices and follows the money'],
  ['society', 'Housing society', 'Sees and pays the invoices']
];

export default function LoginPage() {
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState<DemoRole>('washer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await post('/api/auth/session', { mobile, role });
      window.location.assign(defaultRouteForRole(role));
    } catch (problem) {
      setError(messageOf(problem));
      setBusy(false);
    }
  };

  return (
    <main id="sign-in">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/sticker.svg" width={116} height={116} alt="" />
      <h1>WasherOS</h1>
      <p className="lead">Look after a car washing round. This is a demo and all customers are invented.</p>
      <form onSubmit={submit}>
        <fieldset>
          <legend>Try it as</legend>
          {ROLES.map(([id, title, about]) => (
            <label key={id} className="role">
              <input type="radio" name="role" checked={role === id} onChange={() => setRole(id)} />
              <span><b>{title}</b>{about}</span>
            </label>
          ))}
        </fieldset>
        <label htmlFor="mobile">Mobile number</label>
        <input id="mobile" type="tel" inputMode="numeric" maxLength={10} minLength={10} value={mobile} onChange={(e) => setMobile(sanitizeDigits(e.target.value))} aria-describedby="mobile-help" required />
        <p id="mobile-help" className="soft">Any 10 digits work, like 9000000000. Nothing is sent to it.</p>
        {error && <p className="note bad" role="alert">{error}</p>}
        <button className="main" disabled={busy}>Open the demo</button>
      </form>
    </main>
  );
}
