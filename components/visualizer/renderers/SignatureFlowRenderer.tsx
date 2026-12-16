'use client';

import React from 'react';
import { ArrowRight, CheckCircle2, KeyRound, Lock, ShieldAlert } from 'lucide-react';
import { DetailLevel, SignatureFlowVisual } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: SignatureFlowVisual;
  detailLevel: DetailLevel;
}

export default function SignatureFlowRenderer({ visual }: Props) {
  const isSignerActive = visual.stage === 'keygen' || visual.stage === 'hash' || visual.stage === 'sign';
  const isChannelActive = visual.stage === 'sign' || visual.stage === 'transmit';
  const isVerifierActive = visual.stage === 'verify' || visual.stage === 'result';

  return (
    <div className="space-y-4" data-testid="signature-flow-renderer">
      <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 font-mono text-xs font-semibold text-sky-950 dark:border-sky-800/80 dark:bg-sky-950/35 dark:text-sky-100">
        {visual.scheme}: {visual.formula}
      </div>

      {visual.verified !== undefined && (
        <div
          className={cn(
            'flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold',
            visual.verified
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
          )}
        >
          {visual.verified ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>
            {visual.verified
              ? 'Signature Verified: Recomputed hash check matches signature!'
              : 'Verification Failed: Message or signature was altered in transit!'}
          </span>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-3">
        {/* Signer */}
        <div
          className={cn(
            'rounded-lg border p-3 transition-all',
            isSignerActive
              ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-200 dark:border-sky-500 dark:bg-sky-950/40 dark:ring-sky-900'
              : 'border-sky-200 bg-sky-50/30 dark:border-sky-900/60 dark:bg-sky-950/20'
          )}
        >
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-sky-900 dark:text-sky-200">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              1. Signer (Signs w/ PRIVATE Key)
            </span>
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            {visual.signerValues.map((item) => (
              <div
                key={item.label}
                className={cn(
                  'rounded border px-2.5 py-1.5',
                  item.highlight
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                )}
              >
                <div className="text-[10px] opacity-80">{item.label}</div>
                <div className="break-all font-semibold">{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Channel */}
        <div
          className={cn(
            'rounded-lg border p-3 transition-all',
            isChannelActive
              ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-200 dark:border-amber-600 dark:bg-amber-950/35 dark:ring-amber-900/50'
              : 'border-amber-200 bg-amber-50/30 dark:border-amber-900/60 dark:bg-amber-950/15'
          )}
        >
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
            <span>2. Public Channel (M, Sig)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
          {visual.channelPayload.length === 0 ? (
            <div className="rounded border border-dashed border-amber-300 p-3 text-xs text-amber-800 dark:border-amber-800 dark:text-amber-300">
              Waiting for signer to compute signature...
            </div>
          ) : (
            <div className="space-y-1.5 font-mono text-xs">
              {visual.channelPayload.map((item) => (
                <div
                  key={item.label}
                  className="rounded border border-amber-200 bg-white px-2.5 py-1.5 text-slate-800 dark:border-amber-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <div className="text-[10px] text-slate-500">{item.label}</div>
                  <div className="break-all font-semibold">{item.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Verifier */}
        <div
          className={cn(
            'rounded-lg border p-3 transition-all',
            isVerifierActive
              ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-200 dark:border-emerald-500 dark:bg-emerald-950/40 dark:ring-emerald-900'
              : 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/60 dark:bg-emerald-950/15'
          )}
        >
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
            <KeyRound className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>3. Verifier (Checks w/ PUBLIC Key)</span>
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            {visual.verifierValues.map((item) => (
              <div
                key={item.label}
                className={cn(
                  'rounded border px-2.5 py-1.5',
                  item.highlight
                    ? visual.verified === false
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                )}
              >
                <div className="text-[10px] opacity-80">{item.label}</div>
                <div className="break-all font-semibold">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
