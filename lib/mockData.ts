import { Car, Invoice, ServiceLog } from './types';
import { currentMonthKey } from './utils';

const month = currentMonthKey();
const now = new Date();

const ownerFirstNames = [
  'Rahul',
  'Priya',
  'Amit',
  'Sneha',
  'Arjun',
  'Kiran',
  'Neha',
  'Vikram',
  'Rohan',
  'Meera'
];

const ownerLastNames = ['Mehta', 'Nair', 'Khanna', 'Sharma', 'Patel', 'Iyer', 'Singh', 'Gupta'];

const towers = ['A', 'B', 'C', 'D', 'E', 'F'];

const formatCarId = (index: number) => `CAR-${String(index + 1).padStart(4, '0')}`;
const formatInvoiceId = (index: number) => `INV-${String(index + 1).padStart(5, '0')}`;

const makeOwnerName = (index: number) => {
  const first = ownerFirstNames[index % ownerFirstNames.length];
  const last = ownerLastNames[index % ownerLastNames.length];
  return `${first} ${last}`;
};

const makeFlatNumber = (index: number) => {
  const tower = towers[index % towers.length];
  const floor = String(1 + (index % 12)).padStart(2, '0');
  const unit = String(1 + (index % 10)).padStart(2, '0');
  return `${tower}-${floor}${unit}`;
};

const makePhone = (index: number) => String(9000000000 + index).slice(0, 10);
const makePrice = (index: number) => 700 + (index % 9) * 100;

export const seedCars: Car[] = Array.from({ length: 120 }, (_, index) => {
  const carId = formatCarId(index);
  const flatNumber = makeFlatNumber(index);
  const phoneNumber = makePhone(index);
  const lastServiceAt = index < 32 ? new Date(now.getTime() - (index % 6) * 60 * 60 * 1000).toISOString() : undefined;

  return {
    carId,
    ownerName: makeOwnerName(index),
    flatNumber,
    phoneNumber,
    monthlyPrice: makePrice(index),
    qrData: `${carId}|${flatNumber}|${phoneNumber}`,
    createdAt: now.toISOString(),
    ...(lastServiceAt ? { lastServiceAt } : {})
  };
});

export const seedInvoices: Invoice[] = seedCars.map((car, index) => {
  const isPaid = index % 3 === 0;
  return {
    invoiceId: formatInvoiceId(index),
    carId: car.carId,
    ownerName: car.ownerName,
    month,
    amount: car.monthlyPrice,
    status: isPaid ? 'paid' : 'unpaid',
    createdAt: now.toISOString(),
    ...(isPaid ? { paidAt: new Date(now.getTime() - index * 10 * 60 * 1000).toISOString() } : {})
  };
});

export const seedLogs: ServiceLog[] = seedCars.slice(0, 40).map((car, index) => ({
  carId: car.carId,
  servicedAt: new Date(now.getTime() - index * 30 * 60 * 1000).toISOString(),
  method: index % 2 === 0 ? 'scan' : 'manual',
  note: index % 2 === 0 ? 'Morning wash complete' : 'Manual service entry'
}));
