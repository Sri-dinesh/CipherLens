'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

type SpecimenDetail = 'overview' | 'round' | 'operation' | 'inspector';

export function WorkspaceDetailsSection() {
  const [detailLevel, setDetailLevel] = useState<SpecimenDetail>('operation');
  const [sampleExponent, setSampleExponent] = useState<'7' | '6'>('7');

  const isCoprimeError = sampleExponent === '6';

  return (
    <section
      id="how-it-works"
      aria-labelledby="workspace-details-heading"
      className="border-b border-stone-200 py-20 lg:py-24 dark:border-zinc-800"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2.5">
          <div className="text-xs font-medium text-[#8a5d19] dark:text-[#d9a452]">
            Inside the learning environment
          </div>
          <h2
            id="workspace-details-heading"
            className="font-display text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            A workspace designed around your attention.
          </h2>
          <p className="text-base leading-relaxed text-stone-600 dark:text-zinc-300">
            Every algorithm shares one consistent rhythm: enter inputs, step the timeline, read what changed, and keep your notes right in the browser.
          </p>
        </div>

        {/* Asymmetric 12-col Product Specimen Layout */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Specimen 1: Validated Dynamic Inputs (5 cols) */}
          <div className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-[#111917]">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#0f2922] dark:text-zinc-100">
                Dynamic inputs with immediate constraint checks
              </h3>
              <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                Try switching RSA exponent e between a valid coprime (7) and an invalid factor (6) to see inline math validation before execution.
              </p>
            </div>

            <div className="mt-4 space-y-3 rounded-md border border-stone-200 bg-[#fafaf7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
                <span>RSA parameter check (p=11, q=13, φ(n)=120)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSampleExponent('7')}
                  className={cn(
                    'rounded border px-3 py-1.5 font-mono text-xs font-medium transition-colors',
                    sampleExponent === '7'
                      ? 'border-[#0f3d33] bg-[#0f3d33] text-white dark:border-[#1b6352] dark:bg-[#1b6352]'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                  )}
                >
                  e = 7 (Valid)
                </button>
                <button
                  type="button"
                  onClick={() => setSampleExponent('6')}
                  className={cn(
                    'rounded border px-3 py-1.5 font-mono text-xs font-medium transition-colors',
                    sampleExponent === '6'
                      ? 'border-rose-700 bg-rose-700 text-white'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                  )}
                >
                  e = 6 (Test error)
                </button>
              </div>

              {isCoprimeError ? (
                <div className="flex items-start gap-2 rounded border border-rose-300 bg-rose-50 px-2.5 py-2 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>gcd(6, 120) = 6. Public exponent e must be coprime to φ(n) = 120.</span>
                </div>
              ) : (
                <div className="rounded border border-emerald-300 bg-emerald-50/70 px-2.5 py-2 font-mono text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                  gcd(7, 120) = 1 → Inverse private exponent d = 103
                </div>
              )}
            </div>
          </div>

          {/* Specimen 2: Playback & Synchronized Explanation (7 cols) */}
          <div className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-[#111917]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#0f2922] dark:text-zinc-100">
                  Step controls paired with synchronized inspection
                </h3>
                <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                  Switch detail depth at any point without losing your current step index or diagram state.
                </p>
              </div>

              <div
                role="group"
                aria-label="Preview workspace detail level"
                className="flex items-center gap-1 rounded-md bg-stone-100 p-0.5 dark:bg-zinc-900"
              >
                {(['overview', 'round', 'operation', 'inspector'] as SpecimenDetail[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDetailLevel(lvl)}
                    className={cn(
                      'rounded px-2 py-1 text-[11px] font-medium capitalize transition-colors whitespace-nowrap',
                      detailLevel === lvl
                        ? 'bg-white text-[#0f2922] shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                        : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    )}
                  >
                    {lvl === 'round' ? 'Phase' : lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {/* Control Bar Specimen */}
              <div className="rounded-md border border-stone-200 bg-[#fafaf7] p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-stone-500 dark:text-zinc-400">
                  <span>Step 4 of 14</span>
                  <span>Round 1 · SubBytes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-8 items-center gap-1 rounded bg-[#0f3d33] px-2.5 text-xs font-semibold text-white dark:bg-[#1b6352]">
                    <Play className="h-3 w-3" />
                    Play
                  </span>
                  <span className="inline-flex h-8 items-center rounded border border-stone-200 bg-white px-2 text-xs text-stone-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                    <Pause className="h-3 w-3" />
                  </span>
                  <span className="inline-flex h-8 items-center rounded border border-stone-200 bg-white px-2 text-xs text-stone-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </span>
                  <span className="inline-flex h-8 items-center rounded border border-stone-200 bg-white px-2 text-xs text-stone-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-stone-600 dark:text-zinc-400">
                  Keyboard shortcuts (<span className="font-mono">Left</span>,{' '}
                  <span className="font-mono">Right</span>,{' '}
                  <span className="font-mono">Space</span>) work across every module.
                </p>
              </div>

              {/* Before / After Diff Specimen */}
              <div className="rounded-md border border-stone-200 bg-[#fafaf7] p-3 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">
                <div className="mb-2 font-sans text-[11px] font-semibold text-stone-700 dark:text-zinc-200">
                  {detailLevel === 'overview'
                    ? 'High-level flow visible'
                    : detailLevel === 'round'
                      ? 'Phase boundaries shown'
                      : detailLevel === 'operation'
                        ? 'Active S-Box state diff'
                        : 'Full registers & pseudocode line 4'}
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between rounded border border-stone-200 bg-white px-2 py-1 dark:border-zinc-800 dark:bg-zinc-900">
                    <span className="text-stone-500 dark:text-zinc-400">Before</span>
                    <span className="font-semibold text-stone-800 dark:text-zinc-100">0x19</span>
                  </div>
                  {(detailLevel === 'operation' || detailLevel === 'inspector') && (
                    <div className="flex justify-between rounded border border-emerald-200 bg-emerald-50/60 px-2 py-1 dark:border-emerald-900 dark:bg-emerald-950/30">
                      <span className="text-emerald-800 dark:text-emerald-300">After</span>
                      <span className="font-semibold text-emerald-950 dark:text-emerald-100">0xD4</span>
                    </div>
                  )}
                  {detailLevel === 'inspector' && (
                    <div className="flex justify-between rounded border border-stone-200 bg-white px-2 py-1 text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                      <span>Pseudocode</span>
                      <span>state[r][c] = SBOX[x]</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Specimen 3: Browser-local persistence note spanning cleanly below (12 cols) */}
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-stone-200 bg-white px-5 py-4 sm:flex-row sm:items-center lg:col-span-12 dark:border-zinc-800 dark:bg-[#111917]">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-[#0f2922] dark:text-zinc-100">
                Bookmarks, completion markers, and personal study notes stay on your device
              </h3>
              <p className="text-xs text-stone-600 dark:text-zinc-400">
                No account creation or external backend required—custom test inputs and notes are stored locally in browser storage.
              </p>
            </div>
            <Link
              href="/algorithms?view=progress"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:text-[#d9a452]"
            >
              <span>Inspect saved progress</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
