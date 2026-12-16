'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import {
  buildObservatoryTrace,
  ObservatoryMode,
} from '@/lib/home/observatoryEngine';
import { cn } from '@/lib/utils';

export function HeroObservatory() {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<ObservatoryMode>('caesar');
  const [plainInput, setPlainInput] = useState('HELLO');
  const [shift, setShift] = useState(3);
  const [xorKey, setXorKey] = useState('KEY');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const trace = useMemo(
    () => buildObservatoryTrace(mode, plainInput, shift, xorKey),
    [mode, plainInput, shift, xorKey]
  );

  const totalSteps = trace.steps.length;
  const safeStepIdx = totalSteps > 0 ? Math.min(stepIdx, totalSteps - 1) : 0;
  const activeStep = trace.steps[safeStepIdx] ?? null;

  // Pause automatically when offscreen or browser tab becomes hidden
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0] && !entries[0].isIntersecting) {
          setIsPlaying(false);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);

    const onVisibility = () => {
      if (document.hidden) {
        setIsPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Deterministic step timer when user presses Play
  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    if (safeStepIdx >= totalSteps - 1) return;

    const timer = window.setTimeout(() => {
      setStepIdx((prev) => {
        const next = Math.min(prev + 1, totalSteps - 1);
        if (next >= totalSteps - 1) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIdx, totalSteps]);

  const handleModeSwitch = (nextMode: ObservatoryMode) => {
    setIsPlaying(false);
    setMode(nextMode);
    setStepIdx(0);
    if (nextMode === 'xor' && plainInput === 'HELLO') {
      setPlainInput('CAT');
    } else if (nextMode === 'caesar' && plainInput === 'CAT') {
      setPlainInput('HELLO');
    }
  };

  const handlePlainChange = (val: string) => {
    setIsPlaying(false);
    setPlainInput(val.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 8));
    setStepIdx(0);
  };

  const handleKeyChange = (val: string) => {
    setIsPlaying(false);
    setXorKey(val.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6));
    setStepIdx(0);
  };

  const handleStepKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' && safeStepIdx < totalSteps - 1) {
      e.preventDefault();
      setIsPlaying(false);
      setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
    } else if (e.key === 'ArrowLeft' && safeStepIdx > 0) {
      e.preventDefault();
      setIsPlaying(false);
      setStepIdx((i) => Math.max(0, i - 1));
    }
  };

  const targetHref = mode === 'caesar' ? '/algorithms/caesar-cipher' : '/algorithms/vernam-cipher';
  const progressPct = totalSteps > 0 ? ((safeStepIdx + 1) / totalSteps) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onKeyDown={handleStepKeyDown}
      data-testid="hero-observatory"
      className="min-w-0 rounded-lg border border-stone-200 bg-white dark:border-zinc-800 dark:bg-[#111917]"
    >
      {/* Top Specimen Instrument Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 sm:px-5 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-tight text-[#0f2922] dark:text-zinc-100">
            Live state trace
          </span>
          <span className="text-stone-300 dark:text-zinc-700" aria-hidden="true">·</span>
          <span className="font-mono text-xs text-stone-500 tabular-nums dark:text-zinc-400">
            {totalSteps > 0 ? `Step ${safeStepIdx + 1}/${totalSteps}` : 'Awaiting input'}
          </span>
        </div>

        {/* Mode Segmented Control */}
        <div
          role="group"
          aria-label="Choose specimen cipher"
          className="flex items-center rounded-md bg-stone-100 p-0.5 dark:bg-zinc-900"
        >
          <button
            type="button"
            onClick={() => handleModeSwitch('caesar')}
            aria-pressed={mode === 'caesar'}
            className={cn(
              'rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
              mode === 'caesar'
                ? 'bg-white text-[#0f2922] shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            )}
          >
            Caesar (+k)
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('xor')}
            aria-pressed={mode === 'xor'}
            className={cn(
              'rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
              mode === 'xor'
                ? 'bg-white text-[#0f2922] shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            )}
          >
            XOR stream
          </button>
        </div>
      </div>

      {/* Editable Live Input Strip */}
      <div className="grid gap-3 border-b border-stone-200/80 bg-[#f7f6f2] px-4 py-3 sm:grid-cols-12 sm:px-5 dark:border-zinc-800/80 dark:bg-[#0d1412]">
        <div className="sm:col-span-6">
          <label
            htmlFor="hero-plaintext-input"
            className="mb-1 block text-[11px] font-medium text-stone-600 dark:text-zinc-400"
          >
            Plaintext input (A–Z, up to 8 letters)
          </label>
          <input
            id="hero-plaintext-input"
            type="text"
            value={plainInput}
            onChange={(e) => handlePlainChange(e.target.value)}
            placeholder="HELLO"
            maxLength={8}
            className="h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 font-mono text-sm font-semibold tracking-wider text-[#0f2922] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        {mode === 'caesar' ? (
          <div className="sm:col-span-6">
            <span className="mb-1 block text-[11px] font-medium text-stone-600 dark:text-zinc-400">
              Shift key (mod 26)
            </span>
            <div className="flex h-9 items-center justify-between rounded-md border border-stone-300 bg-white px-1.5 dark:border-zinc-700 dark:bg-zinc-950">
              <button
                type="button"
                aria-label="Decrease Caesar shift"
                onClick={() => {
                  setIsPlaying(false);
                  setShift((s) => Math.max(1, s - 1));
                }}
                className="flex h-7 w-8 items-center justify-center rounded text-sm font-semibold text-stone-700 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                −
              </button>
              <span className="font-mono text-sm font-semibold text-[#0f3d33] tabular-nums dark:text-[#d9a452]">
                +{shift}
              </span>
              <button
                type="button"
                aria-label="Increase Caesar shift"
                onClick={() => {
                  setIsPlaying(false);
                  setShift((s) => Math.min(25, s + 1));
                }}
                className="flex h-7 w-8 items-center justify-center rounded text-sm font-semibold text-stone-700 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                +
              </button>
            </div>
          </div>
        ) : (
          <div className="sm:col-span-6">
            <label
              htmlFor="hero-xor-key-input"
              className="mb-1 block text-[11px] font-medium text-stone-600 dark:text-zinc-400"
            >
              Repeating ASCII key
            </label>
            <input
              id="hero-xor-key-input"
              type="text"
              value={xorKey}
              onChange={(e) => handleKeyChange(e.target.value)}
              placeholder="KEY"
              maxLength={6}
              className="h-9 w-full rounded-md border border-stone-300 bg-white px-2.5 font-mono text-sm font-semibold tracking-wider text-[#0f2922] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        )}
      </div>

      {/* Central State Line Stage */}
      <div className="space-y-4 p-4 sm:p-5">
        {!trace.valid || !activeStep ? (
          <div className="rounded-md border border-amber-300 bg-amber-50/70 p-4 text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
            {trace.error}
          </div>
        ) : (
          <>
            {/* Signature SVG State Line Diagram (accessible with sr-only summary) */}
            <div className="relative">
              <div className="sr-only">
                State line from {activeStep.inputDisplay}, via operation {activeStep.operationFormula}, intermediate state {activeStep.intermediateState}, producing {activeStep.outputDisplay}.
              </div>

              {/* Continuous Precision Connector Line */}
              <svg
                viewBox="0 0 600 18"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="mb-2 hidden h-4 w-full sm:block"
              >
                <line
                  x1="20"
                  y1="9"
                  x2="580"
                  y2="9"
                  className="stroke-stone-200 dark:stroke-zinc-800"
                  strokeWidth="1.5"
                />
                <motion.line
                  key={`${mode}-${safeStepIdx}-${plainInput}-${shift}-${xorKey}`}
                  x1="20"
                  y1="9"
                  x2="580"
                  y2="9"
                  className="stroke-[#0f3d33] dark:stroke-[#d9a452]"
                  strokeWidth="2"
                  initial={prefersReduced ? false : { pathLength: 0.15, opacity: 0.5 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
                {[20, 205, 395, 580].map((cx, i) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy={9}
                    r={i === 1 ? 4.5 : 3.5}
                    className={
                      i === 3
                        ? 'fill-[#0f3d33] dark:fill-emerald-400'
                        : i === 1
                          ? 'fill-[#b47422] dark:fill-[#d9a452]'
                          : 'fill-[#0f3d33] dark:fill-zinc-200'
                    }
                  />
                ))}
              </svg>

              {/* 4 Connected Nodes: Input -> Operation -> Intermediate -> Output */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${mode}-${safeStepIdx}-${activeStep.outputDisplay}`}
                  initial={prefersReduced ? false : { opacity: 0.72, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 1 } : { opacity: 0.72, y: -3 }}
                  transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                >
                  <div className="flex flex-col justify-between rounded-md border border-stone-200 bg-[#fafaf7] p-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                    <div className="text-[11px] font-medium text-stone-500 dark:text-zinc-400">
                      Input token
                    </div>
                    <div className="mt-1 font-mono text-xs font-semibold text-[#0f2922] sm:text-[13px] dark:text-zinc-100">
                      {activeStep.inputDisplay}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-md border border-[#c79a4b]/60 bg-[#fdf9f0] p-2.5 dark:border-[#9a6b25]/70 dark:bg-[#1b160d]">
                    <div className="text-[11px] font-medium text-[#8a5d19] dark:text-[#e3b568]">
                      Operation
                    </div>
                    <div className="mt-1 font-mono text-xs font-semibold text-[#54370b] sm:text-[13px] dark:text-[#f6d9a0]">
                      {activeStep.operationFormula}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-md border border-stone-200 bg-[#fafaf7] p-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                    <div className="text-[11px] font-medium text-stone-500 dark:text-zinc-400">
                      Intermediate state
                    </div>
                    <div className="mt-1 font-mono text-xs font-semibold text-stone-800 sm:text-[13px] dark:text-zinc-200">
                      {activeStep.intermediateState}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-md border border-[#0f3d33]/40 bg-[#f0f7f4] p-2.5 dark:border-emerald-700/60 dark:bg-emerald-950/35">
                    <div className="text-[11px] font-medium text-[#0f3d33] dark:text-emerald-300">
                      Output value
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold text-[#0b2e26] sm:text-[13px] dark:text-emerald-100">
                      {activeStep.outputDisplay}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Aligned Input -> Output Character Tape */}
            <div className="rounded-md border border-stone-200 bg-[#fafaf7] p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-2 flex items-center justify-between text-[11px] text-stone-500 dark:text-zinc-400">
                <span>Aligned transformation tape</span>
                <span className="font-mono font-semibold text-[#0f3d33] dark:text-emerald-300">
                  Output: {activeStep.ciphertextSoFar}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 font-mono">
                {activeStep.tokens.map((tok) => {
                  const isActive = tok.status === 'active';
                  const isDone = tok.status === 'done';
                  return (
                    <button
                      key={tok.index}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(tok.index);
                      }}
                      aria-label={`Inspect character ${tok.index + 1}: ${tok.inputChar} maps to ${tok.outputChar}`}
                      className={cn(
                        'flex min-w-[2.75rem] flex-col items-center rounded border px-2 py-1.5 text-xs transition-colors',
                        isActive
                          ? 'border-[#0f3d33] bg-white ring-2 ring-[#0f3d33]/15 dark:border-[#d9a452] dark:bg-zinc-900 dark:ring-[#d9a452]/25'
                          : isDone
                            ? 'border-stone-300 bg-white text-stone-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300'
                            : 'border-stone-200 bg-stone-50/70 text-stone-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500'
                      )}
                    >
                      <span className="font-semibold text-[#0f2922] dark:text-zinc-100">
                        {tok.inputChar}
                      </span>
                      <span className="text-[10px] text-stone-400 dark:text-zinc-500">
                        {tok.inputNumeric}
                      </span>
                      <span className="my-0.5 h-px w-4 bg-stone-200 dark:bg-zinc-700" aria-hidden="true" />
                      <span
                        className={cn(
                          'font-bold',
                          isActive
                            ? 'text-[#0f3d33] dark:text-[#d9a452]'
                            : isDone
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-stone-400 dark:text-zinc-600'
                        )}
                      >
                        {tok.outputChar}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step Explanation Readout */}
            <div
              aria-live="polite"
              className="rounded-md border border-stone-200/80 bg-stone-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-stone-700 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300"
            >
              <span className="font-semibold text-[#0f2922] dark:text-zinc-100">
                {activeStep.title}:
              </span>{' '}
              {activeStep.explanation}
            </div>
          </>
        )}

        {/* Playback Controls + Full Lab Invitation */}
        <div className="space-y-2.5 border-t border-stone-200 pt-3 dark:border-zinc-800">
          {/* Thin timeline progress line */}
          <svg
            viewBox="0 0 100 2"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-1 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800"
          >
            <rect
              x="0"
              y="0"
              width={progressPct}
              height="2"
              className="fill-[#0f3d33] transition-all duration-200 dark:fill-[#d9a452]"
            />
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!trace.valid || totalSteps === 0}
                onClick={() => {
                  if (!isPlaying && safeStepIdx >= totalSteps - 1) {
                    setStepIdx(0);
                  }
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#0f3d33] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0b2e26] disabled:opacity-45 whitespace-nowrap dark:bg-[#1b6352] dark:hover:bg-[#227964]"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? 'Pause' : safeStepIdx >= totalSteps - 1 ? 'Replay' : 'Play'}</span>
              </button>

              <button
                type="button"
                aria-label="Previous step"
                disabled={safeStepIdx <= 0}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Next step"
                disabled={!trace.valid || safeStepIdx >= totalSteps - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Reset step trace"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(0);
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <Link
              href={targetHref}
              className="inline-flex h-10 items-center gap-1.5 text-xs font-semibold text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-[#d9a452]"
            >
              <span>
                Open full {mode === 'caesar' ? 'Caesar' : 'Vernam XOR'} workspace
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
