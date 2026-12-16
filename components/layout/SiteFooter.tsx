'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Moon, Sun, Trash2 } from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';

export function SiteFooter() {
  const { state, toggleTheme, clearAllData } = useLearning();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <footer className="border-t border-slate-200 bg-white py-8 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-medium text-slate-800 dark:text-slate-200">
            CipherLens — Interactive Information Security Visualizations
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Educational notice: Teaching implementations use small parameters and readable step states. Never use legacy algorithms or teaching code to protect production data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/algorithms"
            className="text-xs font-medium text-slate-700 hover:text-sky-700 whitespace-nowrap dark:text-slate-300 dark:hover:text-sky-400"
          >
            All 56 Algorithms
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {state.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{state.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-700 whitespace-nowrap dark:border-slate-800 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Saved Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
