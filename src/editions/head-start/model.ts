// The sums of "The head start". Two savers put the same amount in each month. Emma saves from 25 to 35 and then
// stops. Leo starts later and saves until 65. The rate is a made up, steady, yearly figure, compounded monthly.
// A toy model: real returns vary, and there are fees, tax and inflation.

export const PMT = 100;
export const AGE_FROM = 25;
export const AGE_TO = 65;
export const EMMA_YEARS = 10;

const monthly = (ratePct: number) => ratePct / 100 / 12;

/** Balance after `months` months with a deposit at the end of each of the first `deposits` months. */
export function balance(ratePct: number, deposits: number, startMonth: number, months: number): number {
  const i = monthly(ratePct);
  const n = months - startMonth;
  if (n <= 0) return 0;
  const paid = Math.min(n, deposits);
  const atStop = i === 0 ? PMT * paid : PMT * ((1 + i) ** paid - 1) / i;
  return atStop * (1 + i) ** (n - paid);
}

export interface Result {
  emma: number[]; // balance at the end of each year of age, from 25 to 65
  leo: number[];
  emmaPaid: number;
  leoPaid: number;
  emmaEnd: number;
  leoEnd: number;
}

/** Both balances at each age from 25 to 65, for a rate (per cent a year) and the age at which Leo starts. */
export function run(ratePct: number, leoStartAge: number): Result {
  const total = (AGE_TO - AGE_FROM) * 12;
  const leoStart = (leoStartAge - AGE_FROM) * 12;
  const emma: number[] = [];
  const leo: number[] = [];
  for (let y = 0; y <= AGE_TO - AGE_FROM; y++) {
    const m = y * 12;
    emma.push(balance(ratePct, EMMA_YEARS * 12, 0, m));
    leo.push(balance(ratePct, total - leoStart, leoStart, m));
  }
  return {
    emma,
    leo,
    emmaPaid: PMT * EMMA_YEARS * 12,
    leoPaid: PMT * (total - leoStart),
    emmaEnd: emma[emma.length - 1],
    leoEnd: leo[leo.length - 1],
  };
}

/** Balance at 65 when saving PMT a month from `startAge` to 65 at a rate. */
export const savedFrom = (ratePct: number, startAge: number) => balance(ratePct, (AGE_TO - startAge) * 12, 0, (AGE_TO - startAge) * 12);

/** Years for a balance to double at a yearly rate with yearly compounding, and the rule of 72's answer. */
export const doublingYears = (ratePct: number) => Math.log(2) / Math.log(1 + ratePct / 100);
export const rule72 = (ratePct: number) => 72 / ratePct;
