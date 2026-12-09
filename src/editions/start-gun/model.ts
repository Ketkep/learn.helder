// The sums of "Ready, steady": what counts as a reaction, how a set of tries is summed up, and how far
// something moves in the time a reaction takes. Nothing here is measured: the browser measures the reader.

/** Athletics counts a start less than this many milliseconds after the gun as a false start. */
export const LIMIT_MS = 100;

/** The number of tries in each test. */
export const TRIES = 5;

/** Random wait: between these two times. Steady wait: always the same. */
export const RANDOM_MIN_MS = 1500;
export const RANDOM_MAX_MS = 4000;
export const STEADY_MS = 2000;

/** In the steady test a press up to this long before the signal still counts as a (very early) try. */
export const EARLY_WINDOW_MS = 300;

export type Mode = 'random' | 'steady';

/** A time is a real reaction only if it is at or above the limit. */
export const isReaction = (ms: number) => ms >= LIMIT_MS;

export function median(a: number[]): number {
  const b = a.slice().sort((x, y) => x - y);
  const m = b.length >> 1;
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}

export interface Summary {
  median: number;
  fastest: number;
  /** How many tries were under the limit: not reactions, but timed guesses. */
  under: number;
}

export function summarise(times: number[]): Summary {
  return { median: median(times), fastest: Math.min(...times), under: times.filter((t) => !isReaction(t)).length };
}

/** Metres moved at a steady speed (km/h) in a time (ms). */
export const metres = (kmh: number, ms: number) => ((kmh / 3.6) * ms) / 1000;

/** The wait before the signal for one try. */
export const waitFor = (mode: Mode, rnd: () => number = Math.random) =>
  mode === 'steady' ? STEADY_MS : RANDOM_MIN_MS + rnd() * (RANDOM_MAX_MS - RANDOM_MIN_MS);
