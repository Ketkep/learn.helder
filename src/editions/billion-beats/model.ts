// The sums of "A billion beats": heartbeats in a lifetime are beats a minute times minutes in a year times years.
// The figures for the mouse and the elephant are mid points of resting ranges from a veterinary table, with the
// longest recorded or usual life spans from the sources. They are rough: the page calls the answer "about a billion".

export const MIN_PER_YEAR = 525960; // 365.25 days of 1,440 minutes

export interface Animal {
  id: 'mouse' | 'elephant';
  name: string;
  /** Resting heart rate range (beats a minute) from the veterinary manual table. */
  low: number;
  high: number;
  /** A long life, in years: the longest recorded for the mouse (captive), about 70 for an elephant. */
  years: number;
}

export const ANIMALS: Animal[] = [
  { id: 'mouse', name: 'A mouse', low: 450, high: 750, years: 4 },
  { id: 'elephant', name: 'An elephant', low: 25, high: 35, years: 70 },
];

export const mid = (a: Animal) => (a.low + a.high) / 2;

/** Heartbeats over a life of `years` years at a steady `bpm`. */
export const lifetimeBeats = (bpm: number, years: number) => bpm * MIN_PER_YEAR * years;

/** The range of lifetime beats for an animal, from the low to the high resting rate. */
export const beatsRange = (a: Animal): [number, number] => [lifetimeBeats(a.low, a.years), lifetimeBeats(a.high, a.years)];

/** Beats in billions, with one or two decimals. */
export const billions = (n: number) => (n / 1e9).toFixed(n < 1e10 ? 2 : 1);

/** The typical adult resting range given by medical sources. */
export const ADULT_RANGE = [60, 100] as const;
