'use client';

import Link from 'next/link';
import { DashboardBundle } from '@/lib/types';
import { useApi } from '@/lib/useApi';
import { Activity } from './Activity';
import { Waiting } from './Waiting';

export function DashboardView() {
  const { data, error, reload } = useApi<DashboardBundle>('/api/stats');
  if (!data) return <Waiting error={error} retry={reload} />;

  const { todaysCars, pendingCars } = data.dashboard;
  const total = todaysCars + pendingCars;

  return (
    <>
      <h1>{total === 0 ? 'No cars yet' : pendingCars === 0 ? 'Every car is washed' : `${pendingCars} ${pendingCars === 1 ? 'car' : 'cars'} left today`}</h1>
      {total > 0 && (
        <div className="progress">
          <meter min={0} max={total} value={todaysCars} aria-label="Cars washed today" />
          <p>{todaysCars} of {total} washed</p>
        </div>
      )}
      <Link className="button main" href="/scan">Mark a car as washed</Link>
      <Activity items={data.recentActivity} />
    </>
  );
}
