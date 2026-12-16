'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

type StageId = 0 | 1 | 2;

const STAGES: {
  id: StageId;
  num: string;
  title: string;
  description: string;
  focusLabel: string;
  caption: string;
}[] = [
  {
    id: 0,
    num: '01',
    title: 'See the whole system',
    description:
      'Every algorithm is anchored along a single state line so you see how input bytes enter, move across transformation stages, and emerge as final output.',
    focusLabel: 'Pipeline structure · AES-128 Round 1',
    caption: 'Four deterministic operations execute in sequence on a 4×4 byte state matrix.',
  },
  {
    id: 1,
    num: '02',
    title: 'Run one operation at a time',
    description:
      'Pause mid-round, step forward or backward by one operation, and read why the active formula acts on its exact input cell without skipping steps.',
    focusLabel: 'Active step · SubBytes S-Box Lookup',
    caption: 'Cell s[0,0] = 0x19 selects S-Box row 1, col 9 → outputs 0xD4 while adjacent cells wait.',
  },
  {
    id: 2,
    num: '03',
    title: 'Inspect what changed',
    description:
      'Compare state before and after side by side, trace highlighted dependencies from source to destination, and reveal underlying math values on demand.',
    focusLabel: 'State diff · Before → Derived → After',
    caption: 'Exact before/after column values verify every byte change without hidden magic.',
  },
];

const PIPELINE_NODES = [
  { id: 'input', label: 'AddRoundKey', sample: '19 3D E3 BE' },
  { id: 'subbytes', label: 'SubBytes', sample: 'D4 27 11 AE' },
  { id: 'shiftrows', label: 'ShiftRows', sample: 'D4 BF 5D 30' },
  { id: 'mixcolumns', label: 'MixColumns', sample: '04 66 81 E5' },
];

const COLUMN_DIFFS = [
  { row: 'R0', before: '19', sbox: 'S(1,9)', after: 'D4', changed: true },
  { row: 'R1', before: '3D', sbox: 'S(3,D)', after: '27', changed: true },
  { row: 'R2', before: 'E3', sbox: 'S(E,3)', after: '11', changed: true },
  { row: 'R3', before: 'BE', sbox: 'S(B,E)', after: 'AE', changed: true },
];

