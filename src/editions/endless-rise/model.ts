// The sums of "The sound that rises for ever": layers of pure tones spread over a range of octaves, all
// gliding up at the same speed. Each layer is as loud as a bell shaped curve says for where it is in the range
// (soft edges) or equally loud everywhere (hard edges). When a layer reaches the top it starts again at the
// bottom. Positions are in octaves above the lowest note.

/** The range, in octaves, and the lowest frequency (the C two octaves below middle C). */
export const RANGE = 6;
export const BASE_HZ = 65.41;
/** How fast every layer rises, in octaves each second. */
export const RATE = 0.2;
/** The width of the bell curve, as a share of the range. */
export const SIGMA = 0.2;

export type Edges = 'soft' | 'hard';

/** Where layer i of n sits, in octaves above the bottom, after the whole sound has risen by `shift` octaves. */
export function position(i: number, n: number, shift: number): number {
  const spacing = RANGE / n;
  return (((i * spacing + shift) % RANGE) + RANGE) % RANGE;
}

/** How loud a layer is at position p (0 to 1). */
export function loudness(p: number, edges: Edges): number {
  if (edges === 'hard') return 1;
  const x = p / RANGE - 0.5;
  return Math.exp(-0.5 * (x / SIGMA) ** 2);
}

export const frequency = (p: number) => BASE_HZ * 2 ** p;

/** The loudness weighted average position of all layers, in octaves above the bottom. */
export function centre(n: number, shift: number, edges: Edges): number {
  let sum = 0;
  let weight = 0;
  for (let i = 0; i < n; i++) {
    const p = position(i, n, shift);
    const g = loudness(p, edges);
    sum += g * p;
    weight += g;
  }
  return sum / weight;
}

/** The range of `centre` over one octave of rise (how much the average wobbles). */
export function wobble(n: number, edges: Edges): number {
  let lo = Infinity;
  let hi = -Infinity;
  for (let s = 0; s < 120; s++) {
    const c = centre(n, (s / 120) * (RANGE / n), edges);
    lo = Math.min(lo, c);
    hi = Math.max(hi, c);
  }
  return hi - lo;
}
