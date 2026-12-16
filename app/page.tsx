import { ALL_ALGORITHMS, CURRICULUM_UNITS } from '@/lib/algorithms/registry';
import { AlgorithmSpec } from '@/lib/algorithms/types';
import { LandingView } from '@/components/home/LandingView';
import type { SyllabusUnitPreview } from '@/components/home/SyllabusDirectory';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildHomeStructuredData } from '@/lib/seo/structuredData';

function pickDiverseRepresentatives(
  unitAlgorithms: AlgorithmSpec[],
  categories: string[],
  limit = 4
): AlgorithmSpec[] {
  const picked: AlgorithmSpec[] = [];
  const used = new Set<string>();

  // Round-robin across categories so every major topic family appears
  let pass = 0;
  while (picked.length < limit && picked.length < unitAlgorithms.length) {
    let addedInPass = false;
    for (const cat of categories) {
      const catAlgs = unitAlgorithms.filter((a) => a.category === cat);
      const candidate = catAlgs[pass];
      if (candidate && !used.has(candidate.slug)) {
        used.add(candidate.slug);
        picked.push(candidate);
        addedInPass = true;
        if (picked.length >= limit) break;
      }
    }
    if (!addedInPass) break;
    pass++;
  }

  return picked;
}

export default function HomePage() {
  const units: SyllabusUnitPreview[] = CURRICULUM_UNITS.map((unit) => {
    const unitAlgorithms = ALL_ALGORITHMS.filter((alg) => alg.unitId === unit.id);
    const reps = pickDiverseRepresentatives(unitAlgorithms, unit.categories, 4);
    return {
      id: unit.id,
      shortTitle: unit.shortTitle,
      title: unit.title,
      summary: unit.summary,
      categories: unit.categories,
      algorithmCount: unitAlgorithms.length,
      allSlugs: unitAlgorithms.map((a) => a.slug),
      representative: reps.map((a) => ({
        slug: a.slug,
        name: a.name,
        category: a.category,
      })),
    };
  });

  return (
    <>
      <JsonLd data={buildHomeStructuredData(ALL_ALGORITHMS.length, CURRICULUM_UNITS)} />
      <LandingView units={units} totalAlgorithms={ALL_ALGORITHMS.length} />
    </>
  );
}
