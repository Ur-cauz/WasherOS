import { NextRequest, NextResponse } from 'next/server';
import { markServiceDone } from '@/lib/repository';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const input = String(body.input || '').trim();
  const method = body.method === 'manual' ? 'manual' : 'scan';

  if (!input) {
    return NextResponse.json({ message: 'QR/car input is required' }, { status: 400 });
  }

  const result = await markServiceDone(input, method);

  if (!result) {
    return NextResponse.json({ message: 'Car not found for this QR/input' }, { status: 404 });
  }

  return NextResponse.json({ result, message: 'Service marked as done' });
}
