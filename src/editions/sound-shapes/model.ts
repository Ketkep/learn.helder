// The sums of "Which word is round?": made up words, a rule for how spiky a word sounds (a toy rule, based on the
// letters that go with round and spiky shapes in the bouba/kiki studies), and rounds in which the reader names a
// shape. Nothing is measured about other people: the page only says whether the reader's choice follows the usual
// pattern.

export const ROUND_LETTERS = 'bmlnouw';
export const SPIKY_LETTERS = 'kptzxie';

/** How spiky a word sounds, from 0 (all round letters) to 1 (all spiky letters). Letters outside both lists are ignored. */
export function spikiness(word: string): number {
  let r = 0;
  let s = 0;
  for (const ch of word.toLowerCase()) {
    if (ROUND_LETTERS.includes(ch)) r++;
    else if (SPIKY_LETTERS.includes(ch)) s++;
  }
  return r + s === 0 ? 0.5 : s / (r + s);
}

export interface Pair {
  round: string;
  spiky: string;
}

/** Made up word pairs. The first is the classic pair. */
export const PAIRS: Pair[] = [
  { round: 'bouba', spiky: 'kiki' },
  { round: 'lumo', spiky: 'kitek' },
  { round: 'mabu', spiky: 'tiki' },
  { round: 'noloma', spiky: 'zekit' },
  { round: 'bolu', spiky: 'pekik' },
  { round: 'moona', spiky: 'tazik' },
];

export type Shape = 'round' | 'spiky';

export interface Round {
  shape: Shape;
  /** The two words, in the order shown. */
  words: [string, string];
  /** Which of the two words follows the usual pattern for this shape (0 or 1). */
  usual: 0 | 1;
  seed: number;
}

export function makeRounds(rnd: () => number): Round[] {
  return PAIRS.map((p, i) => {
    const shape: Shape = i === 0 ? 'round' : rnd() < 0.5 ? 'round' : 'spiky';
    const flip = rnd() < 0.5;
    const words: [string, string] = flip ? [p.spiky, p.round] : [p.round, p.spiky];
    const usualWord = shape === 'round' ? p.round : p.spiky;
    return { shape, words, usual: words[0] === usualWord ? 0 : 1, seed: 1 + Math.floor(rnd() * 1000) };
  });
}
