'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Bookmark, CheckCircle2, Clock } from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';
import { ALL_ALGORITHMS, getAlgorithmBySlug } from '@/lib/algorithms/registry';

export function ContinueLearningBanner() {
  const { state, hydrated } = useLearning();

  const recentAlgs = useMemo(
    () =>
      state.recentlyViewed
        .map((entry) => getAlgorithmBySlug(entry.slug))
        .filter((alg): alg is NonNullable<typeof alg> => Boolean(alg))
        .slice(0, 3),
    [state.recentlyViewed]
  );

  const bookmarkedAlgs = useMemo(
    () =>
      state.bookmarks
        .map((slug) => getAlgorithmBySlug(slug))
        .filter((alg): alg is NonNullable<typeof alg> => Boolean(alg))
        .slice(0, 3),
    [state.bookmarks]
  );

  if (!hydrated) return null;

  const hasHistory =
    recentAlgs.length > 0 || bookmarkedAlgs.length > 0 || state.completed.length > 0;
  if (!hasHistory) return null;

  const primaryResume = recentAlgs[0] ?? bookmarkedAlgs[0] ?? null;

  return (
    <section
      aria-labelledby="continue-learning-heading"
      className="border-b border-stone-200 bg-[#f5f4ef] py-10 dark:border-zinc-800 dark:bg-[#0e1513]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-lg border border-stone-200 bg-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800 dark:bg-[#111917]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-[#0f3d33] dark:text-[#d9a452]" />
              <span>Saved on this device</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {state.completed.length} of {ALL_ALGORITHMS.length} completed
              </span>
              {state.bookmarks.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {state.bookmarks.length} bookmarked
                  </span>
                </>
              )}
            </div>

            <h2
              id="continue-learning-heading"
              className="font-display text-2xl font-semibold tracking-tight text-[#0f2922] dark:text-zinc-50"
            >
              Continue where you left off
            </h2>

            {primaryResume && (
              <p className="text-sm text-stone-600 dark:text-zinc-300">
                Most recent module:{' '}
                <span className="font-semibold text-[#0f2922] dark:text-zinc-100">
                  {primaryResume.name}
                </span>{' '}
                <span className="text-stone-500 dark:text-zinc-400">
                  ({primaryResume.unitTitle.split(':')[0]} · {primaryResume.category})
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {recentAlgs.length > 1 && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 dark:text-zinc-300">
                {recentAlgs.slice(1).map((alg) => (
                  <Link
                    key={alg.slug}
                    href={`/algorithms/${alg.slug}`}
                    className="inline-flex items-center gap-1 hover:text-[#0f3d33] hover:underline underline-offset-4 dark:hover:text-[#d9a452]"
                  >
                    {state.completed.includes(alg.slug) && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    )}
                    {state.bookmarks.includes(alg.slug) && !state.completed.includes(alg.slug) && (
                      <Bookmark className="h-3.5 w-3.5 text-[#8a5d19] dark:text-[#d9a452]" />
                    )}
                    <span>{alg.name}</span>
                  </Link>
                ))}
              </div>
            )}

            {primaryResume && (
              <Link
                href={`/algorithms/${primaryResume.slug}`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#0f3d33] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0b2e26] whitespace-nowrap shrink-0 dark:bg-[#1b6352] dark:hover:bg-[#227964]"
              >
                <span>Resume {primaryResume.name}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
