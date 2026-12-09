// The pictures of "Ready, steady": the first picture (a gun, a line at 0.100 s and one start at 0.099 s)
// and the strip that shows the reader's own times. Colours are fixed, the same in light and dark mode.

import { LIMIT_MS } from './model';

const BG = '#241407';
const TEXT = '#f3ead6';
const SOFT = '#dcc3a0';
const RED = '#7d2d16';
const GREEN = '#1f4d33';
const GOOD = '#7fd6a1';
const FAST = '#ffa07a';

/** The line of time after the gun, 0 to 300 ms, with the forbidden zone and one start at 0.099 s. */
export function hookSvg(label: string): string {
  const x = (ms: number) => 20 + ms * 1.2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180" role="img" aria-label="${label}">
  <rect width="400" height="180" rx="12" fill="${BG}"/>
  <rect x="${x(0)}" y="70" width="${x(LIMIT_MS) - x(0)}" height="46" fill="${RED}"/>
  <rect x="${x(LIMIT_MS)}" y="70" width="${x(300) - x(LIMIT_MS)}" height="46" fill="${GREEN}"/>
  <text x="${(x(0) + x(LIMIT_MS)) / 2}" y="98" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="15" font-weight="700" text-anchor="middle">false start</text>
  <text x="${(x(LIMIT_MS) + x(300)) / 2}" y="98" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="15" font-weight="700" text-anchor="middle">allowed</text>
  <line x1="${x(0)}" y1="58" x2="${x(0)}" y2="128" stroke="${TEXT}" stroke-width="3"/>
  <line x1="${x(LIMIT_MS)}" y1="58" x2="${x(LIMIT_MS)}" y2="128" stroke="${TEXT}" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="${x(0)}" y="148" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="14" text-anchor="start">gun</text>
  <text x="${x(LIMIT_MS)}" y="148" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle">0.100 s</text>
  <text x="${x(300)}" y="148" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="14" text-anchor="end">0.300 s</text>
  <circle cx="${x(99)}" cy="93" r="9" fill="${FAST}" stroke="${BG}" stroke-width="3"/>
  <text x="${x(99)}" y="46" fill="${FAST}" font-family="system-ui, sans-serif" font-size="17" font-weight="800" text-anchor="middle">0.099 s</text>
</svg>`;
}

/** The reader's own times from -100 to 400 ms, one row per test, with the 0.100 s line. */
export function stripSvg(random: number[], steady: number[], label: string): string {
  const lo = -100;
  const hi = 400;
  const x = (ms: number) => 16 + ((Math.max(lo, Math.min(hi, ms)) - lo) / (hi - lo)) * 368;
  const ticks = [-100, 0, 100, 200, 300, 400]
    .map((t) => `<line x1="${x(t)}" y1="20" x2="${x(t)}" y2="150" stroke="#5a4328" stroke-width="1"/><text x="${x(t)}" y="170" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13" text-anchor="middle">${t}</text>`)
    .join('');
  const row = (times: number[], y: number, name: string) => {
    const dots = times
      .map((t) => {
        const fast = t < LIMIT_MS;
        return fast
          ? `<circle cx="${x(t)}" cy="${y}" r="7" fill="none" stroke="${FAST}" stroke-width="3"/>`
          : `<circle cx="${x(t)}" cy="${y}" r="7" fill="${GOOD}" stroke="${BG}" stroke-width="2"/>`;
      })
      .join('');
    return `<text x="18" y="${y - 16}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" font-weight="700">${name}</text>${dots}`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 190" role="img" aria-label="${label}">
  <rect width="400" height="190" rx="12" fill="${BG}"/>
  ${ticks}
  <line x1="${x(0)}" y1="20" x2="${x(0)}" y2="150" stroke="${TEXT}" stroke-width="2"/>
  <line x1="${x(LIMIT_MS)}" y1="20" x2="${x(LIMIT_MS)}" y2="150" stroke="${FAST}" stroke-width="2" stroke-dasharray="5 4"/>
  ${row(random, 62, 'Random wait')}
  ${row(steady, 122, 'Steady wait')}
  <text x="392" y="184" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="end">ms after the signal</text>
</svg>`;
}
