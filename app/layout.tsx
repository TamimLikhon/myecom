import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import { NextAuthProvider } from './Providers';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Ecomore | Everyday Products, Better Finds',
  description: 'Shop curated products, trending deals, and everyday essentials at Ecomore.',
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? 'http://localhost:3000'),
  openGraph: {
    title: 'Ecomore',
    description: 'Curated products, fresh arrivals, and smart deals for everyday shopping.',
    url: process.env.NEXTAUTH_URL ?? 'http://localhost:3000',
    siteName: 'Ecomore',
    images: [
      {
        url: '/home.jpg',
        width: 1920,
        height: 1080,
        alt: 'Ecomore storefront products',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang='en'>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <NextAuthProvider>
          <div className='mx-auto max-w-full bg-[#f6f7f4] text-slate-950'>
            <Navbar />
            <div className='min-h-screen h-full w-full'>
              {children}
            </div>
          </div>
        </NextAuthProvider>
      </body>
    </html>
  );
}
