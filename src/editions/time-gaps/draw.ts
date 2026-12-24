// The pictures of "Closer than you think": a line of years with the fixed events, the reader's placement and
// later the true place. Colours are fixed, the same in light and dark mode.

import { fmt, type Round } from './model';

const BG = '#14242a';
const TEXT = '#f3ead6';
const SOFT = '#b6cfd4';
const FIX = '#7fb4e6';
const GUESS = '#ffd27a';
const TRUTH = '#7fe0a8';
const GA = '#ff9d7a';
const GB = '#b79bff';

const L = 24;
const R = 336;

function labelAt(x: number, y: number, text: string, colour: string, size = 12): string {
  const anchor = x < 70 ? 'start' : x > 290 ? 'end' : 'middle';
  const ax = anchor === 'start' ? Math.max(8, x - 6) : anchor === 'end' ? Math.min(352, x + 6) : x;
  return `<text x="${ax.toFixed(1)}" y="${y}" fill="${colour}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="700" text-anchor="${anchor}">${text}</text>`;
}

/** The line for a round. `guess` is the reader's placement, `truth` shows the real place when set. */
export function lineSvg(r: Round, guess: number, showTruth: boolean, label: string): string {
  const x = (y: number) => L + ((y - r.from) / (r.to - r.from)) * (R - L);
  const span = r.to - r.from;
  const tickStep = span > 4000 ? 1000 : span > 1500 ? 500 : 200;
  const ticks: string[] = [];
  for (let y = Math.ceil(r.from / tickStep) * tickStep; y <= r.to; y += tickStep) {
    ticks.push(`<line x1="${x(y).toFixed(1)}" y1="84" x2="${x(y).toFixed(1)}" y2="92" stroke="${SOFT}" stroke-width="1.5"/><text x="${x(y).toFixed(1)}" y="106" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="10" text-anchor="middle">${fmt(y)}</text>`);
  }
  const fixed = (m: { label: string; year: number }) => `<line x1="${x(m.year).toFixed(1)}" y1="38" x2="${x(m.year).toFixed(1)}" y2="88" stroke="${FIX}" stroke-width="3"/>${labelAt(x(m.year), 30, m.label, FIX)}`;
  const spans = `<line x1="${x(r.a.year).toFixed(1)}" y1="78" x2="${x(guess).toFixed(1)}" y2="78" stroke="${GA}" stroke-width="5" stroke-linecap="round"/><line x1="${x(guess).toFixed(1)}" y1="72" x2="${x(r.b.year).toFixed(1)}" y2="72" stroke="${GB}" stroke-width="5" stroke-linecap="round"/>`;
  const g = `<path d="M${x(guess).toFixed(1)} 86 l-9 16 h18 z" fill="${GUESS}" stroke="${BG}" stroke-width="2"/>`;
  const gl = labelAt(x(guess), 124, `${fmt(guess)}`, GUESS, 12);
  const t = showTruth
    ? `<line x1="${x(r.truth).toFixed(1)}" y1="44" x2="${x(r.truth).toFixed(1)}" y2="88" stroke="${TRUTH}" stroke-width="4"/>${labelAt(x(r.truth), 60, `really ${fmt(r.truth)}`, TRUTH, 12)}`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 132" role="img" aria-label="${label}">
  <rect width="360" height="132" rx="12" fill="${BG}"/>
  <line x1="${L}" y1="88" x2="${R}" y2="88" stroke="${TEXT}" stroke-width="3" stroke-linecap="round"/>
  ${ticks.join('')}
  ${spans}
  ${fixed(r.a)}${fixed(r.b)}
  ${t}
  ${g}${gl}
</svg>`;
}
