'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { DashboardBundle, ReportStats } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Card } from './Card';

interface StatsResponse extends DashboardBundle {
  reports: ReportStats;
}

export function DashboardView() {
  const [bundle, setBundle] = useState<DashboardBundle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      await fetch('/api/seed', { method: 'POST' });
      const data = await apiFetch<StatsResponse>('/api/stats');
      setBundle({ dashboard: data.dashboard, recentActivity: data.recentActivity });
      setLoading(false);
    };

    fetchStats().catch(() => setLoading(false));
  }, []);

  const progressTone = useMemo(() => {
    const rate = bundle?.dashboard.serviceCompletionRate ?? 0;
    if (rate >= 80) return 'good';
    if (rate >= 50) return 'default';
    return 'warn';
  }, [bundle?.dashboard.serviceCompletionRate]);

  if (loading || !bundle) {
    return <p className="loading">Loading dashboard...</p>;
  }

  return (
    <section className="screen stack-gap fade-in">
      <div className="title-row">
        <h1>Washer Command Center</h1>
        <span className="pill paid">Live Demo</span>
      </div>

      <article className="hero-value glass-card">
        <p className="hero-caption">Monthly Revenue</p>
        <h2>{formatCurrency(bundle.dashboard.monthlyRevenue)}</h2>
        <div className="progress-wrap">
          <div className="progress-head">
            <span>Service Completion</span>
            <strong>{bundle.dashboard.serviceCompletionRate}%</strong>
          </div>
          <div className="progress-track">
            <span
              className={`progress-fill ${progressTone}`}
              style={{ width: `${bundle.dashboard.serviceCompletionRate}%` }}
            />
          </div>
        </div>
      </article>

      <div className="grid-2">
        <Card title="Today's Cars" value={bundle.dashboard.todaysCars} tone="good" />
        <Card title="Pending Cars" value={bundle.dashboard.pendingCars} tone="warn" />
        <Card title="Paid Invoices" value={bundle.dashboard.paidCount} />
        <Card title="Unpaid Invoices" value={bundle.dashboard.unpaidCount} />
      </div>

      <article className="defaulters">
        <div className="title-row">
          <h3>Recent Service Activity</h3>
          <span className="muted">Last {bundle.recentActivity.length} events</span>
        </div>

        {bundle.recentActivity.length === 0 ? (
          <p className="muted">No service events yet. Use Scan to mark cars as serviced.</p>
        ) : (
          bundle.recentActivity.map((item) => (
            <div className="activity-row" key={`${item.carId}-${item.servicedAt}`}>
              <div>
                <strong>{item.ownerName}</strong>
                <p className="muted">
                  {item.carId} · {item.method.toUpperCase()}
                </p>
              </div>
              <small>{new Date(item.servicedAt).toLocaleString()}</small>
            </div>
          ))
        )}
      </article>
    </section>
  );
}
