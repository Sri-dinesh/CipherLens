import type { Metadata } from 'next';
import { DM_Sans, Fraunces, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { LearningProvider } from '@/components/providers/LearningProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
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
  title: 'CipherLens — See Information Security Algorithms Step by Step',
  description:
    'Interactive step-by-step observatory for 56 Information Security algorithms: Caesar, Playfair, AES, DES, RSA, SHA-256, digital signatures, certificates, and TLS.',
  openGraph: {
    title: 'CipherLens — See Information Security Algorithms Step by Step',
    description:
      'Run, pause, rewind, and inspect 56 Information Security algorithms across five university curriculum units directly in your browser.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CipherLens — See Information Security Algorithms Step by Step',
    description:
      'Explore classical ciphers, AES, RSA, SHA, digital signatures, and security protocols through interactive step-by-step visualizations.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#fafaf7] text-[#11241f] antialiased dark:bg-[#0b1110] dark:text-[#eef2f0]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0f3d33] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <LearningProvider>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </LearningProvider>
      </body>
    </html>
  );
}
