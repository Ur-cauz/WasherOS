import { CarModel } from '@/models/Car';
import { InvoiceModel } from '@/models/Invoice';
import { ServiceLogModel } from '@/models/ServiceLog';
import { canUseMongo, connectToDatabase } from './db';
import { seedCars, seedInvoices, seedLogs } from './mockData';
import { Car, DashboardBundle, DashboardStats, Invoice, ReportStats, ServiceActivity, ServiceLog } from './types';
import { currentMonthKey, makeCarId, makeInvoiceId } from './utils';

const memory = {
  cars: [...seedCars],
  invoices: [...seedInvoices],
  logs: [...seedLogs]
};

let mongoSeeded = false;

async function seedMongoIfNeeded() {
  if (mongoSeeded) {
    return;
  }

  await connectToDatabase();
  const [existingCars, existingInvoices, existingLogs] = await Promise.all([
    CarModel.find({}, { carId: 1 }).lean(),
    InvoiceModel.find({}, { invoiceId: 1 }).lean(),
    ServiceLogModel.countDocuments()
  ]);

  const existingCarIds = new Set(
    (existingCars as unknown as Array<{ carId?: string }>)
      .map((item) => item.carId)
      .filter(Boolean) as string[]
  );
  const existingInvoiceIds = new Set(
    (existingInvoices as unknown as Array<{ invoiceId?: string }>)
      .map((item) => item.invoiceId)
      .filter(Boolean) as string[]
  );

  const missingCars = seedCars.filter((car) => !existingCarIds.has(car.carId));
  const missingInvoices = seedInvoices.filter((invoice) => !existingInvoiceIds.has(invoice.invoiceId));

  if (missingCars.length) {
    await CarModel.insertMany(missingCars);
  }

  if (missingInvoices.length) {
    await InvoiceModel.insertMany(missingInvoices);
  }

  if (existingLogs === 0) {
    await ServiceLogModel.insertMany(seedLogs);
  }

  mongoSeeded = true;
}

export async function ensureSeedData() {
  if (canUseMongo()) {
    try {
      await seedMongoIfNeeded();
    } catch {
      // Fall back to in-memory demo mode when Mongo is unavailable.
    }
  }
}

export async function getCars() {
  await ensureSeedData();
  if (canUseMongo()) {
    return (await CarModel.find().lean()) as unknown as Car[];
  }
  return memory.cars;
}

export async function addCar(payload: Omit<Car, 'carId' | 'qrData'>) {
  const cars = await getCars();
  const carId = makeCarId(cars.length);
  const qrData = `${carId}|${payload.flatNumber}|${payload.phoneNumber}`;
  const newCar: Car = {
    ...payload,
    carId,
    qrData,
    createdAt: new Date().toISOString()
  };

  if (canUseMongo()) {
    const created = await CarModel.create(newCar);
    await createOrGetMonthlyInvoice(created.toObject() as Car);
    return created.toObject() as Car;
  }

  memory.cars.push(newCar);
  await createOrGetMonthlyInvoice(newCar);
  return newCar;
}

export async function createOrGetMonthlyInvoice(car: Car) {
  const month = currentMonthKey();

  if (canUseMongo()) {
    const existing = (await InvoiceModel.findOne({ carId: car.carId, month }).lean()) as Invoice | null;
    if (existing) return existing;

    const count = await InvoiceModel.countDocuments();
    const invoice = {
      invoiceId: makeInvoiceId(count),
      carId: car.carId,
      ownerName: car.ownerName,
      month,
      amount: car.monthlyPrice,
      status: 'unpaid' as const,
      createdAt: new Date().toISOString()
    };

    const created = await InvoiceModel.create(invoice);
    return created.toObject() as Invoice;
  }

  const existing = memory.invoices.find((item) => item.carId === car.carId && item.month === month);
  if (existing) return existing;

  const invoice: Invoice = {
    invoiceId: makeInvoiceId(memory.invoices.length),
    carId: car.carId,
    ownerName: car.ownerName,
    month,
    amount: car.monthlyPrice,
    status: 'unpaid',
    createdAt: new Date().toISOString()
  };

  memory.invoices.push(invoice);
  return invoice;
}

