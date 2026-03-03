import type { Metadata, Viewport } from 'next';
import './globals.css';
import { APP_NAME } from '@/lib/constants';
import { PwaRegister } from '@/components/PwaRegister';

export const metadata: Metadata = {
  title: APP_NAME,
  description: 'Demo-ready car wash operations PWA',
  manifest: '/manifest.json'
};

export const viewport: Viewport = {
  themeColor: '#0b6dc9'
};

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
