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

const MODE_HOW_IT_WORKS: Record<BlockModeVisual['modeName'], string> = {
  ECB: 'No chaining: each plaintext block P_i goes straight into E_K — identical inputs always yield identical outputs.',
  CBC: 'Chained before E_K: XOR P_i with previous ciphertext C_{i-1} (or IV) first, then encrypt with E_K.',
  CFB: 'Ciphertext feedback stream: encrypt previous C_{i-1} (or IV) to get keystream, then XOR with P_i.',
  OFB: 'Keystream feedback: repeatedly encrypt output O_{i-1} (never ciphertext), then XOR with P_i.',
  CTR: 'Counter stream (parallel): encrypt incrementing Nonce||Counter_i to get keystream, then XOR with P_i.',
};

export default function BlockModeRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.25;
  const hasLeak = visual.blocks.some((b) => b.identicalMatch);

  return (
    <div className="space-y-4" data-testid="block-mode-renderer">
      <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
                  {visual.modeName === 'CTR' ? 'Start Counter:' : 'IV:'}
                </strong>{' '}
                0x{visual.ivOrNonce}
              </span>
            )}
          </div>
          <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">{visual.formula}</span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400">
          {MODE_HOW_IT_WORKS[visual.modeName]}
        </p>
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
                ? 'border-sky-600 bg-sky-50/70 ring-2 ring-sky-200 dark:border-sky-400 dark:bg-sky-950/40 dark:ring-sky-900'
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
              <div className="text-[10px] text-slate-500">
                1. Plaintext P_{blk.index + 1} (&ldquo;{blk.plaintextAscii}&rdquo;)
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">0x{blk.plaintextHex}</div>
            </div>

            {detailLevel !== 'overview' && (
              <>
                {blk.feedbackValue && (
                  <div className="rounded border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 font-mono text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    <div>
                      2. {blk.index === 0 ? 'IV' : visual.modeName === 'OFB' ? `Prev Output O_${blk.index}` : `Prev Cipher C_${blk.index}`}:{' '}
                      <strong>0x{blk.feedbackValue}</strong>
                    </div>
                    {visual.modeName === 'CBC' && blk.inputToCipher !== '--------' && (
                      <div className="mt-0.5 text-[10px]">
                        XOR before cipher: P_{blk.index + 1} ⊕ Chain = <strong>0x{blk.inputToCipher}</strong>
                      </div>
                    )}
                  </div>
                )}
                {blk.counterValue && (
                  <div className="rounded border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 font-mono text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    2. Counter Block #{blk.index + 1}: <strong>0x{blk.counterValue}</strong>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-1.5 rounded border border-slate-300 bg-slate-100 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Lock className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span className="break-all">
                    {visual.modeName === 'ECB' || visual.modeName === 'CBC' ? '3. Block Cipher ' : '3. Keystream '}
                    E_K(0x{blk.inputToCipher})
                  </span>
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
                {detailLevel === 'overview' ? 'Ciphertext' : '4. Ciphertext'} C_{blk.index + 1}
                {visual.modeName === 'CFB' || visual.modeName === 'OFB' || visual.modeName === 'CTR'
                  ? ' (= P ⊕ Keystream)'
                  : ''}{' '}
                {blk.identicalMatch ? '(Duplicate!)' : ''}
              </div>
              <div className="font-semibold">0x{blk.ciphertextHex}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
