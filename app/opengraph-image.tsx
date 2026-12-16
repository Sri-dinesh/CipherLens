import { ImageResponse } from 'next/og';
import { ALL_ALGORITHMS, CURRICULUM_UNITS } from '@/lib/algorithms/registry';

export const alt = 'CryptLens — Interactive Information Security Algorithm Observatory';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const unitSummary = `${ALL_ALGORITHMS.length} Algorithms - ${CURRICULUM_UNITS.length} Curriculum Units`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#fafaf7',
          color: '#0f2922',
          padding: '64px 72px',
          border: '1px solid #d6d3d1',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 8,
                backgroundColor: '#0f3d33',
                color: '#fafaf7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              CL
            </div>
            <span style={{ fontSize: 28, fontWeight: 700, color: '#0f2922' }}>CryptLens</span>
          </div>
          <div style={{ display: 'flex', fontSize: 18, fontWeight: 600, color: '#8a5d19' }}>
            {unitSummary}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 960 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
          >
            See the math. Follow every step.
          </div>
          <div style={{ display: 'flex', fontSize: 26, lineHeight: 1.4, color: '#44403c' }}>
            Interactive step-by-step visualizations for classical ciphers, DES, AES, RSA, SHA-256, digital signatures, certificates, and TLS.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #d6d3d1',
            paddingTop: 24,
            fontSize: 20,
            color: '#57534e',
          }}
        >
          <span>Pause, rewind, edit inputs, and inspect state transitions</span>
          <span style={{ fontWeight: 700, color: '#0f3d33' }}>cryptlens.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
