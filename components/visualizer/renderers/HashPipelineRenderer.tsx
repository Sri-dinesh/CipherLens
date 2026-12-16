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

  return (
    <div className="space-y-4" data-testid="hash-pipeline-renderer">
      {/* Message Blocks */}
      <div>
        <div className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          Padded Message Blocks
        </div>
        <div className="flex flex-wrap gap-2">
          {visual.blocks.map((blk) => (
            <div
              key={blk.index}
              className={cn(
                'rounded-lg border px-2.5 py-1.5 font-mono text-xs',
                blk.active
                  ? 'border-sky-600 bg-sky-50 font-semibold text-sky-900 dark:border-sky-400 dark:bg-sky-950/50 dark:text-sky-100'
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
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2 font-mono text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <span>Round <strong>t={visual.roundDetail.t}</strong></span>
          <span>W[t]=<strong>0x{visual.roundDetail.wt}</strong></span>
          {visual.roundDetail.kt && <span>K[t]=<strong>0x{visual.roundDetail.kt}</strong></span>}
          <span>{visual.roundDetail.funcName}: <strong>0x{visual.roundDetail.funcResult}</strong></span>
        </div>
      )}

      {/* Registers */}
      {detailLevel !== 'overview' && (
        <div>
          <div className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Compression State Registers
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
                <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                  <span className="truncate text-slate-500">{reg.before}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate font-semibold text-sky-800 dark:text-sky-200">{reg.after}</span>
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
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-slate-800 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Avalanche Test (1-Bit Input Flip)
            </span>
            <span className="font-mono">
              {visual.avalancheComparison.bitDiffCount} / {visual.avalancheComparison.totalBits} bits changed (
              {((visual.avalancheComparison.bitDiffCount / visual.avalancheComparison.totalBits) * 100).toFixed(1)}%)
            </span>
          </div>
          <div className="mt-1.5 break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Flipped-input digest: {visual.avalancheComparison.flippedDigest}
          </div>
        </div>
      )}
    </div>
  );
}
