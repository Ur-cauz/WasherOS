'use client';

import { FormEvent, useState } from 'react';
import QRCode from 'qrcode';
import { formatCurrency } from '@/lib/utils';
import { messageOf, post } from '@/lib/useApi';
import { sanitizeDigits } from '@/lib/validators';

interface NewCar { carId: string; qrData: string; ownerName: string; monthlyPrice: number }
const EMPTY = { ownerName: '', flatNumber: '', phoneNumber: '', monthlyPrice: '' };

export function AddCarForm() {
  const [form, setForm] = useState(EMPTY);
  const [added, setAdded] = useState<{ car: NewCar; qr: string } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (name: keyof typeof EMPTY, digits = false) => ({
    id: name,
    value: form[name],
    required: true,
    autoComplete: 'off',
    inputMode: digits ? ('numeric' as const) : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: digits ? sanitizeDigits(e.target.value) : e.target.value })
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { car } = await post<{ car: NewCar }>('/api/cars', { ...form, monthlyPrice: Number(form.monthlyPrice) });
      setAdded({ car, qr: await QRCode.toDataURL(car.qrData, { width: 520, margin: 2 }) });
      setForm(EMPTY);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  };

  if (added) {
    return (
      <>
        <h1>{added.car.ownerName}’s car is added</h1>
        <p className="lead">Stick this code on the car. The first invoice is {formatCurrency(added.car.monthlyPrice)}.</p>
        <figure className="qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={added.qr} alt={`QR code for ${added.car.carId}`} width={260} height={260} />
          <figcaption>{added.car.carId}</figcaption>
        </figure>
        <div className="acts">
          <button className="main" onClick={() => window.print()}>Print the code</button>
          <button onClick={() => setAdded(null)}>Add another car</button>
        </div>
      </>
    );
  }
  return (
    <>
      <h1>Add a car</h1>
      <form className="card" onSubmit={submit}>
        <label htmlFor="ownerName">Owner’s name</label>
        <input {...field('ownerName')} />
        <label htmlFor="flatNumber">Flat number</label>
        <input {...field('flatNumber')} />
        <label htmlFor="phoneNumber">Phone number, 10 digits</label>
        <input {...field('phoneNumber', true)} type="tel" maxLength={10} />
        <label htmlFor="monthlyPrice">Price each month, in rupees</label>
        <input {...field('monthlyPrice', true)} maxLength={6} />
        {error && <p className="note bad" role="alert">{error}</p>}
        <div className="acts"><button className="main" disabled={busy}>Add the car</button></div>
      </form>
    </>
  );
}
