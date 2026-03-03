# WasherOS Demo (Next.js 14 PWA)

Demo-ready Progressive Web App for car washer operations, now structured so you can keep building it after client demos.

## What is improved

- Mobile-first polished UI (glass cards, modern typography, better hierarchy)
- Scalable code structure with reusable helpers and typed API contracts
- Session middleware for route protection in demo auth mode
- Better validation and error handling for key workflows
- Dashboard activity timeline + service completion progress
- Invoice filtering + live paid/pending totals
- Scan page with recent activity feed

## Features

- Fake mobile-only login (no OTP)
- Washer dashboard with daily/pending and paid/unpaid stats
- Add car + auto QR generation + printable preview
- Simulated QR scan/manual entry to mark service done
- Monthly invoice auto-generation in demo mode
- Razorpay demo checkout integration (no webhook)
- Reports page with totals, pending amount, top defaulters, collection rate
- Installable PWA with manifest + basic offline service worker
- Automatic seed data for quick demos

## Stack

- Next.js 14 App Router
- MongoDB Atlas with Mongoose (optional; falls back to in-memory demo data)
- TypeScript
- Mobile-first UI
- Vercel-ready

## Project structure (scalable)

- `app/` route pages and API routes
- `components/` UI building blocks and feature views
- `lib/api-client.ts` shared typed fetch + error class
- `lib/repository.ts` data access layer (Mongo + in-memory fallback)
- `lib/validators.ts` shared input validation/sanitization helpers
- `models/` Mongoose models

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000/login`

## Environment Variables

Use `.env.local`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/washeros_demo?retryWrites=true&w=majority
NEXT_PUBLIC_APP_NAME=WasherOS Demo
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_1234567890
```

`MONGODB_URI` is optional in demo mode. If not set, app runs on seeded in-memory data.

## Demo Seed Data

Seeded automatically on first use:

- Cars: 3 demo cars
- Invoices: current month invoices (mix of paid/unpaid)
- Service logs: 1 completed entry

## Deploy on Vercel

1. Push this project to GitHub.
2. In Vercel, import the repository.
3. Framework preset: `Next.js`.
4. Add environment variables from `.env.example`.
5. Deploy.

### Vercel Notes

- For MongoDB mode, set `MONGODB_URI` in Vercel Project Settings.
- For Razorpay popup, use a test key as `NEXT_PUBLIC_RAZORPAY_KEY`.
- PWA install prompt appears on supported mobile browsers.

## Next extensions after demo

- Add role-based auth and OTP provider integration
- Add invoice reminders (SMS/WhatsApp)
- Add customer portal with payment history
- Introduce background jobs for monthly invoice generation
- Add analytics dashboards (month-over-month trends)
# WasherOS
