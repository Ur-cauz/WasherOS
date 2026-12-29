import { NextRequest, NextResponse } from 'next/server';
import { allow } from '@/lib/guard';
import { getDashboardBundle, getReports } from '@/lib/repository';

export async function GET(request: NextRequest) {
  const { refusal, session } = allow(request, 'washer', 'owner');
  if (refusal) return refusal;
  // Washers get today's work. Money and phone numbers are for the owner.
  if (session.role === 'owner') return NextResponse.json({ reports: await getReports() });
  return NextResponse.json(await getDashboardBundle());
}
