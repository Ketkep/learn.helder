// The sums of "The flock with no leader". A toy flock after Craig Reynolds's boids (1987): every bird
// looks at its few nearest neighbours and nobody is in charge. Simplifications, all named on the page:
// the world is flat and wraps around, every bird flies at the same speed, and a bird sees its nearest
// neighbours exactly. Real starlings fly in 3D and sense each other imperfectly.

import { seeded } from '../../lib/rand';

export const W = 640;
export const H = 360;
export const COUNT = 110;
const SPEED = 1.7;
const TURN = 0.11; // the most a bird can turn in one tick, in radians
const TOUCH = 7; // closer than this counts as touching
const PUSH = 15; // keep-apart rule works inside this distance
const LINK = 50; // birds closer than this belong to the same group
export const FALCON_RANGE = 120;

export interface Bird {
  x: number;
  y: number;
  a: number;
  /** Its own cruising speed: no two birds fly quite alike. */
  s: number;
}

export interface Rules {
  apart: boolean;
  line: boolean;
  close: boolean;
  /** How many nearest neighbours each bird looks at. */
  watch: number;
}

export const ALL: Rules = { apart: true, line: true, close: true, watch: 7 };

export interface Falcon {
  x: number;
  y: number;
}

/** A start with no order: birds in a loose patch, each facing a random way. */
export function newFlock(seed = 11, n = COUNT): Bird[] {
  const r = seeded(seed);
  wobble = seeded(seed + 1);
  return Array.from({ length: n }, () => ({ x: W / 2 + (r() - 0.5) * 300, y: H / 2 + (r() - 0.5) * 200, a: r() * Math.PI * 2, s: SPEED * (0.9 + r() * 0.2) }));
}

let wobble = seeded(1);

/** The birds as plain numbers, so the page can carry a ready flock and the browser need not warm one up. */
export const pack = (birds: Bird[]) => birds.map((b) => [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, Math.round(b.a * 1000) / 1000, Math.round(b.s * 1000) / 1000]);
export function unpack(rows: number[][]): Bird[] {
  wobble = seeded(5);
  return rows.map(([x, y, a, s]) => ({ x, y, a, s }));
}

/** A flock that has had time to settle with every rule on. */
export function settledFlock(seed = 11): Bird[] {
  const b = newFlock(seed);
  for (let t = 0; t < 800; t++) step(b, ALL, null);
  // Slide everyone so the flock sits in the middle of the picture, not across its edge
  const c = centre(b);
  for (const o of b) {
    o.x = (o.x + W / 2 - c.x + W) % W;
    o.y = (o.y + H / 2 - c.y + H) % H;
  }
  return b;
}

/** The middle of the flock and the way it flies. The middle is found on the wrapped world. */
export function centre(birds: Bird[]) {
  let sx = 0, sy = 0, cx = 0, cy = 0, sxx = 0, syy = 0;
  for (const b of birds) {
    sx += Math.cos(b.a);
    sy += Math.sin(b.a);
    cx += Math.cos((b.x / W) * Math.PI * 2);
    sxx += Math.sin((b.x / W) * Math.PI * 2);
    cy += Math.cos((b.y / H) * Math.PI * 2);
    syy += Math.sin((b.y / H) * Math.PI * 2);
  }
  const f = (c: number, s: number, size: number) => ((Math.atan2(s, c) / (Math.PI * 2) + 1) % 1) * size;
  return { x: f(cx, sxx, W), y: f(cy, syy, H), heading: Math.atan2(sy, sx) };
}

/** Where the falcon is, t ticks into a pass that cuts across the flock's path through its middle. */
export const PASS_TICKS = 100;
export function falconAt(c: { x: number; y: number; heading: number }, t: number): Falcon {
  const across = c.heading + Math.PI / 2;
  const d = -150 + t * 3;
  return { x: (c.x + Math.cos(across) * d + W) % W, y: (c.y + Math.sin(across) * d + H) % H };
}

