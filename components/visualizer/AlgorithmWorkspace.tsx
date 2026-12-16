'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';
import { getAdjacentAlgorithms, getAlgorithmBySlug } from '@/lib/algorithms/registry';
import { DetailLevel, ExecutionOutput } from '@/lib/algorithms/types';
import { cn } from '@/lib/utils';
import { PlaybackBar } from './PlaybackBar';
import { StateInspector } from './StateInspector';
import { VisualizationStage } from './VisualizationStage';

interface Props {
  slug: string;
}

export function AlgorithmWorkspace({ slug }: Props) {
  const { hydrated } = useLearning();
  return <AlgorithmWorkspaceInner key={`${slug}-${hydrated ? 'h' : 's'}`} slug={slug} />;
}

function AlgorithmWorkspaceInner({ slug }: Props) {
  const spec = getAlgorithmBySlug(slug);
  const { prev, next } = useMemo(() => getAdjacentAlgorithms(slug), [slug]);
  const {
    state,
    hydrated,
    toggleTheme,
    toggleBookmark,
    toggleCompleted,
    recordVisit,
    setNote,
    saveAlgorithmInputs,
    updatePlaybackPrefs,
  } = useLearning();

  const initialMergedInputs = useMemo(() => {
    if (!spec) return {};
    const saved = hydrated ? state.savedInputs[spec.slug] : undefined;
    if (saved && Object.keys(saved).length > 0) {
      const merged = { ...spec.defaultInputs, ...saved };
      if (spec.validate(merged).valid) {
        return merged;
      }
    }
    return spec.defaultInputs;
  }, [spec, hydrated, state.savedInputs]);

  const [draftInputs, setDraftInputs] = useState<Record<string, string>>(() => initialMergedInputs);
  const [appliedInputs, setAppliedInputs] = useState<Record<string, string>>(
    () => initialMergedInputs
  );
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    theory: false,
    terminology: false,
    observations: false,
    mistakes: false,
  });

  // Record visit once hydrated
  useEffect(() => {
    if (!hydrated || !spec) return;
    recordVisit(spec.slug);
  }, [hydrated, spec, recordVisit]);

  const execution: ExecutionOutput | null = useMemo(() => {
    if (!spec) return null;
    try {
      return spec.execute(appliedInputs);
    } catch {
      return spec.execute(spec.defaultInputs);
    }
  }, [spec, appliedInputs]);

  const steps = useMemo(() => execution?.steps ?? [], [execution]);
  const safeStepIdx = Math.min(currentStepIdx, Math.max(0, steps.length - 1));
  const activeStep = steps[safeStepIdx];

  const phases = useMemo(() => {
    const out: { label: string; firstStep: number }[] = [];
    const seen = new Set<string>();
    steps.forEach((st) => {
      if (!seen.has(st.phase)) {
        seen.add(st.phase);
        out.push({ label: st.phase, firstStep: st.index });
      }
    });
    return out;
  }, [steps]);

  const speed = state.playbackPrefs.speed;
  const instantMode = state.playbackPrefs.instantMode;
  const detailLevel = state.playbackPrefs.detailLevel;

  // Autoplay loop
  useEffect(() => {
    if (!isPlaying || steps.length <= 1 || safeStepIdx >= steps.length - 1) return;
    const baseMs = instantMode ? 180 : 1250;
    const interval = Math.max(150, Math.round(baseMs / speed));
    const timer = window.setTimeout(() => {
      setCurrentStepIdx((prevIdx) => {
        const nextIdx = prevIdx + 1;
        if (nextIdx >= steps.length - 1) {
          setIsPlaying(false);
        }
        return Math.min(nextIdx, steps.length - 1);
      });
    }, interval);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIdx, steps.length, speed, instantMode]);

  // Keyboard shortcuts when focus is outside form controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIdx((i) => Math.min(i + 1, Math.max(0, steps.length - 1)));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIdx((i) => Math.max(i - 1, 0));
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && safeStepIdx >= steps.length - 1) {
            setCurrentStepIdx(0);
          }
          return !p;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length, safeStepIdx]);

  const applyNewInputs = useCallback(
    (nextInputs: Record<string, string>) => {
      if (!spec) return;
      const res = spec.validate(nextInputs);
      if (!res.valid) {
        setValidationErrors(res.errors);
        return;
      }
      setValidationErrors({});
      setAppliedInputs(nextInputs);
      setCurrentStepIdx(0);
      setIsPlaying(false);
      saveAlgorithmInputs(spec.slug, nextInputs);
    },
    [spec, saveAlgorithmInputs]
  );

  if (!spec || !execution || !activeStep) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Algorithm Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          We could not find an interactive module for &ldquo;{slug}&rdquo;.
        </p>
        <Link
          href="/algorithms"
          className="mt-6 inline-flex items-center rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
        >
          Browse All 56 Algorithms
        </Link>
      </div>
    );
  }

  const isBookmarked = state.bookmarks.includes(spec.slug);
  const isCompleted = state.completed.includes(spec.slug);
  const userNote = state.notes[spec.slug] ?? '';

  const handleFieldChange = (key: string, value: string) => {
    setDraftInputs((prevDraft) => ({ ...prevDraft, [key]: value }));
    if (validationErrors[key]) {
      setValidationErrors((prevErr) => {
        const copy = { ...prevErr };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleResetInputs = () => {
    setDraftInputs(spec.defaultInputs);
    setValidationErrors({});
    setAppliedInputs(spec.defaultInputs);
    setCurrentStepIdx(0);
    setIsPlaying(false);
    saveAlgorithmInputs(spec.slug, spec.defaultInputs);
  };

  const handlePreset = (values: Record<string, string>) => {
    const merged = { ...spec.defaultInputs, ...values };
    setDraftInputs(merged);
    applyNewInputs(merged);
  };

  const handleGenerateExample = () => {
    if (!spec.generateExample) return;
    const generated = { ...spec.defaultInputs, ...spec.generateExample() };
    setDraftInputs(generated);
    applyNewInputs(generated);
  };

  const toggleSection = (key: string) => {
    setOpenSections((prevSec) => ({ ...prevSec, [key]: !prevSec[key] }));
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumbs & Action Bar */}
      <div className="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-4 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/algorithms" className="hover:text-sky-700 dark:hover:text-sky-400">
              Curriculum
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/algorithms?unit=${spec.unitId}`}
              className="hover:text-sky-700 dark:hover:text-sky-400"
            >
              {spec.unitTitle.split(':')[0]}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{spec.category}</span>
          </nav>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            {spec.name}
          </h1>
          <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300">{spec.purpose}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => toggleBookmark(spec.slug)}
            aria-pressed={isBookmarked}
            className={cn(
              'inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap',
              isBookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            )}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleCompleted(spec.slug)}
            aria-pressed={isCompleted}
            className={cn(
              'inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap',
              isCompleted
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {state.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {spec.legacyWarning && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{spec.legacyWarning}</span>
        </div>
      )}

      {/* Main Workspace Grid: Left/Top = Stage + Explanation + Controls; Right = Inputs + Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Primary Column (8 cols on lg) */}
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {/* 1. Interactive Visualization Stage */}
          <section
            aria-label="Interactive visualization stage"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 space-y-2.5 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums dark:bg-sky-950/70 dark:text-sky-200">
                    Step {safeStepIdx + 1} / {steps.length}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {activeStep.phase}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStep.operation}</span>
                </div>

                {/* Detail Level Segmented Control */}
                <div
                  role="group"
                  aria-label="Visualization detail level"
                  className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
                >
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'round', label: 'Phase' },
                      { id: 'operation', label: 'Operation' },
                      { id: 'inspector', label: 'Inspector' },
                    ] as { id: DetailLevel; label: string }[]
                  ).map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => updatePlaybackPrefs({ detailLevel: lvl.id })}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                        detailLevel === lvl.id
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      )}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <svg
                viewBox="0 0 100 2"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <rect
                  x="0"
                  y="0"
                  width={steps.length > 0 ? ((safeStepIdx + 1) / steps.length) * 100 : 100}
                  height="2"
                  className="fill-sky-600 transition-all duration-200 dark:fill-sky-400"
                />
              </svg>
            </div>

            <VisualizationStage
              visual={activeStep.visual}
              detailLevel={detailLevel}
              instantMode={instantMode}
            />

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Legend:</span>
              {spec.legend.map((item) => (
                <div key={item.symbol} className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                      item.colorClass
                    )}
                  >
                    {item.symbol}
                  </span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Current-Step Explanation */}
          <section
            aria-live="polite"
            aria-label="Current step explanation"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-1 text-[11px] font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              What Happens In Step {safeStepIdx + 1}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50" data-testid="step-title">
                {activeStep.title}
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Line {Array.isArray(activeStep.pseudocodeLine) ? activeStep.pseudocodeLine.join(', ') : activeStep.pseudocodeLine}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300" data-testid="step-explanation">
              {activeStep.explanation}
            </p>

            {activeStep.auxiliary.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {activeStep.auxiliary.map((aux) => (
                  <div
                    key={aux.label}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 font-mono text-xs',
                      aux.highlight
                        ? 'border-sky-300 bg-sky-50/70 text-sky-950 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-100'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                    )}
                  >
                    <span className="mr-1.5 text-slate-500 dark:text-slate-400">{aux.label}:</span>
                    <span className="font-semibold break-all">{aux.value}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Playback Controls */}
          <PlaybackBar
            currentStep={safeStepIdx}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            speed={speed}
            instantMode={instantMode}
            phases={phases}
            onPlayPause={() => {
              if (!isPlaying && safeStepIdx >= steps.length - 1) {
                setCurrentStepIdx(0);
              }
              setIsPlaying((p) => !p);
            }}
            onPrev={() => {
              setIsPlaying(false);
              setCurrentStepIdx((i) => Math.max(0, i - 1));
            }}
            onNext={() => {
              setIsPlaying(false);
              setCurrentStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            onRestart={() => {
              setIsPlaying(false);
              setCurrentStepIdx(0);
            }}
            onResetInputs={handleResetInputs}
            onScrub={(idx) => {
              setIsPlaying(false);
              setCurrentStepIdx(idx);
            }}
            onSpeedChange={(nextSpeed) => updatePlaybackPrefs({ speed: nextSpeed })}
            onToggleInstant={() => updatePlaybackPrefs({ instantMode: !instantMode })}
          />

          {/* 5. Synchronized State Inspector */}
          <section
            aria-label="Synchronized state inspector"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-slate-50">
              Synchronized State Inspector &amp; Pseudocode
            </h2>
            <StateInspector
              step={activeStep}
              pseudocode={spec.supporting.pseudocode}
              expanded={detailLevel === 'inspector' || detailLevel === 'operation'}
            />
          </section>
        </div>

        {/* Right / Secondary Column (4 cols on lg): 4. Dynamic Inputs + Summary + Supporting */}
        <aside className="min-w-0 space-y-4 lg:col-span-4">
          {/* Dynamic Input Panel */}
          <section
            aria-label="Algorithm inputs"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                Dynamic Inputs
              </h2>
              {spec.generateExample && (
                <button
                  type="button"
                  onClick={handleGenerateExample}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Sparkles className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                  <span>Example</span>
                </button>
              )}
            </div>

            {spec.presets.length > 0 && (
              <div className="mb-4">
                <div className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {spec.presets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      title={preset.description}
                      onClick={() => handlePreset(preset.values)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-sky-600 dark:hover:bg-sky-950/40"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyNewInputs(draftInputs);
              }}
              className="space-y-3"
              noValidate
            >
              {spec.fields.map((field) => {
                const err = validationErrors[field.key];
                const inputId = `field-${spec.slug}-${field.key}`;
                return (
                  <div key={field.key}>
                    <label
                      htmlFor={inputId}
                      className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      {field.label}
                    </label>
                    {field.type === 'select' ? (
                      <select
                        id={inputId}
                        value={draftInputs[field.key] ?? ''}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        id={inputId}
                        rows={3}
                        value={draftInputs[field.key] ?? ''}
                        placeholder={field.placeholder}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    ) : (
                      <input
                        id={inputId}
                        type={field.type}
                        min={field.min}
                        max={field.max}
                        value={draftInputs[field.key] ?? ''}
                        placeholder={field.placeholder}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className={cn(
                          'w-full rounded-lg border bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:bg-slate-950 dark:text-slate-100',
                          err
                            ? 'border-rose-500 dark:border-rose-500'
                            : 'border-slate-200 dark:border-slate-700'
                        )}
                      />
                    )}
                    {field.helperText && !err && (
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {field.helperText}
                      </p>
                    )}
                    {err && (
                      <p
                        role="alert"
                        className="mt-1 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{err}</span>
                      </p>
                    )}
                  </div>
                );
              })}

              <button
                type="submit"
                className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                Apply Inputs &amp; Regenerate Steps
              </button>
            </form>
          </section>

          {/* Input / Output Summary */}
          <section
            aria-label="Execution summary"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-slate-50">
              Input / Output Summary
            </h2>
            <div className="space-y-2 font-mono text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[10px] text-slate-500">Input</div>
                <div className="mt-0.5 break-all text-slate-900 dark:text-slate-100">
                  {execution.summary.inputSummary}
                </div>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5 dark:border-emerald-900 dark:bg-emerald-950/30">
                <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Output</div>
                <div className="mt-0.5 break-all font-semibold text-emerald-950 dark:text-emerald-100" data-testid="summary-output">
                  {execution.summary.outputSummary}
                </div>
              </div>
              {execution.summary.metrics.map((m) => (
                <div key={m.label} className="flex min-w-0 justify-between gap-2 pt-1 text-xs">
                  <span className="shrink-0 text-slate-500 dark:text-slate-400">{m.label}</span>
                  <span className="min-w-0 break-all text-right font-semibold text-slate-800 dark:text-slate-200">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Personal Study Notes */}
          <section
            aria-label="Personal study notes"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <label
              htmlFor={`notes-${spec.slug}`}
              className="mb-2 block font-display text-sm font-bold text-slate-900 dark:text-slate-50"
            >
              Personal Study Notes
            </label>
            <textarea
              id={`notes-${spec.slug}`}
              rows={3}
              value={userNote}
              onChange={(e) => setNote(spec.slug, e.target.value)}
              placeholder="Write exam notes or observations here (saved locally in your browser)..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </section>

          {/* Collapsible Supporting Theory & Reference */}
          <section
            aria-label="Supporting theory and reference"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-slate-50">
              Supporting Study Reference
            </h2>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {[
                {
                  id: 'theory',
                  title: 'Concise Theory & Complexity',
                  content: (
                    <div className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <p>{spec.supporting.theory}</p>
                      <p>
                        <strong className="text-slate-800 dark:text-slate-100">Complexity:</strong>{' '}
                        {spec.supporting.complexity}
                      </p>
                      <p>
                        <strong className="text-slate-800 dark:text-slate-100">Security Status:</strong>{' '}
                        {spec.supporting.securityStatus}
                      </p>
                    </div>
                  ),
                },
                {
                  id: 'terminology',
                  title: 'Terminology & Prerequisites',
                  content: (
                    <dl className="space-y-2 text-xs">
                      {spec.supporting.terminology.map((t) => (
                        <div key={t.term}>
                          <dt className="font-semibold text-slate-800 dark:text-slate-100">{t.term}</dt>
                          <dd className="text-slate-600 dark:text-slate-300">{t.definition}</dd>
                        </div>
                      ))}
                    </dl>
                  ),
                },
                {
                  id: 'observations',
                  title: 'Important Observations',
                  content: (
                    <ul className="list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                      {spec.supporting.observations.map((obs, idx) => (
                        <li key={idx}>{obs}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  id: 'mistakes',
                  title: 'Common Exam & Implementation Mistakes',
                  content: (
                    <ul className="list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                      {spec.supporting.commonMistakes.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  ),
                },
              ].map((sec) => {
                const open = !!openSections[sec.id];
                return (
                  <div key={sec.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => toggleSection(sec.id)}
                      className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-slate-800 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400"
                    >
                      <span>{sec.title}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 transition-transform',
                          open && 'rotate-180'
                        )}
                      />
                    </button>
                    {open && <div className="mt-2">{sec.content}</div>}
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* Previous / Next Algorithm Footer Nav */}
      <nav
        aria-label="Adjacent algorithms"
        className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
      >
        {prev ? (
          <Link
            href={`/algorithms/${prev.slug}`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span>
              Previous: <strong>{prev.name}</strong>
            </span>
          </Link>
        ) : (
          <div />
        )}

        {next && (
          <Link
            href={`/algorithms/${next.slug}`}
            className="inline-flex items-center justify-end gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>
              Next: <strong>{next.name}</strong>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </Link>
        )}
      </nav>
    </div>
  );
}
