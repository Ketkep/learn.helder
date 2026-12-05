// The pictures of "Counting every word", as SVG markup: the rank and frequency chart with
// both axes on a log scale, and the strip of the top words. The server draws the empty chart, and the
// browser redraws it with the reader's text. Colours are fixed, the same in light and dark mode.

import type { Analysis } from './model';

const NIGHT = '#1d1112';
const GRID = '#3a2426';
const TEXT = '#f3ead6';
const SOFT = '#c9aeb0';
const YOU = '#ffb257';
const PIN = '#7fd0c4';
const IDEAL = '#e8e8e8';

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * The chart: rank across (1 to 1,000), how often across the word is used up, both on log scales. The
 * dashed line is Zipf's law at its simplest: a word's count is the top word's count divided by its rank.
 */
export function chartSvg(a: Analysis | null, pinned: Analysis | null = null): string {
  const x0 = 56;
  const x1 = 376;
  const y0 = 14;
  const y1 = 186;
  const top = Math.max(a?.ranked[0]?.n ?? 0, pinned?.ranked[0]?.n ?? 0, 10);
  const ymax = Math.log(top) / Math.LN10;
  const yhi = Math.max(1, Math.ceil(ymax));
  const X = (rank: number) => x0 + (Math.log(rank) / Math.log(1000)) * (x1 - x0);
  const Y = (f: number) => y1 - (Math.log(f) / Math.LN10 / yhi) * (y1 - y0);
  const ticksY = Array.from({ length: yhi + 1 }, (_, i) => 10 ** i);
  const grid = ticksY
    .map((v) => `<path d="M${x0} ${r1(Y(v))}H${x1}" stroke="${GRID}" stroke-width="1"/><text x="${x0 - 6}" y="${r1(Y(v)) + 4}" fill="${SOFT}" font-size="11" text-anchor="end" font-family="system-ui, sans-serif">${v.toLocaleString('en-US')}</text>`)
    .join('');
  const ticksX = [1, 10, 100, 1000]
    .map((v) => `<path d="M${r1(X(v))} ${y0}V${y1}" stroke="${GRID}" stroke-width="1"/><text x="${r1(X(v))}" y="${y1 + 15}" fill="${SOFT}" font-size="11" text-anchor="middle" font-family="system-ui, sans-serif">${v.toLocaleString('en-US')}</text>`)
    .join('');
  const dots = (s: Analysis | null, colour: string, r: number) =>
    s
      ? s.ranked
          .slice(0, 1000)
          .map((c, i) => `<circle cx="${r1(X(i + 1))}" cy="${r1(Y(c.n))}" r="${r}" fill="${colour}" fill-opacity="0.85"/>`)
          .join('')
      : '';
  const first = a?.ranked[0]?.n ?? pinned?.ranked[0]?.n ?? 0;
  const ideal = first >= 1 ? `<path d="M${r1(X(1))} ${r1(Y(first))}L${r1(X(1000))} ${r1(Y(Math.max(1, first / 1000)))}" stroke="${IDEAL}" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>` : '';
  const empty = a || pinned ? '' : `<text x="${(x0 + x1) / 2}" y="100" fill="${SOFT}" font-size="13" text-anchor="middle" font-family="system-ui, sans-serif">Count some words to see the chart</text>`;
  return `<svg viewBox="0 0 400 226" role="img" aria-label="Chart of word counts: the rank of a word across, how many times it is used up, both on log scales. ${a ? `${a.distinct} different words.` : 'Nothing counted yet.'}" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="226" fill="${NIGHT}"/>
  ${grid}${ticksX}
  <text x="${(x0 + x1) / 2}" y="221" fill="${TEXT}" font-size="12" text-anchor="middle" font-family="system-ui, sans-serif">Rank of the word (1 is the most common)</text>
  <text x="12" y="${(y0 + y1) / 2}" fill="${TEXT}" font-size="12" text-anchor="middle" font-family="system-ui, sans-serif" transform="rotate(-90 12 ${(y0 + y1) / 2})">Times used</text>
  ${ideal}${dots(pinned, PIN, 3)}${dots(a, YOU, 2.6)}${empty}
</svg>`;
}

/** The ten most common words as a table, with rank times count, which Zipf's law says stays near the same. */
export function topTable(a: Analysis | null): string {
  if (!a || !a.ranked.length) return '<p class="wr-empty">No words counted yet.</p>';
  const rows = a.ranked
    .slice(0, 10)
    .map((c, i) => `<tr><td>${i + 1}</td><th scope="row">${c.word.replace(/[<>&]/g, '')}</th><td>${c.n.toLocaleString('en-US')}</td><td>${((c.n / a.total) * 100).toFixed(1)}%</td><td>${(c.n * (i + 1)).toLocaleString('en-US')}</td></tr>`)
    .join('');
  return `<table class="wr-table"><thead><tr><th scope="col">Rank</th><th scope="col">Word</th><th scope="col">Times used</th><th scope="col">Share</th><th scope="col">Rank times used</th></tr></thead><tbody>${rows}</tbody></table>`;
}
