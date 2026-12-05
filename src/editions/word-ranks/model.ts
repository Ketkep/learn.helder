// The sums of "Counting every word". Words are counted in a text and ranked from most to
// least common, and the page checks how closely frequency falls as one over the rank (Zipf's law).
// Simplifications, named on the page: a word is a run of letters and apostrophes, capitals do not
// matter, and the slope is a straight line fitted to the log of rank and the log of frequency for the
// first 100 ranks or fewer. The "monkey" types every letter equally often and a space one key in five.

import { seeded } from '../../lib/rand';

export interface Count {
  word: string;
  n: number;
}

export interface Analysis {
  total: number;
  distinct: number;
  /** All the words, most common first. */
  ranked: Count[];
  /** The share of different words that appear only once, 0 to 1. */
  once: number;
  /** Slope of log frequency against log rank, over at most the first 100 ranks. Zipf's law says about -1. */
  slope: number | null;
}

export function words(text: string): string[] {
  return (text.toLowerCase().match(/[a-z]+(?:['’][a-z]+)*/g) ?? []).map((w) => w.replace('’', "'"));
}

export function analyse(text: string): Analysis {
  const map = new Map<string, number>();
  const list = words(text);
  for (const w of list) map.set(w, (map.get(w) ?? 0) + 1);
  const ranked = [...map.entries()].map(([word, n]) => ({ word, n })).sort((a, b) => b.n - a.n || (a.word < b.word ? -1 : 1));
  const once = ranked.length ? ranked.filter((c) => c.n === 1).length / ranked.length : 0;
  return { total: list.length, distinct: ranked.length, ranked, once, slope: slope(ranked) };
}

/** The slope of a line through the points (log rank, log frequency) for the first 100 ranks. */
function slope(ranked: Count[]): number | null {
  const k = Math.min(100, ranked.length);
  if (k < 10) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < k; i++) {
    const x = Math.log(i + 1);
    const y = Math.log(ranked[i].n);
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  }
  const d = k * sxx - sx * sx;
  return d === 0 ? null : (k * sxy - sx * sy) / d;
}

/** Text typed by a monkey: every letter equally likely, and a space on one key in five. */
export function monkey(length = 40000, seed = 5): string {
  const r = seeded(seed);
  let out = '';
  for (let i = 0; i < length; i++) out += r() < 0.2 ? ' ' : String.fromCharCode(97 + Math.floor(r() * 26));
  return out;
}
