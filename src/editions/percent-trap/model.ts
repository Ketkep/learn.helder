// The sums of "Down 50, up 50": a percentage is always a share of the amount you have at that moment, so a rise
// and a fall of the same percentage do not cancel. The way back from a fall of d (as a share, 0 to 1) is a rise
// of d divided by 1 minus d.

export const START = 100;

/** The amount after a fall of `drop` per cent. */
export const afterDrop = (drop: number) => START * (1 - drop / 100);

/** The amount after a fall of `drop` per cent and then a rise of `rise` per cent. */
export const afterRise = (drop: number, rise: number) => afterDrop(drop) * (1 + rise / 100);

/** The rise, in per cent, that brings the amount back to where it started. */
export const needed = (drop: number) => (drop / (100 - drop)) * 100;

/** True when the rise brings the amount back to the start, give or take one per cent of the start. */
export const isBack = (drop: number, rise: number) => Math.abs(afterRise(drop, rise) - START) <= 1;

/** The drops used in the game. */
export const DROPS = [20, 50, 80];

/** Two yearly changes (per cent) compounded, and their plain average. */
export const compound = (a: number, b: number) => START * (1 + a / 100) * (1 + b / 100);
export const average = (a: number, b: number) => (a + b) / 2;
