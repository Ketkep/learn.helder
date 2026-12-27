// The pictures of "The first digit is usually 1": bars of the share of numbers starting with each digit, with
// Benford's share as dots and an even share as a dashed line, and a log ruler. Colours are fixed, the same in
// light and dark mode.

import { DIGITS, benford } from './model';

const BG = '#1f1810';
const TEXT = '#f3ead6';
const SOFT = '#d6c4a4';
const BAR = '#e9a44c';
const BEN = '#8fd1ff';
const FLAT = '#ff8a7a';

/** Bars for the shares (0 to 1) of each first digit. `maxPct` sets the height of the chart. */
export function barsSvg(shareList: number[] | null, label: string): string {
  const W = 360;
  const L = 34;
  const B = 172;
  const T = 20;
  const maxPct = 35;
  const bw = 24;
  const gap = (W - L - 10 - 9 * bw) / 8;
  const y = (p: number) => B - (p / maxPct) * (B - T);
  const xs = DIGITS.map((_, i) => L + i * (bw + gap));
  const bars = shareList
    ? shareList.map((s, i) => `<rect x="${xs[i].toFixed(1)}" y="${y(s * 100).toFixed(1)}" width="${bw}" height="${(B - y(s * 100)).toFixed(1)}" rx="3" fill="${BAR}"/>`).join('')
    : '';
  const dots = DIGITS.map((d, i) => `<circle cx="${(xs[i] + bw / 2).toFixed(1)}" cy="${y(benford(d) * 100).toFixed(1)}" r="4.5" fill="${BEN}" stroke="${BG}" stroke-width="1.5"/>`).join('');
  const labels = DIGITS.map((d, i) => `<text x="${(xs[i] + bw / 2).toFixed(1)}" y="190" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">${d}</text>`).join('');
  const grid = [0, 10, 20, 30].map((p) => `<line x1="${L - 4}" y1="${y(p).toFixed(1)}" x2="${W - 6}" y2="${y(p).toFixed(1)}" stroke="#3a2f20" stroke-width="1"/><text x="${L - 8}" y="${(y(p) + 4).toFixed(1)}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">${p}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 210" role="img" aria-label="${label}">
  <rect width="360" height="210" rx="12" fill="${BG}"/>
  ${grid}
  <line x1="${L - 4}" y1="${y(100 / 9).toFixed(1)}" x2="${W - 6}" y2="${y(100 / 9).toFixed(1)}" stroke="${FLAT}" stroke-width="2" stroke-dasharray="5 4"/>
  ${bars}${dots}${labels}
  <text x="${W - 8}" y="${T + 8}" fill="${BEN}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">dots: Benford's share</text>
  <text x="${W - 8}" y="${T + 22}" fill="${FLAT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">dashes: all digits alike (11.1)</text>
  <text x="${L}" y="206" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="10">first digit, and the per cent of numbers that start with it</text>
</svg>`;
}

/** The log ruler from 1 to 10, with the stretch for each first digit shown in its own width. */
export function rulerSvg(label: string): string {
  const L = 14;
  const W = 332;
  let acc = 0;
  const segs = DIGITS.map((d) => {
    const w = benford(d) * W;
    const x = L + acc;
    acc += w;
    return `<rect x="${x.toFixed(1)}" y="46" width="${w.toFixed(1)}" height="40" fill="${d % 2 ? '#e9a44c' : '#c9822b'}" stroke="${BG}" stroke-width="1.5"/><text x="${(x + w / 2).toFixed(1)}" y="72" fill="#1f1810" font-family="system-ui, sans-serif" font-size="${d < 4 ? 15 : 12}" font-weight="800" text-anchor="middle">${d}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120" role="img" aria-label="${label}">
  <rect width="360" height="120" rx="12" fill="${BG}"/>
  <text x="180" y="28" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="13" font-weight="700" text-anchor="middle">A ruler for 1 to 10 where each step is a doubling, not an addition</text>
  ${segs}
  <text x="${L}" y="106" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11">1</text>
  <text x="${L + W}" y="106" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">10</text>
</svg>`;
}
