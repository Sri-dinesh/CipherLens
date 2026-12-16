'use client';

import React from 'react';
import { ExecutionStep } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';

interface StateInspectorProps {
  step: ExecutionStep;
  pseudocode: string[];
  expanded: boolean;
}

export function StateInspector({ step, pseudocode, expanded }: StateInspectorProps) {
  const activeLines = Array.isArray(step.pseudocodeLine)
    ? step.pseudocodeLine
    : [step.pseudocodeLine];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            State Before Operation
          </div>
          <dl className="space-y-1 font-mono text-xs">
            {Object.entries(step.stateBefore).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="shrink-0 text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="min-w-0 break-all text-right font-medium text-slate-900 dark:text-slate-100">
                  {String(v)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="min-w-0 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="mb-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
            State After Operation
          </div>
          <dl className="space-y-1 font-mono text-xs">
            {Object.entries(step.stateAfter).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-emerald-700 dark:text-emerald-400">{k}</dt>
                <dd className="break-all text-right font-semibold text-emerald-950 dark:text-emerald-100">
                  {String(v)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {(expanded || Object.keys(step.derivedValues).length > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              Active Inputs &amp; Derived Values
            </div>
            <dl className="space-y-1 font-mono text-xs">
              {Object.entries({ ...step.activeInputs, ...step.derivedValues }).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="shrink-0 text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="min-w-0 break-all text-right text-slate-900 dark:text-slate-100">
                    {String(v)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              Synchronized Pseudocode
            </div>
            <pre className="thin-scrollbar overflow-x-auto font-mono text-[11px] leading-relaxed">
              {pseudocode.map((line, i) => {
                const lineNum = i + 1;
                const isActive = activeLines.includes(lineNum);
                return (
                  <div
                    key={lineNum}
                    className={cn(
                      'rounded px-1.5 py-0.5',
                      isActive
                        ? 'bg-sky-100 font-semibold text-sky-950 dark:bg-sky-900/50 dark:text-sky-100'
                        : 'text-slate-600 dark:text-slate-400'
                    )}
                  >
                    {line}
                  </div>
                );
              })}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
