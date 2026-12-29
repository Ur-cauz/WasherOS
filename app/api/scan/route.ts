import { NextRequest, NextResponse } from 'next/server';
import { allow, readBody } from '@/lib/guard';
import { markServiceDone } from '@/lib/repository';

export async function POST(request: NextRequest) {
  const { refusal } = allow(request, 'washer');
  if (refusal) return refusal;
  const body = await readBody(request);
  const input = String(body.input || '').trim();
  const method = body.method === 'manual' ? 'manual' : 'scan';

  if (!input) {
    return NextResponse.json({ message: 'Enter a car number first.' }, { status: 400 });
  }

  const result = await markServiceDone(input, method);

  if (!result) {
    return NextResponse.json({ message: 'No car has that number or code.' }, { status: 404 });
  }

  return NextResponse.json({ result, message: 'Service marked as done' });
}