export async function generateMonthlyInvoices() {
  const cars = await getCars();
  const created: Invoice[] = [];

  for (const car of cars) {
    const invoice = await createOrGetMonthlyInvoice(car);
    created.push(invoice);
  }

  return created;
}

export async function getInvoices() {
  await ensureSeedData();
  if (canUseMongo()) {
    return (await InvoiceModel.find().sort({ createdAt: -1 }).lean()) as unknown as Invoice[];
  }
  return [...memory.invoices].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function markInvoicePaid(invoiceId: string) {
  if (canUseMongo()) {
    const invoice = await InvoiceModel.findOneAndUpdate(
      { invoiceId },
      { status: 'paid', paidAt: new Date().toISOString() },
      { returnDocument: 'after' }
    ).lean();
    return invoice as Invoice | null;
  }

  const invoice = memory.invoices.find((i) => i.invoiceId === invoiceId);
  if (!invoice) return null;
  invoice.status = 'paid';
  invoice.paidAt = new Date().toISOString();
  return invoice;
}

export async function markServiceDone(carIdOrQr: string, method: 'scan' | 'manual') {
  const cars = await getCars();
  const car = cars.find((item) => item.carId === carIdOrQr || item.qrData === carIdOrQr);
  if (!car) {
    return null;
  }

  const servicedAt = new Date().toISOString();

  if (canUseMongo()) {
    await CarModel.updateOne({ carId: car.carId }, { lastServiceAt: servicedAt });
    await ServiceLogModel.create({ carId: car.carId, servicedAt, method, note: 'Service completed' });
  } else {
    const target = memory.cars.find((item) => item.carId === car.carId);
    if (target) target.lastServiceAt = servicedAt;
    memory.logs.push({ carId: car.carId, servicedAt, method, note: 'Service completed' });
  }

  return { carId: car.carId, ownerName: car.ownerName, servicedAt };
}

export async function getServiceLogs() {
  await ensureSeedData();
  if (canUseMongo()) {
    return (await ServiceLogModel.find().sort({ servicedAt: -1 }).lean()) as unknown as ServiceLog[];
  }
  return [...memory.logs].sort((a, b) => b.servicedAt.localeCompare(a.servicedAt));
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const invoices = await getInvoices();
  const cars = await getCars();
  const today = new Date().toISOString().slice(0, 10);
  const todaysCars = cars.filter((c) => c.lastServiceAt?.slice(0, 10) === today).length;
  const pendingCars = cars.length - todaysCars;
  const paidCount = invoices.filter((i) => i.status === 'paid').length;
  const unpaidCount = invoices.filter((i) => i.status === 'unpaid').length;
  const monthlyRevenue = invoices
    .filter((i) => i.month === currentMonthKey() && i.status === 'paid')
    .reduce((acc, cur) => acc + cur.amount, 0);
  const serviceCompletionRate = cars.length === 0 ? 0 : Math.round((todaysCars / cars.length) * 100);

  return { todaysCars, pendingCars, paidCount, unpaidCount, monthlyRevenue, serviceCompletionRate };
}

export async function getReports(): Promise<ReportStats> {
  const cars = await getCars();
  const invoices = await getInvoices();
  const unpaid = invoices.filter((i) => i.status === 'unpaid');

  const topDefaulters = unpaid
    .map((invoice) => {
      const car = cars.find((c) => c.carId === invoice.carId);
      return {
        ownerName: invoice.ownerName,
        amount: invoice.amount,
        phoneNumber: car?.phoneNumber || 'N/A'
      };
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return {
    totalCars: cars.length,
    revenue: invoices.filter((i) => i.status === 'paid').reduce((acc, cur) => acc + cur.amount, 0),
    pendingAmount: unpaid.reduce((acc, cur) => acc + cur.amount, 0),
    topDefaulters
  };
}

export async function getDashboardBundle(): Promise<DashboardBundle> {
  const [dashboard, logs, cars] = await Promise.all([getDashboardStats(), getServiceLogs(), getCars()]);

  const recentActivity: ServiceActivity[] = logs.slice(0, 8).map((log) => {
    const car = cars.find((c) => c.carId === log.carId);
    return {
      carId: log.carId,
      ownerName: car?.ownerName || 'Unknown',
      method: log.method,
      servicedAt: log.servicedAt,
      note: log.note
    };
  });

  return { dashboard, recentActivity };
}
