import { Car, Invoice, ServiceLog } from './types';
import { currentMonthKey } from './utils';

const month = currentMonthKey();
const now = new Date().toISOString();

export const seedCars: Car[] = [
  {
    carId: 'CAR-0001',
    ownerName: 'Rahul Mehta',
    flatNumber: 'A-102',
    phoneNumber: '9876543210',
    monthlyPrice: 900,
    qrData: 'CAR-0001|A-102|9876543210',
    createdAt: now
  },
  {
    carId: 'CAR-0002',
    ownerName: 'Priya Nair',
    flatNumber: 'B-307',
    phoneNumber: '9811122233',
    monthlyPrice: 1100,
    qrData: 'CAR-0002|B-307|9811122233',
    createdAt: now,
    lastServiceAt: now
  },
  {
    carId: 'CAR-0003',
    ownerName: 'Amit Khanna',
    flatNumber: 'C-220',
    phoneNumber: '9898989898',
    monthlyPrice: 800,
    qrData: 'CAR-0003|C-220|9898989898',
    createdAt: now
  }
];

export const seedInvoices: Invoice[] = [
  {
    invoiceId: 'INV-00001',
    carId: 'CAR-0001',
    ownerName: 'Rahul Mehta',
    month,
    amount: 900,
    status: 'paid',
    paidAt: now,
    createdAt: now
  },
  {
    invoiceId: 'INV-00002',
    carId: 'CAR-0002',
    ownerName: 'Priya Nair',
    month,
    amount: 1100,
    status: 'unpaid',
    createdAt: now
  },
  {
    invoiceId: 'INV-00003',
    carId: 'CAR-0003',
    ownerName: 'Amit Khanna',
    month,
    amount: 800,
    status: 'unpaid',
    createdAt: now
  }
];

export const seedLogs: ServiceLog[] = [
  {
    carId: 'CAR-0002',
    servicedAt: now,
    method: 'scan',
    note: 'Morning wash complete'
  }
];
