import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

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
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#070709',
          borderRadius: '36px',
          border: '2px solid rgba(212,180,124,0.4)',
          color: '#d4b47c',
          fontSize: '92px',
          fontWeight: 700,
          fontFamily: 'sans-serif',
        }}
      >
        U
      </div>
    ),
    { ...size }
  );
}
