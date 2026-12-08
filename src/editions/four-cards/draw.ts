// The picture of "The four cards" for the first step and the cover: four cards on a table, as SVG.
// Colours are fixed, the same in light and dark mode.

const TABLE = '#3a1520';
const CARD = '#f3ead6';
const INK = '#3a1520';
const EDGE = '#c9a9b2';

/** Four cards in a row with their visible faces. */
export function cardsSvg(faces: string[], label: string): string {
  const cards = faces
    .map((f, i) => {
      const x = 16 + i * 98;
      const size = f.length > 2 ? 15 : 44;
      return `<g transform="translate(${x} 36)"><rect width="84" height="118" rx="9" fill="${CARD}" stroke="${EDGE}" stroke-width="2"/><text x="42" y="${f.length > 2 ? 66 : 78}" fill="${INK}" font-size="${size}" font-weight="800" text-anchor="middle" font-family="system-ui, sans-serif">${f}</text></g>`;
    })
    .join('');
  return `<svg viewBox="0 0 408 190" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><rect width="408" height="190" fill="${TABLE}"/>${cards}</svg>`;
}
