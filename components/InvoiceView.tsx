'use client';

import Script from 'next/script';
import { useState } from 'react';
import { RAZORPAY_TEST_KEY } from '@/lib/constants';
import { Invoice } from '@/lib/types';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { messageOf, post, useApi } from '@/lib/useApi';
import { Waiting } from './Waiting';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const PAGE = 20;
const FILTERS = [['unpaid', 'Not paid'], ['paid', 'Paid'], ['all', 'All']] as const;

export function InvoiceView() {
  const { data, error, reload } = useApi<{ invoices: Invoice[] }>('/api/invoices');
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('unpaid');
  const [shown, setShown] = useState(PAGE);
  const [note, setNote] = useState({ text: '', bad: false });
  const [busy, setBusy] = useState(false);
  if (!data) return <Waiting error={error} retry={reload} />;

  const totalOf = (status: Invoice['status']) => data.invoices.filter((item) => item.status === status).reduce((sum, item) => sum + item.amount, 0);
  const list = data.invoices.filter((item) => filter === 'all' || item.status === filter);

  const run = async (body: object, done: string) => {
    setBusy(true);
    try {
      await post('/api/invoices', body);
      await reload();
      setNote({ text: done, bad: false });
    } catch (problem) {
      setNote({ text: messageOf(problem), bad: true });
    } finally {
      setBusy(false);
    }
  };
  const pay = (invoice: Invoice) => {
    const markPaid = () => run({ action: 'markPaid', invoiceId: invoice.invoiceId }, `${invoice.ownerName}’s invoice is paid.`);
    if (!RAZORPAY_TEST_KEY || !window.Razorpay) return void markPaid();
    new window.Razorpay({ key: RAZORPAY_TEST_KEY, amount: invoice.amount * 100, currency: 'INR', name: 'WasherOS demo', description: `Invoice ${invoice.invoiceId}`, prefill: { name: invoice.ownerName }, handler: markPaid }).open();
  };

  return (
    <>
      {RAZORPAY_TEST_KEY && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}
      <h1>{totalOf('unpaid') ? `${formatCurrency(totalOf('unpaid'))} still to come` : 'Everything is paid'}</h1>
      <p className="lead">{formatCurrency(totalOf('paid'))} is paid.</p>
      <div className="bar">
        <div className="choices" role="group" aria-label="Show">
          {FILTERS.map(([id, label]) => <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); setShown(PAGE); }}>{label}</button>)}
        </div>
        <button disabled={busy} onClick={() => run({ action: 'generate' }, 'Every car has an invoice for this month.')}>Make this month’s invoices</button>
      </div>
      {note.text && <p className={note.bad ? 'note bad' : 'note'} role="status">{note.text}</p>}
      {list.length === 0 ? <p className="soft">Nothing here.</p> : (
        <ul className="rows">
          {list.slice(0, shown).map((invoice) => (
            <li key={invoice.invoiceId}>
              <div><b>{invoice.ownerName}</b><span>{invoice.invoiceId}, {formatMonth(invoice.month)}</span></div>
              <strong>{formatCurrency(invoice.amount)}</strong>
              {invoice.status === 'paid' ? <span className="good">Paid</span> : <button disabled={busy} onClick={() => pay(invoice)} aria-label={`Pay ${invoice.ownerName}’s invoice`}>Pay</button>}
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && <button className="more" onClick={() => setShown(shown + PAGE)}>Show more</button>}
    </>
  );
}
