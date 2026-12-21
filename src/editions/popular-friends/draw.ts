// The pictures of "Your friends are more popular than you": the made up town as dots and lines. Colours are
// fixed, the same in light and dark mode.

import { degree, type Town } from './model';

const BG = '#1d1626';
const LINE = '#5b4a6e';
const DOT = '#b9a7d1';
const ME = '#ffd27a';
const FRIEND = '#7fd6c2';

/** The town. `me` is the person looked at, `friends` the ones highlighted as their friends, and `numbers` shows friend counts on them. */
export function townSvg(t: Town, me: number | null, friends: number[], label: string): string {
  const edges: string[] = [];
  t.friends.forEach((fs, i) =>
    fs.forEach((j) => {
      if (j > i) {
        const on = me !== null && (i === me || j === me);
        edges.push(`<line x1="${t.x[i].toFixed(1)}" y1="${t.y[i].toFixed(1)}" x2="${t.x[j].toFixed(1)}" y2="${t.y[j].toFixed(1)}" stroke="${on ? ME : LINE}" stroke-width="${on ? 2.5 : 1.2}"/>`);
      }
    }),
  );
  const nodes = t.friends
    .map((_, i) => {
      const isMe = i === me;
      const isFriend = friends.includes(i);
      const show = isMe || isFriend;
      const fill = isMe ? ME : isFriend ? FRIEND : DOT;
      const r = show ? 11 : 7;
      return `<g data-person="${i}"><circle cx="${t.x[i].toFixed(1)}" cy="${t.y[i].toFixed(1)}" r="${r}" fill="${fill}" stroke="${BG}" stroke-width="2"/>${show ? `<text x="${t.x[i].toFixed(1)}" y="${(t.y[i] + 4).toFixed(1)}" fill="#1d1626" font-family="system-ui, sans-serif" font-size="11" font-weight="800" text-anchor="middle">${degree(t, i)}</text>` : ''}</g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="${label}">
  <rect width="360" height="360" rx="12" fill="${BG}"/>
  ${edges.join('')}
  ${nodes}
</svg>`;
}
