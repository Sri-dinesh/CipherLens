import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AlgorithmWorkspace } from '@/components/visualizer/AlgorithmWorkspace';
import { ALL_ALGORITHMS, getAlgorithmBySlug } from '@/lib/algorithms/registry';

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
      title: 'Algorithm Not Found | CipherLens',
    };
  }
  return {
    title: `${spec.name} | CipherLens`,
    description: `${spec.purpose} Interactive step-by-step visualization in ${spec.unitTitle}.`,
  };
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
  return <AlgorithmWorkspace slug={slug} />;
}
