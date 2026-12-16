import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { ALL_ALGORITHMS, CURRICULUM_UNITS } from '@/lib/algorithms/registry';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema } from '@/lib/seo/structuredData';

export const metadata: Metadata = buildPageMetadata({
  title: 'About CryptLens',
  description:
    'Learn how CryptLens helps university students visualize 56 Information Security algorithms step by step in the browser with no sign-up or server tracking.',
  canonicalPath: '/about',
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[920px] px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-[#0f3d33] dark:hover:text-[#d9a452]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#0f2922] dark:text-zinc-200">About</span>
      </nav>

      <article className="mt-4 space-y-10">
        <header className="border-b border-stone-200 pb-8 dark:border-zinc-800">
          <p className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
            Platform overview
          </p>
          <h1
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Built to make cryptographic state transformations visible.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-zinc-300">
            CryptLens is an interactive Information Security observatory designed for university students, instructors, and self-learners studying classical ciphers, modern block ciphers, public-key math, cryptographic hashes, digital signatures, and network security protocols.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Why visualization first
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            Textbook formulas often hide what actually moves inside a round function, substitution table, or protocol handshake. Every one of the {ALL_ALGORITHMS.length} modules on CryptLens executes real deterministic steps from your inputs so you can pause, scrub backward, adjust detail levels between Overview, Phase, Operation, and Inspector, and watch state before/after values side by side with pseudocode.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Five-unit syllabus structure
          </h2>
          <ul className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-zinc-800 dark:border-zinc-800">
            {CURRICULUM_UNITS.map((unit) => {
              const count = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id).length;
              return (
                <li key={unit.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link
                      href={`/units/${unit.id}`}
                      className="text-base font-semibold text-[#0f2922] hover:text-[#0f3d33] hover:underline underline-offset-4 dark:text-zinc-100 dark:hover:text-[#d9a452]"
                    >
                      {unit.title}
                    </Link>
                    <p className="mt-1 text-xs text-stone-600 dark:text-zinc-400">{unit.summary}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-stone-500 tabular-nums dark:text-zinc-400">
                    {count} modules
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Local execution &amp; privacy
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            All cipher computations, modular arithmetic, hash pipelines, and protocol traces run directly in your browser without requiring user accounts or remote computation servers. Bookmarks, completion checks, custom inputs, and personal study notes are stored locally in browser <code className="font-mono text-xs">localStorage</code> and can be cleared at any time from the footer.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Educational safety boundary
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            CryptLens uses readable key sizes and transparent intermediate registers for clarity—such as small primes in RSA and a 32-bit teaching Feistel cipher in block mode demonstrations. Legacy algorithms (Caesar, DES, SHA-1, SSL 3.0) are included strictly for historical and conceptual study and must never be used to protect real secrets or production traffic.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-4 border-t border-stone-200 pt-6 dark:border-zinc-800">
          <Link
            href="/algorithms"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f3d33] px-4 text-xs font-semibold text-white hover:bg-[#0b2e26] dark:bg-[#1b6352] dark:hover:bg-[#227964]"
          >
            <span>Explore all {ALL_ALGORITHMS.length} algorithms</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/methodology"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Read our methodology
          </Link>
          <Link
            href="/sources"
            className="text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
          >
            Review standards &amp; sources
          </Link>
        </div>
      </article>
    </div>
  );
}
