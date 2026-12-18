// The pictures of "The sound that rises for ever": the layers as dots on a pitch ladder with the bell curve
// beside it, and the trace of the sound's average pitch. Colours are fixed, the same in light and dark mode.

import { RANGE, loudness, position, type Edges } from './model';

const BG = '#1d140c';
const TEXT = '#f3ead6';
const SOFT = '#d9c4a8';
const DOT = '#f0b95b';
const LINE = '#7fb4e6';

const W = 360;
const H = 300;
const TOP = 26;
const BOT = 276;
const y = (p: number) => BOT - (p / RANGE) * (BOT - TOP);

/** The ladder: one dot per layer, as big and bright as it is loud, and the bell curve of loudness at the right. */
export function ladderSvg(n: number, shift: number, edges: Edges, label: string): string {
  const dots = Array.from({ length: n }, (_, i) => {
    const p = position(i, n, shift);
    const g = loudness(p, edges);
    return `<circle cx="150" cy="${y(p).toFixed(1)}" r="${(4 + 12 * g).toFixed(1)}" fill="${DOT}" fill-opacity="${(0.25 + 0.75 * g).toFixed(2)}" stroke="${TEXT}" stroke-width="${g > 0.5 ? 2 : 1}"/>`;
  }).join('');
  const curve = Array.from({ length: 61 }, (_, k) => {
    const p = (k / 60) * RANGE;
    return `${(300 - 80 * loudness(p, edges)).toFixed(1)},${y(p).toFixed(1)}`;
  }).join(' ');
  const rungs = Array.from({ length: RANGE + 1 }, (_, o) => `<line x1="40" y1="${y(o)}" x2="260" y2="${y(o)}" stroke="#4a3a2a" stroke-width="1"/><text x="30" y="${y(o) + 4}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">${o}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
  <rect width="${W}" height="${H}" rx="12" fill="${BG}"/>
  ${rungs}
  <polyline points="${curve}" fill="none" stroke="${LINE}" stroke-width="3"/>
  ${dots}
  <text x="150" y="16" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">layers (octaves above the lowest)</text>
  <text x="300" y="${BOT + 16}" fill="${LINE}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">loudness</text>
</svg>`;
}

/** The trace of the average pitch over the last stretch of time (values in octaves, newest last). */
export function traceSvg(values: number[], label: string): string {
  const w = 360;
  const h = 120;
  const lo = 1.5;
  const hi = 4.5;
  const n = values.length;
  const pts = values.map((v, i) => `${((i / Math.max(1, n - 1)) * (w - 20) + 10).toFixed(1)},${(h - 22 - ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (h - 40)).toFixed(1)}`).join(' ');
  const mid = h - 22 - ((3 - lo) / (hi - lo)) * (h - 40);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
  <rect width="${w}" height="${h}" rx="12" fill="${BG}"/>
  <line x1="10" y1="${mid.toFixed(1)}" x2="${w - 10}" y2="${mid.toFixed(1)}" stroke="#4a3a2a" stroke-width="1" stroke-dasharray="4 4"/>
  ${n > 1 ? `<polyline points="${pts}" fill="none" stroke="${DOT}" stroke-width="3"/>` : ''}
  <text x="12" y="14" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11">average pitch of the whole sound (3 is the middle of the range)</text>
  <text x="${w - 10}" y="${h - 6}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">now</text>
</svg>`;
}
