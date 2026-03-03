import { NextRequest, NextResponse } from 'next/server';
import { generateMonthlyInvoices, getInvoices, markInvoicePaid } from '@/lib/repository';

export async function GET() {
  const invoices = await getInvoices();
  return NextResponse.json({ invoices });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (body.action === 'generate') {
    const invoices = await generateMonthlyInvoices();
    return NextResponse.json({ invoices, message: 'Monthly invoices ready' });
  }

  if (body.action === 'markPaid') {
    const invoice = await markInvoicePaid(body.invoiceId);
    if (!invoice) {
      return NextResponse.json({ message: 'Invoice not found' }, { status: 404 });
    }
    return NextResponse.json({ invoice, message: 'Invoice marked as paid' });
  }

  return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
}
