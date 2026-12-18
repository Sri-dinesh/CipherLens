import type { MetadataRoute } from 'next';
import { ALL_ALGORITHMS, CURRICULUM_UNITS } from '@/lib/algorithms/registry';
import { GLOSSARY_ENTRIES } from './glossary';
import { absoluteUrl, EDITORIAL_DATES, isPreviewDeployment, SITE_CONFIG } from './siteConfig';

export interface StaticEditorialRoute {
  path: string;
  title: string;
  description: string;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
  lastModified: string;
}

export const STATIC_INDEXABLE_ROUTES: StaticEditorialRoute[] = [
  {
    path: '/',
    title: 'CryptLens — Interactive Information Security Algorithm Observatory',
    description: SITE_CONFIG.description,
    changeFrequency: 'weekly',
    priority: 1.0,
    lastModified: EDITORIAL_DATES.seoArchitectureUpdated,
  },
  {
    path: '/algorithms',
    title: 'Information Security Algorithm Curriculum (56 Modules)',
    description:
      'Browse all 56 interactive Information Security and Cryptography visualizations organized across 5 university curriculum units.',
    changeFrequency: 'weekly',
    priority: 0.9,
    lastModified: EDITORIAL_DATES.curriculumVerified,
  },
  {
    path: '/glossary',
    title: 'Information Security & Cryptography Glossary',
    description:
      'Clear definitions of ciphers, modes of operation, Feistel networks, GF(2^8), number theory, hashing, and PKI linked to visualizers.',
    changeFrequency: 'monthly',
    priority: 0.85,
    lastModified: EDITORIAL_DATES.seoArchitectureUpdated,
  },
  {
    path: '/methodology',
    title: 'Visualization & Verification Methodology',
    description:
      'How CryptLens computes deterministic step-by-step cryptographic traces using BigInt modular arithmetic and NIST FIPS specifications.',
    changeFrequency: 'monthly',
    priority: 0.75,
    lastModified: EDITORIAL_DATES.seoArchitectureUpdated,
  },
  {
    path: '/sources',
    title: 'Standards References, Editorial Scope & Corrections',
    description:
      'Primary NIST FIPS, SP 800-38A, and IETF RFC specifications referenced by CryptLens along with teaching simplifications and correction workflow.',
    changeFrequency: 'monthly',
    priority: 0.75,
    lastModified: EDITORIAL_DATES.seoArchitectureUpdated,
  },
  {
    path: '/about',
    title: 'About CryptLens',
    description:
      'Learn what CryptLens is built for, who it serves, how local study state works without accounts, and curriculum coverage.',
    changeFrequency: 'monthly',
    priority: 0.7,
    lastModified: EDITORIAL_DATES.seoArchitectureUpdated,
  },
];

