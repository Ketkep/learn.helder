// The sums of "The coast that grows with your ruler". A pair of dividers (a ruler with a fixed opening)
// walks along a shape: each step lands on the shape one ruler length from the last landing, and the
// length measured is the number of steps times the ruler, plus the last short gap back to the start.
// Three shapes: a smooth circle, a straight road, and a rough island drawn by a rule (random
// bumps on bumps, not a real coast). Simplifications, named on the page: the island is made by a rule, the
// walk lands on the drawn polyline, and the units are made up.

import { seeded } from '../../lib/rand';

export type Pt = [number, number];
export type ShapeId = 'circle' | 'road' | 'island';

export const W = 600;
export const H = 420;
export const R_MIN = 6;
export const R_MAX = 240;

const ROUGH = 1.3;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** A rough shore made by a rule: halve every side and push its middle sideways by a random amount. */
function island(): Pt[] {
  const r = seeded(21);
  let pts: Pt[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rad = 150 + r() * 50;
    pts.push([W / 2 + Math.cos(a) * rad * 1.2, H / 2 + Math.sin(a) * rad]);
  }
  for (let level = 0; level < 8; level++) {
    const next: Pt[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const off = (r() - 0.5) * ROUGH;
      next.push(a, [(a[0] + b[0]) / 2 - dy * off, (a[1] + b[1]) / 2 + dx * off]);
    }
    pts = next;
  }
  return pts;
}

function circle(): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    pts.push([W / 2 + 180 * Math.cos(a), H / 2 + 180 * Math.sin(a)]);
  }
  return pts;
}

function road(): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= 200; i++) pts.push([60 + (i / 200) * 480, H / 2]);
  return pts;
}

export interface Shape {
  id: ShapeId;
  name: string;
  pts: Pt[];
  closed: boolean;
}

export const SHAPES: Record<ShapeId, Shape> = {
  circle: { id: 'circle', name: 'A smooth circle', pts: circle(), closed: true },
  road: { id: 'road', name: 'A straight road', pts: road(), closed: false },
  island: { id: 'island', name: 'A rough island', pts: island(), closed: true },
};

export interface Walk {
  /** Where each ruler foot lands, in order. */
  stops: Pt[];
  steps: number;
  /** The length measured, in the same units as the ruler. */
  length: number;
}

/** Walks the dividers along the shape with a ruler of length s. */
export function walk(shape: Shape, s: number): Walk {
  const pts = shape.closed ? [...shape.pts, shape.pts[0]] : shape.pts;
  const stops: Pt[] = [pts[0]];
  let cur: Pt = pts[0];
  let i = 0; // the segment we are on
  let guard = 0;
  while (i < pts.length - 1 && guard++ < 20000) {
    // Find the first point after cur, along the shape, that is s away from cur
    let found: Pt | null = null;
    let j = i;
    for (; j < pts.length - 1; j++) {
      const a = j === i ? cur : pts[j];
      const b = pts[j + 1];
      if (dist(pts[j + 1], cur) < s) continue;
      // The circle of radius s about cur crosses a to b: solve |a + t (b - a) - cur| = s for t in [0, 1]
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const fx = a[0] - cur[0];
      const fy = a[1] - cur[1];
      const A = dx * dx + dy * dy;
      const B = 2 * (fx * dx + fy * dy);
      const C = fx * fx + fy * fy - s * s;
      const disc = B * B - 4 * A * C;
      if (disc < 0 || A === 0) continue;
      const root = Math.sqrt(disc);
      let t = (-B + root) / (2 * A);
      if (t < 0 || t > 1) t = (-B - root) / (2 * A);
      if (t < 0 || t > 1) continue;
      found = [a[0] + t * dx, a[1] + t * dy];
      break;
    }
    if (!found) break;
    stops.push(found);
    cur = found;
    i = j;
  }
  const end = pts[pts.length - 1];
  const rest = dist(cur, end);
  const steps = stops.length - 1;
  return { stops, steps, length: steps * s + rest };
}

/** The same shape, starting the walk from another point on it. */
function startAt(shape: Shape, k: number): Shape {
  if (!shape.closed || k === 0) return shape;
  const n = shape.pts.length;
  const cut = Math.floor(((k * 0.381966) % 1) * n);
  return { ...shape, pts: [...shape.pts.slice(cut), ...shape.pts.slice(0, cut)] };
}

export const STARTS = 16;

/**
 * The length measured with a ruler of length s: the mean over several starting points, because one
 * start can land badly on a corner. Returns the walk from the first start for drawing.
 */
export function measure(shape: Shape, s: number): Walk & { mean: number } {
  const first = walk(shape, s);
  if (!shape.closed) return { ...first, mean: first.length };
  let sum = first.length;
  for (let k = 1; k < STARTS; k++) sum += walk(startAt(shape, k), s).length;
  return { ...first, mean: sum / STARTS };
}
