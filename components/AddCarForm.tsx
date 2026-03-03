'use client';

import { FormEvent, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { apiFetch, ApiError } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import { sanitizeDigits } from '@/lib/validators';

interface CarCreateResponse {
  car: { carId: string; qrData: string; ownerName: string; monthlyPrice: number };
}

export function AddCarForm() {
  const [ownerName, setOwnerName] = useState('');
  const [flatNumber, setFlatNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [created, setCreated] = useState<CarCreateResponse['car'] | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const previewData = useMemo(
    () => `PREVIEW|${flatNumber || 'FLAT'}|${phoneNumber || 'PHONE'}`,
    [flatNumber, phoneNumber]
  );

  const monthlyPriceValue = Number(monthlyPrice || '0');

  const buildPreview = async () => {
    const dataUrl = await QRCode.toDataURL(previewData, { width: 240, margin: 1 });
    setQrUrl(dataUrl);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await apiFetch<CarCreateResponse>('/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName,
          flatNumber,
          phoneNumber,
          monthlyPrice: monthlyPriceValue
        })
      });

      setCreated(data.car);
      const finalQr = await QRCode.toDataURL(data.car.qrData, { width: 300, margin: 1 });
      setQrUrl(finalQr);

      setOwnerName('');
      setFlatNumber('');
      setPhoneNumber('');
      setMonthlyPrice('');
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError('Failed to create car record');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="screen stack-gap fade-in">
      <div className="title-row">
        <h1>Onboard New Car</h1>
        <span className="muted">Creates invoice for current month</span>
      </div>

      <form className="stack-gap glass-card" onSubmit={submit}>
        <div className="title-row">
          <h3>Owner Details</h3>
          <span className="muted">Quick add form</span>
        </div>
        <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Owner name" required />
        <input value={flatNumber} onChange={(e) => setFlatNumber(e.target.value)} placeholder="Flat number" required />
        <input
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(sanitizeDigits(e.target.value))}
          placeholder="Phone number"
          maxLength={10}
          required
        />
        <input
          value={monthlyPrice}
          onChange={(e) => setMonthlyPrice(sanitizeDigits(e.target.value))}
          placeholder="Monthly price"
          required
        />

        <article className="status-box soft-status">
          <p className="muted">Invoice preview</p>
          <strong>{monthlyPriceValue > 0 ? formatCurrency(monthlyPriceValue) : 'Enter monthly price'}</strong>
        </article>

        {error && <p className="error-text">{error}</p>}

        <div className="row-gap">
          <button className="btn btn-secondary" type="button" onClick={buildPreview}>
            Preview QR
          </button>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Car + Generate QR'}
          </button>
        </div>
      </form>

      {qrUrl && (
        <article className="qr-box glass-card">
          <h3>{created ? `Printable QR - ${created.carId}` : 'Printable QR Preview'}</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrUrl} alt="QR code" width={260} height={260} />
          <p className="mono">{created?.qrData || previewData}</p>
          <div className="row-gap">
            <button
              className="btn btn-secondary"
              onClick={() => navigator.clipboard.writeText(created?.qrData || previewData)}
              type="button"
            >
              Copy QR Payload
            </button>
            <button className="btn btn-primary" onClick={() => window.print()} type="button">
              Print QR
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
