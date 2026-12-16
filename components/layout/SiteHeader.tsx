'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useLearning } from '@/components/providers/LearningProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/algorithms', label: 'Algorithms' },
  { href: '/#units', label: 'Units' },
  { href: '/glossary', label: 'Glossary' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/algorithms?view=progress', label: 'Progress' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { state, hydrated, toggleTheme } = useLearning();
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isDark = hydrated ? state.theme === 'dark' : false;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-stone-200/90 bg-[#fafaf7]/95 backdrop-blur-sm transition-[background-color,border-color] duration-200 dark:border-zinc-800/90 dark:bg-[#0b1110]/95',
        scrolled && 'shadow-xs'
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 transition-[height] duration-200 sm:px-6 lg:px-8',
          scrolled ? 'h-13' : 'h-15'
        )}
      >
        {/* Zone 1: Brand Wordmark */}
        <Link
          href="/"
          className="font-display text-xl font-semibold tracking-tight text-[#0f2922] whitespace-nowrap shrink-0 dark:text-[#f2f5f3]"
        >
          CryptLens
        </Link>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-zinc-300"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/algorithms' && pathname.startsWith('/algorithms');
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'group relative whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#0f3d33] dark:hover:text-[#f2f5f3]',
                  active && 'text-[#0f3d33] dark:text-[#d9a452]'
                )}
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[#0f3d33] transition-transform duration-200 dark:bg-[#d9a452]',
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme Control + Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/algorithms/caesar-cipher"
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-md bg-[#0f3d33] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0b2e26] whitespace-nowrap shrink-0 dark:bg-[#1b6352] dark:hover:bg-[#227964]"
          >
            Start visualizing
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-800 hover:bg-stone-100 md:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={prefersReduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReduced ? 0 : 0.16, ease: 'easeOut' }}
            className="border-t border-stone-200 bg-[#fafaf7] px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-[#0b1110]"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-stone-800 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/algorithms/caesar-cipher"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-md bg-[#0f3d33] px-4 text-sm font-semibold text-white hover:bg-[#0b2e26] dark:bg-[#1b6352] dark:hover:bg-[#227964]"
              >
                Start visualizing
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
