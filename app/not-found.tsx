import Link from 'next/link';
import { ArrowRight, BookOpen, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[920px] flex-col items-start px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wide text-[#8a5d19] dark:text-[#d9a452]">
        404 · Page not found
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#0f2922] sm:text-4xl dark:text-zinc-50">
        This algorithm or reference page does not exist.
      </h1>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-stone-600 dark:text-zinc-300">
        The URL you opened is not part of the CryptLens curriculum. Return to the full 56-algorithm syllabus or open one of the interactive labs directly.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/algorithms"
          className="inline-flex h-11 items-center gap-2 rounded-md bg-[#0f3d33] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0b2e26] dark:bg-[#1b6352] dark:hover:bg-[#227964]"
        >
          <BookOpen className="h-4 w-4" />
          <span>Browse 56 algorithms</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-md border border-stone-300 bg-white px-5 text-sm font-semibold text-[#0f2922] transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <Home className="h-4 w-4" />
          <span>Return home</span>
        </Link>
      </div>
    </div>
  );
}
