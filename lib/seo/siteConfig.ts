export const PRODUCTION_URL = 'https://cryptlens.vercel.app';
export const DEFAULT_GOOGLE_VERIFICATION = 'IxhpEchCtN13IET3Rco_2tzGFES6y4ta28iAQgLYIxU';

/**
 * Resolves the canonical site origin.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit && /^https?:\/\//i.test(explicit)) {
    return explicit.replace(/\/+$/, '');
  }
  return PRODUCTION_URL;
}

/**
 * Only non-production preview branches explicitly marked by Vercel or app env
 * are flagged as preview deployments. Production and default builds stay indexable.
 */
export function isPreviewDeployment(): boolean {
  return (
    process.env.VERCEL_ENV === 'preview' ||
    process.env.NEXT_PUBLIC_APP_ENV === 'preview'
  );
}

/**
 * Stable editorial milestone dates (YYYY-MM-DD).
 */
export const EDITORIAL_DATES = {
  platformLaunch: '2026-03-01',
  curriculumVerified: '2026-04-10',
  seoArchitectureUpdated: '2026-12-16',
} as const;

export const SITE_CONFIG = {
  name: 'CryptLens',
  tagline: 'Interactive Information Security Algorithm Observatory',
  description:
    'Interactive step-by-step observatory for 56 Information Security algorithms across classical ciphers, block ciphers, number theory, hash functions, digital signatures, and security protocols.',
  url: PRODUCTION_URL,
  locale: 'en_US',
  language: 'en',
  themeColor: '#0f3d33',
  backgroundColor: '#fafaf7',
  keywords: [
    'information security visualizer',
    'cryptography algorithm visualization',
    'AES MixColumns step by step',
    'DES Feistel network visualizer',
    'RSA algorithm step by step',
    'SHA-256 compression visualizer',
    'Caesar cipher Playfair Hill cipher',
    'TLS SSL handshake X.509 visualizer',
  ],
  googleVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || DEFAULT_GOOGLE_VERIFICATION,
  bingVerification: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined,
} as const;

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path || path === '/') return `${base}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}
