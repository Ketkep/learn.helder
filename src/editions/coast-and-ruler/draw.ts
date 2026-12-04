// The pictures of "The coast that grows with your ruler", as SVG markup: the shape with the dividers'
// footprints on it, and the chart of the reader's measures. The server draws the first picture, and the
// browser redraws with the same code. Colours are fixed, the same in light and dark mode.

import { H, SHAPES, type Pt, type ShapeId, W, measure, R_MAX, R_MIN } from './model';

const SEA = '#cfe3ea';
const LAND = '#e8dcb0';
const EDGE = '#3b3b2a';
const CHORD = '#c2410c';
const FOOT = '#7c2d12';
const NIGHT = '#12202a';
const TEXT = '#f3ead6';
const SOFT = '#9fb3c8';
export const COLOURS: Record<ShapeId, string> = { circle: '#7fb7ff', road: '#c9c9c9', island: '#ffb257' };

const r1 = (n: number) => Math.round(n * 10) / 10;
const path = (pts: Pt[], close: boolean) => `M${pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join('L')}${close ? 'Z' : ''}`;

/** The shape, and the footprints of a ruler of length s walked once around it. */
export function boardSvg(id: ShapeId, s: number, label: string): string {
  const shape = SHAPES[id];
  const w = measure(shape, s);
  const stops = w.stops;
  const feet = stops.length > 400 ? '' : stops.map((p) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="2.6" fill="${FOOT}"/>`).join('');
  const sea = id === 'road' ? SEA : SEA;
  const fill = shape.closed ? `<path d="${path(shape.pts, true)}" fill="${LAND}" stroke="none"/>` : '';
  const edge = `<path d="${path(shape.pts, shape.closed)}" fill="none" stroke="${EDGE}" stroke-width="${id === 'road' ? 5 : 1.6}" stroke-linejoin="round"/>`;
  const chords = `<path d="${path(stops, false)}" fill="none" stroke="${CHORD}" stroke-width="2.2" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${sea}"/>
  ${fill}${edge}${chords}${feet}
</svg>`;
}

export interface Dot {
  id: ShapeId;
  r: number;
  len: number;
}

/**
 * The reader's measures on a chart where both axes are logarithmic: the ruler across (long on the
 * left, short on the right) and the length measured up. Points of one shape are joined.
 */
export function chartSvg(dots: Dot[]): string {
  const x0 = 60;
  const x1 = 388;
  const y0 = 18;
  const y1 = 190;
  const lmin = Math.log(300);
  const lmax = Math.log(5000);
  const X = (r: number) => x0 + ((Math.log(r) - Math.log(R_MIN)) / (Math.log(R_MAX) - Math.log(R_MIN))) * (x1 - x0);
  const Y = (l: number) => y1 - ((Math.log(l) - lmin) / (lmax - lmin)) * (y1 - y0);
  const grid = [400, 1000, 2000, 4000].map((v) => `<path d="M${x0} ${r1(Y(v))}H${x1}" stroke="#2b3d4b" stroke-width="1"/><text x="${x0 - 6}" y="${r1(Y(v)) + 4}" fill="${SOFT}" font-size="11" text-anchor="end" font-family="system-ui, sans-serif">${v}</text>`).join('');
  const ticks = [6, 15, 40, 100, 240].map((v) => `<text x="${r1(X(v))}" y="${y1 + 16}" fill="${SOFT}" font-size="11" text-anchor="middle" font-family="system-ui, sans-serif">${v}</text>`).join('');
  const lines = (['circle', 'road', 'island'] as ShapeId[])
    .map((id) => {
      const d = dots.filter((p) => p.id === id).sort((a, b) => a.r - b.r);
      if (d.length < 2) return '';
      return `<path d="M${d.map((p) => `${r1(X(p.r))} ${r1(Y(p.len))}`).join('L')}" fill="none" stroke="${COLOURS[id]}" stroke-width="2"/>`;
    })
    .join('');
  const pts = dots.map((p) => `<circle cx="${r1(X(p.r))}" cy="${r1(Y(p.len))}" r="4.5" fill="${COLOURS[p.id]}" stroke="${NIGHT}" stroke-width="1.5"/>`).join('');
  const empty = dots.length ? '' : `<text x="${(x0 + x1) / 2}" y="105" fill="${SOFT}" font-size="13" text-anchor="middle" font-family="system-ui, sans-serif">Your measures will appear here</text>`;
  return `<svg viewBox="0 0 400 226" role="img" aria-label="Chart of your measures: ruler length across, length measured up, both on a log scale. ${dots.length} points." xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="226" fill="${NIGHT}"/>
  ${grid}${ticks}
  <text x="${(x0 + x1) / 2}" y="222" fill="${TEXT}" font-size="12" text-anchor="middle" font-family="system-ui, sans-serif">Ruler length (short on the left, long on the right)</text>
  <text x="12" y="${(y0 + y1) / 2}" fill="${TEXT}" font-size="12" text-anchor="middle" font-family="system-ui, sans-serif" transform="rotate(-90 12 ${(y0 + y1) / 2})">Length measured</text>
  ${lines}${pts}${empty}
</svg>`;
}
