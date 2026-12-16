'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { HeroObservatory } from './HeroObservatory';
import { SyllabusDirectory, SyllabusUnitPreview } from './SyllabusDirectory';
import { WorkspaceDetailsSection } from './WorkspaceDetailsSection';
import { ContinueLearningBanner } from './ContinueLearningBanner';

const ScrollTransformationSection = dynamic(
  () => import('./ScrollTransformationSection'),
  {
    loading: () => (
      <section className="border-b border-stone-200 py-20 lg:py-28 dark:border-zinc-800">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-medium text-[#8a5d19] dark:text-[#d9a452]">
              Three layers of inspection
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50">
              Don’t just get the answer. Watch it take shape.
            </h2>
          </div>
        </div>
      </section>
    ),
  }
);

interface Props {
  units: SyllabusUnitPreview[];
  totalAlgorithms: number;
}

export function LandingView({ units, totalAlgorithms }: Props) {
  const prefersReduced = useReducedMotion();

  return (
    <div>
      {/* 1. Hero: Immediate Clarity + Live Algorithm Observatory */}
      <section className="border-b border-stone-200 bg-[#fafaf7] py-10 sm:py-12 lg:py-16 dark:border-zinc-800 dark:bg-[#0b1110]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Primary Conversion */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6 lg:col-span-5"
            >
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wide text-[#8a5d19] dark:text-[#d9a452]">
                  Information Security, made visible
                </p>

                <h1
                  className="font-display text-4xl font-semibold tracking-tight text-[#0f2922] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-zinc-50"
                  style={{ textWrap: 'balance' }}
                >
                  See the math. Follow every step.
                </h1>

                <p className="max-w-lg text-base leading-relaxed text-stone-600 dark:text-zinc-300">
                  Explore classical ciphers, AES, RSA, SHA, digital signatures, and security protocols through interactive visualizations you can pause, rewind, and inspect.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/algorithms/caesar-cipher"
                    className="inline-flex h-11 items-center gap-2 rounded-md bg-[#0f3d33] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0b2e26] whitespace-nowrap dark:bg-[#1b6352] dark:hover:bg-[#227964]"
                  >
                    <span>Start visualizing</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/algorithms"
                    className="inline-flex h-11 items-center rounded-md border border-stone-300 bg-white px-5 text-sm font-semibold text-[#0f2922] transition-colors hover:bg-stone-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Browse the syllabus
                  </Link>
                </div>

                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  No sign-up. Your progress stays in your browser across all {totalAlgorithms} modules.
                </p>
              </div>
            </motion.div>

            {/* Right Interactive Product Specimen */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0 : 0.42,
                delay: prefersReduced ? 0 : 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="min-w-0 lg:col-span-7"
            >
              <HeroObservatory />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Returning-Learner Banner (strictly hidden for new visitors) */}
      <ContinueLearningBanner />

      {/* 3. Signature Scroll-Assisted 3-Stage Sequence (lazy-loaded) */}
      <ScrollTransformationSection />

      {/* 4. Five-Unit Syllabus Explorer */}
      <SyllabusDirectory units={units} />

      {/* 5. Workspace Details */}
      <WorkspaceDetailsSection />

      {/* 6. Final Spacious Conversion Section with State Line Resolution */}
      <section aria-labelledby="final-cta-heading" className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-4 text-center sm:px-6 lg:px-8">
          {/* Resolving Vertical State Line Motif */}
          <svg
            viewBox="0 0 24 64"
            aria-hidden="true"
            className="mx-auto mb-6 h-16 w-6"
          >
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="52"
              className="stroke-stone-300 dark:stroke-zinc-700"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="10" r="2.5" className="fill-[#8a5d19] dark:fill-[#d9a452]" />
            <circle cx="12" cy="30" r="2.5" className="fill-stone-400 dark:fill-zinc-500" />
            <circle cx="12" cy="52" r="4" className="fill-[#0f3d33] dark:fill-emerald-400" />
          </svg>

          <h2
            id="final-cta-heading"
            className="font-display mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Choose an algorithm. Make it make sense.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base text-stone-600 dark:text-zinc-300">
            Start with a simple cipher or jump directly into the topic you are studying.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/algorithms/caesar-cipher"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#0f3d33] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0b2e26] whitespace-nowrap dark:bg-[#1b6352] dark:hover:bg-[#227964]"
            >
              <span>Start with a first visualization</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/algorithms"
              className="inline-flex h-11 items-center rounded-md border border-stone-300 bg-white px-5 text-sm font-semibold text-[#0f2922] transition-colors hover:bg-stone-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Browse all algorithms
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
