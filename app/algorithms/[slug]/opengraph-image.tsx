import { ImageResponse } from 'next/og';
import { ALL_ALGORITHMS, getAlgorithmBySlug } from '@/lib/algorithms/registry';

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export function generateStaticParams() {
  return ALL_ALGORITHMS.map((alg) => ({ slug: alg.slug }));
}

function toAsciiOgText(input: string): string {
  return input
    .replace(/⊕/g, 'XOR')
    .replace(/→/g, '->')
    .replace(/[–—]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/è/gi, 'e')
    .replace(/φ/g, 'phi')
    .replace(/≡/g, '=')
    .replace(/²/g, '^2')
    .replace(/⁸/g, '^8')
    .replace(/[^\x20-\x7E]/g, '');
}

export default async function AlgorithmOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getAlgorithmBySlug(slug);

  const title = toAsciiOgText(spec ? spec.name : 'Algorithm Visualizer');
  const unitLabel = toAsciiOgText(spec ? spec.unitTitle : 'Information Security Curriculum');
  const category = toAsciiOgText(spec ? spec.category : 'Cryptography');
  const purpose = toAsciiOgText(
    spec
      ? spec.purpose
      : 'Interactive step-by-step cryptography visualization on CryptLens.'
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0b1110',
          color: '#eef2f0',
          padding: '64px 72px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 8,
                backgroundColor: '#1b6352',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              CL
            </div>
            <span style={{ fontSize: 26, fontWeight: 700, color: '#f2f5f3' }}>CryptLens</span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 600, color: '#d9a452' }}>{category}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980 }}>
          <div style={{ display: 'flex', fontSize: 20, color: '#a1a1aa' }}>{unitLabel}</div>
          <div
            style={{
              display: 'flex',
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
          <div style={{ display: 'flex', fontSize: 24, lineHeight: 1.4, color: '#d4d4d8' }}>
            {purpose}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #27272a',
            paddingTop: 24,
            fontSize: 19,
            color: '#a1a1aa',
          }}
        >
          <span>Interactive Step-by-Step Observatory</span>
          <span style={{ fontWeight: 700, color: '#d9a452' }}>cryptlens.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
