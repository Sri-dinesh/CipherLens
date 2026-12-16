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
      <div className="grid grid-cols-[1.5rem_repeat(4,minmax(0,1fr))] items-center gap-1.5 font-mono text-xs tabular-nums">
        <div />
        {[0, 1, 2, 3].map((c) => (
          <div key={c} className="text-center text-[10px] font-medium text-slate-400">
            C{c}
          </div>
        ))}
        {matrix.map((row, r) => (
          <React.Fragment key={r}>
            <div className="text-right text-[10px] font-medium text-slate-400 pr-0.5">R{r}</div>
            {row.map((byte, c) => {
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
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export default function AesStateRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.22;

  return (
    <div className="space-y-4" data-testid="aes-state-renderer">
      {visual.formula && (
        <div className="rounded-lg border border-sky-200 bg-sky-50/60 px-3 py-2 font-mono text-xs font-medium text-sky-950 dark:border-sky-800/70 dark:bg-sky-950/35 dark:text-sky-100">
          Rule: {visual.formula}
        </div>
      )}

      {visual.variant === 'shiftrows' && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <span className="font-sans font-semibold text-slate-600 dark:text-slate-300">Cyclic Left Shifts:</span>
          <span>R0: 0</span>
          <span>· R1: ◀ 1</span>
          <span>· R2: ◀ 2</span>
          <span>· R3: ◀ 3</span>
        </div>
      )}

      {visual.variant === 'aes-key-expansion' && detailLevel !== 'overview' && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <span className="font-sans font-semibold text-slate-600 dark:text-slate-300">Core g() Pipeline:</span>
          <span>w[i-1]</span>
          <ArrowRight className="h-3 w-3 text-slate-400" />
          <span>RotWord</span>
          <ArrowRight className="h-3 w-3 text-slate-400" />
          <span>SubWord (S-Box)</span>
          <ArrowRight className="h-3 w-3 text-slate-400" />
          <span>⊕ Rcon[{visual.round}]</span>
          <ArrowRight className="h-3 w-3 text-slate-400" />
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">⊕ w[i-4] = w[i]</span>
        </div>
      )}

      {visual.sboxLookup && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2 font-mono text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <span>Input Byte: <strong>0x{visual.sboxLookup.inputByte}</strong></span>
          <ArrowRight className="h-3.5 w-3.5" />
          <span>S-Box[Row 0x{visual.sboxLookup.row}, Col 0x{visual.sboxLookup.col}]</span>
          <ArrowRight className="h-3.5 w-3.5" />
          <span className="font-bold text-emerald-700 dark:text-emerald-300">0x{visual.sboxLookup.outputByte}</span>
          <span className="font-sans text-[11px] text-amber-800 dark:text-amber-300">
            (First digit = Row, second digit = Col)
          </span>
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
            title={`⊕ Round Key K_${visual.round}`}
            matrix={visual.keyMatrix}
            activeCells={visual.activeCells}
            roleFilter="key"
          />
        )}

        <StateMatrixBox
          title={
            visual.variant === 'aes-key-expansion'
              ? `Round Key K_${visual.round}`
              : visual.keyMatrix
                ? '= State After'
                : 'State After'
          }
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
