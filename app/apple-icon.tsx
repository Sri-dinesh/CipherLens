import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0f3d33',
          color: '#fafaf7',
          borderRadius: 34,
          border: '6px solid #d9a452',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 72,
            fontWeight: 700,
            letterSpacing: '-0.04em',
            lineHeight: 1,
          }}
        >
          CL
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 8,
            fontSize: 16,
            fontWeight: 600,
            color: '#d9a452',
            letterSpacing: '0.12em',
          }}
        >
          CRYPTLENS
        </div>
      </div>
    ),
    { ...size }
  );
}
