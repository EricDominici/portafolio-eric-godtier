import { ImageResponse } from 'next/og';

export const alt = 'Eric Dominici — El Continuo';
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
          background:
            'linear-gradient(180deg, #4b4944 0%, #9b8c76 37%, #1b1917 38%, #161513 100%)',
          color: '#EDE6DA',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 18,
            letterSpacing: '0.24em',
            color: '#EDE6DA',
          }}
        >
          <span>00 · EL MIRADOR</span>
          <span style={{ color: '#D9B682' }}>ERICDOMINICI.COM</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 400,
              letterSpacing: '-0.02em',
              lineHeight: 1.0,
              color: '#EDE6DA',
            }}
          >
            Eric Dominici
          </div>
          <div
            style={{
              fontSize: 28,
              color: '#CFCAC1',
              maxWidth: 880,
              lineHeight: 1.38,
            }}
          >
            Sistemas que no pueden fallar. Una mente que se niega a vivir en una
            sola disciplina.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 28,
            fontSize: 18,
            color: '#D9B682',
            letterSpacing: '0.16em',
          }}
        >
          <span>18 SISTEMAS VERIFICADOS</span>
          <span>·</span>
          <span>PRODUCT ENGINEERING &amp; AI</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
