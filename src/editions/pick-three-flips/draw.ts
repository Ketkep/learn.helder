// The pictures of "Pick three flips", as SVG markup: a strip of coins with the two patterns above it.
// The server draws the made-up first round, and the browser draws the reader's rounds with the same code.
// Colours are fixed: the pictures sit on their own dark panel, the same in light and dark mode.

const NIGHT = '#0d2a30';
const HEAD = '#ffb257';
const TAIL = '#7fd0c4';
const INK = '#0d2a30';
const SOFT = '#a9c7c9';
const YOU = '#ffb257';
const PAGE = '#7fd0c4';

const coin = (c: string, x: number, y: number, r = 15) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c === 'H' ? HEAD : TAIL}" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${y + 6}" fill="${INK}" font-size="${r + 2}" font-weight="800" text-anchor="middle" font-family="system-ui, sans-serif">${c}</text>`;

/** A small pattern, three coins, with a label above. */
function pattern(p: string, x: number, label: string, colour: string): string {
  return `<text x="${x}" y="24" fill="${colour}" font-size="14" font-weight="700" font-family="system-ui, sans-serif">${label}</text>` + p.split('').map((c, i) => coin(c, x + 14 + i * 32, 52, 13)).join('');
}

/**
 * The race so far: the last twelve flips as coins. When a round is over, the three flips that ended it
 * are ringed in the winner's colour.
 */
export function stripSvg(flips: string, you: string, page: string, winner: 'you' | 'page' | null, who = ''): string {
  const shown = flips.slice(-12);
  const ring = winner ? (winner === 'you' ? YOU : PAGE) : null;
  const coins = shown.split('').map((c, i) => coin(c, 26 + (12 - shown.length) * 32 + i * 32, 128)).join('');
  const rx = 26 + (12 - shown.length) * 32 + (shown.length - 3) * 32 - 19;
  const ringSvg = ring && shown.length >= 3 ? `<rect x="${rx}" y="104" width="${3 * 32 + 6}" height="48" rx="24" fill="none" stroke="${ring}" stroke-width="4"/>` : '';
  const label = flips ? `The last ${shown.length} flips: ${shown.split('').join(' ')}.` : 'No flips yet.';
  const result = winner ? ` ${winner === 'you' ? 'Your pattern' : 'The page’s pattern'} came up first.` : '';
  return `<svg viewBox="0 0 416 170" role="img" aria-label="Your pattern ${you.split('').join(' ')}. The page's pattern ${page.split('').join(' ')}. ${label}${result}${who}" xmlns="http://www.w3.org/2000/svg">
  <rect width="416" height="170" fill="${NIGHT}"/>
  ${pattern(you, 12, 'You', YOU)}
  ${pattern(page, 212, 'The page', PAGE)}
  <path d="M10 90H406" stroke="${SOFT}" stroke-width="1" stroke-dasharray="3 5"/>
  <text x="10" y="102" fill="${SOFT}" font-size="11" font-family="system-ui, sans-serif">Flips so far, oldest on the left</text>
  ${ringSvg}${coins}
</svg>`;
}
