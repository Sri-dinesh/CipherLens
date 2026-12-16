import type { Metadata } from 'next';
import { AlgorithmBrowser } from '@/components/catalog/AlgorithmBrowser';

export const metadata: Metadata = {
  title: 'Curriculum Catalog | CipherLens',
  description:
    'Browse, search, and filter all 56 Information Security and Cryptography algorithms organized across 5 university curriculum units.',
};

export default async function AlgorithmsPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; view?: string; q?: string }>;
}) {
  const sp = await searchParams;
  return (
    <AlgorithmBrowser
      initialUnit={sp.unit}
      initialView={sp.view}
      initialQuery={sp.q}
    />
  );
}
