// The picture of "Name the colour": the mean time per item of each round as horizontal bars. Fixed colours.
import { INKS } from './model';

const BG = '#1b1b22';
const TEXT = '#f4efe2';
const SOFT = '#c9c9d6';

const LABELS = ['blocks', 'words that match', 'words that clash', 'read the clashing words'];
const COLS = [INKS[0].hex, INKS[2].hex, INKS[1].hex, INKS[3].hex];

/** `means` has up to four values in ms (0: not done yet). */
export function barsSvg(means: number[], label: string): string {
  const max = Math.max(1200, ...means) * 1.1;
  const L = 150;
  const W = 150;
  const row = (i: number) => {
    const y = 14 + i * 38;
    const v = means[i] || 0;
    const w = v ? Math.max(3, (v / max) * W) : 0;
    const txt = v ? `${Math.round(v)} ms` : 'not done yet';
    return `<text x="${L - 8}" y="${y + 17}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="end">${LABELS[i]}</text>${v ? `<rect x="${L}" y="${y}" width="${w.toFixed(1)}" height="26" rx="4" fill="${COLS[i]}"/>` : ''}<text x="${(L + w + 6).toFixed(1)}" y="${y + 18}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="12" font-weight="800">${txt}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 170" role="img" aria-label="${label}">
  <rect width="360" height="170" rx="12" fill="${BG}"/>
  ${[0, 1, 2, 3].map(row).join('')}
</svg>`;
}
