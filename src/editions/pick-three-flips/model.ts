// The sums of "Pick three flips". Two patterns of three coin flips race: a fair coin is flipped until
// one of them has just come up, and that pattern wins the round. The exact chance that one pattern comes
// first is worked out by following the last two flips as the state of the race, so the page needs no
// simulation to know the truth. Simplifications, named on the page: the coin is fair and its flips do not
// depend on each other, and the browser's random numbers stand in for a real coin.

export const PATTERNS = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'] as const;
export type Pattern = (typeof PATTERNS)[number];

const flip = (c: string) => (c === 'H' ? 'T' : 'H');

/** The page's reply: the opposite of your middle flip, then your first two. For HHH that is THH. */
export function reply(a: string): Pattern {
  return (flip(a[1]) + a[0] + a[1]) as Pattern;
}

/**
 * The chance that pattern a comes up before pattern b. The state is the last two flips so far (or fewer
 * at the start). Each state's chance is the mean of its two next flips, found by repeating the sum until
 * it settles.
 */
export function chanceFirst(a: string, b: string): number {
  if (a === b) return 0.5;
  const states: string[] = ['', 'H', 'T', 'HH', 'HT', 'TH', 'TT'];
  const p: Record<string, number> = {};
  states.forEach((s) => (p[s] = 0.5));
  for (let i = 0; i < 400; i++) {
    for (const s of states) {
      let sum = 0;
      for (const c of ['H', 'T']) {
        const run = s + c;
        if (run.length >= 3 && run.slice(-3) === a) sum += 1;
        else if (run.length >= 3 && run.slice(-3) === b) sum += 0;
        else sum += p[run.length > 2 ? run.slice(-2) : run];
      }
      p[s] = sum / 2;
    }
  }
  return p[''];
}

/** Conway's leading number check: how much the end of x lines up with the start of y. */
function overlap(x: string, y: string): number {
  let n = 0;
  for (let k = 1; k <= x.length; k++) if (x.slice(-k) === y.slice(0, k)) n += 2 ** (k - 1);
  return n;
}

/** The same chance from Conway's formula, used to cross-check the sum above. */
export function conway(a: string, b: string): number {
  const toA = overlap(b, b) - overlap(b, a);
  const toB = overlap(a, a) - overlap(a, b);
  return toB === 0 && toA === 0 ? 0.5 : toA / (toA + toB);
}

export const odds = (a: string, b: string) => chanceFirst(a, b);

/** The page's chance of winning when the reader picks a, and the page answers with its reply. */
export const pageChance = (a: string) => 1 - chanceFirst(a, reply(a));

/** Flips until one of the two patterns appears. Returns the flips and who won. */
export function playRound(a: string, b: string, rand: () => number = Math.random): { flips: string; winner: 'you' | 'page' } {
  let flips = '';
  for (;;) {
    flips += rand() < 0.5 ? 'H' : 'T';
    if (flips.length >= 3) {
      const last = flips.slice(-3);
      if (last === a) return { flips, winner: 'you' };
      if (last === b) return { flips, winner: 'page' };
    }
  }
}
