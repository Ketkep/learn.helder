// The pictures of "The flock with no leader", as SVG markup. The server draws the still flock (so the
// page shows something without a script), and sim.ts paints the same colours on a canvas.
// Colours are fixed: the pictures sit on their own dusk panel, the same in light and dark mode.

import { type Bird, type Falcon, H, W } from './model';

export const SKY = '#1d1836';
export const BAND = '#3b2a55';
export const SUN = '#e8a15a';
export const REEDS = '#0f0c1f';
export const FALCON = '#ff8a5c';

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A bird's colour comes from the way it points, so a flock flying together is one colour. */
export function headingColour(a: number): string {
  const deg = Math.round((((a * 180) / Math.PI) % 360 + 360) % 360 / 15) * 15;
  return `hsl(${deg}, 78%, 72%)`;
}

/** The panel behind the flock: a flat sky, a low sun and a strip of reeds. */
export function backdrop(): string {
  return `<rect width="${W}" height="${H}" fill="${SKY}"/>
  <rect y="${H - 120}" width="${W}" height="70" fill="${BAND}"/>
  <circle cx="470" cy="${H - 70}" r="46" fill="${SUN}"/>
  <path d="M0 ${H}V${H - 38}l14 -10 10 8 16 -14 12 10 18 -12 14 10 20 -8 14 8 18 -14 14 10 20 -12 16 12 18 -10 14 8 20 -14 16 10 18 -10 14 8 20 -12 14 10 18 -8 16 10 18 -14 14 12 20 -10 16 8 14 -12 18 10 18 -12 14 10 20 -8 16 8 18 -14 14 10 16 -10 20 12 14 -8 18 8 16 -12 14 10 20 -10 14 8 V${H}Z" fill="${REEDS}"/>`;
}

/** One bird: a small arrowhead pointing the way it flies. */
export function birdPath(b: Bird): string {
  const c = Math.cos(b.a);
  const s = Math.sin(b.a);
  const p = (f: number, side: number) => `${r1(b.x + c * f - s * side)} ${r1(b.y + s * f + c * side)}`;
  return `M${p(8, 0)}L${p(-5, 4)}L${p(-2.5, 0)}L${p(-5, -4)}Z`;
}

/** The whole flock as a still picture. */
export function flockSvg(birds: Bird[], label: string, falcon?: Falcon | null, crop = `0 0 ${W} ${H}`): string {
  const groups = new Map<string, string[]>();
  for (const b of birds) {
    const k = headingColour(b.a);
    (groups.get(k) ?? groups.set(k, []).get(k)!).push(birdPath(b));
  }
  const body = [...groups].map(([colour, paths]) => `<path d="${paths.join('')}" fill="${colour}"/>`).join('');
  const f = falcon
    ? `<path d="M${r1(falcon.x + 14)} ${r1(falcon.y)}L${r1(falcon.x - 9)} ${r1(falcon.y + 9)}L${r1(falcon.x - 4)} ${r1(falcon.y)}L${r1(falcon.x - 9)} ${r1(falcon.y - 9)}Z" fill="${FALCON}"/>`
    : '';
  return `<svg viewBox="${crop}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  ${backdrop()}
  ${body}${f}
</svg>`;
}
