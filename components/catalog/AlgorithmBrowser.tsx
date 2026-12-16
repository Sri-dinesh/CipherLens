'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';
import { ALL_ALGORITHMS, CURRICULUM_UNITS } from '@/lib/algorithms/registry';
import { UnitId } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  initialUnit?: string;
  initialView?: string;
  initialQuery?: string;
}

export function AlgorithmBrowser({ initialUnit, initialView, initialQuery }: Props) {
  const { state, toggleTheme, toggleBookmark } = useLearning();
  const [query, setQuery] = useState(initialQuery ?? '');
  const [selectedUnit, setSelectedUnit] = useState<UnitId | 'all'>(
    initialUnit && CURRICULUM_UNITS.some((u) => u.id === initialUnit)
      ? (initialUnit as UnitId)
      : 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewFilter, setViewFilter] = useState<'all' | 'completed' | 'bookmarked'>(
    initialView === 'progress' ? 'completed' : 'all'
  );
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});

  const availableCategories = useMemo(() => {
    if (selectedUnit === 'all') {
      return CURRICULUM_UNITS.flatMap((u) => u.categories);
    }
    return CURRICULUM_UNITS.find((u) => u.id === selectedUnit)?.categories ?? [];
  }, [selectedUnit]);

  const filteredAlgorithms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ALGORITHMS.filter((alg) => {
      if (selectedUnit !== 'all' && alg.unitId !== selectedUnit) return false;
      if (selectedCategory !== 'all' && alg.category !== selectedCategory) return false;
      if (viewFilter === 'completed' && !state.completed.includes(alg.slug)) return false;
      if (viewFilter === 'bookmarked' && !state.bookmarks.includes(alg.slug)) return false;
      if (
        q &&
        !alg.name.toLowerCase().includes(q) &&
        !alg.category.toLowerCase().includes(q) &&
        !alg.purpose.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, selectedUnit, selectedCategory, viewFilter, state.completed, state.bookmarks]);

  const completedCount = state.completed.length;

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Information Security Algorithm Curriculum
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{ALL_ALGORITHMS.length} interactive modules</span>
            <span aria-hidden="true">·</span>
            <span>5 university units</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
              {completedCount} of {ALL_ALGORITHMS.length} completed
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {state.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{state.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="catalog-search" className="sr-only">
              Search algorithms by name or topic
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search algorithms (e.g., MixColumns, RSA, SHA-256, TLS)..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter by learning status"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
            >
              {(
                [
                  { id: 'all', label: `All (${ALL_ALGORITHMS.length})` },
                  { id: 'bookmarked', label: `Bookmarked (${state.bookmarks.length})` },
                  { id: 'completed', label: `Completed (${state.completed.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewFilter(tab.id)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                    viewFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unit Filter Tabs & Category Dropdown */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter by curriculum unit"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedUnit('all');
                setSelectedCategory('all');
              }}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                selectedUnit === 'all'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              All Units
            </button>
            {CURRICULUM_UNITS.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => {
                  setSelectedUnit(unit.id);
                  setSelectedCategory('all');
                }}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                  selectedUnit === unit.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {unit.shortTitle}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="whitespace-nowrap">Category:</span>
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Empty State */}
      {filteredAlgorithms.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No algorithms match your current search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedUnit('all');
              setSelectedCategory('all');
              setViewFilter('all');
            }}
            className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {CURRICULUM_UNITS.filter((u) => selectedUnit === 'all' || u.id === selectedUnit).map((unit) => {
            const unitAlgs = filteredAlgorithms.filter((a) => a.unitId === unit.id);
            if (unitAlgs.length === 0) return null;
            const unitTotal = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id).length;
            const unitDone = ALL_ALGORITHMS.filter(
              (a) => a.unitId === unit.id && state.completed.includes(a.slug)
            ).length;
            const isCollapsed = !!collapsedUnits[unit.id];

            return (
              <section
                key={unit.id}
                aria-labelledby={`heading-${unit.id}`}
                className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                  <div>
                    <h2
                      id={`heading-${unit.id}`}
                      className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
                    >
                      {unit.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {unit.summary} ·{' '}
                      <span className="font-mono tabular-nums">
                        {unitAlgs.length} shown · {unitDone}/{unitTotal} completed
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-expanded={!isCollapsed}
                    aria-label={isCollapsed ? `Expand ${unit.shortTitle}` : `Collapse ${unit.shortTitle}`}
                    onClick={() =>
                      setCollapsedUnits((prev) => ({ ...prev, [unit.id]: !prev[unit.id] }))
                    }
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronDown
                      className={cn('h-4 w-4 transition-transform', !isCollapsed && 'rotate-180')}
                    />
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {unit.categories.map((cat) => {
                      const catAlgs = unitAlgs.filter((a) => a.category === cat);
                      if (catAlgs.length === 0) return null;

                      return (
                        <div key={cat} className="px-5 py-4">
                          <h3 className="mb-3 text-xs font-semibold text-sky-800 dark:text-sky-400">
                            {cat} · {catAlgs.length}
                          </h3>
                          <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
                            {catAlgs.map((alg) => {
                              const done = state.completed.includes(alg.slug);
                              const bookmarked = state.bookmarks.includes(alg.slug);

                              return (
                                <li
                                  key={alg.slug}
                                  className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <Link
                                        href={`/algorithms/${alg.slug}`}
                                        className="text-sm font-semibold text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                                      >
                                        {alg.name}
                                      </Link>
                                      {done && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          Completed
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                      {alg.purpose}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => toggleBookmark(alg.slug)}
                                      aria-label={
                                        bookmarked
                                          ? `Remove bookmark for ${alg.name}`
                                          : `Bookmark ${alg.name}`
                                      }
                                      aria-pressed={bookmarked}
                                      className={cn(
                                        'inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
                                        bookmarked
                                          ? 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800'
                                      )}
                                    >
                                      <Bookmark className="h-3.5 w-3.5" />
                                    </button>
                                    <Link
                                      href={`/algorithms/${alg.slug}`}
                                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-sky-500 hover:bg-sky-50 hover:text-sky-900 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-sky-950/40"
                                    >
                                      <span>Visualize</span>
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
