// The sums of "A jam out of nothing". Cars drive round a ring road, each one following the car ahead by
// the Intelligent Driver Model (Treiber, Hennecke and Helbing, 2000): a car speeds up towards its wanted
// speed, and brakes when the gap to the car ahead is smaller than the gap it wants. Simplifications,
// named on the page: one lane, no overtaking, the same cars and drivers, identical reaction (none, apart
// from the model itself), and a made-up ring length. It is a toy model, not a traffic forecast.

export const CAR = 4.5; // metres
export const DT = 0.1; // seconds per step
export const HOLD0 = 2.0; // the braking of a tap, m/s2

export interface Params {
  /** Wanted speed, m/s. */
  v0: number;
  /** Wanted time gap to the car ahead, s. */
  T: number;
  /** Strongest acceleration, m/s2. */
  a: number;
  /** Comfortable braking, m/s2. */
  b: number;
  /** Gap at standstill, m. */
  s0: number;
}

/** The calm driver's steady speed, as a share of the speed that suits the even flow. */
const CALM = 0.92;

export const NORMAL: Params = { v0: 14, T: 1.0, a: 0.6, b: 2.0, s0: 2.0 };

export interface Ring {
  n: number;
  length: number;
  /** Position along the road, metres, in driving order: car i+1 is behind car i. */
  x: number[];
  v: number[];
  /** Cars forced to brake for a moment: car index and seconds left. */
  hold: Record<number, number>;
  /** A calm car: it keeps a bigger gap and drives smoothly. */
  calm: number | null;
  time: number;
}

/** Cars spread evenly, all at the speed that suits the gap, with one car nudged back a little. */
export function newRing(n = 23, length = 350): Ring {
  const x: number[] = [];
  for (let i = 0; i < n; i++) x.push((i * length) / n);
  // Car i follows car i+1 (the next index along the road); the last follows the first
  const v = x.map(() => equilibrium(length / n - CAR, NORMAL));
  // A tiny shuffle so the flow is not perfectly even, as no real traffic is
  x[3] -= 0.4;
  return { n, length, x, v, hold: {}, calm: null, time: 0 };
}

/** The steady speed for a gap, found by trying speeds until the model's acceleration is zero. */
export function equilibrium(gap: number, p: Params): number {
  let lo = 0;
  let hi = p.v0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const want = (p.s0 + mid * p.T) / Math.sqrt(Math.max(1e-9, 1 - (mid / p.v0) ** 4));
    if (want > gap) hi = mid;
    else lo = mid;
  }
  return lo;
}

/** The gap in metres from the front of this car to the back of the one ahead of it on the ring. */
export function gapAhead(r: Ring, i: number): number {
  const ahead = (i + 1) % r.n;
  let d = r.x[ahead] - r.x[i];
  if (d <= 0) d += r.length;
  return d - CAR;
}

function accel(v: number, vAhead: number, gap: number, p: Params): number {
  const dv = v - vAhead;
  const sStar = p.s0 + Math.max(0, v * p.T + (v * dv) / (2 * Math.sqrt(p.a * p.b)));
  return p.a * (1 - (v / p.v0) ** 4 - (sStar / Math.max(0.1, gap)) ** 2);
}

/** One time step of DT seconds. */
export function step(r: Ring, p: Params = NORMAL) {
  const acc: number[] = [];
  for (let i = 0; i < r.n; i++) {
    const ahead = (i + 1) % r.n;
    let a: number;
    if (r.calm === i) {
      // The calm driver holds a steady speed a little under the traffic's own, and only brakes for a close gap
      const g = gapAhead(r, i);
      a = Math.max(-p.b, Math.min(p.a, (CALM * equilibrium(r.length / r.n - CAR, p) - r.v[i]) * 0.5));
      if (g < p.s0 + r.v[i] * 0.6) a = Math.min(a, accel(r.v[i], r.v[ahead], g, p));
    } else a = accel(r.v[i], r.v[ahead], gapAhead(r, i), p);
    if (r.hold[i] > 0) a = Math.min(a, -HOLD0);
    acc.push(a);
  }
  for (let i = 0; i < r.n; i++) {
    r.v[i] = Math.max(0, r.v[i] + acc[i] * DT);
    r.x[i] = (r.x[i] + r.v[i] * DT) % r.length;
    if (r.hold[i] > 0) r.hold[i] = Math.max(0, r.hold[i] - DT);
  }
  r.time += DT;
}

/** How many cars are crawling (slower than 2 m/s), and the slowest and the fastest speed. */
export function stats(r: Ring) {
  let slow = 0;
  let lo = Infinity;
  let hi = 0;
  let sum = 0;
  for (const v of r.v) {
    if (v < 2) slow++;
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
    sum += v;
  }
  return { slow, lo, hi, mean: sum / r.n };
}

/** The ring's own length in metres: made up, 350 m. */
export const RING = 350;
