// The sums of "Seven shuffles": a riffle shuffle by the Gilbert-Shannon-Reeds model (cut the deck where a
// fair coin tossed for every card says, then drop cards from the two piles with a chance in proportion to
// the size of each pile), the perfect shuffle, and a measure of how mixed a deck is.

export type Deck = number[];

export const CARDS = 52;
export const newDeck = (n = CARDS): Deck => Array.from({ length: n }, (_, i) => i);

/** One riffle shuffle by the Gilbert-Shannon-Reeds model. */
export function riffle(deck: Deck, rnd: () => number): Deck {
  const n = deck.length;
  let cut = 0;
  for (let i = 0; i < n; i++) if (rnd() < 0.5) cut++;
  const left = deck.slice(0, cut);
  const right = deck.slice(cut);
  const out: Deck = [];
  let l = 0;
  let r = 0;
  while (l < left.length || r < right.length) {
    const lr = left.length - l;
    const rr = right.length - r;
    if (rnd() < lr / (lr + rr)) out.push(left[l++]);
    else out.push(right[r++]);
  }
  return out;
}

/** A perfect shuffle: cut exactly in half and alternate. The top card stays on top (an "out" shuffle). */
export function perfect(deck: Deck): Deck {
  const half = deck.length / 2;
  const out: Deck = [];
  for (let i = 0; i < half; i++) out.push(deck[i], deck[half + i]);
  return out;
}

/** How many cards still sit directly after the card that was above them in the new deck. A new deck has 51. */
export const neighbours = (deck: Deck) => deck.reduce((c, v, i) => (i > 0 && v === deck[i - 1] + 1 ? c + 1 : c), 0);

export const isSorted = (deck: Deck) => deck.every((v, i) => v === i);

/** Average of `neighbours` after k riffles, over many decks. Used for the chart. */
export function averageNeighbours(maxK: number, trials: number, rnd: () => number): number[] {
  const sums = new Array(maxK + 1).fill(0);
  for (let t = 0; t < trials; t++) {
    let d = newDeck();
    sums[0] += neighbours(d);
    for (let k = 1; k <= maxK; k++) {
      d = riffle(d, rnd);
      sums[k] += neighbours(d);
    }
  }
  return sums.map((s) => s / trials);
}

/** The average for a deck in a random order: each of 51 pairs follows in order with chance 1 in 52. */
export const RANDOM_LEVEL = 51 / 52;

/** 52 factorial, exactly (BigInt), as text with a comma every three digits. */
export function factorial(n: number): string {
  let f = 1n;
  for (let i = 2n; i <= BigInt(n); i++) f *= i;
  return f.toString();
}

/** Bayer and Diaconis (1992), table of how far from random a 52 card deck is after m riffles (1 is as far as it gets). */
export const DISTANCE: { m: number; d: number }[] = [
  { m: 1, d: 1.0 },
  { m: 2, d: 1.0 },
  { m: 3, d: 1.0 },
  { m: 4, d: 1.0 },
  { m: 5, d: 0.924 },
  { m: 6, d: 0.614 },
  { m: 7, d: 0.334 },
  { m: 8, d: 0.167 },
];
