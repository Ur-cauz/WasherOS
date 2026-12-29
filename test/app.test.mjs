// Runs the built app with the invented customers and checks who can see and do what.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test, { after, before } from 'node:test';

const PORT = 3987;
const URL_ = `http://127.0.0.1:${PORT}`;
let app;

before(async () => {
  app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], { env: { ...process.env, MONGODB_URI: '' }, stdio: 'ignore' });
  for (let i = 0; i < 80; i++) {
    if (app.exitCode !== null) throw new Error('The app stopped. Is the port in use?');
    if (await fetch(`${URL_}/login`).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('The app did not start.');
});
after(() => app.kill());

const call = (path, { cookie, body, method = body ? 'POST' : 'GET' } = {}) =>
  fetch(URL_ + path, { method, redirect: 'manual', headers: { ...(cookie ? { cookie } : {}), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
const signIn = async (role) => (await call('/api/auth/session', { body: { mobile: '9000000000', role } })).headers.get('set-cookie').split(';')[0];

test('without signing in there is no data, only the sign-in page', async () => {
  for (const path of ['/api/cars', '/api/invoices', '/api/stats', '/api/logs']) assert.equal((await call(path)).status, 401, path);
  for (const path of ['/api/cars', '/api/invoices', '/api/scan']) assert.equal((await call(path, { body: {} })).status, 401, path);
  for (const path of ['/', '/dashboard', '/scan', '/invoices', '/reports', '/cars/add']) assert.match((await call(path)).headers.get('location'), /\/login$/, path);
  const skip = await fetch(`${URL_}/dashboard`, { redirect: 'manual', headers: { 'x-middleware-subrequest': 'proxy:proxy:proxy:proxy:proxy' } });
  assert.match(skip.headers.get('location') ?? '', /\/login$/);
});

test('each role gets only its own part', async () => {
  const [washer, owner, society] = await Promise.all(['washer', 'owner', 'society'].map(signIn));
  const status = async (path, cookie, body) => (await call(path, { cookie, body })).status;
  assert.equal(await status('/api/cars', washer), 403);
  assert.equal(await status('/api/invoices', washer), 403);
  assert.equal(await status('/api/cars', society), 403);
  assert.equal(await status('/api/stats', society), 403);
  assert.equal(await status('/api/scan', owner, { input: 'CAR-0001' }), 403);
  const stats = await (await call('/api/stats', { cookie: washer })).text();
  assert.ok(!/phoneNumber|topDefaulters/.test(stats));
  assert.match((await call('/reports', { cookie: washer })).headers.get('location'), /\/dashboard$/);
});

test('a new car gets an invoice that can be paid, and can be washed', async () => {
  const [washer, owner] = await Promise.all(['washer', 'owner'].map(signIn));
  const invoices = async () => (await (await call('/api/invoices', { cookie: owner })).json()).invoices;
  assert.equal((await call('/api/cars', { cookie: owner, body: { ownerName: 'Test', flatNumber: 'A-1', phoneNumber: '12', monthlyPrice: 5 } })).status, 400);
  const { car } = await (await call('/api/cars', { cookie: owner, body: { ownerName: 'Test Person', flatNumber: 'A-1', phoneNumber: '9000000001', monthlyPrice: 850 } })).json();
  const invoice = (await invoices()).find((item) => item.carId === car.carId);
  assert.equal(invoice.amount, 850);
  assert.equal(invoice.status, 'unpaid');
  assert.equal((await call('/api/invoices', { cookie: owner, body: { action: 'markPaid', invoiceId: invoice.invoiceId } })).status, 200);
  assert.equal((await invoices()).find((item) => item.carId === car.carId).status, 'paid');
  const before = (await invoices()).length;
  await call('/api/invoices', { cookie: owner, body: { action: 'generate' } });
  assert.equal((await invoices()).length, before, 'making invoices twice must not add any');
  assert.equal((await call('/api/scan', { cookie: washer, body: { input: car.qrData } })).status, 200);
  assert.equal((await call('/api/scan', { cookie: washer, body: { input: 'CAR-9999' } })).status, 404);
  assert.equal((await (await call('/api/stats', { cookie: washer })).json()).recentActivity[0].ownerName, 'Test Person');
});
