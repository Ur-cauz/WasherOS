# WasherOS

A demo for people who wash cars in housing societies. The washer sees which cars are left today, the owner sees who has paid, and the society gets its invoices.

**[Try it here](https://washer-os.vercel.app)**: pick a role and type any 10 digits. Every customer in it is made up.

![Cars left today, the invoices and the money collected](docs/screens.png)

The **washer** ticks off cars as they're done. The **owner** adds cars, prints a QR code for each one and makes the monthly invoices. The **society** opens its invoices and pays them.

## It's a demo, so

- there's no real sign-in, and anyone can pick any role. Fix that before you put real customers in it.
- the scanner is a button that fills in a sample car. The QR codes themselves are real, though.
- "Pay" only marks an invoice as paid, unless you add a Razorpay **test** key. Live keys are ignored, because the server doesn't verify payments yet.

## Running it

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`. You need Node.js 20.9 or newer, but no database: everything sits in memory and resets when you restart. If you want it to stick, copy `.env.example` to `.env.local` and point it at a MongoDB.

`npm test` builds the app and checks the roles, invoices and washes. It's written in TypeScript with Next.js.
