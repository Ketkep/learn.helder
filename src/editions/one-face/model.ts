// The sums of "The same face every night": where the Moon is on its orbit (theta, degrees clockwise from the
// top), how far the Moon has turned in space (k turns for each orbit), and which part of its surface faces
// the Earth. The surface is cut into 12 slices of 30 degrees, each with a letter and a colour.

export const SLICES = 12;
export const LETTERS = 'ABCDEFGHIJKL';

/** The colour of a slice. Fixed lightness, so dark letters on top stay readable. */
export const sliceColour = (i: number) => `hsl(${i * 30}, 70%, 68%)`;

/** Turns of the Moon in space for each trip round the Earth. */
export type Spin = 0 | 1 | 2;

export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** How far the Moon has turned in space (degrees, clockwise) when it is at orbit angle theta. */
export const turned = (theta: number, k: Spin) => k * theta;

/**
 * The slice of the Moon's surface that faces the Earth. The direction from the Moon to the Earth is
 * theta + 180 degrees, and the Moon's own slices have turned by k * theta.
 */
export function facingSlice(theta: number, k: Spin): number {
  return Math.floor(mod(theta + 180 - turned(theta, k), 360) / (360 / SLICES));
}

/** How many different slices the Earth sees in one full orbit (checked by stepping round). */
export function slicesSeen(k: Spin, steps = 360): number {
  const seen = new Set<number>();
  for (let s = 0; s < steps; s++) seen.add(facingSlice((s * 360) / steps, k));
  return seen.size;
}
