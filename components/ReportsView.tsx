'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { ReportStats } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Card } from './Card';

interface ReportResponse {
  reports: ReportStats;
}

export function ReportsView() {
  const [reports, setReports] = useState<ReportStats | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      const data = await apiFetch<ReportResponse>('/api/stats');
      setReports(data.reports);
    };
    fetchReports().catch(() => undefined);
  }, []);

  const collectedRate = useMemo(() => {
    if (!reports) return 0;
    const total = reports.revenue + reports.pendingAmount;
    if (!total) return 0;
    return Math.round((reports.revenue / total) * 100);
  }, [reports]);

  if (!reports) return <p className="loading">Loading reports...</p>;

  return (
    <section className="screen stack-gap fade-in">
      <div className="title-row">
        <h1>Revenue Reports</h1>
        <span className="muted">Collection analytics</span>
      </div>

      <div className="grid-2">
        <Card title="Total Cars" value={reports.totalCars} />
        <Card title="Revenue" value={formatCurrency(reports.revenue)} tone="good" />
        <Card title="Pending Amount" value={formatCurrency(reports.pendingAmount)} tone="warn" />
        <Card title="Collection Rate" value={`${collectedRate}%`} />
      </div>

      <article className="status-box glass-card">
        <div className="progress-head">
          <span>Collections vs Pending</span>
          <strong>{collectedRate}% collected</strong>
        </div>
        <div className="progress-track">
          <span className="progress-fill good" style={{ width: `${collectedRate}%` }} />
        </div>
      </article>

      <article className="defaulters">
        <h3>Top Defaulters</h3>
        {reports.topDefaulters.length === 0 ? (
          <p className="muted">No pending dues.</p>
        ) : (
          reports.topDefaulters.map((item, index) => (
            <div key={`${item.ownerName}-${index}`} className="defaulter-row">
              <span>{item.ownerName}</span>
              <span>{item.phoneNumber}</span>
              <strong>{formatCurrency(item.amount)}</strong>
            </div>
          ))
        )}
      </article>
    </section>
  );
}
