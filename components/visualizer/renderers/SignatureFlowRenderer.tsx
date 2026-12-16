'use client';

import React from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { DetailLevel, SignatureFlowVisual } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: SignatureFlowVisual;
  detailLevel: DetailLevel;
}

export default function SignatureFlowRenderer({ visual }: Props) {
  return (
    <div className="space-y-4" data-testid="signature-flow-renderer">
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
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
              ? 'Signature Verified: Recomputed check matches signature!'
              : 'Verification Failed: Message or signature was altered in transit!'}
          </span>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-3">
        {/* Signer */}
        <div className="rounded-lg border border-sky-300 bg-sky-50/50 p-3 dark:border-sky-800 dark:bg-sky-950/30">
          <div className="mb-2 text-xs font-semibold text-sky-900 dark:text-sky-200">1. Signer (Private Key)</div>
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
        <div className="rounded-lg border border-amber-300 bg-amber-50/40 p-3 dark:border-amber-800 dark:bg-amber-950/20">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
            <span>2. Public Channel</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
          {visual.channelPayload.length === 0 ? (
            <div className="rounded border border-dashed border-amber-300 p-3 text-xs text-amber-800 dark:border-amber-800 dark:text-amber-300">
              Waiting for signature generation...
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
        <div className="rounded-lg border border-emerald-300 bg-emerald-50/40 p-3 dark:border-emerald-800 dark:bg-emerald-950/20">
          <div className="mb-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">3. Verifier (Public Key)</div>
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
