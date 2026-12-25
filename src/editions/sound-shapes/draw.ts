// The pictures of "Which word is round?": a round blob and a spiky star, and a shape drawn from how spiky a word
// sounds. Colours are fixed, the same in light and dark mode.

import { seeded } from '../../lib/rand';
import type { Shape } from './model';

const BG = '#1f1a12';
const FILL = '#f0c96a';
const EDGE = '#f3ead6';

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A closed shape around a centre. `spike` runs from 0 (a smooth blob) to 1 (a star with sharp points). */
export function shapePath(spike: number, seed: number, cx = 90, cy = 90, size = 62): string {
  const rnd = seeded(seed);
  const points = 12 + Math.round(spike * 6);
  const pts: [number, number][] = [];
  const wobble = 0.12 + (1 - spike) * 0.1;
  const phase = rnd() * 6.28;
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2;
    const tip = spike > 0.05 ? (i % 2 === 0 ? 1 : 1 - 0.55 * spike) : 1;
    const bump = 1 + wobble * Math.sin(a * 3 + phase) * (1 - spike * 0.5) + (rnd() - 0.5) * 0.1 * spike;
    const rad = size * tip * bump;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  if (spike < 0.35) {
    // Smooth curve through the points (closed Catmull-Rom as cubic Beziers).
    const n = pts.length;
    let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${r1(c1x)} ${r1(c1y)} ${r1(c2x)} ${r1(c2y)} ${r1(p2[0])} ${r1(p2[1])}`;
    }
    return d + ' Z';
  }
  return 'M' + pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join(' L') + ' Z';
}

export function shapeSvg(spike: number, seed: number, label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" role="img" aria-label="${label}">
  <rect width="180" height="180" rx="12" fill="${BG}"/>
  <path d="${shapePath(spike, seed)}" fill="${FILL}" stroke="${EDGE}" stroke-width="3" stroke-linejoin="${spike > 0.35 ? 'miter' : 'round'}"/>
</svg>`;
}

export const roundOrSpiky = (shape: Shape, seed: number, label: string) => shapeSvg(shape === 'round' ? 0 : 1, seed, label);
