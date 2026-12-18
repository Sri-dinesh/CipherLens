import React from 'react';
import Link from 'next/link';
import { ArrowRight, ListChecks, ShieldAlert } from 'lucide-react';
import { PLAIN_ALGORITHM_GUIDES } from '@/lib/algorithms/plainGuides';
import { getAlgorithmBySlug } from '@/lib/algorithms/registry';
import { AlgorithmSpec, ExecutionOutput } from '@/lib/algorithms/types';
import { getGlossaryById } from '@/lib/seo/glossary';
import { getAlgorithmReferenceMeta } from '@/lib/seo/standards';

interface Props {
  spec: AlgorithmSpec;
  execution: ExecutionOutput;
}

export function AlgorithmReferenceArticle({ spec, execution }: Props) {
  const plainGuide = PLAIN_ALGORITHM_GUIDES[spec.slug];
  const refMeta = getAlgorithmReferenceMeta(spec.slug, spec.unitId);
  const prerequisiteSpecs = refMeta.prerequisites
    .map((slug) => getAlgorithmBySlug(slug))
    .filter((a): a is AlgorithmSpec => Boolean(a));
  const relatedSpecs = refMeta.related
    .map((slug) => getAlgorithmBySlug(slug))
    .filter((a): a is AlgorithmSpec => Boolean(a));
  const glossaryEntries = refMeta.glossaryTerms
    .map((id) => getGlossaryById(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const allSteps = execution.steps;
  const maxDisplayedSteps = 12;
  const displayedSteps =
    allSteps.length <= maxDisplayedSteps
      ? allSteps
      : [
          ...allSteps.slice(0, 6),
          ...allSteps.slice(allSteps.length - 4),
        ];
  const stepsTrimmed = allSteps.length > maxDisplayedSteps;

  return (
    <article
      aria-labelledby="simple-working-heading"
      className="mx-auto max-w-[1380px] border-t border-stone-200 px-4 py-12 sm:px-6 lg:px-8 dark:border-zinc-800"
    >
      <div className="max-w-4xl space-y-12">
        {plainGuide && (
          <section
            id="how-it-works"
            aria-labelledby="simple-working-heading"
            className="scroll-mt-24 space-y-6"
          >
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
                {spec.unitTitle} · Plain-English guide
              </div>
              <h2
                id="simple-working-heading"
                className="font-display text-2xl font-semibold tracking-tight text-[#0f2922] sm:text-3xl dark:text-zinc-50"
                style={{ textWrap: 'balance' }}
              >
                How {spec.name} works
              </h2>
              <p className="text-base leading-relaxed text-stone-700 dark:text-zinc-200">
                {plainGuide.overview}
              </p>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#0f2922] dark:text-zinc-50">
                <ListChecks className="h-4 w-4 shrink-0 text-[#0f3d33] dark:text-[#d9a452]" />
                <span>Step-by-step flow</span>
              </h3>
              <ol className="mt-4 space-y-3">
                {plainGuide.howItWorks.map((stepText, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 text-sm leading-relaxed text-stone-700 dark:text-zinc-300"
                  >
                    <span className="mt-0.5 shrink-0 font-mono text-xs font-semibold text-[#0f3d33] tabular-nums dark:text-[#d9a452]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            {plainGuide.rules.length > 0 && (
              <div
                aria-label="Important rules and conditions"
                className="rounded-lg border border-[#d9a452]/55 bg-[#fdf8ed] p-5 sm:p-6 dark:border-[#d9a452]/35 dark:bg-[#231b0e]/55"
              >
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#0f2922] dark:text-zinc-50">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-[#8a5d19] dark:text-[#d9a452]" />
                  <span>Important rules to remember</span>
                </h3>
                <ul className="mt-4 space-y-3">
                  {plainGuide.rules.map((rule) => (
                    <li
                      key={rule.title}
                      className="text-sm leading-relaxed text-stone-800 dark:text-zinc-200"
                    >
                      <strong className="font-semibold text-[#0f2922] dark:text-zinc-50">
                        {rule.title}:
                      </strong>{' '}
                      <span className="text-stone-700 dark:text-zinc-300">{rule.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="rounded-lg border border-stone-200 bg-[#f5f4ef] px-4 py-3 text-sm leading-relaxed text-[#0f2922] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              <strong className="font-semibold">Quick summary:</strong> {plainGuide.keyTakeaway}
            </p>
          </section>
        )}

        <section id="definition" className="scroll-mt-24 space-y-3 border-t border-stone-200 pt-8 dark:border-zinc-800">
          <div className="text-xs font-semibold text-[#8a5d19] dark:text-[#d9a452]">
            {spec.unitTitle} · {spec.category}
          </div>
          <h2
            id="guide-heading"
            className="font-display text-2xl font-semibold tracking-tight text-[#0f2922] sm:text-3xl dark:text-zinc-50"
          >
            Technical background &amp; complexity
          </h2>
          <p className="text-sm leading-relaxed text-stone-700 dark:text-zinc-300">
            {spec.supporting.theory}
          </p>

          <dl className="grid gap-4 border-y border-stone-200 py-4 sm:grid-cols-2 dark:border-zinc-800">
            <div>
              <dt className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                Computational complexity
              </dt>
              <dd className="mt-1 font-mono text-xs text-[#0f2922] dark:text-zinc-100">
                {spec.supporting.complexity}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                Practical security status
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-zinc-300">
                {spec.supporting.securityStatus}
              </dd>
            </div>
          </dl>
        </section>

        <section id="worked-example" className="scroll-mt-24 space-y-4">
          <h3 className="font-display text-xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Worked example ({allSteps.length} steps)
          </h3>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            With the default parameters loaded in the interactive workspace above, {spec.name} maps{' '}
            <code className="font-mono text-xs text-[#0f2922] dark:text-zinc-100">
              {execution.summary.inputSummary}
            </code>{' '}
            to{' '}
            <code className="font-mono text-xs font-semibold text-[#0f3d33] dark:text-[#d9a452]">
              {execution.summary.outputSummary}
            </code>
            .
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                Default Parameters
              </div>
              <dl className="mt-2 space-y-1.5 text-xs">
                {spec.fields.map((field) => (
                  <div key={field.key} className="flex min-w-0 justify-between gap-3">
                    <dt className="text-stone-600 dark:text-zinc-400">{field.label}</dt>
                    <dd className="min-w-0 break-all text-right font-mono font-semibold text-[#0f2922] dark:text-zinc-100">
                      {spec.defaultInputs[field.key] ?? '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                Result Summary
              </div>
              <dl className="mt-2 space-y-1.5 text-xs">
                <div className="flex min-w-0 justify-between gap-3">
                  <dt className="text-stone-600 dark:text-zinc-400">Output</dt>
                  <dd className="min-w-0 break-all text-right font-mono font-semibold text-[#0f3d33] dark:text-[#d9a452]">
                    {execution.summary.outputSummary}
                  </dd>
                </div>
                {execution.summary.metrics.map((m) => (
                  <div key={m.label} className="flex min-w-0 justify-between gap-3">
                    <dt className="text-stone-600 dark:text-zinc-400">{m.label}</dt>
                    <dd className="min-w-0 break-all text-right font-mono text-[#0f2922] dark:text-zinc-200">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#f5f4ef] text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <th className="px-3.5 py-2.5 font-semibold">Step</th>
                  <th className="px-3.5 py-2.5 font-semibold">Phase</th>
                  <th className="px-3.5 py-2.5 font-semibold">Transformation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-zinc-800">
                {displayedSteps.map((step, i) => (
                  <React.Fragment key={step.index}>
                    {stepsTrimmed && i === 6 && (
                      <tr>
                        <td
                          colSpan={3}
                          className="bg-stone-50 px-3.5 py-2 font-mono text-[11px] text-stone-500 dark:bg-zinc-950 dark:text-zinc-400"
                        >
                          … Intermediate steps 7 through {allSteps.length - 4} inspectable in the interactive playback bar above …
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td className="px-3.5 py-2.5 font-mono font-semibold text-[#0f2922] tabular-nums whitespace-nowrap dark:text-zinc-200">
                        {step.index + 1} / {allSteps.length}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-stone-700 whitespace-nowrap dark:text-zinc-300">
                        {step.phase}
                      </td>
                      <td className="min-w-0 px-3.5 py-2.5 text-stone-600 dark:text-zinc-300">
                        <div className="font-semibold text-[#0f2922] dark:text-zinc-100">
                          {step.title}
                        </div>
                        <p className="mt-0.5 leading-relaxed">{step.explanation}</p>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="observations" className="scroll-mt-24 grid gap-8 sm:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#0f2922] dark:text-zinc-50">
              Key observations
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
              {spec.supporting.observations.map((obs, idx) => (
                <li key={idx}>{obs}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#0f2922] dark:text-zinc-50">
              Common mistakes to avoid
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
              {spec.supporting.commonMistakes.map((mistake, idx) => (
                <li key={idx}>{mistake}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="terminology" className="scroll-mt-24 space-y-4">
          <h3 className="font-display text-xl font-semibold text-[#0f2922] dark:text-zinc-50">
            Core terminology
          </h3>
          <dl className="divide-y divide-stone-200 border-y border-stone-200 dark:divide-zinc-800 dark:border-zinc-800">
            {spec.supporting.terminology.map((item) => (
              <div key={item.term} className="py-3">
                <dt className="text-sm font-semibold text-[#0f2922] dark:text-zinc-100">
                  {item.term}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-zinc-300">
                  {item.definition}
                </dd>
              </div>
            ))}
          </dl>

          {glossaryEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <span className="font-semibold text-stone-500 dark:text-zinc-400">
                Related glossary terms:
              </span>
              {glossaryEntries.map((term) => (
                <Link
                  key={term.id}
                  href={`/glossary#${term.id}`}
                  className="font-medium text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
                >
                  {term.term}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section
          id="related-algorithms"
          className="scroll-mt-24 space-y-6 border-t border-stone-200 pt-8 dark:border-zinc-800"
        >
          <div className="space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#0f2922] dark:text-zinc-50">
              Primary references &amp; verification
            </h3>
            <ul className="space-y-1.5 text-xs text-stone-600 dark:text-zinc-300">
              {refMeta.standards.map((std) => (
                <li key={std.title}>
                  <strong className="text-[#0f2922] dark:text-zinc-100">{std.title}:</strong>{' '}
                  {std.reference}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <Link
                href="/methodology"
                className="font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
              >
                Trace verification methodology
              </Link>
              <Link
                href="/sources"
                className="font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
              >
                Full standards index
              </Link>
            </div>
          </div>

          {(prerequisiteSpecs.length > 0 || relatedSpecs.length > 0) && (
            <div className="grid gap-6 sm:grid-cols-2">
              {prerequisiteSpecs.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                    Recommended prerequisites
                  </h4>
                  <ul className="mt-2 space-y-1.5">
                    {prerequisiteSpecs.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/algorithms/${p.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
                        >
                          <span>{p.name}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {relatedSpecs.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                    Related interactive visualizers
                  </h4>
                  <ul className="mt-2 space-y-1.5">
                    {relatedSpecs.map((r) => (
                      <li key={r.slug}>
                        <Link
                          href={`/algorithms/${r.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
                        >
                          <span>{r.name}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link
              href={`/units/${spec.unitId}`}
              className="font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
            >
              Browse all modules in {spec.unitTitle.split(':')[0]}
            </Link>
            <Link
              href="/algorithms"
              className="font-semibold text-[#0f3d33] hover:underline underline-offset-4 dark:text-[#d9a452]"
            >
              Open full 56-algorithm curriculum
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
