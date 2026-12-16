import type { Metadata } from 'next';
import { AlgorithmSpec } from '@/lib/algorithms/types';
import { UnitDefinition } from '@/lib/algorithms/registry';
import { absoluteUrl, getSiteUrl, isPreviewDeployment, SITE_CONFIG } from './siteConfig';

export interface BuildMetadataOptions {
  title: string;
  description: string;
  canonicalPath: string;
  noIndex?: boolean;
  ogImagePath?: string;
  ogType?: 'website' | 'article';
  keywords?: string[];
}

export function buildRobotsDirective(noIndex?: boolean): Metadata['robots'] {
  if (noIndex || isPreviewDeployment()) {
    return {
      index: false,
      follow: true,
      googleBot: {
        index: false,
        follow: true,
      },
    };
  }
  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  };
}

export function buildPageMetadata(opts: BuildMetadataOptions): Metadata {
  const canonicalUrl = absoluteUrl(opts.canonicalPath);
  const ogImage = absoluteUrl(opts.ogImagePath ?? '/opengraph-image');

  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: buildRobotsDirective(opts.noIndex),
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: SITE_CONFIG.locale,
      type: opts.ogType ?? 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: opts.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: opts.title,
      description: opts.description,
      images: [ogImage],
    },
  };
}

export function buildRootMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const baseTitle = 'CryptLens — See Information Security Algorithms Step by Step';
  const baseDescription =
    'Interactive step-by-step observatory for 56 Information Security algorithms: Caesar, Playfair, AES, DES, RSA, SHA-256, digital signatures, certificates, and TLS.';

  const verification: Metadata['verification'] = {
    google: SITE_CONFIG.googleVerification,
  };
  if (SITE_CONFIG.bingVerification) {
    verification.other = {
      'msvalidate.01': SITE_CONFIG.bingVerification,
    };
  }

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: baseTitle,
      template: '%s | CryptLens',
    },
    description: baseDescription,
    applicationName: SITE_CONFIG.name,
    keywords: [...SITE_CONFIG.keywords],
    alternates: {
      canonical: `${siteUrl}/`,
      types: {
        'application/rss+xml': `${siteUrl}/feed.xml`,
      },
    },
    robots: buildRobotsDirective(false),
    verification,
    openGraph: {
      title: baseTitle,
      description:
        'Run, pause, rewind, and inspect 56 Information Security algorithms across five university curriculum units directly in your browser.',
      url: `${siteUrl}/`,
      siteName: SITE_CONFIG.name,
      locale: SITE_CONFIG.locale,
      type: 'website',
      images: [
        {
          url: `${siteUrl}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: 'CryptLens — Interactive Information Security Algorithm Observatory',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: baseTitle,
      description:
        'Explore classical ciphers, AES, RSA, SHA, digital signatures, and security protocols through interactive step-by-step visualizations.',
      images: [`${siteUrl}/opengraph-image`],
    },
  };
}

export function buildAlgorithmMetadata(spec: AlgorithmSpec): Metadata {
  const cleanTitle = `${spec.name} Visualizer — Step-by-Step Interactive Walkthrough`;
  const rawDescription = `${spec.purpose} Explore inputs, round transformations, state variables, and worked steps for ${spec.name} in ${spec.unitTitle}.`;
  const description =
    rawDescription.length > 165 ? `${rawDescription.slice(0, 162).trimEnd()}...` : rawDescription;

  return buildPageMetadata({
    title: cleanTitle,
    description,
    canonicalPath: `/algorithms/${spec.slug}`,
    ogImagePath: `/algorithms/${spec.slug}/opengraph-image`,
    ogType: 'article',
    keywords: [
      spec.name,
      `${spec.name} visualizer`,
      `${spec.name} step by step`,
      spec.category,
      'Information Security visualization',
    ],
  });
}

export function buildUnitMetadata(unit: UnitDefinition, count: number): Metadata {
  const shortHeading = unit.title.replace(`${unit.shortTitle}: `, '');
  return buildPageMetadata({
    title: `${unit.shortTitle}: ${shortHeading} (${count} Visualizers)`,
    description: `${unit.summary} Browse all ${count} interactive ${unit.shortTitle} visualizers across ${unit.categories.join(', ')} on CryptLens.`,
    canonicalPath: `/units/${unit.id}`,
    keywords: [unit.shortTitle, shortHeading, ...unit.categories, 'Cryptography syllabus'],
  });
}