// The shortest way from p to q on a world that wraps around
const wrap = (d: number, size: number) => (d > size / 2 ? d - size : d < -size / 2 ? d + size : d);

export function step(birds: Bird[], rules: Rules, falcon: Falcon | null) {
  const n = birds.length;
  const dx = new Float32Array(n * n);
  const dy = new Float32Array(n * n);
  const d2 = new Float32Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const ex = wrap(birds[j].x - birds[i].x, W);
      const ey = wrap(birds[j].y - birds[i].y, H);
      const k = i * n + j;
      dx[k] = ex;
      dy[k] = ey;
      d2[k] = ex * ex + ey * ey;
      dx[j * n + i] = -ex;
      dy[j * n + i] = -ey;
      d2[j * n + i] = d2[k];
    }
  }
  const turn = new Float32Array(n);
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const row = i * n;
    const near = idx
      .filter((j) => j !== i)
      .sort((p, q) => d2[row + p] - d2[row + q])
      .slice(0, Math.min(rules.watch, n - 1));
    let vx = 0;
    let vy = 0;
    if (rules.line) {
      let sx = 0;
      let sy = 0;
      for (const j of near) {
        sx += Math.cos(birds[j].a);
        sy += Math.sin(birds[j].a);
      }
      const m = Math.hypot(sx, sy) || 1;
      vx += (sx / m) * 1.6;
      vy += (sy / m) * 1.6;
    }
    if (rules.close) {
      let cx = 0;
      let cy = 0;
      for (const j of near) {
        cx += dx[row + j];
        cy += dy[row + j];
      }
      const m = Math.hypot(cx, cy);
      if (m > 0) {
        vx += (cx / m) * 0.7;
        vy += (cy / m) * 0.7;
      }
    }
    if (rules.apart) {
      for (const j of near) {
        const d = Math.sqrt(d2[row + j]);
        if (d < PUSH && d > 0) {
          const w = (PUSH - d) / PUSH;
          vx -= (dx[row + j] / d) * w * 3;
          vy -= (dy[row + j] / d) * w * 3;
        }
      }
    }
    if (falcon) {
      const fx = wrap(falcon.x - birds[i].x, W);
      const fy = wrap(falcon.y - birds[i].y, H);
      const d = Math.hypot(fx, fy);
      if (d < FALCON_RANGE && d > 0) {
        const w = 1 - d / FALCON_RANGE;
        vx -= (fx / d) * w * 14;
        vy -= (fy / d) * w * 14;
      }
    }
    if (vx === 0 && vy === 0) {
      turn[i] = 0;
      continue;
    }
    let da = Math.atan2(vy, vx) - birds[i].a;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    turn[i] = Math.max(-TURN, Math.min(TURN, da));
  }
  for (let i = 0; i < n; i++) {
    const b = birds[i];
    b.a += turn[i] + (wobble() - 0.5) * 0.03;
    b.x = (b.x + Math.cos(b.a) * b.s + W) % W;
    b.y = (b.y + Math.sin(b.a) * b.s + H) % H;
  }
}

export interface Reading {
  /** 0 to 1: how well the birds point the same way. */
  agree: number;
  /** Share of birds with another bird touching them, 0 to 1. */
  touching: number;
  /** How many separate groups there are (a lone bird counts as a group). */
  groups: number;
}

export function read(birds: Bird[]): Reading {
  const n = birds.length;
  let sx = 0;
  let sy = 0;
  let touch = 0;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < n; i++) {
    sx += Math.cos(birds[i].a);
    sy += Math.sin(birds[i].a);
    let hit = false;
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const d = Math.hypot(wrap(birds[j].x - birds[i].x, W), wrap(birds[j].y - birds[i].y, H));
      if (d < TOUCH) hit = true;
      if (d < LINK) parent[find(i)] = find(j);
    }
    if (hit) touch++;
  }
  const roots = new Set<number>();
  for (let i = 0; i < n; i++) roots.add(find(i));
  return { agree: Math.hypot(sx, sy) / n, touching: touch / n, groups: roots.size };
}
