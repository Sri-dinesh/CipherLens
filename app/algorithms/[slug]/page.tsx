import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { AlgorithmReferenceArticle } from '@/components/visualizer/AlgorithmReferenceArticle';
import { AlgorithmWorkspace } from '@/components/visualizer/AlgorithmWorkspace';
import { ALL_ALGORITHMS, getAlgorithmBySlug } from '@/lib/algorithms/registry';
import { buildAlgorithmMetadata } from '@/lib/seo/metadata';
import { buildAlgorithmStructuredData } from '@/lib/seo/structuredData';

export function generateStaticParams() {
  return ALL_ALGORITHMS.map((alg) => ({ slug: alg.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getAlgorithmBySlug(slug);
  if (!spec) {
    return {
      title: 'Algorithm Not Found',
      robots: { index: false, follow: false },
    };
  }
  return buildAlgorithmMetadata(spec);
}

export default async function AlgorithmPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getAlgorithmBySlug(slug);
  if (!spec) {
    notFound();
  }

  const defaultExecution = spec.execute(spec.defaultInputs);

  return (
    <>
      <JsonLd
        data={buildAlgorithmStructuredData(spec, defaultExecution.steps.length)}
      />
      <AlgorithmWorkspace slug={slug} />
      <AlgorithmReferenceArticle spec={spec} execution={defaultExecution} />
    </>
  );
}
