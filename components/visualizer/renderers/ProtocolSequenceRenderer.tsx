'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { DetailLevel, ProtocolSequenceVisual } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface Props {
  visual: ProtocolSequenceVisual;
  detailLevel: DetailLevel;
  instantMode: boolean;
}

export default function ProtocolSequenceRenderer({ visual, detailLevel, instantMode }: Props) {
  const activeMsgRef = useRef<HTMLDivElement | null>(null);
  const activeKey = visual.messages.find((m) => m.status === 'active')?.id ?? '';

  useEffect(() => {
    if (instantMode || !activeMsgRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        activeMsgRef.current,
        { opacity: 0.4, y: 8 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }
      );
    });
    return () => ctx.revert();
  }, [activeKey, instantMode]);

  const actorIndex = new Map(visual.actors.map((a, idx) => [a.id, idx]));

  return (
    <div className="space-y-4" data-testid="protocol-sequence-renderer">
      {visual.securityNote && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{visual.securityNote}</span>
        </div>
      )}

      {/* Actor Lanes / State Cards */}
      <div
        className={cn(
          'grid gap-3',
          visual.actors.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
        )}
      >
        {visual.actors.map((actor) => (
          <div
            key={actor.id}
            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{actor.name}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{actor.role}</span>
            </div>
            <div className="mt-2 space-y-1 font-mono text-xs">
              {actor.stateItems.map((st) => (
                <div
                  key={st.label}
                  className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
                >
                  <span className="text-slate-500 dark:text-slate-400">{st.label}</span>
                  <span className="truncate font-semibold text-slate-900 dark:text-slate-100">{st.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sequence Flow Timeline */}
      <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Protocol Sequence Exchange
        </div>
        <div className="space-y-2">
          {visual.messages.map((msg) => {
            const fromIdx = actorIndex.get(msg.from) ?? 0;
            const toIdx = actorIndex.get(msg.to) ?? 0;
            const isSelf = msg.from === msg.to;
            const isLeftToRight = fromIdx <= toIdx;

            return (
              <div
                key={msg.id}
                ref={msg.status === 'active' ? activeMsgRef : undefined}
                className={cn(
                  'rounded-lg border p-2.5 transition-colors',
                  msg.status === 'active'
                    ? 'border-sky-600 bg-sky-50/80 dark:border-sky-400 dark:bg-sky-950/40'
                    : msg.status === 'sent'
                      ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-dashed border-slate-200 bg-slate-50/40 opacity-60 dark:border-slate-800 dark:bg-slate-900/30'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                    <span>{msg.from}</span>
                    {isSelf ? (
                      <span className="font-mono text-[11px] text-sky-700 dark:text-sky-300">(Local Step)</span>
                    ) : isLeftToRight ? (
                      <ArrowRight className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    ) : (
                      <ArrowLeft className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    )}
                    <span>{msg.to}</span>
                    <span className="text-slate-400">·</span>
                    <span>{msg.label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {msg.encryptedWith && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-300">
                        <Lock className="h-3 w-3" />
                        {msg.encryptedWith}
                      </span>
                    )}
                    {msg.status === 'sent' && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                </div>

                {detailLevel !== 'overview' && (
                  <div className="mt-1.5 break-all font-mono text-xs text-slate-600 dark:text-slate-300">
                    {msg.payload}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
