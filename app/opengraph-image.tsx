import { ImageResponse } from 'next/og';

/** Default share card (pages without their own image). Product pages use the product photo. */
export const alt = 'VOLT STORE — Premium technology';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  // Latin only: the built-in font of next/og has no Cyrillic glyphs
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
          background: '#171717',
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
          VOLT
          <div style={{ width: 14, height: 14, borderRadius: 7, background: '#FF6FA3', margin: '0 16px' }} />
          <span style={{ fontWeight: 400, color: '#A1A1A6' }}>STORE</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 26, letterSpacing: 6, color: '#FF6FA3', marginBottom: 24 }}>PREMIUM TECHNOLOGY</div>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>Technology.</div>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05, color: '#86868B' }}>
            Nothing extra.
          </div>
        </div>
        <div style={{ fontSize: 28, color: '#A1A1A6' }}>Tashkent · Uzbekistan</div>
      </div>
    ),
    size
  );
}
