import { NextRequest, NextResponse } from 'next/server';
import { allow, readBody } from '@/lib/guard';
import { generateMonthlyInvoices, getInvoices, markInvoicePaid } from '@/lib/repository';

export async function GET(request: NextRequest) {
  const { refusal } = allow(request, 'owner', 'society');
  if (refusal) return refusal;
  const invoices = await getInvoices();
  return NextResponse.json({ invoices });
}

export async function POST(request: NextRequest) {
  const { refusal } = allow(request, 'owner', 'society');
  if (refusal) return refusal;
  const body = await readBody(request);

  if (body.action === 'generate') {
    const invoices = await generateMonthlyInvoices();
    return NextResponse.json({ invoices, message: 'Monthly invoices ready' });
  }

  if (body.action === 'markPaid') {
    const invoice = await markInvoicePaid(String(body.invoiceId ?? ''));
    if (!invoice) {
      return NextResponse.json({ message: 'That invoice does not exist.' }, { status: 404 });
    }
    return NextResponse.json({ invoice, message: 'Invoice marked as paid' });
  }

  return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
}
