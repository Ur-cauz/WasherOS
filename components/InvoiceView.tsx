'use client';

import Script from 'next/script';
import { useEffect, useMemo, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api-client';
import { DEMO_RAZORPAY_KEY } from '@/lib/constants';
import { Invoice } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Card } from './Card';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface InvoicesResponse {
  invoices: Invoice[];
}

export function InvoiceView() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const data = await apiFetch<InvoicesResponse>('/api/invoices');
    setInvoices(data.invoices || []);
  };

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return invoices;
    return invoices.filter((invoice) => invoice.status === filter);
  }, [filter, invoices]);

  const totalPaid = useMemo(
    () => invoices.filter((item) => item.status === 'paid').reduce((sum, item) => sum + item.amount, 0),
    [invoices]
  );

  const totalUnpaid = useMemo(
    () => invoices.filter((item) => item.status === 'unpaid').reduce((sum, item) => sum + item.amount, 0),
    [invoices]
  );

  const generateMonthly = async () => {
    setLoading(true);
    await apiFetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'generate' })
    });
    setMessage('Monthly invoices generated/refreshed.');
    await load();
    setLoading(false);
  };

  const markPaid = async (invoiceId: string) => {
    await apiFetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'markPaid', invoiceId })
    });
    setMessage(`${invoiceId} marked as paid.`);
    await load();
  };

  const payNow = (invoice: Invoice) => {
    if (!window.Razorpay) {
      markPaid(invoice.invoiceId).catch(() => undefined);
      return;
    }

    const paymentObject = new window.Razorpay({
      key: DEMO_RAZORPAY_KEY,
      amount: invoice.amount * 100,
      currency: 'INR',
      name: 'WasherOS Demo',
      description: `Invoice ${invoice.invoiceId}`,
      handler: () => markPaid(invoice.invoiceId),
      modal: {
        ondismiss: () => setMessage('Payment popup closed.')
      },
      prefill: {
        name: invoice.ownerName
      }
    });

    paymentObject.open();
  };

  return (
    <section className="screen stack-gap fade-in">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="title-row">
        <h1>Invoice Desk</h1>
        <span className="muted">Demo payment flow</span>
      </div>

      <div className="grid-2">
        <Card title="Paid Revenue" value={formatCurrency(totalPaid)} tone="good" />
        <Card title="Pending Amount" value={formatCurrency(totalUnpaid)} tone="warn" />
      </div>

      <div className="quick-row">
        <button className="btn btn-primary" onClick={generateMonthly} type="button" disabled={loading}>
          {loading ? 'Generating...' : 'Generate Monthly Invoices'}
        </button>
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value as 'all' | 'paid' | 'unpaid')}>
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
      </div>

      {message && <p className="status-box">{message}</p>}

      <div className="stack-gap">
        {filtered.map((invoice) => (
          <article key={invoice.invoiceId} className="invoice-card">
            <div>
              <h3>{invoice.invoiceId}</h3>
              <p>{invoice.ownerName}</p>
              <p className="muted">{invoice.month}</p>
            </div>
            <div className="invoice-right">
              <strong>{formatCurrency(invoice.amount)}</strong>
              <span className={invoice.status === 'paid' ? 'pill paid' : 'pill unpaid'}>{invoice.status}</span>
              {invoice.status === 'unpaid' ? (
                <button
                  className="btn btn-primary"
                  onClick={() => payNow(invoice)}
                  type="button"
                  style={{ minWidth: '120px' }}
                >
                  Pay Now
                </button>
              ) : (
                <small className="muted">Paid {invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString() : ''}</small>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
