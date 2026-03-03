export type PaymentStatus = 'paid' | 'unpaid';

export interface Car {
  _id?: string;
  carId: string;
  ownerName: string;
  flatNumber: string;
  phoneNumber: string;
  monthlyPrice: number;
  qrData: string;
  lastServiceAt?: string;
  createdAt?: string;
}

export interface ServiceLog {
  _id?: string;
  carId: string;
  servicedAt: string;
  method: 'scan' | 'manual';
  note?: string;
}

export interface Invoice {
  _id?: string;
  invoiceId: string;
  carId: string;
  ownerName: string;
  month: string;
  amount: number;
  status: PaymentStatus;
  paidAt?: string;
  createdAt?: string;
}

export interface DashboardStats {
  todaysCars: number;
  pendingCars: number;
  paidCount: number;
  unpaidCount: number;
  monthlyRevenue: number;
  serviceCompletionRate: number;
}

export interface ReportStats {
  totalCars: number;
  revenue: number;
  pendingAmount: number;
  topDefaulters: Array<{ ownerName: string; amount: number; phoneNumber: string }>;
}

export interface ServiceActivity {
  carId: string;
  ownerName: string;
  method: 'scan' | 'manual';
  servicedAt: string;
  note?: string;
}

export interface DashboardBundle {
  dashboard: DashboardStats;
  recentActivity: ServiceActivity[];
}
