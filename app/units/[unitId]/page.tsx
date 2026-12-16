import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  ALL_ALGORITHMS,
  CURRICULUM_UNITS,
  getAlgorithmsByUnit,
} from '@/lib/algorithms/registry';
import { UnitId } from '@/lib/algorithms/types';
import { buildUnitMetadata } from '@/lib/seo/metadata';
import { buildUnitStructuredData } from '@/lib/seo/structuredData';

export function generateStaticParams() {
  return CURRICULUM_UNITS.map((unit) => ({ unitId: unit.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ unitId: string }>;
}): Promise<Metadata> {
  const { unitId } = await params;
  const unit = CURRICULUM_UNITS.find((u) => u.id === unitId);
  if (!unit) {
    return { title: 'Unit Not Found' };
  }
  const unitAlgs = getAlgorithmsByUnit(unit.id);
  return buildUnitMetadata(unit, unitAlgs.length);
}

export default async function UnitPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  const { unitId } = await params;
  const unitIdx = CURRICULUM_UNITS.findIndex((u) => u.id === unitId);
  const unit = unitIdx >= 0 ? CURRICULUM_UNITS[unitIdx] : undefined;
  if (!unit) {
    notFound();
  }

  const unitAlgorithms = getAlgorithmsByUnit(unit.id as UnitId);
  const prevUnit = unitIdx > 0 ? CURRICULUM_UNITS[unitIdx - 1] : null;
  const nextUnit = unitIdx < CURRICULUM_UNITS.length - 1 ? CURRICULUM_UNITS[unitIdx + 1] : null;
  const cleanTitle = unit.title.replace(`${unit.shortTitle}: `, '');

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={buildUnitStructuredData(unit, unitAlgorithms)} />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-[#0f3d33] dark:hover:text-[#d9a452]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/algorithms" className="hover:text-[#0f3d33] dark:hover:text-[#d9a452]">
          Curriculum
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#0f2922] dark:text-zinc-200">{unit.shortTitle}</span>
      </nav>

      <header className="mt-4 border-b border-stone-200 pb-8 dark:border-zinc-800">
        <div className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
          {unit.shortTitle} · {unitAlgorithms.length} interactive modules · {unit.categories.length} topic groups
        </div>
        <h1
          className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
          style={{ textWrap: 'balance' }}
        >
          {cleanTitle}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-stone-600 dark:text-zinc-300">
          {unit.summary} Every module in {unit.shortTitle} lets you modify inputs, step forward and backward through transformations, and inspect exact state changes alongside pseudocode.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {unitAlgorithms[0] && (
            <Link
              href={`/algorithms/${unitAlgorithms[0].slug}`}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f3d33] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0b2e26] whitespace-nowrap dark:bg-[#1b6352] dark:hover:bg-[#227964]"
            >
              <span>Start with {unitAlgorithms[0].name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <Link
            href="/algorithms"
            className="inline-flex h-10 items-center rounded-md border border-stone-300 bg-white px-4 text-xs font-semibold text-[#0f2922] transition-colors hover:bg-stone-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            View all {ALL_ALGORITHMS.length} algorithms
          </Link>
        </div>
      </header>

      <div className="mt-10 space-y-12">
        {unit.categories.map((category) => {
          const catAlgs = unitAlgorithms.filter((a) => a.category === category);
          if (catAlgs.length === 0) return null;

          return (
            <section key={category} aria-labelledby={`cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
              <div className="flex items-baseline justify-between gap-4 border-b border-stone-200 pb-3 dark:border-zinc-800">
                <h2
                  id={`cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  className="font-display text-2xl font-semibold tracking-tight text-[#0f2922] dark:text-zinc-50"
                >
                  {category}
                </h2>
                <span className="shrink-0 whitespace-nowrap font-mono text-xs text-stone-500 tabular-nums dark:text-zinc-400">
                  {catAlgs.length} {catAlgs.length === 1 ? 'module' : 'modules'}
                </span>
              </div>

              <ul className="mt-4 divide-y divide-stone-200 dark:divide-zinc-800">
                {catAlgs.map((alg) => (
                  <li
                    key={alg.slug}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <h3 className="text-lg font-semibold text-[#0f2922] dark:text-zinc-100">
                          <Link
                            href={`/algorithms/${alg.slug}`}
                            className="hover:text-[#0f3d33] hover:underline underline-offset-4 dark:hover:text-[#d9a452]"
                          >
                            {alg.name}
                          </Link>
                        </h3>
                        <span className="font-mono text-xs text-stone-500 dark:text-zinc-400">
                          {alg.supporting.complexity}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                        {alg.purpose}
                      </p>
                      <p className="text-xs leading-relaxed text-stone-500 dark:text-zinc-400">
                        {alg.supporting.securityStatus}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <Link
                        href={`/algorithms/${alg.slug}`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 text-xs font-semibold text-[#0f2922] transition-colors hover:border-[#0f3d33] hover:bg-stone-50 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-[#d9a452] dark:hover:bg-zinc-800"
                      >
                        <span>Open visualizer</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <nav
        aria-label="Adjacent curriculum units"
        className="mt-12 flex flex-col gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800"
      >
        {prevUnit ? (
          <Link
            href={`/units/${prevUnit.id}`}
            className="inline-flex items-center gap-2 rounded-md border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>Previous: {prevUnit.shortTitle}</span>
          </Link>
        ) : (
          <div />
        )}

        {nextUnit && (
          <Link
            href={`/units/${nextUnit.id}`}
            className="inline-flex items-center justify-end gap-2 rounded-md border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <span>Next: {nextUnit.shortTitle}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        )}
      </nav>
    </div>
  );
}
