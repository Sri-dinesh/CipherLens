import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { LearningProvider } from '@/components/providers/LearningProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CipherLens — Interactive Information Security Visualizations',
  description:
    'Step-by-step interactive visualizations for 56 Information Security and Cryptography algorithms across Classical Ciphers, Block Ciphers, Number Theory, Hash Functions, and Network Security.',
  openGraph: {
    title: 'CipherLens — Interactive Information Security Visualizations',
    description:
      'Step-by-step interactive visualizations for 56 Information Security and Cryptography algorithms across five university curriculum units.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CipherLens — Interactive Information Security Visualizations',
    description:
      'Step-by-step interactive visualizations for 56 Information Security and Cryptography algorithms.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100"
      >
        <LearningProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </LearningProvider>
      </body>
    </html>
  );
}
