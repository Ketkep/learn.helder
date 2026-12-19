// The pictures of "When to stop looking": a row of twelve flats with the later ones hidden, and the bar chart of
// the exact chance of winning for each number of flats let go by. Colours are fixed, the same in light and dark mode.

import { N, best, exact } from './model';

const BG = '#152230';
const TEXT = '#f3ead6';
const SOFT = '#b9cce0';
const BAR = '#7fb4e6';
const HI = '#ffd27a';

/** Twelve flats in a row. The first `seen` have a bar (the score), the rest a question mark. */
export function hookSvg(seen: number, label: string): string {
  const h = [38, 62, 51, 74, 45, 0, 0, 0, 0, 0, 0, 0];
  const w = 400 / N;
  const items = Array.from({ length: N }, (_, i) => {
    const x = i * w + 4;
    if (i < seen) {
      const bh = h[i] * 1.4;
      return `<rect x="${x}" y="${150 - bh}" width="${w - 8}" height="${bh}" rx="3" fill="${BAR}"/><text x="${x + (w - 8) / 2}" y="168" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">${i + 1}</text>`;
    }
    return `<rect x="${x}" y="70" width="${w - 8}" height="80" rx="3" fill="none" stroke="${SOFT}" stroke-width="2" stroke-dasharray="4 4"/><text x="${x + (w - 8) / 2}" y="118" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="20" font-weight="800" text-anchor="middle">?</text><text x="${x + (w - 8) / 2}" y="168" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">${i + 1}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 184" role="img" aria-label="${label}">
  <rect width="400" height="184" rx="12" fill="${BG}"/>
  ${items}
  <text x="200" y="24" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" font-weight="700" text-anchor="middle">Flats come one at a time. You never go back.</text>
</svg>`;
}

/** Bars of the exact chance of getting the best flat, for each k (flats let go by), with the chosen k marked. */
export function chartSvg(k: number, label: string): string {
  const top = best(N);
  const bw = 24;
  const bars = Array.from({ length: N }, (_, i) => {
    const p = exact(N, i);
    const bh = p * 280;
    const x = 12 + i * (bw + 8);
    const fill = i === k ? HI : BAR;
    return `<rect x="${x}" y="${(140 - bh).toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="3" fill="${fill}"/><text x="${x + bw / 2}" y="${(134 - bh).toFixed(1)}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="10" text-anchor="middle">${Math.round(p * 100)}</text><text x="${x + bw / 2}" y="156" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">${i}</text>`;
  }).join('');
  const ry = 140 - (1 / N) * 280;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 184" role="img" aria-label="${label}">
  <rect width="400" height="184" rx="12" fill="${BG}"/>
  ${bars}
  <line x1="6" y1="${ry.toFixed(1)}" x2="394" y2="${ry.toFixed(1)}" stroke="#ff9d7a" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="200" y="176" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">flats let go by first. Dashed: picking at random. Best: ${top.k}, ${Math.round(top.p * 100)} in 100</text>
</svg>`;
}
