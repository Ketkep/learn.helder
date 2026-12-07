// The pictures of "A jam out of nothing": the ring road with its cars, as SVG for the first picture. The
// browser draws the live ring and the time and place chart on canvases with the same colours.
// Colours are fixed, the same in light and dark mode.

import { CAR, type Ring } from './model';

export const NIGHT = '#16221e';
export const ROAD = '#2c3d37';
export const LINE = '#4d6a60';
export const TEXT = '#f3ead6';
export const SOFT = '#a8c1b6';
export const CALM = '#ffffff';

/** A speed in m/s as a colour: red at a stand, yellow when crawling, green at full speed. */
export function speedColour(v: number): string {
  const t = Math.max(0, Math.min(1, v / 10));
  const hue = Math.round(t * 125);
  return `hsl(${hue}, 78%, ${48 + t * 6}%)`;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** The ring road seen from above, with every car as a small block pointing along the road. */
export function ringSvg(r: Ring, label: string): string {
  const cx = 160;
  const cy = 160;
  const R = 118;
  const cars = r.x
    .map((x, i) => {
      const a = (x / r.length) * Math.PI * 2 - Math.PI / 2;
      const px = cx + R * Math.cos(a);
      const py = cy + R * Math.sin(a);
      const deg = (a * 180) / Math.PI + 90;
      const w = 9;
      const h = Math.max(7, (CAR / r.length) * Math.PI * 2 * R * 0.95);
      const halo = r.calm === i ? `<rect x="${-w / 2 - 3}" y="${-h / 2 - 3}" width="${w + 6}" height="${h + 6}" rx="4" fill="none" stroke="${CALM}" stroke-width="2"/>` : '';
      return `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(deg)})">${halo}<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="2.5" fill="${speedColour(r.v[i])}" stroke="${NIGHT}" stroke-width="1"/></g>`;
    })
    .join('');
  return `<svg viewBox="0 0 320 320" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="320" fill="${NIGHT}"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${ROAD}" stroke-width="30"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-dasharray="6 8"/>
  ${cars}
</svg>`;
}
