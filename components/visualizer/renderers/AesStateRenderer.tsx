'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { AesStateVisual, DetailLevel } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: AesStateVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

function StateMatrixBox({
  title,
  matrix,
  activeCells,
  roleFilter,
}: {
  title: string;
  matrix: string[][];
  activeCells: { row: number; col: number; role: 'source' | 'target' | 'key' }[];
  roleFilter?: 'before' | 'after' | 'key';
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">{title}</div>
      <div className="grid grid-cols-4 gap-1.5 font-mono text-xs tabular-nums">
        {matrix.map((row, r) =>
          row.map((byte, c) => {
            const isHighlighted = activeCells.some((cell) => cell.row === r && cell.col === c);
            return (
              <div
                key={`${r}-${c}`}
                className={cn(
                  'flex h-10 items-center justify-center rounded border font-semibold transition-colors',
                  isHighlighted && roleFilter === 'after'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : isHighlighted && roleFilter === 'key'
                      ? 'border-amber-500 bg-amber-500 text-white'
                      : isHighlighted
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                )}
              >
                {byte}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function AesStateRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.22;

  return (
    <div className="space-y-4" data-testid="aes-state-renderer">
      {visual.formula && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {visual.formula}
        </div>
      )}

      {visual.sboxLookup && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2 font-mono text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <span>Input Byte: <strong>0x{visual.sboxLookup.inputByte}</strong></span>
          <ArrowRight className="h-3.5 w-3.5" />
          <span>S-Box[Row 0x{visual.sboxLookup.row}, Col 0x{visual.sboxLookup.col}]</span>
          <ArrowRight className="h-3.5 w-3.5" />
          <span className="font-bold text-emerald-700 dark:text-emerald-300">0x{visual.sboxLookup.outputByte}</span>
        </div>
      )}

      <motion.div
        layout={!instantMode}
        transition={{ duration: dur }}
        className={cn(
          'grid gap-4 items-center',
          visual.keyMatrix ? 'lg:grid-cols-3' : 'md:grid-cols-2'
        )}
      >
        <StateMatrixBox
          title={visual.variant === 'aes-key-expansion' ? 'Previous Round Key' : 'State Before'}
          matrix={visual.beforeMatrix}
          activeCells={visual.activeCells}
          roleFilter="before"
        />

        {visual.keyMatrix && (
          <StateMatrixBox
            title={`Round Key K_${visual.round}`}
            matrix={visual.keyMatrix}
            activeCells={visual.activeCells}
            roleFilter="key"
          />
        )}

        <StateMatrixBox
          title={visual.variant === 'aes-key-expansion' ? `Round Key K_${visual.round}` : 'State After'}
          matrix={visual.afterMatrix}
          activeCells={visual.activeCells}
          roleFilter="after"
        />
      </motion.div>

      {visual.keyWords && detailLevel !== 'overview' && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            Expanded 32-Bit Key Schedule Words (w₀..w₄₃)
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] sm:grid-cols-4">
            {visual.keyWords.map((w) => (
              <div
                key={w.index}
                className={cn(
                  'flex items-center justify-between rounded border px-2 py-1',
                  w.active
                    ? 'border-sky-600 bg-sky-600 font-semibold text-white'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                )}
              >
                <span>w[{w.index}]</span>
                <span>{w.hex}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
