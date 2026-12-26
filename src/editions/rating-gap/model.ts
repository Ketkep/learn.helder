// The sums of "What a rating gap means": the Elo rating system. The expected score of a player rated `gap` points
// above their opponent is 1 divided by 1 plus 10 to the power of minus gap over 400. A win scores 1, a draw one half
// and a loss 0. After a game a rating moves by K times (the score minus the expected score).

/** The expected score (win chance with draws counted as half) for a player `gap` points above the opponent. */
export const expected = (gap: number) => 1 / (1 + 10 ** (-gap / 400));

/** FIDE counts any gap above 400 points as 400 in its tables. */
export const FIDE_CAP = 400;
export const expectedFide = (gap: number) => expected(Math.max(-FIDE_CAP, Math.min(FIDE_CAP, gap)));

/** The rating change for a player with expected score e who scored s, with factor K. */
export const change = (k: number, s: number, e: number) => k * (s - e);

/** Play `games` games with no draws; the stronger player wins each with the expected score as the chance. Returns the stronger player's wins. */
export function match(gap: number, games: number, rnd: () => number): number {
  const p = expected(gap);
  let wins = 0;
  for (let i = 0; i < games; i++) if (rnd() < p) wins++;
  return wins;
}
