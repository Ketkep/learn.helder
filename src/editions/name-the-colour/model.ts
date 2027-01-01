// The sums and the item lists of "Name the colour". Four inks and four colour words. A round is 10 items; the
// first is a warm-up and is not counted.

import { seeded } from '../../lib/rand';

export interface Ink {
  key: string;
  word: string;
  hex: string;
}

// Four inks that stay apart for most kinds of colour vision, on the dark stage.
export const INKS: Ink[] = [
  { key: '1', word: 'BLUE', hex: '#5aa9ff' },
  { key: '2', word: 'ORANGE', hex: '#ffa03c' },
  { key: '3', word: 'GREEN', hex: '#6fdc6f' },
  { key: '4', word: 'PURPLE', hex: '#d58cff' },
];

export type RoundKind = 'blocks' | 'match' | 'clash' | 'clashread';

export interface Round {
  kind: RoundKind;
  title: string;
  task: 'ink' | 'word';
  /** What the reader does, in one sentence. */
  say: string;
}

export const ROUNDS: Round[] = [
  { kind: 'blocks', title: 'Round 1: coloured blocks', task: 'ink', say: 'Press the colour of the blocks.' },
  { kind: 'match', title: 'Round 2: words that match', task: 'ink', say: 'Press the colour the letters are printed in. Here the word and the colour agree.' },
  { kind: 'clash', title: 'Round 3: words that clash', task: 'ink', say: 'Press the colour the letters are printed in, and ignore what the word says.' },
  { kind: 'clashread', title: 'Round 4: the same words, read them', task: 'word', say: 'Press the colour the WORD names, and ignore the colour it is printed in.' },
];

export interface Item {
  word: string | null; // null: blocks
  ink: number;
  /** Index of the button that is right. */
  answer: number;
}

export const ITEMS_PER_ROUND = 10;

/** The items of a round. The same ink or word never comes twice in a row, and a clash never has word = ink. */
export function makeItems(round: Round, seed: number): Item[] {
  const rnd = seeded(seed);
  const out: Item[] = [];
  let lastInk = -1;
  let lastWord = -1;
  for (let i = 0; i < ITEMS_PER_ROUND; i++) {
    let ink = Math.floor(rnd() * 4);
    while (ink === lastInk) ink = Math.floor(rnd() * 4);
    let word = ink;
    if (round.kind === 'clash' || round.kind === 'clashread') {
      word = Math.floor(rnd() * 4);
      while (word === ink || word === lastWord) word = Math.floor(rnd() * 4);
    }
    lastInk = ink;
    lastWord = word;
    const blocks = round.kind === 'blocks';
    out.push({ word: blocks ? null : INKS[word].word, ink, answer: round.task === 'word' ? word : ink });
  }
  return out;
}

/** Mean of the times (ms) of the counted items: the first is a warm-up. */
export function meanMs(times: number[]): number {
  const t = times.slice(1);
  return t.length ? t.reduce((a, b) => a + b, 0) / t.length : 0;
}

/** Stroop (1935): about 63 s to name 100 colour patches, and 47.0 s more (74.3 per cent) when each patch was the ink of
 *  a word naming another colour. */
export const STROOP = { baseS: 63.3, extraS: 47.0, percent: 74.3 };
