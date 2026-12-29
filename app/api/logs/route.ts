import { NextRequest, NextResponse } from 'next/server';
import { allow } from '@/lib/guard';
import { getDashboardBundle, getServiceLogs } from '@/lib/repository';

export async function GET(request: NextRequest) {
  const { refusal } = allow(request, 'washer');
  if (refusal) return refusal;
  const [logs, dashboardBundle] = await Promise.all([getServiceLogs(), getDashboardBundle()]);

  return NextResponse.json({
    logs,
    recentActivity: dashboardBundle.recentActivity
  });
}
