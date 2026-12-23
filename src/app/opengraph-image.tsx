import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = 'UnboundAI — Espacio de IA privado con tus propias claves';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#070709',
          color: '#f5f6f8',
          padding: '64px 72px',
          border: '1px solid rgba(255,255,255,0.08)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: '#14161e',
                border: '1px solid rgba(212,180,124,0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#d4b47c',
                fontSize: '22px',
                fontWeight: 700,
              }}
            >
              U
            </div>
            <span style={{ fontSize: '28px', fontWeight: 600, letterSpacing: '-0.02em' }}>
              Unbound<span style={{ color: '#d4b47c' }}>AI</span>
            </span>
          </div>
          <div
            style={{
              fontSize: '18px',
              color: '#a8aebc',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '999px',
              padding: '8px 18px',
            }}
          >
            chat.ccut.app
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            Tu espacio de IA privado, con tus propias claves.
          </div>
          <div style={{ fontSize: '24px', lineHeight: 1.45, color: '#a8aebc' }}>
            Chat agéntico, imágenes, video, audio y asistentes en un solo lugar. Historial local en
            tu navegador y control total de proveedores.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '28px', fontSize: '18px', color: '#d4b47c' }}>
          <span>Sin registro</span>
          <span>•</span>
          <span>Datos en tu navegador</span>
          <span>•</span>
          <span>Trae tu propia API key</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
