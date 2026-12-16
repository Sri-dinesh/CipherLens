'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { DetailLevel, HashPipelineVisual } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: HashPipelineVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export default function HashPipelineRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.22;
  const isFinal = !visual.digestHex.includes('...') && !visual.roundDetail;
  const stageIdx = visual.roundDetail ? 2 : isFinal ? 3 : 1;
  const avalanchePct = visual.avalancheComparison
    ? (visual.avalancheComparison.bitDiffCount / visual.avalancheComparison.totalBits) * 100
    : 0;

  return (
    <div className="space-y-4" data-testid="hash-pipeline-renderer">
      {/* Hash Pipeline Stages */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium dark:border-slate-800 dark:bg-slate-900">
        {['1. Input Message', '2. Pad into Blocks', '3. Compression Mixer', '4. Final Digest'].map((label, idx) => (
          <React.Fragment key={label}>
            {idx > 0 && <ArrowRight className="h-3 w-3 text-slate-400" />}
            <span
              className={cn(
                'rounded border px-2 py-0.5 transition-colors',
                idx === stageIdx
                  ? idx === 3
                    ? 'border-emerald-600 bg-emerald-600 font-semibold text-white'
                    : 'border-sky-600 bg-sky-600 font-semibold text-white'
                  : idx < stageIdx
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
              )}
            >
              {label}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Message Blocks */}
      <div>
        <div className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          Padded Message Blocks
        </div>
        <div className="flex flex-wrap gap-2">
          {visual.blocks.map((blk) => (
            <div
              key={blk.index}
              className={cn(
                'rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors',
                blk.active
                  ? 'border-sky-600 bg-sky-50 font-semibold text-sky-900 ring-2 ring-sky-200 dark:border-sky-400 dark:bg-sky-950/50 dark:text-sky-100 dark:ring-sky-900'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              )}
            >
              <span className="mr-1.5 text-[10px] text-slate-400">M{blk.index + 1}:</span>
              <span className="break-all">{blk.hex}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Round Operation Detail */}
      {visual.roundDetail && detailLevel !== 'overview' && (
        <div className="space-y-1 rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <span>Round <strong>t={visual.roundDetail.t}</strong></span>
            <span>W[t]=<strong>0x{visual.roundDetail.wt}</strong></span>
            {visual.roundDetail.kt && <span>K[t]=<strong>0x{visual.roundDetail.kt}</strong></span>}
            <span>{visual.roundDetail.funcName}: <strong>0x{visual.roundDetail.funcResult}</strong></span>
          </div>
          <div className="text-[11px] text-amber-900/90 dark:text-amber-200/80">
            Working registers shift down one slot while schedule word W[{visual.roundDetail.t}] and constant K[{visual.roundDetail.t}] mix into register A.
          </div>
        </div>
      )}

      {/* Registers */}
      {detailLevel !== 'overview' && (
        <div>
          <div className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Working State Registers (Before → After)
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {visual.registers.map((reg) => (
              <motion.div
                key={reg.name}
                layout={!instantMode}
                transition={{ duration: dur }}
                className={cn(
                  'rounded-lg border p-2.5 font-mono text-xs',
                  reg.changed
                    ? 'border-sky-400 bg-sky-50/50 dark:border-sky-700 dark:bg-sky-950/30'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50'
                )}
              >
                <div className="font-semibold text-slate-700 dark:text-slate-200">{reg.name}</div>
                <div className="mt-1 space-y-0.5 text-[11px]">
                  <div className="break-all text-slate-500">{reg.before}</div>
                  <div className="flex items-center gap-1 break-all font-semibold text-sky-800 dark:text-sky-200">
                    <ArrowRight className="h-3 w-3 shrink-0 text-sky-500" />
                    <span>{reg.after}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Final Digest */}
      <div className="rounded-lg border border-emerald-300 bg-emerald-50/60 p-3 font-mono text-xs dark:border-emerald-800 dark:bg-emerald-950/40">
        <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">Digest Output</div>
        <div className="mt-1 break-all text-sm font-bold text-emerald-950 dark:text-emerald-100">
          {visual.digestHex}
        </div>
      </div>

      {/* Avalanche Comparison */}
      {visual.avalancheComparison && (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-slate-800 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Avalanche Test (1-Bit Input Flip · Ideal ≈ 50%)
            </span>
            <span className="font-mono tabular-nums">
              {visual.avalancheComparison.bitDiffCount} / {visual.avalancheComparison.totalBits} bits changed ({avalanchePct.toFixed(1)}%)
            </span>
          </div>
          <svg
            viewBox="0 0 100 4"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          >
            <rect
              x="0"
              y="0"
              width={Math.min(100, Math.max(2, avalanchePct))}
              height="4"
              className={avalanchePct >= 35 ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-amber-500'}
            />
          </svg>
          <div className="break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Flipped-input digest: {visual.avalancheComparison.flippedDigest}
          </div>
        </div>
      )}
    </div>
  );
}
