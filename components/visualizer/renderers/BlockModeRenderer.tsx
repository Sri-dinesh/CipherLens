'use client';

import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { BlockModeVisual, DetailLevel } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: BlockModeVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export default function BlockModeRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.25;
  const hasLeak = visual.blocks.some((b) => b.identicalMatch);

  return (
    <div className="space-y-4" data-testid="block-mode-renderer">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4 font-mono">
          <span>
            <strong className="text-slate-700 dark:text-slate-200">Mode:</strong> {visual.modeName}
          </span>
          <span>
            <strong className="text-slate-700 dark:text-slate-200">Key:</strong> 0x{visual.keyHex}
          </span>
          {visual.modeName !== 'ECB' && (
            <span>
              <strong className="text-slate-700 dark:text-slate-200">
                {visual.modeName === 'CTR' ? 'Nonce/Counter:' : 'IV:'}
              </strong>{' '}
              0x{visual.ivOrNonce}
            </span>
          )}
        </div>
        <span className="font-mono text-slate-600 dark:text-slate-300">{visual.formula}</span>
      </div>

      {hasLeak && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>
            ECB Pattern Leakage Detected: Identical plaintext blocks encrypted to the exact same ciphertext block!
          </span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {visual.blocks.map((blk) => (
          <motion.div
            key={blk.index}
            layout={!instantMode}
            transition={{ duration: dur }}
            className={cn(
              'min-w-0 flex flex-col gap-2 rounded-lg border p-3 transition-colors',
              blk.state === 'active'
                ? 'border-sky-600 bg-sky-50/70 dark:border-sky-400 dark:bg-sky-950/40'
                : blk.identicalMatch
                  ? 'border-rose-400 bg-rose-50/40 dark:border-rose-700 dark:bg-rose-950/30'
                  : blk.state === 'completed'
                    ? 'border-emerald-300 bg-emerald-50/30 dark:border-emerald-900 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50'
            )}
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-200">Block {blk.index + 1}</span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-mono text-[11px]',
                  blk.state === 'active'
                    ? 'text-sky-700 dark:text-sky-300'
                    : blk.state === 'completed'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400'
                )}
              >
                {blk.state === 'completed' && <CheckCircle2 className="h-3 w-3" />}
                {blk.state === 'active' ? 'ACTIVE' : blk.state === 'completed' ? 'DONE' : 'QUEUED'}
              </span>
            </div>

            <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950">
              <div className="text-[10px] text-slate-500">Plaintext P_{blk.index + 1} (&ldquo;{blk.plaintextAscii}&rdquo;)</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">0x{blk.plaintextHex}</div>
            </div>

            {detailLevel !== 'overview' && (
              <>
                {blk.feedbackValue && (
                  <div className="rounded border border-amber-200 bg-amber-50/70 px-2.5 py-1 font-mono text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    Chain / Reg: 0x{blk.feedbackValue}
                  </div>
                )}
                {blk.counterValue && (
                  <div className="rounded border border-amber-200 bg-amber-50/70 px-2.5 py-1 font-mono text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    Counter: 0x{blk.counterValue}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-1.5 rounded border border-slate-300 bg-slate-100 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Lock className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span className="break-all">E_K(0x{blk.inputToCipher})</span>
                  <ArrowRight className="h-3 w-3 shrink-0" />
                  <span className="break-all font-semibold">0x{blk.cipherOutput}</span>
                </div>
              </>
            )}

            <div
              className={cn(
                'rounded border px-2.5 py-1.5 font-mono text-xs',
                blk.identicalMatch
                  ? 'border-rose-400 bg-rose-100/70 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-100'
                  : 'border-emerald-300 bg-emerald-50/60 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              )}
            >
              <div className="text-[10px] opacity-80">
                Ciphertext C_{blk.index + 1} {blk.identicalMatch ? '(Duplicate!)' : ''}
              </div>
              <div className="font-semibold">0x{blk.ciphertextHex}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
