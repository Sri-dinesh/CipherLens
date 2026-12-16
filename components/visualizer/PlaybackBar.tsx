'use client';

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlaybackBarProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  instantMode: boolean;
  phases: { label: string; firstStep: number }[];
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRestart: () => void;
  onResetInputs: () => void;
  onScrub: (step: number) => void;
  onSpeedChange: (speed: number) => void;
  onToggleInstant: () => void;
}

export function PlaybackBar({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  instantMode,
  phases,
  onPlayPause,
  onPrev,
  onNext,
  onRestart,
  onResetInputs,
  onScrub,
  onSpeedChange,
  onToggleInstant,
}: PlaybackBarProps) {
  const isComplete = currentStep >= totalSteps - 1;
  const statusLabel = isPlaying ? 'Running' : isComplete ? 'Complete' : 'Paused';

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
      aria-label="Visualization playback controls"
    >
      {/* Top Timeline Slider Row */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-xs">
          <span
            data-testid="playback-status"
            className={cn(
              'font-semibold',
              isPlaying
                ? 'text-sky-700 dark:text-sky-400'
                : isComplete
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300'
            )}
          >
            {statusLabel}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200" data-testid="step-counter">
            Step {currentStep + 1} of {totalSteps}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {phases.length > 1 && (
            <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <span className="whitespace-nowrap">Jump Phase:</span>
              <select
                aria-label="Jump to phase or round"
                value={
                  [...phases].reverse().find((p) => p.firstStep <= currentStep)?.firstStep ?? 0
                }
                onChange={(e) => onScrub(Number(e.target.value))}
                className="max-w-[180px] rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                {phases.map((p) => (
                  <option key={`${p.firstStep}-${p.label}`} value={p.firstStep}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Scrubbing Range */}
      <div className="mb-3">
        <label htmlFor="step-timeline-slider" className="sr-only">
          Step timeline scrubber
        </label>
        <input
          id="step-timeline-slider"
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          onChange={(e) => onScrub(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-sky-700 dark:accent-sky-500"
        />
      </div>

      {/* Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onPlayPause}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? 'Pause' : isComplete ? 'Replay' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={currentStep <= 0}
            aria-label="Previous step"
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={currentStep >= totalSteps - 1}
            aria-label="Next step"
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart visualization"
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SkipBack className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onResetInputs}
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Inputs</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span>Speed:</span>
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value={0.5}>0.5×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>
          </label>

          <button
            type="button"
            onClick={onToggleInstant}
            aria-pressed={instantMode}
            className={cn(
              'inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap',
              instantMode
                ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
            )}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Instant</span>
          </button>
        </div>
      </div>
    </div>
  );
}
