// The sums of "Your friends are more popular than you": a made up town of 40 people with friendships between
// them. A few people are very well connected, as in real networks (new people tend to befriend the people who
// already have many friends). The page counts each person's friends and the average of their friends' counts.

import { seeded } from '../../lib/rand';

export const PEOPLE = 40;

export interface Town {
  /** friends[i] is the list of people i is friends with. */
  friends: number[][];
  /** Where each person is drawn, in a 360 by 360 box. */
  x: number[];
  y: number[];
}

/** A town built by letting each newcomer befriend two people, chosen in proportion to how many friends they already have. */
export function makeTown(seed = 22): Town {
  const rnd = seeded(seed);
  const friends: number[][] = Array.from({ length: PEOPLE }, () => []);
  const link = (a: number, b: number) => {
    friends[a].push(b);
    friends[b].push(a);
  };
  link(0, 1);
  link(1, 2);
  link(0, 2);
  const bag: number[] = [0, 0, 1, 1, 2, 2];
  for (let v = 3; v < PEOPLE; v++) {
    const chosen = new Set<number>();
    while (chosen.size < 2) chosen.add(bag[Math.floor(rnd() * bag.length)]);
    chosen.forEach((u) => {
      link(v, u);
      bag.push(u, v);
    });
  }
  const { x, y } = layout(friends, seeded(seed + 1));
  return { friends, x, y };
}

/** A simple spring layout: friends pull together, everyone pushes everyone else apart. */
function layout(friends: number[][], rnd: () => number): { x: number[]; y: number[] } {
  const n = friends.length;
  const x = Array.from({ length: n }, (_, i) => 180 + 120 * Math.cos((i / n) * 6.2832) + (rnd() - 0.5) * 10);
  const y = Array.from({ length: n }, (_, i) => 180 + 120 * Math.sin((i / n) * 6.2832) + (rnd() - 0.5) * 10);
  for (let it = 0; it < 300; it++) {
    const dx = new Array(n).fill(0);
    const dy = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const ux = x[i] - x[j];
        const uy = y[i] - y[j];
        const d2 = Math.max(25, ux * ux + uy * uy);
        const f = 1800 / d2;
        const d = Math.sqrt(d2);
        dx[i] += (ux / d) * f;
        dy[i] += (uy / d) * f;
        dx[j] -= (ux / d) * f;
        dy[j] -= (uy / d) * f;
      }
    }
    for (let i = 0; i < n; i++) {
      for (const j of friends[i]) {
        dx[i] += (x[j] - x[i]) * 0.02;
        dy[i] += (y[j] - y[i]) * 0.02;
      }
      dx[i] += (180 - x[i]) * 0.004;
      dy[i] += (180 - y[i]) * 0.004;
    }
    const cool = 1 - it / 330;
    for (let i = 0; i < n; i++) {
      const m = Math.hypot(dx[i], dy[i]) || 1;
      const step = Math.min(m, 6) * cool;
      x[i] += (dx[i] / m) * step;
      y[i] += (dy[i] / m) * step;
    }
  }
  const minX = Math.min(...x);
  const maxX = Math.max(...x);
  const minY = Math.min(...y);
  const maxY = Math.max(...y);
  return {
    x: x.map((v) => 22 + ((v - minX) / (maxX - minX || 1)) * 316),
    y: y.map((v) => 22 + ((v - minY) / (maxY - minY || 1)) * 316),
  };
}

export const degree = (t: Town, i: number) => t.friends[i].length;

/** The average number of friends of person i's friends. */
export const friendAverage = (t: Town, i: number) => t.friends[i].reduce((s, j) => s + degree(t, j), 0) / t.friends[i].length;

/** The average number of friends a person has. */
export const meanDegree = (t: Town) => t.friends.reduce((s, f) => s + f.length, 0) / t.friends.length;

/**
 * The average number of friends of a friend, counting every friendship from both ends. This is the sum of the
 * squares of the friend counts divided by the sum of the friend counts. It is never less than the mean.
 */
export const meanFriendDegree = (t: Town) => t.friends.reduce((s, f) => s + f.length * f.length, 0) / t.friends.reduce((s, f) => s + f.length, 0);

/** How many people have friends who, on average, have more friends than they do. */
export const moreSocialFriends = (t: Town) => t.friends.filter((_, i) => friendAverage(t, i) > degree(t, i)).length;
