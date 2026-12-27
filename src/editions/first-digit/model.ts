// The sums of "The first digit is usually 1": Benford's law, the share of numbers that start with each digit when
// the numbers spread evenly on a log scale, and the lists the page counts (powers of 2, factorials, Fibonacci
// numbers, all computed here with exact big numbers).

/** Benford's share for the first digit d (1 to 9): the log of 1 plus 1 over d, in base 10. */
export const benford = (d: number) => Math.log10(1 + 1 / d);

export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** The first digit of a positive whole number or a decimal text such as "0.043". Returns 0 when there is none. */
export function firstDigit(text: string): number {
  const m = text.replace(/[,\s]/g, '').match(/[1-9]/);
  return m ? Number(m[0]) : 0;
}

/** The counts of each first digit (index 0 for digit 1) of a list of numbers, given as text or big integers. */
export function countDigits(list: (string | bigint)[]): number[] {
  const c = new Array(9).fill(0);
  for (const x of list) {
    const d = firstDigit(String(x));
    if (d) c[d - 1]++;
  }
  return c;
}

export const shares = (counts: number[]) => {
  const n = counts.reduce((s, v) => s + v, 0) || 1;
  return counts.map((v) => v / n);
};

export const powersOfTwo = (n: number): bigint[] => Array.from({ length: n }, (_, i) => 2n ** BigInt(i + 1));

export function factorials(n: number): bigint[] {
  const out: bigint[] = [];
  let f = 1n;
  for (let i = 1n; i <= BigInt(n); i++) {
    f *= i;
    out.push(f);
  }
  return out;
}

export function fibonacci(n: number): bigint[] {
  const out: bigint[] = [];
  let a = 1n;
  let b = 1n;
  for (let i = 0; i < n; i++) {
    out.push(a);
    [a, b] = [b, a + b];
  }
  return out;
}

export interface Series {
  id: string;
  name: string;
  note: string;
  list: bigint[];
}

export const SERIES: Series[] = [
  { id: 'pow', name: 'Powers of 2', note: '2, 4, 8, 16, 32 and so on, the first 500', list: powersOfTwo(500) },
  { id: 'fact', name: 'Factorials', note: '1!, 2!, 3! and so on up to 300!', list: factorials(300) },
  { id: 'fib', name: 'Fibonacci numbers', note: '1, 1, 2, 3, 5, 8 and so on, the first 500', list: fibonacci(500) },
];