export default function ScrollTransformationSection() {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeStage, setActiveStage] = useState<StageId>(0);
  const [stepCursor, setStepCursor] = useState(1);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        triggerRefs.current.forEach((el, idx) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => setActiveStage(idx as StageId),
            onEnterBack: () => setActiveStage(idx as StageId),
          });
        });
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [prefersReduced]);

  const currentStage = STAGES[activeStage];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="scroll-sequence-heading"
      className="border-b border-stone-200 py-20 lg:py-28 dark:border-zinc-800"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="max-w-2xl space-y-3">
          <div className="text-xs font-medium text-[#8a5d19] dark:text-[#d9a452]">
            Three layers of inspection
          </div>
          <h2
            id="scroll-sequence-heading"
            className="font-display text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Don’t just get the answer. Watch it take shape.
          </h2>
          <p className="text-base leading-relaxed text-stone-600 dark:text-zinc-300">
            One continuous mechanism scales from structural overview down to individual byte mathematics—without jumping between disconnected diagrams.
          </p>
        </div>

        {/* Two-Column Sequence: Left = Readable Steps / Stages, Right = Sticky Evolving Observatory */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Stage Selectors (readable & interactive independently of scroll) */}
          <div className="space-y-4 lg:col-span-5">
            {STAGES.map((stage, idx) => {
              const selected = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  ref={(node) => {
                    triggerRefs.current[idx] = node;
                  }}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  aria-pressed={selected}
                  className={cn(
                    'w-full rounded-lg border p-5 text-left transition-colors',
                    selected
                      ? 'border-[#0f3d33] bg-white dark:border-[#d9a452] dark:bg-[#111917]'
                      : 'border-stone-200/90 bg-transparent hover:border-stone-300 hover:bg-white/60 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/40'
                  )}
                >
                  <div className="flex items-baseline gap-3">
                    <span
                      className={cn(
                        'font-mono text-xs font-semibold tabular-nums',
                        selected
                          ? 'text-[#0f3d33] dark:text-[#d9a452]'
                          : 'text-stone-400 dark:text-zinc-500'
                      )}
                    >
                      {stage.num}.
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-[#0f2922] dark:text-zinc-100">
                        {stage.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sticky Continuous Visualization Specimen */}
          <div className="lg:sticky lg:top-20 lg:col-span-7">
            <div className="rounded-lg border border-stone-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111917]">
              {/* Top Instrument Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3.5 dark:border-zinc-800">
                <div className="text-xs font-medium text-stone-600 dark:text-zinc-300">
                  {currentStage.focusLabel}
                </div>

                {/* Stage Pill-free Segmented Indicator */}
                <div
                  role="tablist"
                  aria-label="Inspect understanding depth"
                  className="flex items-center gap-1 rounded-md bg-stone-100 p-0.5 dark:bg-zinc-900"
                >
                  {STAGES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={activeStage === s.id}
                      onClick={() => setActiveStage(s.id)}
                      className={cn(
                        'rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                        activeStage === s.id
                          ? 'bg-white text-[#0f2922] shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                      )}
                    >
                      Layer {s.num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Continuous State Line Pipeline (evolves across all 3 layers) */}
              <div className="mt-5 space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px] text-stone-500 dark:text-zinc-400">
                    <span>Continuous state line</span>
                    <span className="font-mono tabular-nums">
                      AES-128 · Column 0 · 32 bits
                    </span>
                  </div>

                  {/* SVG Horizontal State Track */}
                  <svg
                    viewBox="0 0 600 14"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="mb-2 hidden h-3.5 w-full sm:block"
                  >
                    <line
                      x1="18"
                      y1="7"
                      x2="582"
                      y2="7"
                      className="stroke-stone-200 dark:stroke-zinc-800"
                      strokeWidth="1.5"
                    />
                    <motion.line
                      x1="18"
                      y1="7"
                      x2={activeStage === 0 ? 582 : activeStage === 1 ? 235 : 415}
                      y2="7"
                      className="stroke-[#0f3d33] dark:stroke-[#d9a452]"
                      strokeWidth="2"
                      transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PIPELINE_NODES.map((node, idx) => {
                      const isStage1Focus = activeStage === 1 && idx === stepCursor;
                      const isDone =
                        activeStage === 0 ||
                        (activeStage === 1 && idx <= stepCursor) ||
                        (activeStage === 2 && idx <= 1);
                      return (
                        <div
                          key={node.id}
                          className={cn(
                            'rounded-md border p-3 transition-colors duration-200',
                            isStage1Focus
                              ? 'border-[#b47422] bg-[#fdf9f0] ring-2 ring-[#c79a4b]/25 dark:border-[#d9a452] dark:bg-[#1b160d] dark:ring-[#d9a452]/20'
                              : isDone
                                ? 'border-[#0f3d33]/35 bg-[#f4f8f6] dark:border-emerald-800/70 dark:bg-emerald-950/25'
                                : 'border-stone-200 bg-[#fafaf7] opacity-65 dark:border-zinc-800 dark:bg-zinc-950'
                          )}
                        >
                          <div className="text-[11px] font-medium text-stone-500 dark:text-zinc-400">
                            {idx + 1}. {node.label}
                          </div>
                          <div className="mt-1 font-mono text-xs font-semibold text-[#0f2922] tabular-nums dark:text-zinc-100">
                            {node.sample}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Evolved Layer 2 Controls: Playback & Single-Operation Cursor */}
                <motion.div
                  initial={false}
                  animate={{
                    opacity: activeStage >= 1 ? 1 : 0.45,
                  }}
                  transition={{ duration: prefersReduced ? 0 : 0.2 }}
                  className="rounded-md border border-stone-200 bg-[#fafaf7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#0f2922] dark:text-zinc-100">
                        Operation focus:
                      </span>
                      <span className="font-mono text-[#8a5d19] dark:text-[#d9a452]">
                        {PIPELINE_NODES[stepCursor].label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStage(1);
                          setStepCursor((c) => Math.max(0, c - 1));
                        }}
                        aria-label="Step back one round stage"
                        className="inline-flex h-8 items-center rounded border border-stone-200 bg-white px-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                      >
                        <Pause className="mr-1 h-3 w-3" />
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStage(1);
                          setStepCursor((c) => (c + 1) % PIPELINE_NODES.length);
                        }}
                        aria-label="Step forward one round stage"
                        className="inline-flex h-8 items-center rounded bg-[#0f3d33] px-2.5 text-xs font-semibold text-white hover:bg-[#0b2e26] dark:bg-[#1b6352]"
                      >
                        <Play className="mr-1 h-3 w-3" />
                        Step
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStepCursor(1);
                        }}
                        aria-label="Reset round stage cursor"
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Evolved Layer 3: Synchronized Before -> Derivation -> After Byte Diff */}
                <motion.div
                  initial={false}
                  animate={{
                    opacity: activeStage === 2 ? 1 : 0.4,
                  }}
                  transition={{ duration: prefersReduced ? 0 : 0.2 }}
                  className="rounded-md border border-stone-200 bg-[#fafaf7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="mb-2.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0f2922] dark:text-zinc-100">
                      State diff inspector (SubBytes Column 0)
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      4 bytes transformed
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
                    {COLUMN_DIFFS.map((cell) => (
                      <div
                        key={cell.row}
                        className={cn(
                          'rounded border px-2.5 py-2 transition-colors',
                          activeStage === 2
                            ? 'border-[#0f3d33]/35 bg-white dark:border-emerald-700/60 dark:bg-zinc-900'
                            : 'border-stone-200 bg-white/70 dark:border-zinc-800 dark:bg-zinc-900/50'
                        )}
                      >
                        <div className="text-[10px] text-stone-400 dark:text-zinc-500">
                          {cell.row} · {cell.sbox}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 font-semibold">
                          <span className="text-stone-500 dark:text-zinc-400">{cell.before}</span>
                          <ArrowRight className="h-3 w-3 text-[#8a5d19] dark:text-[#d9a452]" />
                          <span className="text-[#0f3d33] dark:text-emerald-300">{cell.after}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                  {currentStage.caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
