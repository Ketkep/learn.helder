// The pictures of "The same face every night": the Earth and the Moon on its orbit, seen from above the
// north pole. Not to scale: the real Moon is about 30 Earth widths away and a quarter as wide as the Earth.
// Colours are fixed, the same in light and dark mode.

import { SLICES, facingSlice, mod, sliceColour, turned, type Spin } from './model';

const BG = '#150f1f';
const TEXT = '#f3ead6';
const SOFT = '#cdbfe0';
const CX = 180;
const CY = 180;
const R = 110;
const MR = 40;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** One pie slice of the Moon, from body angle a0 to a1 (degrees clockwise from the top). */
function slice(i: number, highlight: boolean): string {
  const a0 = ((i * 360) / SLICES) * (Math.PI / 180);
  const a1 = (((i + 1) * 360) / SLICES) * (Math.PI / 180);
  const p = (a: number) => `${r1(MR * Math.sin(a))} ${r1(-MR * Math.cos(a))}`;
  return `<path d="M0 0 L${p(a0)} A${MR} ${MR} 0 0 1 ${p(a1)} Z" fill="${sliceColour(i)}" stroke="${highlight ? '#ffffff' : BG}" stroke-width="${highlight ? 3 : 1}"/>`;
}

/** The whole scene for a Moon at orbit angle theta that turns k times for each orbit. */
export function sceneSvg(theta: number, k: Spin, label: string): string {
  const mx = r1(CX + R * Math.sin((theta * Math.PI) / 180));
  const my = r1(CY - R * Math.cos((theta * Math.PI) / 180));
  const face = facingSlice(theta, k);
  const body = mod(turned(theta, k), 360);
  const slices = Array.from({ length: SLICES }, (_, i) => (i === face ? '' : slice(i, false))).join('') + slice(face, true);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="${label}">
  <rect width="360" height="360" rx="12" fill="${BG}"/>
  <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#5d4a7a" stroke-width="2" stroke-dasharray="6 7"/>
  <line x1="${CX}" y1="${CY}" x2="${mx}" y2="${my}" stroke="${SOFT}" stroke-width="1.5" stroke-dasharray="3 4"/>
  <circle cx="${CX}" cy="${CY}" r="24" fill="#2a6fb0" stroke="${BG}" stroke-width="2"/>
  <path d="M170 168 q8 -6 14 2 q4 8 -4 12 q-8 2 -10 -6 z M188 186 q6 -2 8 4 q-2 6 -8 4 z" fill="#4c9a58"/>
  <text x="${CX}" y="${CY + 44}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle">Earth</text>
  <g transform="translate(${mx} ${my})">
    <g transform="rotate(${r1(body)})">${slices}</g>
    <circle r="${MR}" fill="none" stroke="${TEXT}" stroke-width="2"/>
  </g>
  <text x="${CX}" y="30" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13" text-anchor="middle">Seen from above the north pole. Not to scale.</text>
</svg>`;
}
