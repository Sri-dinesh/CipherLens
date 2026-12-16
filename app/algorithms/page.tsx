import type { Metadata } from 'next';
import Link from 'next/link';
import { AlgorithmBrowser } from '@/components/catalog/AlgorithmBrowser';
import { JsonLd } from '@/components/seo/JsonLd';
import { ALL_ALGORITHMS, CURRICULUM_UNITS } from '@/lib/algorithms/registry';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildCatalogStructuredData } from '@/lib/seo/structuredData';

export const metadata: Metadata = buildPageMetadata({
  title: 'Curriculum Catalog (56 Interactive Algorithms)',
  description:
    'Browse, search, and filter all 56 Information Security and Cryptography visualizations organized across 5 university curriculum units.',
  canonicalPath: '/algorithms',
  noIndex: false,
  keywords: [
    'cryptography algorithm catalog',
    'information security curriculum',
    'classical ciphers list',
    'AES DES RSA SHA TLS catalog',
  ],
});

export default async function AlgorithmsPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; view?: string; q?: string }>;
}) {
  const sp = await searchParams;

  return (
    <>
      <JsonLd data={buildCatalogStructuredData(ALL_ALGORITHMS, CURRICULUM_UNITS)} />
      <AlgorithmBrowser
        initialUnit={sp.unit}
        initialView={sp.view}
        initialQuery={sp.q}
      />

      <section
        aria-labelledby="unit-pages-heading"
        className="mx-auto max-w-[1380px] border-t border-stone-200 px-4 py-10 sm:px-6 lg:px-8 dark:border-zinc-800"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="unit-pages-heading"
            className="font-display text-lg font-semibold text-[#0f2922] dark:text-zinc-100"
          >
            Canonical Unit Guides &amp; Reference Pages
          </h2>
          <Link
            href="/glossary"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Browse Cryptography Glossary
          </Link>
        </div>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CURRICULUM_UNITS.map((unit) => {
            const count = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id).length;
            return (
              <li
                key={unit.id}
                className="rounded-lg border border-stone-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="font-mono text-[11px] font-semibold text-[#8a5d19] dark:text-[#d9a452]">
                  {unit.shortTitle} · {count} modules
                </div>
                <Link
                  href={`/units/${unit.id}`}
                  className="mt-1 block text-xs font-semibold text-[#0f2922] hover:text-[#0f3d33] hover:underline underline-offset-4 dark:text-zinc-100 dark:hover:text-[#d9a452]"
                >
                  {unit.title.replace(`${unit.shortTitle}: `, '')}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
