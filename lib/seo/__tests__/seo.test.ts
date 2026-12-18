import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_ALGORITHMS, CURRICULUM_UNITS, getAlgorithmBySlug } from '@/lib/algorithms/registry';
import {
  ALL_EXPLICIT_BOTS,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsConfig,
  buildRssFeedXml,
  buildSitemapEntries,
  STATIC_INDEXABLE_ROUTES,
} from '../discovery';
import { GLOSSARY_ENTRIES, getGlossaryById } from '../glossary';
import {
  buildAlgorithmMetadata,
  buildRobotsDirective,
  buildRootMetadata,
  buildUnitMetadata,
} from '../metadata';
import { absoluteUrl, DEFAULT_GOOGLE_VERIFICATION, PRODUCTION_URL } from '../siteConfig';
import { getAlgorithmReferenceMeta } from '../standards';
import {
  buildAlgorithmStructuredData,
  buildCatalogStructuredData,
  buildGlossaryStructuredData,
  buildHomeStructuredData,
  buildUnitStructuredData,
} from '../structuredData';

test('site config resolves canonical production URL and Google verification token', () => {
  assert.equal(PRODUCTION_URL, 'https://cryptlens.vercel.app');
  assert.equal(absoluteUrl('/'), 'https://cryptlens.vercel.app/');
  assert.equal(absoluteUrl('/algorithms/aes'), 'https://cryptlens.vercel.app/algorithms/aes');
  assert.equal(
    DEFAULT_GOOGLE_VERIFICATION,
    'IxhpEchCtN13IET3Rco_2tzGFES6y4ta28iAQgLYIxU'
  );
});

test('nothing blocks indexing in production or default builds while explicit browser and LLM bots are allowed', () => {
  const originalVercelEnv = process.env.VERCEL_ENV;
  try {
    delete process.env.VERCEL_ENV;
    const defaultRobots = buildRobotsDirective(false) as { index?: boolean; follow?: boolean };
    assert.equal(defaultRobots.index, true);
    assert.equal(defaultRobots.follow, true);

    const robotsConfig = buildRobotsConfig();
    assert.ok(Array.isArray(robotsConfig.rules));
    const rules = robotsConfig.rules as { userAgent?: string | string[]; allow?: string; disallow?: string }[];
    assert.equal(rules[0].userAgent, '*');
    assert.equal(rules[0].allow, '/');
    assert.equal(rules[0].disallow, undefined);

    const coveredAgents = new Set<string>();
    for (const rule of rules) {
      assert.equal(rule.allow, '/');
      assert.equal(rule.disallow, undefined);
      const agents = Array.isArray(rule.userAgent) ? rule.userAgent : rule.userAgent ? [rule.userAgent] : [];
      for (const agent of agents) {
        coveredAgents.add(agent);
      }
    }

    for (const requiredBot of [
      'Googlebot',
      'Bingbot',
      'Bravebot',
      'DuckDuckBot',
      'Applebot',
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'PerplexityBot',
      'Google-Extended',
      'CCBot',
      'ia_archiver',
    ]) {
      assert.ok(coveredAgents.has(requiredBot), `Missing crawler user-agent: ${requiredBot}`);
    }
    assert.ok(ALL_EXPLICIT_BOTS.length >= 50);

    process.env.VERCEL_ENV = 'preview';
    const previewRobots = buildRobotsDirective(false) as { index?: boolean };
    assert.equal(previewRobots.index, false);
    const previewConfig = buildRobotsConfig();
    assert.equal((previewConfig.rules as { disallow?: string }[])[0].disallow, '/');
  } finally {
    if (originalVercelEnv === undefined) {
      delete process.env.VERCEL_ENV;
    } else {
      process.env.VERCEL_ENV = originalVercelEnv;
    }
  }
});

test('metadata covers root, verification tag, units, and all 56 algorithms with valid canonicals', () => {
  const originalVercelEnv = process.env.VERCEL_ENV;
  try {
    delete process.env.VERCEL_ENV;
    const root = buildRootMetadata();
    assert.equal(root.metadataBase?.toString(), 'https://cryptlens.vercel.app/');
    assert.equal(root.alternates?.canonical, 'https://cryptlens.vercel.app/');
    assert.equal(root.verification?.google, 'IxhpEchCtN13IET3Rco_2tzGFES6y4ta28iAQgLYIxU');
    assert.ok(root.openGraph);
    assert.ok(root.twitter);

    for (const unit of CURRICULUM_UNITS) {
      const unitMeta = buildUnitMetadata(
        unit,
        ALL_ALGORITHMS.filter((a) => a.unitId === unit.id).length
      );
      assert.equal(unitMeta.alternates?.canonical, `https://cryptlens.vercel.app/units/${unit.id}`);
      assert.equal((unitMeta.robots as { index?: boolean }).index, true);
    }

    for (const alg of ALL_ALGORITHMS) {
      const meta = buildAlgorithmMetadata(alg);
      assert.ok(typeof meta.title === 'string' && meta.title.includes(alg.name));
      assert.ok(typeof meta.description === 'string' && meta.description.length >= 40);
      assert.equal(
        meta.alternates?.canonical,
        `https://cryptlens.vercel.app/algorithms/${alg.slug}`
      );
      assert.equal((meta.robots as { index?: boolean }).index, true);
    }
  } finally {
    if (originalVercelEnv !== undefined) {
      process.env.VERCEL_ENV = originalVercelEnv;
    }
  }
});

