import type { Metadata } from 'next';
import { Young_Serif, Literata, Gochi_Hand } from 'next/font/google';
import './globals.css';

const title = Young_Serif({ subsets: ['latin'], weight: '400', variable: '--font-title' });
const body = Literata({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-body' });
const hand = Gochi_Hand({ subsets: ['latin'], weight: '400', variable: '--font-hand' });

export const metadata: Metadata = { title: 'In My Life', description: 'The stories I want you to know.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NZ" className={`${title.variable} ${body.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
