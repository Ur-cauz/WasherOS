'use client';

import { FormEvent, useState } from 'react';
import { ServiceActivity } from '@/lib/types';
import { messageOf, post, useApi } from '@/lib/useApi';
import { Activity } from './Activity';

export function ScanView() {
  const { data, reload } = useApi<{ recentActivity: ServiceActivity[] }>('/api/logs');
  const [input, setInput] = useState('');
  const [method, setMethod] = useState<'scan' | 'manual'>('manual');
  const [note, setNote] = useState({ text: '', bad: false });
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { result } = await post<{ result: { carId: string; ownerName: string } }>('/api/scan', { input, method });
      setNote({ text: `${result.ownerName}’s car (${result.carId}) is marked as washed.`, bad: false });
      setInput('');
      setMethod('manual');
      await reload();
    } catch (error) {
      setNote({ text: messageOf(error), bad: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Mark a car as washed</h1>
      <form className="card" onSubmit={submit}>
        <label htmlFor="car">Car number or QR text</label>
        <input id="car" value={input} onChange={(e) => { setInput(e.target.value); setMethod('manual'); }} placeholder="CAR-0001" autoCapitalize="characters" autoComplete="off" required />
        <div className="acts">
          <button className="main" disabled={busy}>Washed</button>
          <button type="button" onClick={() => { setInput('CAR-0001'); setMethod('scan'); }}>Pretend to scan</button>
        </div>
        <p className="soft">There is no camera in this demo. The second button fills in a sample car.</p>
      </form>
      {note.text && <p className={note.bad ? 'note bad' : 'note'} role="status">{note.text}</p>}
      {data && <Activity items={data.recentActivity} />}
    </>
  );
}
