// The pictures of "Fold to the Moon", as SVG markup: the folded sheet seen from above, and the tall
// scale on which the height of the stack climbs from one sheet to the Moon. The server draws the first
// picture and the browser redraws with the same code. Colours are fixed, the same in light and dark.

import { LANDMARKS, T0, lengthLabel, sheetSides, thickness } from './model';

const NIGHT = '#101a33';
const GRID = '#2a3a63';
const TEXT = '#f3ead6';
const SOFT = '#a8b6d8';
const MARK = '#ffb257';
const SHEET = '#f3ead6';
const EDGE = '#8a93ad';

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Height on the scale: 0.1 mm at the bottom, a million km near the top (a straight line on a log scale). */
const LOW = Math.log10(T0);
const HIGH = 9.2;
const Y0 = 392;
const Y1 = 22;
const yOf = (m: number) => Y0 - ((Math.log10(m) - LOW) / (HIGH - LOW)) * (Y0 - Y1);

/** The scale with the stack's height after n folds. */
export function scaleSvg(n: number): string {
  const h = thickness(n);
  const decades = [-3, 0, 3, 6, 9];
  const labels = ['1 mm', '1 m', '1 km', '1,000 km', '1 million km'];
  const grid = decades
    .map((d, i) => `<path d="M84 ${r1(yOf(10 ** d))}H392" stroke="${GRID}" stroke-width="1"/><text x="78" y="${r1(yOf(10 ** d)) + 4}" fill="${SOFT}" font-size="11" text-anchor="end" font-family="system-ui, sans-serif">${labels[i]}</text>`)
    .join('');
  const marks = LANDMARKS.map((l) => {
    const y = r1(yOf(l.m));
    const passed = h >= l.m;
    return `<path d="M84 ${y}H140" stroke="${passed ? MARK : SOFT}" stroke-width="3"/><text x="148" y="${y + 4}" fill="${passed ? MARK : TEXT}" font-size="13" font-weight="${passed ? 700 : 400}" font-family="system-ui, sans-serif">${l.name}</text>`;
  }).join('');
  const y = r1(yOf(h));
  return `<svg viewBox="0 0 400 420" role="img" aria-label="A scale from one sheet of paper, 0.1 millimetre, up to the Moon. After ${n} folds the stack is ${lengthLabel(h)} thick." xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="420" fill="${NIGHT}"/>
  ${grid}${marks}
  <path d="M84 ${Y0}V${Y1}" stroke="${SOFT}" stroke-width="2"/>
  <path d="M84 ${y}H104" stroke="${MARK}" stroke-width="2" stroke-dasharray="3 3"/>
  <circle cx="84" cy="${y}" r="8" fill="${MARK}" stroke="${NIGHT}" stroke-width="3"/>
  <text x="392" y="${y > 50 ? y - 18 : y + 20}" fill="${MARK}" font-size="14" font-weight="700" text-anchor="end" font-family="system-ui, sans-serif">${n} ${n === 1 ? 'fold' : 'folds'}</text>
  <text x="392" y="${y > 50 ? y - 2 : y + 36}" fill="${MARK}" font-size="14" font-weight="700" text-anchor="end" font-family="system-ui, sans-serif">${lengthLabel(h)}</text>
</svg>`;
}

/**
 * The sheet laid flat again, with the creases the folds made: n folds cut it into 2 to the n cells, and
 * the folded packet is one cell big and 2 to the n layers thick. Beyond ten folds the creases are too
 * fine to draw.
 */
export function sheetSvg(n: number): string {
  const [w, h] = sheetSides(n);
  const x = 50;
  const y = 14;
  const W = 160;
  const H = 226;
  const rows = 2 ** Math.ceil(n / 2);
  const cols = 2 ** Math.floor(n / 2);
  let creases = '';
  if (n <= 10) {
    for (let i = 1; i < rows; i++) creases += `<path d="M${x} ${r1(y + (H * i) / rows)}H${x + W}" stroke="${EDGE}" stroke-width="1"/>`;
    for (let i = 1; i < cols; i++) creases += `<path d="M${r1(x + (W * i) / cols)} ${y}V${y + H}" stroke="${EDGE}" stroke-width="1"/>`;
  } else {
    creases = `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${EDGE}" fill-opacity="0.55"/>`;
  }
  const layers = n === 0 ? '1 layer' : `${(2 ** n).toLocaleString('en-US')} layers`;
  const small = w < 0.01 || h < 0.01;
  const size = small ? 'smaller than 0.01 mm' : `${Number(w.toPrecision(3)).toLocaleString('en-US')} by ${Number(h.toPrecision(3)).toLocaleString('en-US')} mm`;
  const note = n > 10 ? 'Creases too fine to draw' : `${n} ${n === 1 ? 'fold' : 'folds'} make ${(rows * cols).toLocaleString('en-US')} cells`;
  return `<svg viewBox="0 0 260 300" role="img" aria-label="The sheet laid flat with its creases after ${n} folds. Folded up it is ${size} and ${layers} thick." xmlns="http://www.w3.org/2000/svg">
  <rect width="260" height="300" fill="${NIGHT}"/>
  <rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${SHEET}" stroke="${NIGHT}" stroke-width="1.5"/>
  ${creases}
  <text x="130" y="262" fill="${TEXT}" font-size="13" text-anchor="middle" font-family="system-ui, sans-serif">${note}</text>
  <text x="130" y="278" fill="${SOFT}" font-size="12" text-anchor="middle" font-family="system-ui, sans-serif">Folded up: ${size}</text>
  <text x="130" y="291" fill="${SOFT}" font-size="12" text-anchor="middle" font-family="system-ui, sans-serif">${layers}</text>
</svg>`;
}
