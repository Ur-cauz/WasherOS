import type { Metadata, Viewport } from 'next';
import './globals.css';
import { PwaRegister } from '@/components/PwaRegister';

export const metadata: Metadata = {
  title: 'WasherOS demo',
  description: 'A demo app for looking after a car washing round.',
  manifest: '/manifest.json',
  icons: { icon: '/sticker.svg', apple: '/icon-192.png' }
};

export const viewport: Viewport = { themeColor: '#04202c' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
