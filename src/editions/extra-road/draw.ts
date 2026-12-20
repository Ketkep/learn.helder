// The pictures of "A road that makes it worse": the little road network, with each road as wide as the traffic
// on it. Colours are fixed, the same in light and dark mode.

import { DRIVERS, FIXED, loadBE, loadSA, type Flows } from './model';

const BG = '#1b1a22';
const TEXT = '#f3ead6';
const SOFT = '#c9c3d6';
const BUSY = '#ff9d5c';
const FIXEDC = '#7fb4e6';
const CUT = '#9be39b';

const P = { S: [34, 112], A: [180, 40], B: [180, 184], E: [326, 112] } as const;
const width = (cars: number) => 2 + (cars / DRIVERS) * 18;
const round10 = (n: number) => (Math.round(n / 10) * 10).toLocaleString('en-US');

function road(a: readonly number[], b: readonly number[], w: number, colour: string, dash = ''): string {
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${colour}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
}

function label(x: number, y: number, text: string, colour = TEXT, size = 12): string {
  const w = text.length * size * 0.58 + 12;
  return `<rect x="${(x - w / 2).toFixed(1)}" y="${y - size - 2}" width="${w.toFixed(1)}" height="${size + 8}" rx="5" fill="${BG}" fill-opacity="0.92"/><text x="${x}" y="${y}" fill="${colour}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="700" text-anchor="middle">${text}</text>`;
}

export function networkSvg(f: Flows, open: boolean, aria: string): string {
  const sa = loadSA(f);
  const be = loadBE(f);
  const node = (p: readonly number[], t: string) => `<circle cx="${p[0]}" cy="${p[1]}" r="13" fill="${BG}" stroke="${TEXT}" stroke-width="2"/>${label(p[0], p[1] + 4, t, TEXT, 12)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 224" role="img" aria-label="${aria}">
  <rect width="360" height="224" rx="12" fill="${BG}"/>
  ${road(P.S, P.A, width(sa), BUSY)}
  ${road(P.A, P.E, width(f.top), FIXEDC)}
  ${road(P.S, P.B, width(f.bottom), FIXEDC)}
  ${road(P.B, P.E, width(be), BUSY)}
  ${open ? road(P.A, P.B, width(f.cut), CUT) : road(P.A, P.B, 2, '#5a5568', '4 5')}
  ${label(92, 70, `${round10(sa)} cars`, BUSY, 12)}
  ${label(268, 68, `${FIXED} min`, FIXEDC, 12)}
  ${label(92, 164, `${FIXED} min`, FIXEDC, 12)}
  ${label(268, 162, `${round10(be)} cars`, BUSY, 12)}
  ${label(180, 118, open ? `shortcut: ${round10(f.cut)}` : 'shortcut closed', open ? CUT : SOFT, 12)}
  ${node(P.S, 'S')}${node(P.A, 'A')}${node(P.B, 'B')}${node(P.E, 'E')}
</svg>`;
}
