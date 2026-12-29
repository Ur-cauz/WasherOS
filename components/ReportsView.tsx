'use client';

import { ReportStats } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useApi } from '@/lib/useApi';
import { Waiting } from './Waiting';

export function ReportsView() {
  const { data, error, reload } = useApi<{ reports: ReportStats }>('/api/stats');
  if (!data) return <Waiting error={error} retry={reload} />;

  const { revenue, pendingAmount, totalCars, topDefaulters } = data.reports;
  const total = revenue + pendingAmount;

  return (
    <>
      <h1>{formatCurrency(revenue)} collected</h1>
      {total > 0 && (
        <div className="progress">
          <meter min={0} max={total} value={revenue} aria-label="Money collected" />
          <p>{Math.round((revenue / total) * 100)}% of {formatCurrency(total)}, from {totalCars} cars</p>
        </div>
      )}
      <section>
        <h2>Biggest unpaid invoices</h2>
        {topDefaulters.length === 0 ? <p className="soft">Everyone has paid.</p> : (
          <ul className="rows">
            {topDefaulters.map((item) => (
              <li key={`${item.ownerName}-${item.phoneNumber}`}>
                <div><b>{item.ownerName}</b><a href={`tel:${item.phoneNumber}`}>{item.phoneNumber}</a></div>
                <strong>{formatCurrency(item.amount)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
