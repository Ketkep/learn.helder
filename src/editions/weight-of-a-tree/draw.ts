// The pictures of "The weight of a tree": the pot with a willow, a log that burns down to ash, and the ledger bar.
// Colours are fixed, the same in light and dark mode.
import { HELMONT, LB_KG, LEDGER } from './model';

const BG = '#1f2a1c';
const TEXT = '#f4efe2';
const SOFT = '#cfd9c3';
const LEAF = '#7fc46a';
const LLEAF = '#4d8f3d';
const TRUNK = '#a5784a';
const SOIL = '#7a5a3a';
const POT = '#c0673f';
const ASH = '#b8b8b0';
const FLAME = '#ff9d3d';

const lb = (n: number) => `${Math.round(n)} lb`;

/** The pot at the start (g = 0) or after five years (g = 1). The tree is drawn smoothly in between. */
export function potSvg(g: number, label: string): string {
  const h = 16 + g * 84;
  const crown = 10 + g * 40;
  const top = 168 - h;
  const treeLb = HELMONT.treeStartLb + g * (HELMONT.treeEndLb - HELMONT.treeStartLb);
  const kg = Math.round(treeLb * LB_KG * 10) / 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230" role="img" aria-label="${label}">
  <rect width="360" height="230" rx="12" fill="${BG}"/>
  <rect x="${(100 - 3 - g * 4).toFixed(1)}" y="${top.toFixed(1)}" width="${(6 + g * 8).toFixed(1)}" height="${h.toFixed(1)}" fill="${TRUNK}"/>
  <circle cx="100" cy="${(top - crown * 0.35).toFixed(1)}" r="${crown.toFixed(1)}" fill="${LEAF}"/>
  <path d="M40 168 H160 L148 214 H52 Z" fill="${POT}"/>
  <rect x="40" y="168" width="120" height="10" fill="${SOIL}"/>
  <text x="230" y="62" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13">The willow weighs</text>
  <text x="230" y="84" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="20" font-weight="800">${lb(treeLb)}</text>
  <text x="230" y="102" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12">about ${kg} kg</text>
  <text x="230" y="146" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13">The soil weighs</text>
  <text x="230" y="168" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="20" font-weight="800">${g >= 1 ? '199 lb 14 oz' : '200 lb'}</text>
  <text x="230" y="186" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12">${g >= 1 ? 'two ounces less' : 'dried in an oven'}</text>
</svg>`;
}

/** A 100 g log (b = 0) burning down to ash (b = 1). */
export function logSvg(b: number, left: number, label: string): string {
  const w = 190 * (1 - b * 0.98) + 6;
  const flames = b > 0 && b < 1;
  const flame = flames
    ? `<path d="M${40 + w * 0.2} 150 q8 -50 18 -8 q8 -46 20 -2 q10 -36 18 10 z" fill="${FLAME}"/>`
    : '';
  const ash = b >= 0.98 ? `<ellipse cx="60" cy="150" rx="26" ry="7" fill="${ASH}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190" role="img" aria-label="${label}">
  <rect width="360" height="190" rx="12" fill="${BG}"/>
  ${b < 0.98 ? `<rect x="40" y="118" width="${w.toFixed(1)}" height="32" rx="8" fill="${TRUNK}"/>` : ''}
  ${flame}
  ${ash}
  <rect x="30" y="152" width="300" height="4" fill="${SOFT}" opacity="0.5"/>
  <text x="250" y="60" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13">Dry wood left</text>
  <text x="250" y="86" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="22" font-weight="800">${left.toFixed(0)} g</text>
  <text x="250" y="104" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="12">of 100 g to start</text>
</svg>`;
}

/** The ledger: where 100 g of dry wood came from. */
export function ledgerSvg(label: string): string {
  const air = LEDGER.air;
  const water = LEDGER.water;
  const soil = LEDGER.soil;
  const W = 320;
  const wA = (air / 100) * W;
  const wW = (water / 100) * W;
  const wS = Math.max(3, (soil / 100) * W);
  const note = (x: number, y: number, t: string, a = 'start') =>
    `<text x="${x}" y="${y}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="13" font-weight="700" text-anchor="${a}">${t}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" role="img" aria-label="${label}">
  <rect width="360" height="150" rx="12" fill="${BG}"/>
  <rect x="20" y="40" width="${wA.toFixed(1)}" height="36" fill="${LLEAF}"/>
  <rect x="${(20 + wA).toFixed(1)}" y="40" width="${wW.toFixed(1)}" height="36" fill="#6aa7e0"/>
  <rect x="${(20 + wA + wW).toFixed(1)}" y="40" width="${wS.toFixed(1)}" height="36" fill="${TRUNK}"/>
  ${note(20, 30, '100 g of dry wood')}
  ${note(20 + wA / 2, 64, `air: about ${Math.round(air)} g`, 'middle')}
  <text x="${(20 + wA + wW / 2).toFixed(1)}" y="98" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">water: about ${Math.round(water)} g</text>
  <text x="340" y="124" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="12" text-anchor="end">soil minerals: about ${Math.round(soil)} g</text>
</svg>`;
}