test('sitemap contains every canonical indexable URL cleanly with no query strings or duplicates', () => {
  const entries = buildSitemapEntries();
  const expectedCount =
    STATIC_INDEXABLE_ROUTES.length + CURRICULUM_UNITS.length + ALL_ALGORITHMS.length;
  assert.equal(entries.length, expectedCount);

  const seen = new Set<string>();
  for (const entry of entries) {
    assert.ok(entry.url.startsWith('https://cryptlens.vercel.app/'));
    assert.ok(!entry.url.includes('?'), `Unexpected query param in sitemap URL: ${entry.url}`);
    assert.ok(!seen.has(entry.url), `Duplicate sitemap URL: ${entry.url}`);
    seen.add(entry.url);
    assert.ok(typeof entry.lastModified === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.lastModified));
  }
});

test('RSS feed generates well-formed escaped XML and includes ALL pages, units, and 56 algorithms', () => {
  const xml = buildRssFeedXml();
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<rss version="2.0"'));
  assert.ok(xml.includes('https://cryptlens.vercel.app/feed.xml'));
  assert.ok(!xml.includes('undefined'));

  const strippedEntities = xml.replace(/&(amp|lt|gt|quot|apos);/g, '');
  assert.equal(strippedEntities.includes('&'), false, 'Unescaped ampersand detected in RSS XML');

  for (const route of STATIC_INDEXABLE_ROUTES) {
    assert.ok(xml.includes(`<link>${absoluteUrl(route.path)}</link>`), `Missing ${route.path} in RSS`);
  }
  for (const unit of CURRICULUM_UNITS) {
    assert.ok(xml.includes(`<link>${absoluteUrl(`/units/${unit.id}`)}</link>`), `Missing ${unit.id} in RSS`);
  }
  for (const alg of ALL_ALGORITHMS) {
    assert.ok(
      xml.includes(`<link>${absoluteUrl(`/algorithms/${alg.slug}`)}</link>`),
      `Missing ${alg.slug} in RSS`
    );
  }
});

test('llms.txt and llms-full.txt accurately reflect all 56 algorithms and glossary terms', () => {
  const llms = buildLlmsTxt();
  const llmsFull = buildLlmsFullTxt();

  assert.ok(llms.startsWith('# CryptLens'));
  assert.ok(llms.includes(`${ALL_ALGORITHMS.length} cryptography`));
  assert.ok(llms.includes('https://cryptlens.vercel.app/llms-full.txt'));

  for (const alg of ALL_ALGORITHMS) {
    const url = `https://cryptlens.vercel.app/algorithms/${alg.slug}`;
    assert.ok(llms.includes(url), `Missing ${alg.slug} from llms.txt`);
    assert.ok(llmsFull.includes(url), `Missing ${alg.slug} from llms-full.txt`);
  }
  for (const term of GLOSSARY_ENTRIES) {
    assert.ok(
      llmsFull.includes(`https://cryptlens.vercel.app/glossary#${term.id}`),
      `Missing glossary term ${term.id} from llms-full.txt`
    );
  }
});

test('JSON-LD payloads serialize cleanly without fabricated rating/review/course claims', () => {
  const payloads = [
    ...buildHomeStructuredData(ALL_ALGORITHMS.length, CURRICULUM_UNITS),
    ...buildCatalogStructuredData(ALL_ALGORITHMS, CURRICULUM_UNITS),
    ...buildUnitStructuredData(
      CURRICULUM_UNITS[0],
      ALL_ALGORITHMS.filter((a) => a.unitId === 'unit-1')
    ),
    ...buildAlgorithmStructuredData(ALL_ALGORITHMS[0], 5),
    ...buildGlossaryStructuredData(GLOSSARY_ENTRIES),
  ];

  for (const obj of payloads) {
    const json = JSON.stringify(obj);
    const parsed = JSON.parse(json) as { '@context'?: string; '@type'?: string };
    assert.equal(parsed['@context'], 'https://schema.org');
    assert.ok(parsed['@type']);
    assert.equal(json.includes('aggregateRating'), false);
    assert.equal(json.includes('Review'), false);
  }
});

test('all prerequisite, related, and glossary cross-references resolve cleanly', () => {
  for (const alg of ALL_ALGORITHMS) {
    const meta = getAlgorithmReferenceMeta(alg.slug, alg.unitId);
    assert.ok(meta.standards.length > 0, `Missing standard references for ${alg.slug}`);
    for (const pre of meta.prerequisites) {
      assert.ok(getAlgorithmBySlug(pre), `Broken prerequisite slug "${pre}" on ${alg.slug}`);
    }
    for (const rel of meta.related) {
      assert.ok(getAlgorithmBySlug(rel), `Broken related slug "${rel}" on ${alg.slug}`);
    }
    for (const termId of meta.glossaryTerms) {
      assert.ok(getGlossaryById(termId), `Broken glossary term "${termId}" on ${alg.slug}`);
    }
  }

  for (const term of GLOSSARY_ENTRIES) {
    for (const slug of term.relatedAlgorithms) {
      assert.ok(
        getAlgorithmBySlug(slug),
        `Broken algorithm link "${slug}" on glossary term ${term.id}`
      );
    }
  }
});
