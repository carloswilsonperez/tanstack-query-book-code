import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'My Reading Library — Next.js App Router',
  description:
    'Companion Next.js App Router app for TanStack Query, One Step at a Time.',
};

export default function RootLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <Providers>
          <header className="border-b border-slate-200 bg-white px-6 py-4">
            <nav className="mx-auto flex max-w-5xl items-center justify-between">
              <Link href="/" className="text-lg font-bold text-teal-800">
                My Reading Library
              </Link>
              <div className="flex gap-4 text-sm font-medium text-slate-700">
                <Link href="/" className="hover:text-teal-800">
                  Catalog
                </Link>
                <Link href="/search" className="hover:text-teal-800">
                  Interactive Search
                </Link>
              </div>
            </nav>
          </header>
          <main className="mx-auto max-w-5xl p-6">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
