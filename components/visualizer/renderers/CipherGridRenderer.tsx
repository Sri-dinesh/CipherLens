'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { CipherGridVisual, DetailLevel } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: CipherGridVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export default function CipherGridRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.22;
  const activeInput = visual.inputTokens.find((t) => t.state === 'active');
  const activeOutput = visual.outputTokens.find((t) => t.state === 'active');

  return (
    <div className="space-y-5" data-testid="cipher-grid-renderer">
      {/* Active Step Transformation Spotlight */}
      {(activeInput || visual.formula) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 dark:border-sky-800/80 dark:bg-sky-950/35">
          {activeInput && activeOutput ? (
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="rounded border border-sky-600 bg-white px-2 py-1 font-bold text-sky-900 dark:border-sky-400 dark:bg-slate-950 dark:text-sky-100">
                {activeInput.label}
                {activeInput.sub ? ` (${activeInput.sub})` : ''}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span className="rounded bg-white/80 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-900/90 dark:text-slate-200">
                {visual.formula || 'Transform'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="rounded border border-emerald-600 bg-emerald-600 px-2 py-1 font-bold text-white dark:border-emerald-500 dark:bg-emerald-500">
                {activeOutput.label}
                {activeOutput.sub ? ` (${activeOutput.sub})` : ''}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-slate-700 dark:text-slate-200">
              <ArrowRight className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>{visual.formula}</span>
            </div>
          )}
        </div>
      )}

      {/* Input -> Output Token Stream */}
      <div className="space-y-3">
        <div>
          <div className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Input Stream
          </div>
          <div className="flex flex-wrap gap-1.5">
            {visual.inputTokens.map((tok) => (
              <motion.div
                key={tok.id}
                layout={!instantMode}
                transition={{ duration: dur }}
                className={cn(
                  'flex min-w-[2.6rem] flex-col items-center justify-center rounded-lg border px-2 py-1.5 font-mono text-sm transition-colors',
                  tok.state === 'active'
                    ? 'border-sky-600 bg-sky-50 font-semibold text-sky-900 ring-2 ring-sky-200 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-100 dark:ring-sky-900'
                    : tok.state === 'done'
                      ? 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      : 'border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                )}
              >
                <span>{tok.label}</span>
                {tok.sub && detailLevel !== 'overview' && (
                  <span className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {tok.sub}
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Output Stream
          </div>
          <div className="flex flex-wrap gap-1.5">
            {visual.outputTokens.map((tok) => (
              <motion.div
                key={tok.id}
                initial={instantMode ? false : { scale: 0.96, opacity: 0.85 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: dur }}
                className={cn(
                  'flex min-w-[2.6rem] flex-col items-center justify-center rounded-lg border px-2 py-1.5 font-mono text-sm transition-colors',
                  tok.state === 'active'
                    ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900 ring-2 ring-emerald-200 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-100 dark:ring-emerald-900'
                    : tok.state === 'done'
                      ? 'border-emerald-200 bg-emerald-50/40 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-300'
                      : 'border-dashed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600'
                )}
              >
                <span>{tok.label}</span>
                {tok.sub && detailLevel !== 'overview' && (
                  <span className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {tok.sub}
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Operation Matrix / Key Square / Tableau */}
      {visual.grid && detailLevel !== 'overview' && (
        <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {visual.grid.title}
            </div>
            <table className="border-collapse font-mono text-xs tabular-nums">
              {visual.grid.headers && (
                <thead>
                  <tr>
                    {visual.grid.rowHeaders && <th className="p-1.5" />}
                    {visual.grid.headers.map((h, i) => (
                      <th
                        key={i}
                        className="px-2 py-1 text-center font-semibold text-slate-500 dark:text-slate-400"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {visual.grid.cells.map((row, ri) => (
                  <tr key={ri}>
                    {visual.grid?.rowHeaders && (
                      <th className="whitespace-nowrap pr-2.5 text-right font-medium text-slate-500 dark:text-slate-400">
                        {visual.grid.rowHeaders[ri] ?? ''}
                      </th>
                    )}
                    {row.map((cell) => (
                      <td key={cell.id} className="p-0.5">
                        <div
                          className={cn(
                            'flex h-8 min-w-[2rem] items-center justify-center rounded border px-1.5 font-medium transition-colors',
                            cell.highlight === 'primary'
                              ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500'
                              : cell.highlight === 'result'
                                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                                : cell.highlight === 'secondary'
                                  ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200'
                                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                          )}
                        >
                          {cell.value}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {visual.secondaryGrid && (
            <div className="min-w-0 max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                {visual.secondaryGrid.title}
              </div>
              <div className="space-y-1 font-mono text-xs">
                {visual.secondaryGrid.cells.map((row, r) => (
                  <div key={r} className="flex gap-1">
                    {row.map((c) => (
                      <div
                        key={c.id}
                        className="flex h-8 min-w-[2.5rem] items-center justify-center rounded border border-emerald-600 bg-emerald-600 px-2 font-semibold text-white"
                      >
                        {c.value}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
