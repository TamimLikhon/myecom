import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import { NextAuthProvider } from './Providers';
import { CompareProvider } from '@/components/CompareProvider';
import ComparisonBar from '@/components/comparison/ComparisonBar';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const geistSans = Geist({
  variable: '--font-open-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-open-mono',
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
          <CompareProvider>
            <Navbar />
            <div className='min-h-screen h-full w-full pb-16'>
              {children}
            </div>
            <ComparisonBar />
          </CompareProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
