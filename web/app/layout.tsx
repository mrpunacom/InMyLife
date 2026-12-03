import type { Metadata } from 'next';
import { Libre_Caslon_Text, Source_Serif_4, Caveat } from 'next/font/google';
import './globals.css';

const caslon = Libre_Caslon_Text({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--font-title' });
const serif = Source_Serif_4({ subsets: ['latin'], variable: '--font-body' });
const hand = Caveat({ subsets: ['latin'], weight: '600', variable: '--font-hand' });

export const metadata: Metadata = { title: 'In My Life', description: 'The stories I want you to know.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NZ" className={`${caslon.variable} ${serif.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
