import { AlgorithmSpec } from '@/lib/algorithms/types';
import { UnitDefinition } from '@/lib/algorithms/registry';
import { GlossaryEntry } from './glossary';
import { absoluteUrl, EDITORIAL_DATES, SITE_CONFIG } from './siteConfig';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildHomeStructuredData(totalAlgorithms: number, units: UnitDefinition[]) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_CONFIG.name,
      alternateName: SITE_CONFIG.tagline,
      url: absoluteUrl('/'),
      inLanguage: 'en',
      description: SITE_CONFIG.description,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: SITE_CONFIG.name,
      url: absoluteUrl('/'),
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires a modern web browser with JavaScript enabled for interactive step playback.',
      isAccessibleForFree: true,
      inLanguage: 'en',
      description: `Interactive Information Security learning observatory with step-by-step visualizations for ${totalAlgorithms} cryptography and network security algorithms across ${units.length} university units.`,
      featureList: units.map((u) => `${u.title}: ${u.categories.join(', ')}`),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ];
}

export function buildCatalogStructuredData(algorithms: AlgorithmSpec[], units: UnitDefinition[]) {
  return [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Algorithm Curriculum', path: '/algorithms' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Information Security Algorithm Curriculum',
      url: absoluteUrl('/algorithms'),
      inLanguage: 'en',
      description: `Complete catalog of ${algorithms.length} interactive Information Security and Cryptography algorithm visualizers organized into ${units.length} university curriculum units.`,
      mainEntity: {
        '@type': 'ItemList',
        name: 'CryptLens 56-Algorithm Syllabus',
        numberOfItems: algorithms.length,
        itemListElement: algorithms.map((alg, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: alg.name,
          url: absoluteUrl(`/algorithms/${alg.slug}`),
        })),
      },
    },
  ];
}

export function buildUnitStructuredData(unit: UnitDefinition, unitAlgorithms: AlgorithmSpec[]) {
  return [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Curriculum', path: '/algorithms' },
      { name: unit.shortTitle, path: `/units/${unit.id}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: unit.title,
      url: absoluteUrl(`/units/${unit.id}`),
      inLanguage: 'en',
      description: unit.summary,
      mainEntity: {
        '@type': 'ItemList',
        name: `${unit.title} Modules`,
        numberOfItems: unitAlgorithms.length,
        itemListElement: unitAlgorithms.map((alg, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: alg.name,
          url: absoluteUrl(`/algorithms/${alg.slug}`),
        })),
      },
    },
  ];
}

export function buildAlgorithmStructuredData(spec: AlgorithmSpec, stepCount: number) {
  const url = absoluteUrl(`/algorithms/${spec.slug}`);
  return [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Curriculum', path: '/algorithms' },
      { name: spec.unitTitle.split(':')[0], path: `/units/${spec.unitId}` },
      { name: spec.name, path: `/algorithms/${spec.slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: `${spec.name} Interactive Visualizer`,
      headline: `${spec.name} Step-by-Step Visualization`,
      description: spec.purpose,
      url,
      inLanguage: 'en',
      isAccessibleForFree: true,
      learningResourceType: 'Interactive Simulation',
      educationalLevel: 'University Undergraduate',
      educationalUse: ['Self-study', 'Lecture demonstration', 'Algorithm state inspection'],
      about: {
        '@type': 'Thing',
        name: spec.category,
      },
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_CONFIG.name,
        url: absoluteUrl('/'),
      },
      dateModified: EDITORIAL_DATES.curriculumVerified,
      text: spec.supporting.theory,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: `${spec.name}: Algorithm Mechanics, Pseudocode, and Security Notes`,
      description: spec.purpose,
      url,
      inLanguage: 'en',
      dateModified: EDITORIAL_DATES.curriculumVerified,
      proficiencyLevel: 'Beginner to Intermediate Computer Science',
      dependencies: `Browser interactive stage (${stepCount} default trace steps)`,
      publisher: {
        '@type': 'Organization',
        name: SITE_CONFIG.name,
        url: absoluteUrl('/'),
      },
    },
  ];
}

export function buildGlossaryStructuredData(entries: GlossaryEntry[]) {
  return [
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Cryptography Glossary', path: '/glossary' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: 'CryptLens Information Security & Cryptography Glossary',
      url: absoluteUrl('/glossary'),
      inLanguage: 'en',
      description:
        'Core cryptography, block cipher, number theory, hashing, and network security terms linked to interactive visualizations.',
      hasDefinedTerm: entries.map((entry) => ({
        '@type': 'DefinedTerm',
        name: entry.term,
        description: entry.shortDefinition,
        url: absoluteUrl(`/glossary#${entry.id}`),
      })),
    },
  ];
}
