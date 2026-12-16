'use client';

import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Info, Lock, XCircle } from 'lucide-react';
import { DetailLevel, NumberTheoryVisual } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: NumberTheoryVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export default function NumberTheoryRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.22;

  return (
    <div className="space-y-4" data-testid="number-theory-renderer">
      {visual.equation && (
        <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 font-mono text-sm font-semibold text-sky-950 dark:border-sky-800/80 dark:bg-sky-950/35 dark:text-sky-100">
          {visual.equation}
        </div>
      )}

      {visual.verdict && (
        <div
          className={cn(
            'flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold',
            visual.verdict.status === 'verified'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
              : visual.verdict.status === 'composite'
                ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
          )}
        >
          {visual.verdict.status === 'verified' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : visual.verdict.status === 'composite' ? (
            <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          )}
          <span>{visual.verdict.label}</span>
        </div>
      )}

      {visual.parties && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-800 dark:text-amber-300">
              <Lock className="h-3 w-3" /> Private / Secret values never leave their owner&apos;s device
            </span>
            <span>Public values travel openly between parties</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {visual.parties.map((party) => (
              <motion.div
                key={party.name}
                layout={!instantMode}
                transition={{ duration: dur }}
                className={cn(
                  'rounded-lg border p-3 transition-colors',
                  party.active
                    ? 'border-sky-600 bg-sky-50/70 ring-2 ring-sky-200 dark:border-sky-400 dark:bg-sky-950/40 dark:ring-sky-900'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{party.name}</span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{party.role}</span>
                </div>
                <div className="mt-2.5 space-y-1.5 font-mono text-xs">
                  {party.values.map((v) => (
                    <div
                      key={v.label}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded border px-2.5 py-1.5',
                        v.secret
                          ? 'border-amber-300 bg-amber-50/70 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                          : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {v.secret && <Lock className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" />}
                        {v.label}
                      </span>
                      <span className="break-all text-right font-semibold">{v.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {visual.rows.length > 0 && detailLevel !== 'overview' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <tr>
                {visual.headers.map((h) => (
                  <th key={h} className="border-b border-slate-200 px-3 py-2 font-semibold dark:border-slate-800">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((row, idx) => (
                <tr
                  key={idx}
                  className={cn(
                    'border-b border-slate-100 last:border-0 dark:border-slate-800/70',
                    row.result
                      ? 'bg-emerald-50 font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100'
                      : row.active
                        ? 'bg-sky-50 font-semibold text-sky-950 dark:bg-sky-950/40 dark:text-sky-100'
                        : 'bg-white text-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  )}
                >
                  {row.cells.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
