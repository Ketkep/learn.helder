// The material of "The four cards". Three rounds of the same puzzle (Peter Wason's selection task):
// a rule of the form "if P then Q" and four cards, one showing P, one showing not P, one showing Q and
// one showing not Q. Only two cards can hide a break in the rule: the P card (its other side might not
// be Q) and the not Q card (its other side might be P). Each round hides exactly one break, in one of
// those two places, chosen at random when the round starts, so the reader can find it only by turning
// the right cards. Simplifications, named on the page: each card has a letter or a word on one side and
// a number or a word on the other, and the rule is taken to be about those four cards only.

export type Kind = 'p' | 'notp' | 'q' | 'notq';

export interface Card {
  kind: Kind;
  front: string;
  /** What is on the other side when the break is behind the P card, and when it is behind the not Q card. */
  backA: string;
  backB: string;
}

export interface Round {
  id: string;
  title: string;
  rule: string;
  /** The words for "this card could break the rule" in the explanation. */
  note: string;
  cards: Card[];
  /** What the break looks like once found. */
  breakA: string;
  breakB: string;
}

export const ROUNDS: Round[] = [
  {
    id: 'letters',
    title: 'Letters and numbers',
    rule: 'If a card has a vowel on one side, then it has an even number on the other side.',
    note: 'A vowel and an odd number',
    cards: [
      { kind: 'p', front: 'E', backA: '5', backB: '2' },
      { kind: 'notp', front: 'K', backA: '2', backB: '9' },
      { kind: 'q', front: '4', backA: 'A', backB: 'I' },
      { kind: 'notq', front: '7', backA: 'T', backB: 'U' },
    ],
    breakA: 'The E has a 5 on the back: a vowel with an odd number.',
    breakB: 'The 7 has a U on the back: a vowel with an odd number.',
  },
  {
    id: 'drinks',
    title: 'Drinks and ages',
    rule: 'If a person is drinking beer, then that person must be 18 or older. (The age is made up for this puzzle.)',
    note: 'A beer drinker under 18',
    cards: [
      { kind: 'p', front: 'Drinking beer', backA: '16 years old', backB: '30 years old' },
      { kind: 'notp', front: 'Drinking cola', backA: '14 years old', backB: '15 years old' },
      { kind: 'q', front: '25 years old', backA: 'Cola', backB: 'Cola' },
      { kind: 'notq', front: '16 years old', backA: 'Cola', backB: 'Beer' },
    ],
    breakA: 'The beer drinker is 16 years old.',
    breakB: 'The 16 year old is drinking beer.',
  },
  {
    id: 'parcels',
    title: 'Parcels and stickers',
    rule: 'If a parcel is marked FRAGILE, then it has a red sticker.',
    note: 'A FRAGILE parcel with a blue sticker',
    cards: [
      { kind: 'p', front: 'Marked FRAGILE', backA: 'Blue sticker', backB: 'Red sticker' },
      { kind: 'notp', front: 'Not marked', backA: 'Blue sticker', backB: 'Red sticker' },
      { kind: 'q', front: 'Red sticker', backA: 'Marked FRAGILE', backB: 'Not marked' },
      { kind: 'notq', front: 'Blue sticker', backA: 'Not marked', backB: 'Marked FRAGILE' },
    ],
    breakA: 'The FRAGILE parcel has a blue sticker.',
    breakB: 'The parcel with the blue sticker is marked FRAGILE.',
  },
];

/** The two cards that can hide a break: the P card and the not Q card. */
export const useful = (c: Card) => c.kind === 'p' || c.kind === 'notq';

/** Where the break is hidden this time: behind the P card (A) or behind the not Q card (B). */
export type Where = 'A' | 'B';

export const back = (c: Card, where: Where) => (where === 'A' ? c.backA : c.backB);

/** The card that hides the break. */
export const breakCard = (r: Round, where: Where) => r.cards.find((c) => c.kind === (where === 'A' ? 'p' : 'notq'))!;

export interface Outcome {
  right: boolean;
  caught: boolean;
}

/** What a choice of cards (by kind) amounts to: the exact right pair, and whether the break was found. */
export function judge(_r: Round, picked: Kind[], where: Where): Outcome {
  const set = new Set(picked);
  const right = set.size === 2 && set.has('p') && set.has('notq');
  const hidden = where === 'A' ? 'p' : 'notq';
  return { right, caught: set.has(hidden) };
}
