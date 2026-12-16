'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';
import { UnitId } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

export interface SyllabusUnitPreview {
  id: UnitId;
  shortTitle: string;
  title: string;
  summary: string;
  categories: string[];
  algorithmCount: number;
  allSlugs: string[];
  representative: {
    slug: string;
    name: string;
    category: string;
  }[];
}

interface Props {
  units: SyllabusUnitPreview[];
}

export function SyllabusDirectory({ units }: Props) {
  const prefersReduced = useReducedMotion();
  const { state, hydrated } = useLearning();
  const [selectedUnitId, setSelectedUnitId] = useState<UnitId>(units[0]?.id ?? 'unit-1');
  const [openMobileId, setOpenMobileId] = useState<UnitId | null>(units[0]?.id ?? 'unit-1');

  const activeUnit = units.find((u) => u.id === selectedUnitId) ?? units[0];
  if (!activeUnit) return null;

  const getCompletedCount = (slugs: string[]) =>
    hydrated ? slugs.filter((slug) => state.completed.includes(slug)).length : 0;

  return (
    <section
      id="units"
      aria-labelledby="syllabus-heading"
      className="border-b border-stone-200 py-20 lg:py-24 dark:border-zinc-800"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="text-xs font-medium text-[#8a5d19] dark:text-[#d9a452]">
              University curriculum · Five units
            </div>
            <h2
              id="syllabus-heading"
              className="font-display text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              One syllabus. A clear place to start.
            </h2>
          </div>

          <Link
            href="/algorithms"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-[#d9a452]"
          >
            <span>Open full catalog (56)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Desktop Editorial Index + Dossier Split */}
        <div className="mt-10 hidden gap-10 lg:grid lg:grid-cols-12 lg:items-start">
          {/* Left: Five Numbered Editorial Rows */}
          <div className="divide-y divide-stone-200 border-y border-stone-200 lg:col-span-6 dark:divide-zinc-800 dark:border-zinc-800">
            {units.map((unit, idx) => {
              const active = unit.id === activeUnit.id;
              const numLabel = String(idx + 1).padStart(2, '0');
              const cleanTitle = unit.title.replace(`${unit.shortTitle}: `, '');
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnitId(unit.id)}
                  onMouseEnter={() => setSelectedUnitId(unit.id)}
                  onFocus={() => setSelectedUnitId(unit.id)}
                  aria-expanded={active}
                  className={cn(
                    'group flex w-full items-start justify-between gap-4 px-3 py-5 text-left transition-colors',
                    active
                      ? 'bg-[#f3f2ec] dark:bg-[#121c19]'
                      : 'hover:bg-[#f7f6f1] dark:hover:bg-zinc-900/40'
                  )}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={cn(
                        'font-mono text-xs font-semibold tabular-nums',
                        active
                          ? 'text-[#0f3d33] dark:text-[#d9a452]'
                          : 'text-stone-400 dark:text-zinc-500'
                      )}
                    >
                      {numLabel}
                    </span>
                    <div>
                      <div className="text-base font-semibold text-[#0f2922] dark:text-zinc-100">
                        {cleanTitle}
                      </div>
                      <div className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                        {unit.summary}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-stone-500 tabular-nums dark:text-zinc-400">
                    {unit.algorithmCount} topics
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Active Unit Preview Dossier */}
          <div className="lg:sticky lg:top-20 lg:col-span-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeUnit.id}
                initial={prefersReduced ? false : { opacity: 0.75, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0.75, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-lg border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111917]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
                  <span className="font-semibold text-[#0f3d33] dark:text-[#d9a452]">
                    {activeUnit.shortTitle}
                  </span>
                  <span className="font-mono tabular-nums">
                    {activeUnit.algorithmCount} algorithms
                    {hydrated
                      ? ` · ${getCompletedCount(activeUnit.allSlugs)} completed`
                      : ''}
                  </span>
                </div>

                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#0f2922] dark:text-zinc-50">
                  {activeUnit.title.replace(`${activeUnit.shortTitle}: `, '')}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                  {activeUnit.summary}
                </p>

                <div className="mt-4 text-xs text-stone-500 dark:text-zinc-400">
                  Topics covered: {activeUnit.categories.join(' · ')}
                </div>

                <div className="mt-5 border-t border-stone-200 pt-4 dark:border-zinc-800">
                  <div className="mb-2.5 text-xs font-medium text-stone-500 dark:text-zinc-400">
                    Representative modules
                  </div>
                  <ul className="divide-y divide-stone-100 dark:divide-zinc-800/80">
                    {activeUnit.representative.map((alg) => (
                      <li key={alg.slug}>
                        <Link
                          href={`/algorithms/${alg.slug}`}
                          className="group flex items-center justify-between gap-3 py-2.5 text-sm font-medium text-[#0f2922] hover:text-[#0f3d33] dark:text-zinc-200 dark:hover:text-[#d9a452]"
                        >
                          <span>{alg.name}</span>
                          <span className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                            <span>{alg.category}</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-stone-200 pt-4 dark:border-zinc-800">
                  <Link
                    href={`/algorithms?unit=${activeUnit.id}`}
                    className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f3d33] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0b2e26] dark:bg-[#1b6352] dark:hover:bg-[#227964]"
                  >
                    <span>
                      Explore {activeUnit.shortTitle} ({activeUnit.algorithmCount} topics)
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile / Tablet Accessible Disclosure Accordion */}
        <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200 lg:hidden dark:divide-zinc-800 dark:border-zinc-800">
          {units.map((unit, idx) => {
            const isOpen = openMobileId === unit.id;
            const numLabel = String(idx + 1).padStart(2, '0');
            const cleanTitle = unit.title.replace(`${unit.shortTitle}: `, '');
            return (
              <div key={unit.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenMobileId(isOpen ? null : unit.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 py-4 text-left"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-[#8a5d19] tabular-nums dark:text-[#d9a452]">
                      {numLabel}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#0f2922] dark:text-zinc-100">
                        {cleanTitle}
                      </div>
                      <div className="text-xs text-stone-500 tabular-nums dark:text-zinc-400">
                        {unit.algorithmCount} topics · {unit.categories.join(' · ')}
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>

                {isOpen && (
                  <div className="pb-5 pl-7 space-y-3">
                    <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-300">
                      {unit.summary}
                    </p>
                    <ul className="space-y-1.5">
                      {unit.representative.map((alg) => (
                        <li key={alg.slug}>
                          <Link
                            href={`/algorithms/${alg.slug}`}
                            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[#0f3d33] hover:underline dark:text-[#d9a452]"
                          >
                            <span>{alg.name}</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div>
                      <Link
                        href={`/algorithms?unit=${unit.id}`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[#0f3d33] px-3.5 text-xs font-semibold text-white dark:bg-[#1b6352]"
                      >
                        <span>Explore {unit.shortTitle}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
