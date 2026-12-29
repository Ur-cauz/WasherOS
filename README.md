# WasherOS

A demo app for someone who washes cars in housing blocks: which cars still need washing today, who has paid, and what is still to come.

**[Try the demo](https://washer-os.vercel.app)**. Pick a role and enter any 10 digits. All customers are invented.

![Three screens on a phone: cars left today, invoices, and money collected](docs/screens.png)

## Three roles

| Role | What they do |
|---|---|
| Washer | Sees how many cars are left today and marks them as washed |
| Owner | Adds cars, prints their QR codes, makes the monthly invoices and follows the money |
| Housing society | Sees and pays the invoices |

## What is real and what is not

- **Sign-in is pretend.** Anyone can pick any role. Add real sign-in before you put real customers in it.
- **Scanning is pretend.** A button fills in a sample car. The QR codes are real and can be printed.
- **Payments are for testing.** Without a Razorpay test key, "Pay" only marks the invoice as paid. Live keys are ignored, because the server does not check payments yet.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No database is needed: the invented customers live in memory and reset when the app restarts. To keep the data in MongoDB, copy `.env.example` to `.env.local` and fill it in.

```bash
npm test   # builds the app, then checks the roles, invoices and washes
```

Built with Next.js and TypeScript.

## Licence

[MIT](LICENSE)
