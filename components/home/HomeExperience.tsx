'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  Moon,
  Search,
  Sliders,
  Sun,
} from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';
import { ALL_ALGORITHMS, CURRICULUM_UNITS, getAlgorithmBySlug } from '@/lib/algorithms/registry';

export function HomeExperience() {
  const router = useRouter();
  const { state, hydrated, toggleTheme } = useLearning();
  const [searchTerm, setSearchTerm] = useState('');

  const recentAlgs = useMemo(
    () =>
      state.recentlyViewed
        .map((r) => getAlgorithmBySlug(r.slug))
        .filter((a): a is NonNullable<typeof a> => Boolean(a))
        .slice(0, 4),
    [state.recentlyViewed]
  );

  const bookmarkedAlgs = useMemo(
    () =>
      state.bookmarks
        .map((s) => getAlgorithmBySlug(s))
        .filter((a): a is NonNullable<typeof a> => Boolean(a))
        .slice(0, 6),
    [state.bookmarks]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/algorithms?q=${encodeURIComponent(q)}` : '/algorithms');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="grid items-stretch gap-8 border-b border-slate-200 pb-10 lg:grid-cols-12 dark:border-slate-800">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>University Information Security Curriculum · 5 Units · 56 Algorithms</span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {state.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{state.theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>

            <h1
              className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-50"
              style={{ textWrap: 'balance' }}
            >
              Understand cryptography by stepping inside every round and protocol.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Drive real inputs through 56 Information Security algorithms—from Playfair grids,
              DES Feistel S-boxes, and AES MixColumns to Extended Euclid, SHA-256 compression,
              and TLS 1.3 handshakes.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/algorithms/aes"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-sky-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <span>Start Visualizing</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/algorithms"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <span>Browse All 56 Modules</span>
              </Link>
            </div>

            {/* Search Entry Point */}
            <form onSubmit={handleSearchSubmit} className="flex max-w-md gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <label htmlFor="home-search" className="sr-only">
                  Search algorithms
                </label>
                <input
                  id="home-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Jump to algorithm (e.g., Hill, AES, RSA, TLS)..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="h-10 rounded-lg border border-slate-200 bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Find
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Interactive Curriculum Spotlight Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-sky-700 dark:text-sky-400">Featured Interactive Labs</span>
              <span className="font-mono tabular-nums">
                {hydrated ? `${state.completed.length}/${ALL_ALGORITHMS.length} completed` : '56 modules'}
              </span>
            </div>

            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {[
                {
                  slug: 'caesar-cipher',
                  unit: 'Unit 1 · Classical',
                  title: 'Caesar & Classical Ciphers',
                  detail: 'Character mapping, 5×5 Playfair, 2×2 Hill inverse',
                },
                {
                  slug: 'des-round-function',
                  unit: 'Unit 2 · Block Ciphers',
                  title: 'DES Feistel & AES State Matrix',
                  detail: '8 S-boxes, GF(2⁸) MixColumns, 44-word key schedule',
                },
                {
                  slug: 'rsa-algorithm',
                  unit: 'Unit 3 · Public-Key',
                  title: 'Number Theory, RSA & Diffie-Hellman',
                  detail: 'BigInt Extended Euclid, CRT, modular exponentiation',
                },
                {
                  slug: 'sha-256',
                  unit: 'Unit 4 · Integrity',
                  title: 'SHA-256 & Digital Signatures',
                  detail: '64 compression rounds, avalanche test, DSA (r, s)',
                },
                {
                  slug: 'tls-handshake',
                  unit: 'Unit 5 · Protocols',
                  title: 'KDC, X.509, SSL/TLS & PGP',
                  detail: 'Step-by-step message exchanges and key derivation',
                },
              ].map((item) => (
                <li key={item.slug} className="py-3 first:pt-1 last:pb-1">
                  <Link
                    href={`/algorithms/${item.slug}`}
                    className="group flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {item.unit}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{item.detail}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Every visualization runs locally in your browser with validated inputs and exact intermediate states.
          </div>
        </div>
      </section>

      {/* Continue Learning & Bookmarks (only when local progress exists) */}
      {hydrated && (recentAlgs.length > 0 || bookmarkedAlgs.length > 0) && (
        <section className="mt-8 grid gap-6 border-b border-slate-200 pb-8 md:grid-cols-2 dark:border-slate-800">
          {recentAlgs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  <Clock className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <span>Continue Learning</span>
                </h2>
                <Link
                  href="/algorithms"
                  className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
                >
                  View all
                </Link>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentAlgs.map((alg) => (
                  <li key={alg.slug} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={`/algorithms/${alg.slug}`}
                      className="flex items-center justify-between gap-2 text-sm font-medium text-slate-800 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400"
                    >
                      <span>{alg.name}</span>
                      <span className="flex items-center gap-1.5 text-xs text-slate-500">
                        {state.completed.includes(alg.slug) && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                        <span>Resume</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {bookmarkedAlgs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  <Bookmark className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Bookmarked Modules</span>
                </h2>
                <Link
                  href="/algorithms"
                  className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
                >
                  Manage
                </Link>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookmarkedAlgs.map((alg) => (
                  <li key={alg.slug} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={`/algorithms/${alg.slug}`}
                      className="flex items-center justify-between gap-2 text-sm font-medium text-slate-800 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400"
                    >
                      <span>{alg.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Unit-Based Curriculum Browser */}
      <section className="mt-10 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              Browse by Curriculum Unit
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Select any unit to inspect all algorithms, key schedules, mathematical theorems, and security protocols.
            </p>
          </div>
          <Link
            href="/algorithms"
            className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
          >
            Open Full Searchable Curriculum →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM_UNITS.map((unit) => {
            const unitAlgs = ALL_ALGORITHMS.filter((a) => a.unitId === unit.id);
            const doneCount = unitAlgs.filter((a) => state.completed.includes(a.slug)).length;

            return (
              <div
                key={unit.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">{unit.shortTitle}</span>
                    <span className="font-mono tabular-nums">
                      {unitAlgs.length} modules · {hydrated ? `${doneCount} done` : ''}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    {unit.title.replace(`${unit.shortTitle}: `, '')}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {unit.summary}
                  </p>

                  <ul className="mt-3 space-y-1 text-xs">
                    {unitAlgs.slice(0, 4).map((alg) => (
                      <li key={alg.slug}>
                        <Link
                          href={`/algorithms/${alg.slug}`}
                          className="text-slate-700 hover:text-sky-700 hover:underline dark:text-slate-300 dark:hover:text-sky-400"
                        >
                          {alg.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Link
                    href={`/algorithms?unit=${unit.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                  >
                    <span>Explore {unit.shortTitle} ({unitAlgs.length})</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Brief Guide: How Visualization Controls Work */}
      <section
        id="how-it-works"
        className="mt-12 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
            How the Interactive Workspace Controls Work
          </h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: '01. Dynamic Inputs & Presets',
              body: 'Load curated test vectors (like FIPS 197 or Carmichael 561) or enter your own inputs with immediate validation.',
            },
            {
              title: '02. Deterministic Step Timeline',
              body: 'Play, pause, step forward/backward (or use Left/Right/Space keys), jump directly to rounds, and scrub any step.',
            },
            {
              title: '03. Four Levels of Detail',
              body: 'Switch smoothly between Overview, Phase, Operation, and full State Inspector views without losing your current step.',
            },
            {
              title: '04. Local Study Progress',
              body: 'Bookmarks, completed modules, theme preference, and personal study notes stay saved locally in your browser.',
            },
          ].map((card) => (
            <div key={card.title} className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{card.title}</h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{card.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
