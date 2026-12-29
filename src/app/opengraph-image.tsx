import { ImageResponse } from 'next/og';

export const alt = 'Eric Dominici — Product Engineer & Agile Architect';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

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
          padding: '72px 80px',
          backgroundColor: '#050505',
          color: '#ffffff',
          border: '2px solid rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 20,
            letterSpacing: '0.24em',
            color: '#00F0FF',
          }}
        >
          <span>ERICDOMINICI.COM</span>
          <span style={{ color: '#FF5A00' }}>PRODUCT · ENGINEERING · AI</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              letterSpacing: '-0.04em',
              lineHeight: 0.95,
            }}
          >
            ERIC DOMINICI
          </div>
          <div
            style={{
              fontSize: 32,
              color: 'rgba(255,255,255,0.72)',
              maxWidth: 920,
              lineHeight: 1.35,
            }}
          >
            Transformando caos técnico y operativo en sistemas predecibles y
            productos de alto rendimiento.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 32,
            fontSize: 20,
            color: 'rgba(255,255,255,0.5)',
            letterSpacing: '0.16em',
          }}
        >
          <span>[ 18 PROYECTOS ]</span>
          <span>[ 4+ ROLES ]</span>
          <span>[ 5+ AÑOS IMPACTO ]</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
