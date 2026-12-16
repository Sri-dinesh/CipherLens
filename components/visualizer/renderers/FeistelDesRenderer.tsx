'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { DetailLevel, FeistelDesVisual } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: FeistelDesVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export default function FeistelDesRenderer({ visual, detailLevel, instantMode }: Props) {
  const dur = instantMode ? 0 : 0.22;

  if (visual.variant === 'des-keygen' && visual.keyHalves) {
    return (
      <div className="space-y-4" data-testid="feistel-des-renderer">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-sky-300 bg-sky-50/70 p-3 font-mono dark:border-sky-800 dark:bg-sky-950/40">
            <div className="text-xs text-slate-600 dark:text-slate-400">Left 28-bit Half (C_{visual.roundNumber})</div>
            <div className="mt-1 text-base font-bold text-sky-900 dark:text-sky-100">0x{visual.keyHalves.c}</div>
          </div>
          <div className="rounded-lg border border-sky-300 bg-sky-50/70 p-3 font-mono dark:border-sky-800 dark:bg-sky-950/40">
            <div className="text-xs text-slate-600 dark:text-slate-400">Right 28-bit Half (D_{visual.roundNumber})</div>
            <div className="mt-1 text-base font-bold text-sky-900 dark:text-sky-100">0x{visual.keyHalves.d}</div>
          </div>
          <div className="rounded-lg border border-emerald-400 bg-emerald-50/70 p-3 font-mono dark:border-emerald-800 dark:bg-emerald-950/40">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Shift &lt;&lt; {visual.keyHalves.shift} · Subkey K_{visual.roundNumber || 0}
            </div>
            <div className="mt-1 text-base font-bold text-emerald-900 dark:text-emerald-100">
              0x{visual.subkeyHex}
            </div>
          </div>
        </div>

        {visual.subkeysList && detailLevel !== 'overview' && (
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              16-Round 48-bit Subkey Schedule (PC-2 Output)
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-xs sm:grid-cols-4">
              {visual.subkeysList.map((item) => (
                <div
                  key={item.round}
                  className={cn(
                    'flex items-center justify-between rounded border px-2 py-1',
                    item.active
                      ? 'border-sky-600 bg-sky-600 font-semibold text-white'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                  )}
                >
                  <span>K{item.round}</span>
                  <span>{item.key}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="feistel-des-renderer">
      {/* Feistel Before -> Round -> After Diagram */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 font-mono dark:border-slate-800 dark:bg-slate-900/70">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Input Left Half (L_{Math.max(0, visual.roundNumber - 1)})
          </div>
          <div className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">0x{visual.leftHex}</div>
        </div>
        <div className="rounded-lg border border-sky-300 bg-sky-50/60 p-3 font-mono dark:border-sky-800 dark:bg-sky-950/40">
          <div className="text-[11px] font-medium text-sky-700 dark:text-sky-300">
            Input Right Half (R_{Math.max(0, visual.roundNumber - 1)})
          </div>
          <div className="mt-1 text-base font-semibold text-sky-950 dark:text-sky-100">0x{visual.rightHex}</div>
        </div>
      </div>

      {/* Round Function Pipeline */}
      <motion.div
        layout={!instantMode}
        transition={{ duration: dur }}
        className="rounded-lg border border-amber-300 bg-amber-50/50 p-3 dark:border-amber-800 dark:bg-amber-950/30"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-950 dark:text-amber-100">
            {visual.variant === 'blowfish'
              ? `Blowfish Round ${visual.roundNumber} · Subkey P${visual.roundNumber}`
              : `Feistel Round Function f(R, K) · Round ${visual.roundNumber} / ${visual.totalRounds}`}
          </span>
          <span className="font-mono text-amber-900 dark:text-amber-200">
            Subkey: 0x{visual.subkeyHex}
          </span>
        </div>

        {visual.blowfishNote && (
          <p className="mt-1.5 font-mono text-xs text-amber-900 dark:text-amber-200">{visual.blowfishNote}</p>
        )}

        {detailLevel !== 'overview' && (visual.expandedRight || visual.pBoxOutput) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs">
            {visual.expandedRight && (
              <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">E(R) (48-bit)</div>
                <div className="font-semibold">0x{visual.expandedRight}</div>
              </div>
            )}
            {visual.xorWithSubkey && (
              <>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
                  <div className="text-[10px] text-slate-500">E(R) ⊕ K (48-bit)</div>
                  <div className="font-semibold">0x{visual.xorWithSubkey}</div>
                </div>
              </>
            )}
            {visual.pBoxOutput && (
              <>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <div className="rounded border border-emerald-400 bg-emerald-50 px-2.5 py-1.5 dark:border-emerald-700 dark:bg-emerald-950/60">
                  <div className="text-[10px] text-emerald-700 dark:text-emerald-300">f(R, K) Output (32-bit)</div>
                  <div className="font-semibold text-emerald-900 dark:text-emerald-100">0x{visual.pBoxOutput}</div>
                </div>
              </>
            )}
          </div>
        )}

        {/* 8 S-Box Breakdown (visible in operation/inspector modes) */}
        {visual.sboxOutputs && (detailLevel === 'operation' || detailLevel === 'inspector') && (
          <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[11px] sm:grid-cols-4 lg:grid-cols-8">
            {visual.sboxOutputs.map((sb) => (
              <div
                key={sb.box}
                className="rounded border border-slate-200 bg-white p-1.5 text-center dark:border-slate-700 dark:bg-slate-950"
              >
                <div className="font-semibold text-sky-700 dark:text-sky-400">S{sb.box}</div>
                <div className="text-[10px] text-slate-500">{sb.inputBits}</div>
                <div className="text-[10px] text-slate-500">
                  r{sb.row}, c{sb.col}
                </div>
                <div className="font-bold text-emerald-700 dark:text-emerald-400">{sb.outputBits}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <ArrowDown className="h-3.5 w-3.5" /> L_next = R_prev
        </span>
        <span className="inline-flex items-center gap-1">
          <ArrowDown className="h-3.5 w-3.5" /> R_next = L_prev ⊕ f(R_prev, K)
        </span>
      </div>

      {/* Output Halves */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-emerald-400 bg-emerald-50/50 p-3 font-mono dark:border-emerald-800 dark:bg-emerald-950/30">
          <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            Output Left Half (L_{visual.roundNumber})
          </div>
          <div className="mt-1 text-base font-bold text-emerald-950 dark:text-emerald-100">0x{visual.nextLeftHex}</div>
        </div>
        <div className="rounded-lg border border-emerald-400 bg-emerald-50/50 p-3 font-mono dark:border-emerald-800 dark:bg-emerald-950/30">
          <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            Output Right Half (R_{visual.roundNumber})
          </div>
          <div className="mt-1 text-base font-bold text-emerald-950 dark:text-emerald-100">0x{visual.nextRightHex}</div>
        </div>
      </div>
    </div>
  );
}
