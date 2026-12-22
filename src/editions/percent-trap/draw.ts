// The pictures of "Down 50, up 50": three bars (start, after the fall, after the rise) with the start level marked.
// Colours are fixed, the same in light and dark mode.

import { START, afterDrop, afterRise } from './model';

const BG = '#1c1a2e';
const TEXT = '#f3ead6';
const SOFT = '#c6c0e0';
const START_C = '#9fb4f2';
const DOWN = '#ff9d7a';
const UP = '#7fd6a1';

const SCALE = 1;
const MAXH = 150;
const TOP = 184;

function bar(x: number, value: number, colour: string, name: string): string {
  const h = Math.min(MAXH, Math.max(2, value * SCALE));
  return `<rect x="${x}" y="${(TOP - h).toFixed(1)}" width="76" height="${h.toFixed(1)}" rx="4" fill="${colour}"/><text x="${x + 38}" y="${(TOP - h - 8).toFixed(1)}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="15" font-weight="800" text-anchor="middle">${Math.round(value * 10) / 10}</text><text x="${x + 38}" y="206" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">${name}</text>`;
}

/** The three bars for a fall `drop` and a rise `rise` (both per cent). */
export function barsSvg(drop: number, rise: number | null, label: string): string {
  const mid = afterDrop(drop);
  const end = rise === null ? null : afterRise(drop, rise);
  const y = TOP - START * SCALE;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 224" role="img" aria-label="${label}">
  <rect width="360" height="224" rx="12" fill="${BG}"/>
  <line x1="12" y1="${y}" x2="348" y2="${y}" stroke="${TEXT}" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="12" y="18" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12">Dashed line: where you started</text>
  ${bar(30, START, START_C, 'start')}
  ${bar(142, mid, DOWN, `down ${drop}%`)}
  ${end === null ? '' : bar(254, end, UP, `up ${Math.round(rise! * 10) / 10}%`)}
</svg>`;
}
