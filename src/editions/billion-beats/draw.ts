// The pictures of "A billion beats": three bars for lifetime heartbeats (a mouse, an elephant and the reader) with a
// line at one billion. Colours are fixed, the same in light and dark mode.

const BG = '#2a1618';
const TEXT = '#f3ead6';
const SOFT = '#e6c3c0';
const MOUSE = '#f0b95b';
const ELE = '#8fc7ff';
const ME = '#ff8f8f';

const f2 = (n: number) => (n / 1e9).toFixed(2);

export function barsSvg(mouse: number, elephant: number, me: number | null, label: string): string {
  const max = Math.max(4e9, mouse, elephant, me ?? 0) * 1.05;
  const B = 178;
  const T = 26;
  const h = (v: number) => (v / max) * (B - T);
  const bar = (x: number, v: number, c: string, name: string) =>
    `<rect x="${x}" y="${(B - h(v)).toFixed(1)}" width="64" height="${h(v).toFixed(1)}" rx="4" fill="${c}"/><text x="${x + 32}" y="${(B - h(v) - 6).toFixed(1)}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" font-weight="800" text-anchor="middle">${f2(v)}</text><text x="${x + 32}" y="196" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">${name}</text>`;
  const oneB = B - h(1e9);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 208" role="img" aria-label="${label}">
  <rect width="360" height="208" rx="12" fill="${BG}"/>
  <line x1="14" y1="${oneB.toFixed(1)}" x2="346" y2="${oneB.toFixed(1)}" stroke="${TEXT}" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="346" y="${(oneB - 5).toFixed(1)}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">one billion</text>
  ${bar(24, mouse, MOUSE, 'mouse')}${bar(108, elephant, ELE, 'elephant')}${me === null ? '' : bar(192, me, ME, 'you')}
  <text x="14" y="18" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11">heartbeats in a life, in billions</text>
</svg>`;
}
