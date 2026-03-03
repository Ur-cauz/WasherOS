import { NextResponse } from 'next/server';
import { getDashboardBundle, getReports } from '@/lib/repository';

export async function GET() {
  const [bundle, reports] = await Promise.all([getDashboardBundle(), getReports()]);
  return NextResponse.json({ ...bundle, reports });
}
