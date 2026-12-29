'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from './api-client';

export const post = <T,>(url: string, body: unknown) =>
  apiFetch<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const messageOf = (error: unknown) =>
  error instanceof Error && error.name !== 'TypeError' ? error.message : 'Could not reach the app. Check your connection.';

export function useApi<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(
    () => apiFetch<T>(url).then((fresh) => { setData(fresh); setError(''); }, (problem) => setError(messageOf(problem))),
    [url]
  );
  useEffect(() => { void reload(); }, [reload]);

  return { data, error, reload };
}
