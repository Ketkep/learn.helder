// The pictures of "The speed limit of a call": bars of the shortest possible round trip, in milliseconds, through
// a vacuum, through glass fibre and by a satellite. Colours are fixed, the same in light and dark mode.

const BG = '#14211a';
const TEXT = '#f3ead6';
const SOFT = '#c4d9c6';
const VAC = '#ffe08a';
const FIB = '#8bc34a';
const SAT = '#ff9d7a';

/** Bars (ms) for the distance and for the satellite. `sat` is null when the satellite is not drawn. */
export function barsSvg(vac: number, fibre: number, sat: number | null, label: string): string {
  const max = Math.max(500, vac, fibre, sat ?? 0) * 1.05;
  const L = 112;
  const W = 190;
  const w = (v: number) => (v / max) * W;
  const row = (y: number, v: number, c: string, name: string) =>
    `<text x="${L - 8}" y="${y + 17}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="end">${name}</text><rect x="${L}" y="${y}" width="${Math.max(2, w(v)).toFixed(1)}" height="26" rx="4" fill="${c}"/><text x="${(L + Math.max(2, w(v)) + 6).toFixed(1)}" y="${y + 18}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="13" font-weight="800">${v < 10 ? v.toFixed(1) : Math.round(v)} ms</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" role="img" aria-label="${label}">
  <rect width="360" height="150" rx="12" fill="${BG}"/>
  ${row(16, vac, VAC, 'in a vacuum')}
  ${row(52, fibre, FIB, 'in glass fibre')}
  ${sat === null ? '' : row(88, sat, SAT, 'via a satellite')}
  <text x="12" y="138" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="10">the shortest possible there and back, with no delays on the way</text>
</svg>`;
}

/** The hook picture: two places, a dotted path between them and no numbers, so the guess stays open. */
export function arcSvg(label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" role="img" aria-label="${label}">
  <rect width="360" height="150" rx="12" fill="${BG}"/>
  <path d="M60 100 Q 180 10 300 100" fill="none" stroke="${FIB}" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 10"/>
  <circle cx="60" cy="100" r="9" fill="${VAC}"/>
  <circle cx="300" cy="100" r="9" fill="${SAT}"/>
  <text x="60" y="130" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="13" font-weight="800" text-anchor="middle">Amsterdam</text>
  <text x="300" y="130" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="13" font-weight="800" text-anchor="middle">Sydney</text>
  <text x="180" y="62" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="22" font-weight="800" text-anchor="middle">? ms</text>
</svg>`;
}
