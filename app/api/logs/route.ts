import { NextResponse } from 'next/server';
import { getDashboardBundle, getServiceLogs } from '@/lib/repository';

export async function GET() {
  const [logs, dashboardBundle] = await Promise.all([getServiceLogs(), getDashboardBundle()]);

  return NextResponse.json({
    logs,
    recentActivity: dashboardBundle.recentActivity
  });
}
