// The sums of "When to stop looking": n options come one at a time, you must take or leave each one at once,
// you never go back, and you win only if you take the best of all. The rule: let the first k go by, then take
// the first one that beats everything seen so far (or the last one if none does).

export const N = 12;

/** The chance of winning with the rule that lets k options pass, for n options (exact). */
export function exact(n: number, k: number): number {
  if (k <= 0) return 1 / n;
  let s = 0;
  for (let j = k + 1; j <= n; j++) s += 1 / (j - 1);
  return (k / n) * s;
}

/** The k with the best chance, and that chance. */
export function best(n: number): { k: number; p: number } {
  let bk = 0;
  let bp = 0;
  for (let k = 0; k < n; k++) {
    const p = exact(n, k);
    if (p > bp) {
      bp = p;
      bk = k;
    }
  }
  return { k: bk, p: bp };
}

/** n different scores from 10 to 99, in a random order. Higher is better. */
export function makeScores(n: number, rnd: () => number): number[] {
  const pool = Array.from({ length: 90 }, (_, i) => i + 10);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

/** Which option the rule takes. */
export function ruleChoice(scores: number[], k: number): number {
  let top = -Infinity;
  for (let i = 0; i < scores.length; i++) {
    if (i >= k && scores[i] > top) return i;
    top = Math.max(top, scores[i]);
  }
  return scores.length - 1;
}

export const isBest = (scores: number[], i: number) => scores[i] === Math.max(...scores);

/** Play the rule many times and say how often it takes the best one. */
export function simulate(n: number, k: number, trials: number, rnd: () => number): number {
  let wins = 0;
  for (let t = 0; t < trials; t++) {
    const s = makeScores(n, rnd);
    if (isBest(s, ruleChoice(s, k))) wins++;
  }
  return wins / trials;
}
