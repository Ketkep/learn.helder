// The pictures of "Seven shuffles": the deck as a row of 52 thin cards, each coloured by where it started,
// and a bar chart of the average number of original neighbours that stay together. Colours are fixed, the
// same in light and dark mode.

import { RANDOM_LEVEL, type Deck } from './model';

const BG = '#14181d';
const TEXT = '#f3ead6';
const SOFT = '#bcc6d2';

/** A card's colour comes from its starting place, so a new deck is a smooth rainbow. */
export const cardColour = (v: number, n: number) => `hsl(${Math.round((v / n) * 300)}, 72%, ${v % 2 ? 58 : 64}%)`;

export function deckSvg(deck: Deck, label: string): string {
  const n = deck.length;
  const w = 400 / n;
  const bars = deck
    .map((v, i) => `<rect x="${(i * w + 0.5).toFixed(1)}" y="14" width="${(w - 1).toFixed(1)}" height="64" rx="1.5" fill="${cardColour(v, n)}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 92" role="img" aria-label="${label}">
  <rect width="400" height="92" rx="10" fill="${BG}"/>
  ${bars}
  <text x="4" y="90" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="9">top of the deck</text>
  <text x="396" y="90" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="9" text-anchor="end">bottom</text>
</svg>`;
}

/** Bars for 0 to 10 riffles: the average number of original neighbours still touching, with the random level. */
export function chartSvg(avg: number[], label: string): string {
  const max = 51;
  const bw = 28;
  const bars = avg
    .map((a, k) => {
      const h = (Math.log10(a + 1) / Math.log10(max + 1)) * 120;
      const x = 14 + k * (bw + 6);
      return `<rect x="${x}" y="${(140 - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="#7fb4e6"/><text x="${x + bw / 2}" y="${(134 - h).toFixed(1)}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">${a < 9.95 ? a.toFixed(1) : Math.round(a)}</text><text x="${x + bw / 2}" y="156" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">${k}</text>`;
    })
    .join('');
  const ry = 140 - (Math.log10(RANDOM_LEVEL + 1) / Math.log10(max + 1)) * 120;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 184" role="img" aria-label="${label}">
  <rect width="400" height="184" rx="10" fill="${BG}"/>
  ${bars}
  <line x1="8" y1="${ry.toFixed(1)}" x2="392" y2="${ry.toFixed(1)}" stroke="#ffb27a" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="392" y="${(ry - 6).toFixed(1)}" fill="#ffb27a" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">a deck in random order</text>
  <text x="200" y="176" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">riffle shuffles</text>
</svg>`;
}
