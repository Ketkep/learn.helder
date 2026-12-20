// The sums of "A road that makes it worse": 4,000 drivers go from a start to an end by one of three routes.
// Two roads are quick when empty but slow with traffic (cars on it divided by 100, in minutes). Two are fixed
// at 45 minutes. The shortcut, when open, takes no time. Every driver picks the route that is fastest for
// them, given what the others do, and drivers keep switching until nobody gains by it (an equilibrium).

export const DRIVERS = 4000;
export const FIXED = 45;

/** Cars on each route: top (start, A, end), bottom (start, B, end) and the shortcut (start, A, B, end). */
export interface Flows {
  top: number;
  bottom: number;
  cut: number;
}

export const start = (): Flows => ({ top: 3000, bottom: 1000, cut: 0 });

/** Cars on the busy road from the start to A, and from B to the end. */
export const loadSA = (f: Flows) => f.top + f.cut;
export const loadBE = (f: Flows) => f.bottom + f.cut;

/** Trip time of each route, in minutes, given everyone's choices. */
export function times(f: Flows): { top: number; bottom: number; cut: number } {
  return {
    top: loadSA(f) / 100 + FIXED,
    bottom: FIXED + loadBE(f) / 100,
    cut: loadSA(f) / 100 + loadBE(f) / 100,
  };
}

/** The average trip time over all drivers. */
export function average(f: Flows): number {
  const t = times(f);
  return (f.top * t.top + f.bottom * t.bottom + f.cut * t.cut) / DRIVERS;
}

type Key = keyof Flows;

/** One round of switching: some drivers on the slowest route in use move to the fastest route open. Returns false when nobody gains enough. */
export function step(f: Flows, open: boolean): boolean {
  const t = times(f);
  const keys: Key[] = open ? ['top', 'bottom', 'cut'] : ['top', 'bottom'];
  const used = keys.filter((k) => f[k] > 0);
  const fast = keys.reduce((a, b) => (t[a] <= t[b] ? a : b));
  const slow = used.reduce((a, b) => (t[a] >= t[b] ? a : b));
  const gap = t[slow] - t[fast];
  if (gap < 0.2 || slow === fast) return false;
  const move = Math.min(f[slow], Math.max(10, Math.ceil(gap * 20)));
  f[slow] -= move;
  f[fast] += move;
  return true;
}

/** Keep switching until nobody gains. Returns the number of rounds. */
export function settle(f: Flows, open: boolean, max = 2000): number {
  let n = 0;
  while (n < max && step(f, open)) n++;
  return n;
}

/** When the shortcut is closed because drivers cannot use it, any cars on it go back to the top and bottom roads. */
export function close(f: Flows): void {
  const half = Math.floor(f.cut / 2);
  f.top += half;
  f.bottom += f.cut - half;
  f.cut = 0;
}
