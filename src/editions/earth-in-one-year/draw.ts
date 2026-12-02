// The pictures of "Earth in one year", as SVG markup: the bare calendar strip of the first step.
// Colours are fixed: the picture sits on its own dark panel, the same in light and dark mode.

import { LENGTHS, MONTH_LETTERS, DAYS } from './model';

const NIGHT = '#241c0b';
const BAR_A = '#5a4513';
const BAR_B = '#6e5419';
const INK = '#f3ead6';
const SOFT = '#cdbf9c';
const MARK = '#ffb257';

/** A year as twelve month bars, with only the two ends marked: where Earth starts and where today is. */
export function yearStrip(): string {
  const x0 = 20;
  const w = 360;
  let x = x0;
  const bars = LENGTHS.map((n, i) => {
    const bw = (n / DAYS) * w;
    const out = `<rect x="${x.toFixed(1)}" y="64" width="${bw.toFixed(1)}" height="38" fill="${i % 2 ? BAR_B : BAR_A}"/><text x="${(x + bw / 2).toFixed(1)}" y="88" fill="${INK}" font-size="13" text-anchor="middle" font-family="system-ui, sans-serif">${MONTH_LETTERS[i]}</text>`;
    x += bw;
    return out;
  }).join('');
  return `<svg viewBox="0 0 400 150" role="img" aria-label="A calendar year drawn as twelve month bars, January to December. The left end is marked: Earth forms, 4.54 billion years ago. The right end is marked: today." xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="150" fill="${NIGHT}"/>
  ${bars}
  <circle cx="${x0}" cy="83" r="9" fill="${MARK}" stroke="${NIGHT}" stroke-width="3"/>
  <circle cx="${x0 + w}" cy="83" r="9" fill="${MARK}" stroke="${NIGHT}" stroke-width="3"/>
  <text x="${x0}" y="40" fill="${INK}" font-size="14" font-weight="700" font-family="system-ui, sans-serif">1 January</text>
  <text x="${x0}" y="124" fill="${SOFT}" font-size="13" font-family="system-ui, sans-serif">Earth forms</text>
  <text x="${x0 + w}" y="40" fill="${INK}" font-size="14" font-weight="700" text-anchor="end" font-family="system-ui, sans-serif">Midnight, 31 December</text>
  <text x="${x0 + w}" y="124" fill="${SOFT}" font-size="13" text-anchor="end" font-family="system-ui, sans-serif">Today</text>
</svg>`;
}
