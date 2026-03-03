import { NextResponse } from 'next/server';
import { ensureSeedData } from '@/lib/repository';

export async function POST() {
  await ensureSeedData();
  return NextResponse.json({ success: true });
}
