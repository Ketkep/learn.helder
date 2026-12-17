// The pictures of "The giant who could not stand": a simple standing body drawn twice at the same height,
// once as a straight copy (the legs keep their proportions) and once built to cope (legs wider, in step with
// the weight). Colours are fixed, the same in light and dark mode.

import { LIMIT, coping, copyFails, load } from './model';

const BG = '#14201a';
const TEXT = '#f3ead6';
const SOFT = '#bfd3c4';
const BODY = '#d9a35f';
const LEG = '#e9d3a8';
const BAD = '#ff7a59';

/** One body, drawn at a fixed height. `legScale` makes the legs wider compared with the height. */
function body(cx: number, legScale: number, broken: boolean): string {
  const ground = 180;
  const legH = 52;
  const legW = Math.min(30, 7 * legScale);
  const gap = 14;
  const lx1 = cx - gap / 2 - legW;
  const lx2 = cx + gap / 2;
  const legColour = broken ? BAD : LEG;
  const crack = broken
    ? `<path d="M${lx1 + legW / 2} ${ground - 30} l5 8 l-6 6 l5 8 M${lx2 + legW / 2} ${ground - 30} l-5 8 l6 6 l-5 8" stroke="#14201a" stroke-width="2.5" fill="none"/>`
    : '';
  return `<rect x="${lx1}" y="${ground - legH}" width="${legW}" height="${legH}" rx="4" fill="${legColour}"/>
  <rect x="${lx2}" y="${ground - legH}" width="${legW}" height="${legH}" rx="4" fill="${legColour}"/>
  ${crack}
  <rect x="${cx - 30}" y="${ground - legH - 60}" width="60" height="62" rx="14" fill="${BODY}"/>
  <circle cx="${cx}" cy="${ground - legH - 76}" r="14" fill="${BODY}"/>`;
}

/** Both bodies for a scale s, with the load on the bones in words under each. */
export function figuresSvg(s: number, label: string): string {
  const ground = 180;
  const fails = copyFails(s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 228" role="img" aria-label="${label}">
  <rect width="360" height="228" rx="12" fill="${BG}"/>
  <line x1="16" y1="${ground}" x2="344" y2="${ground}" stroke="#4d6a58" stroke-width="3"/>
  ${body(100, 1, fails)}
  ${body(260, coping(s), false)}
  <text x="100" y="22" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" font-weight="700" text-anchor="middle">A straight copy</text>
  <text x="260" y="22" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" font-weight="700" text-anchor="middle">Built to cope</text>
  <text x="100" y="200" fill="${fails ? BAD : SOFT}" font-family="system-ui, sans-serif" font-size="13" text-anchor="middle">${fails ? 'legs break' : 'legs hold'}</text>
  <text x="100" y="216" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">${load(s).toFixed(1)} times the load per cm²</text>
  <text x="260" y="200" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13" text-anchor="middle">legs ${coping(s).toFixed(1)} times as thick</text>
  <text x="260" y="216" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">for its height</text>
</svg>`;
}

export const limitNote = `Bones are taken to fail at ${LIMIT} times their usual load (made up for the page).`;
