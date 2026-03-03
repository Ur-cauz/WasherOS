'use client';

import { useEffect, useState } from 'react';
import { apiFetch, ApiError } from '@/lib/api-client';
import { ServiceActivity, ServiceLog } from '@/lib/types';

interface ScanResponse {
  result: { carId: string; ownerName: string; servicedAt: string };
  message: string;
}

interface LogsResponse {
  logs: ServiceLog[];
  recentActivity: ServiceActivity[];
}

export function ScanView() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [method, setMethod] = useState<'scan' | 'manual'>('scan');
  const [recent, setRecent] = useState<ServiceActivity[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRecent = async () => {
    const data = await apiFetch<LogsResponse>('/api/logs');
    setRecent(data.recentActivity);
  };

  useEffect(() => {
    loadRecent().catch(() => undefined);
  }, []);

  const submit = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<ScanResponse>('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, method })
      });

      setResult(`${data.result.ownerName} (${data.result.carId}) serviced at ${new Date(data.result.servicedAt).toLocaleString()}`);
      setInput('');
      await loadRecent();
    } catch (e) {
      if (e instanceof ApiError) {
        setResult(e.message);
      } else {
        setResult('Failed to mark service');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="screen stack-gap fade-in">
      <div className="title-row">
        <h1>Smart Scan Desk</h1>
        <span className="muted">Camera simulation + manual fallback</span>
      </div>

      <article className="glass-card stack-gap">
        <p className="muted">Use quick actions or enter exact value like `CAR-0001` or full QR payload.</p>

        <div className="quick-row">
          <button
            className="btn btn-secondary"
            onClick={() => {
              setMethod('scan');
              setInput('CAR-0001');
            }}
            type="button"
          >
            Simulate Camera Scan
          </button>
          <button className="btn btn-secondary" onClick={() => setMethod('manual')} type="button">
            Manual Mode
          </button>
        </div>

        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Scan result or car ID" />

        <button className="btn btn-primary" onClick={submit} type="button" disabled={loading || !input.trim()}>
          {loading ? 'Updating...' : 'Mark Service Done'}
        </button>
      </article>

      {result && <article className="status-box">{result}</article>}

      <article className="defaulters">
        <div className="title-row">
          <h3>Recent Scan Activity</h3>
        </div>
        {recent.length === 0 ? (
          <p className="muted">No activity logged yet.</p>
        ) : (
          recent.map((item) => (
            <div className="activity-row" key={`${item.carId}-${item.servicedAt}`}>
              <div>
                <strong>{item.ownerName}</strong>
                <p className="muted">
                  {item.carId} · {item.method.toUpperCase()}
                </p>
              </div>
              <small>{new Date(item.servicedAt).toLocaleTimeString()}</small>
            </div>
          ))
        )}
      </article>
    </section>
  );
}