export function buildSitemapEntries(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = STATIC_INDEXABLE_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: route.lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const unitEntries: MetadataRoute.Sitemap = CURRICULUM_UNITS.map((unit) => ({
    url: absoluteUrl(`/units/${unit.id}`),
    lastModified: EDITORIAL_DATES.curriculumVerified,
    changeFrequency: 'monthly',
    priority: 0.9,
  }));

  const algorithmEntries: MetadataRoute.Sitemap = ALL_ALGORITHMS.map((alg) => ({
    url: absoluteUrl(`/algorithms/${alg.slug}`),
    lastModified: EDITORIAL_DATES.curriculumVerified,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticEntries, ...unitEntries, ...algorithmEntries];
}

export const SEARCH_AND_BROWSER_BOTS: string[] = [
  'Googlebot',
  'Googlebot-Image',
  'Googlebot-Video',
  'Google-InspectionTool',
  'GoogleOther',
  'Storebot-Google',
  'Bingbot',
  'msnbot',
  'BingPreview',
  'adidxbot',
  'Bravebot',
  'BraveSearchBot',
  'DuckDuckBot',
  'Applebot',
  'EcosiaBot',
  'Qwantify',
  'MojeekBot',
  'KagiBot',
  'StartpageBot',
  'SeznamBot',
  'Yandex',
  'YandexBot',
  'YandexImages',
  'Baiduspider',
  'Sogou web spider',
  'NaverBot',
  'Yeti',
  'Daum',
  'PetalBot',
  'Slurp',
  'Teoma',
  'marginalia-bot',
];

export const AI_AND_LLM_BOTS: string[] = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Google-Extended',
  'ClaudeBot',
  'Claude-Web',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot-Extended',
  'DuckAssistBot',
  'MistralAI-User',
  'cohere-ai',
  'cohere-training-data-crawler',
  'Meta-ExternalAgent',
  'Meta-ExternalFetcher',
  'FacebookBot',
  'GrokBot',
  'xAI-Bot',
  'Amazonbot',
  'YouBot',
  'ExaBot',
  'PhindBot',
  'TavilyBot',
  'AndiBot',
  'LinkupBot',
  'CCBot',
  'Bytespider',
  'TikTokSpider',
  'Diffbot',
  'Timpibot',
  'OMGili',
];

export const SOCIAL_AND_ARCHIVE_BOTS: string[] = [
  'ia_archiver',
  'archive.org_bot',
  'Twitterbot',
  'LinkedInBot',
  'facebookexternalhit',
  'Slackbot',
  'Discordbot',
  'WhatsApp',
  'TelegramBot',
  'redditbot',
];

export const ALL_EXPLICIT_BOTS: string[] = [
  ...SEARCH_AND_BROWSER_BOTS,
  ...AI_AND_LLM_BOTS,
  ...SOCIAL_AND_ARCHIVE_BOTS,
];

export function buildRobotsConfig(): MetadataRoute.Robots {
  const preview = isPreviewDeployment();
  const sitemapUrl = absoluteUrl('/sitemap.xml');

  if (preview) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
      sitemap: sitemapUrl,
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
      {
        userAgent: SEARCH_AND_BROWSER_BOTS,
        allow: '/',
      },
      {
        userAgent: AI_AND_LLM_BOTS,
        allow: '/',
      },
      {
        userAgent: SOCIAL_AND_ARCHIVE_BOTS,
        allow: '/',
      },
    ],
    sitemap: sitemapUrl,
    host: SITE_CONFIG.url,
  };
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Includes ALL canonical pages and sub-pages in the RSS 2.0 feed:
 * home, catalog, editorial guides, all 5 unit hubs, and all 56 individual algorithm labs.
 */
export function buildRssFeedXml(): string {
  const siteUrl = absoluteUrl('/');
  const feedUrl = absoluteUrl('/feed.xml');
  const buildDate = new Date(`${EDITORIAL_DATES.seoArchitectureUpdated}T00:00:00.000Z`).toUTCString();

  const staticItems = STATIC_INDEXABLE_ROUTES.map((route) => {
    const link = absoluteUrl(route.path);
    return `    <item>
      <title>${escapeXml(route.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${new Date(`${route.lastModified}T00:00:00.000Z`).toUTCString()}</pubDate>
      <category>Overview</category>
      <description>${escapeXml(route.description)}</description>
    </item>`;
  });

  const unitItems = CURRICULUM_UNITS.map((unit) => {
    const unitAlgorithms = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id);
    const link = absoluteUrl(`/units/${unit.id}`);
    const desc = `${unit.summary} Covers ${unitAlgorithms.length} interactive modules: ${unitAlgorithms.map((a) => a.name).join(', ')}.`;
    return `    <item>
      <title>${escapeXml(`${unit.title} (${unitAlgorithms.length} Interactive Visualizations)`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${new Date(`${EDITORIAL_DATES.curriculumVerified}T00:00:00.000Z`).toUTCString()}</pubDate>
      <category>${escapeXml(unit.shortTitle)}</category>
      <description>${escapeXml(desc)}</description>
    </item>`;
  });

  const algoItems = ALL_ALGORITHMS.map((alg) => {
    const link = absoluteUrl(`/algorithms/${alg.slug}`);
    return `    <item>
      <title>${escapeXml(`${alg.name} — Interactive Step-by-Step Lab`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${new Date(`${EDITORIAL_DATES.curriculumVerified}T00:00:00.000Z`).toUTCString()}</pubDate>
      <category>${escapeXml(alg.category)}</category>
      <description>${escapeXml(`${alg.purpose} ${alg.supporting.securityStatus}`)}</description>
    </item>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE_CONFIG.name} — Complete Curriculum & Algorithm Feed`)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(SITE_CONFIG.description)}</description>
    <language>en-us</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
