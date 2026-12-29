import { NextRequest, NextResponse } from 'next/server';
import { allow, readBody } from '@/lib/guard';
import { addCar, getCars } from '@/lib/repository';
import { isPositiveAmount, isValidMobile, sanitizeText } from '@/lib/validators';

export async function GET(request: NextRequest) {
  const { refusal } = allow(request, 'owner');
  if (refusal) return refusal;
  const cars = await getCars();
  return NextResponse.json({ cars });
}

export async function POST(request: NextRequest) {
  const { refusal } = allow(request, 'owner');
  if (refusal) return refusal;
  const body = await readBody(request);

  const ownerName = sanitizeText(String(body.ownerName || ''));
  const flatNumber = sanitizeText(String(body.flatNumber || ''));
  const phoneNumber = String(body.phoneNumber || '').trim();
  const monthlyPrice = Number(body.monthlyPrice);

  if (!ownerName || !flatNumber) {
    return NextResponse.json({ message: 'Owner name and flat number are required' }, { status: 400 });
  }

  if (!isValidMobile(phoneNumber)) {
    return NextResponse.json({ message: 'Phone number must be a valid 10-digit mobile' }, { status: 400 });
  }

  if (!isPositiveAmount(monthlyPrice)) {
    return NextResponse.json({ message: 'Monthly price must be a positive number' }, { status: 400 });
  }

  const car = await addCar({
    ownerName,
    flatNumber,
    phoneNumber,
    monthlyPrice
  });

  return NextResponse.json({ car }, { status: 201 });
}
