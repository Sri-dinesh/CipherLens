import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { CURRICULUM_UNITS, getAlgorithmBySlug } from '@/lib/algorithms/registry';
import { GLOSSARY_ENTRIES } from '@/lib/seo/glossary';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildGlossaryStructuredData } from '@/lib/seo/structuredData';

export const metadata: Metadata = buildPageMetadata({
  title: 'Information Security & Cryptography Glossary',
  description:
    'Plain-language definitions of symmetric ciphers, modes of operation, Feistel networks, GF(2^8), modular arithmetic, cryptographic hashes, signatures, and PKI.',
  canonicalPath: '/glossary',
  keywords: [
    'cryptography glossary',
    'information security definitions',
    'Feistel network definition',
    'AES GF(2^8) Galois field',
    'Merkle Damgard hash',
    'X.509 certificate PKI',
  ],
});

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={buildGlossaryStructuredData(GLOSSARY_ENTRIES)} />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-[#0f3d33] dark:hover:text-[#d9a452]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#0f2922] dark:text-zinc-200">Glossary</span>
      </nav>

      <header className="mt-4 border-b border-stone-200 pb-8 dark:border-zinc-800">
        <p className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
          Reference · {GLOSSARY_ENTRIES.length} core concepts
        </p>
        <h1
          className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
          style={{ textWrap: 'balance' }}
        >
          Information Security &amp; Cryptography Glossary
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-stone-600 dark:text-zinc-300">
          Concise definitions of the mathematical primitives, cipher structures, and security protocol concepts used across all five curriculum units, linked directly to interactive visualizations.
        </p>
      </header>

      <div className="mt-10 space-y-12">
        {CURRICULUM_UNITS.map((unit) => {
          const entries = GLOSSARY_ENTRIES.filter((entry) => entry.unitId === unit.id);
          if (entries.length === 0) return null;

          return (
            <section key={unit.id} aria-labelledby={`glossary-${unit.id}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-stone-200 pb-3 dark:border-zinc-800">
                <h2
                  id={`glossary-${unit.id}`}
                  className="font-display text-2xl font-semibold tracking-tight text-[#0f2922] dark:text-zinc-50"
                >
                  {unit.title}
                </h2>
                <Link
                  href={`/units/${unit.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
                >
                  <span>Browse {unit.shortTitle}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <dl className="mt-4 divide-y divide-stone-200 dark:divide-zinc-800">
                {entries.map((entry) => (
                  <div key={entry.id} id={entry.id} className="scroll-mt-24 py-5">
                    <dt className="text-lg font-semibold text-[#0f2922] dark:text-zinc-100">
                      {entry.term}
                    </dt>
                    <dd className="mt-2 space-y-2 text-sm leading-relaxed text-stone-700 dark:text-zinc-300">
                      <p className="font-medium text-[#0f2922] dark:text-zinc-100">
                        {entry.shortDefinition}
                      </p>
                      <p className="text-stone-600 dark:text-zinc-400">{entry.details}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs">
                        <span className="text-stone-500 dark:text-zinc-500">Visualizers:</span>
                        {entry.relatedAlgorithms.map((slug) => {
                          const alg = getAlgorithmBySlug(slug);
                          if (!alg) return null;
                          return (
                            <Link
                              key={slug}
                              href={`/algorithms/${slug}`}
                              className="font-medium text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
                            >
                              {alg.name}
                            </Link>
                          );
                        })}
                      </div>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
    </div>
  );
}
