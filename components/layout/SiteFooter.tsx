'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Moon, Sun, Trash2 } from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';

export function SiteFooter() {
  const { state, hydrated, toggleTheme, clearAllData } = useLearning();
  const [confirmClear, setConfirmClear] = useState(false);
  const isDark = hydrated ? state.theme === 'dark' : false;

  return (
    <footer className="border-t border-stone-200 bg-[#f5f4ef] py-10 text-sm text-stone-600 dark:border-zinc-800 dark:bg-[#090e0d] dark:text-zinc-400">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div className="max-w-xl space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="font-display text-base font-semibold tracking-tight text-[#0f2922] dark:text-zinc-100"
            >
              CryptLens
            </Link>
            <span className="text-stone-400 dark:text-zinc-600" aria-hidden="true">·</span>
            <span className="text-xs text-stone-600 dark:text-zinc-400">
              Interactive Information Security observatory for university learners.
            </span>
          </div>
          <p className="text-xs leading-relaxed text-stone-500 dark:text-zinc-500">
            Educational notice: Visualizations use readable parameters and transparent step states for instruction. Never use legacy ciphers or teaching implementations to protect production secrets.
          </p>
          <p className="text-xs text-stone-600 dark:text-zinc-400">
            Made by{' '}
            <a
              href="https://github.com/Sri-dinesh"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
            >
              sridinesh
            </a>{' '}
            for learners &amp; cryptography students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs shrink-0">
          <Link
            href="/algorithms"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            Algorithms (56)
          </Link>
          <Link
            href="/glossary"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            Glossary
          </Link>
          <Link
            href="/about"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            About
          </Link>
          <Link
            href="/methodology"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            Methodology
          </Link>
          <Link
            href="/sources"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            Sources
          </Link>
          <a
            href="/feed.xml"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            RSS
          </a>
          <a
            href="/llms.txt"
            className="font-medium text-stone-700 hover:text-[#0f3d33] hover:underline underline-offset-4 whitespace-nowrap dark:text-zinc-300 dark:hover:text-[#d9a452]"
          >
            llms.txt
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 font-medium text-stone-700 transition-colors hover:bg-stone-100 whitespace-nowrap dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{isDark ? 'Light theme' : 'Dark theme'}</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 font-medium text-stone-600 transition-colors hover:border-rose-300 hover:text-rose-700 whitespace-nowrap dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-rose-800 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset local progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                }}
                className="h-8 rounded-md bg-rose-700 px-3 font-semibold text-white hover:bg-rose-800 whitespace-nowrap"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-8 rounded-md border border-stone-200 bg-white px-2.5 font-medium text-stone-700 hover:bg-stone-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