${[...staticItems, ...unitItems, ...algoItems].join('\n')}
  </channel>
</rss>
`;
}

export function buildLlmsTxt(): string {
  const unitLines = CURRICULUM_UNITS.map((unit) => {
    const unitAlgorithms = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id);
    const algLinks = unitAlgorithms
      .map((a) => `[${a.name}](${absoluteUrl(`/algorithms/${a.slug}`)})`)
      .join(', ');
    return `- [${unit.title}](${absoluteUrl(`/units/${unit.id}`)}) (${unitAlgorithms.length} modules): ${unit.summary}\n  Modules: ${algLinks}`;
  });

  return `# ${SITE_CONFIG.name}

> ${SITE_CONFIG.name} is an interactive Information Security educational platform featuring input-driven, step-by-step visualizations across ${ALL_ALGORITHMS.length} cryptography and network security algorithms in ${CURRICULUM_UNITS.length} university curriculum units.

- Canonical Site: ${absoluteUrl('/')}
- Full Algorithm Syllabus (${ALL_ALGORITHMS.length} modules): ${absoluteUrl('/algorithms')}
- Extended Knowledge Reference: ${absoluteUrl('/llms-full.txt')}
- Sitemap: ${absoluteUrl('/sitemap.xml')}
- RSS Curriculum Feed: ${absoluteUrl('/feed.xml')}

## Core Reference Pages

- [Full Algorithm Catalog](${absoluteUrl('/algorithms')}): Searchable index of all ${ALL_ALGORITHMS.length} interactive algorithm visualizers.
- [Cryptography Glossary](${absoluteUrl('/glossary')}): ${GLOSSARY_ENTRIES.length} foundational Information Security definitions cross-linked to visualizers.
- [Methodology & Verification](${absoluteUrl('/methodology')}): Deterministic step execution model, BigInt precision, and educational cipher sizing notes.
- [Standards Sources & Editorial Approach](${absoluteUrl('/sources')}): Primary NIST FIPS, SP 800-38A, and IETF RFC references and correction guidelines.
- [About CryptLens](${absoluteUrl('/about')}): Target audience, local-only study persistence, and scope.

## Curriculum Units & All 56 Algorithm Visualizers

${unitLines.join('\n\n')}
`;
}

export function buildLlmsFullTxt(): string {
  const unitSections = CURRICULUM_UNITS.map((unit) => {
    const unitAlgorithms = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id);
    const algoLines = unitAlgorithms.map((alg) => {
      const legacy = alg.legacyWarning ? ` Legacy warning: ${alg.legacyWarning}` : '';
      return `### ${alg.name}

- URL: ${absoluteUrl(`/algorithms/${alg.slug}`)}
- Category: ${alg.category}
- Purpose: ${alg.purpose}
- Complexity & State: ${alg.supporting.complexity}
- Security Status: ${alg.supporting.securityStatus}${legacy}`;
    });

    return `## ${unit.title}

Unit URL: ${absoluteUrl(`/units/${unit.id}`)}
Summary: ${unit.summary}
Categories: ${unit.categories.join(', ')}

${algoLines.join('\n\n')}`;
  });

  const glossaryLines = GLOSSARY_ENTRIES.map(
    (g) => `- **${g.term}** (${absoluteUrl(`/glossary#${g.id}`)}): ${g.shortDefinition} ${g.details}`
  );

  return `# ${SITE_CONFIG.name} — Complete Curriculum & Reference Index

> ${SITE_CONFIG.description}

Primary URL: ${absoluteUrl('/')}
Total Algorithms: ${ALL_ALGORITHMS.length}
Curriculum Units: ${CURRICULUM_UNITS.length}
Last Verified: ${EDITORIAL_DATES.curriculumVerified}

---

${unitSections.join('\n\n---\n\n')}

---

## Core Information Security Glossary (${GLOSSARY_ENTRIES.length} Terms)

${glossaryLines.join('\n')}
`;
}
