// The pictures of "What a rating gap means": the curve of expected score against rating gap, and a row of dots for
// the games of a match. Colours are fixed, the same in light and dark mode.

import { expected } from './model';

const BG = '#10203a';
const SOFT = '#b9c9e8';
const LINE = '#7fb4e6';
const MARK = '#ffd27a';
const CAP = '#ff9d7a';

const L = 40;
const R = 344;
const T = 24;
const B = 168;

/** The curve from a gap of 0 to 800, with the reader's gap marked and the FIDE cap at 400. */
export function curveSvg(gap: number, label: string): string {
  const x = (g: number) => L + (g / 800) * (R - L);
  const y = (p: number) => B - ((p - 0.5) / 0.5) * (B - T);
  const pts = Array.from({ length: 81 }, (_, i) => `${x(i * 10).toFixed(1)},${y(expected(i * 10)).toFixed(1)}`).join(' ');
  const gx = x(gap);
  const gy = y(expected(gap));
  const grid = [0.5, 0.6, 0.7, 0.8, 0.9, 1].map((p) => `<line x1="${L}" y1="${y(p).toFixed(1)}" x2="${R}" y2="${y(p).toFixed(1)}" stroke="#2c3f63" stroke-width="1"/><text x="${L - 6}" y="${(y(p) + 4).toFixed(1)}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">${Math.round(p * 100)}</text>`).join('');
  const xs = [0, 200, 400, 600, 800].map((g) => `<text x="${x(g).toFixed(1)}" y="186" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">${g}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200" role="img" aria-label="${label}">
  <rect width="360" height="200" rx="12" fill="${BG}"/>
  ${grid}
  <line x1="${x(400)}" y1="${T}" x2="${x(400)}" y2="${B}" stroke="${CAP}" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="${x(400) + 4}" y="${T + 10}" fill="${CAP}" font-family="system-ui, sans-serif" font-size="10">FIDE tables stop here</text>
  <polyline points="${pts}" fill="none" stroke="${LINE}" stroke-width="3"/>
  <line x1="${gx.toFixed(1)}" y1="${gy.toFixed(1)}" x2="${gx.toFixed(1)}" y2="${B}" stroke="${MARK}" stroke-width="2"/>
  <circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="6" fill="${MARK}" stroke="${BG}" stroke-width="2"/>
  <text x="${(L + R) / 2}" y="198" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="10" text-anchor="middle">rating gap (points)    |    left: expected score of the stronger player, in per cent</text>
  ${xs}
</svg>`;
}

/** One dot per game of a match: green when the stronger player won, orange when the weaker one did. */
export function dotsSvg(wins: boolean[], label: string): string {
  const dots = wins
    .map((w, i) => `<circle cx="${16 + (i % 10) * 32}" cy="${20 + Math.floor(i / 10) * 32}" r="11" fill="${w ? '#7fd6a1' : '#ff9d7a'}" stroke="${BG}" stroke-width="2"/>`)
    .join('');
  const h = 20 + Math.ceil(wins.length / 10) * 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 ${h}" role="img" aria-label="${label}"><rect width="330" height="${h}" rx="12" fill="${BG}"/>${dots}</svg>`;
}
