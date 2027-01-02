// The picture of "The head start": two balance lines from age 25 to 65, in fixed colours (same in light and dark mode).
import { AGE_FROM, AGE_TO, EMMA_YEARS, type Result } from './model';

const BG = '#221a25';
const TEXT = '#f6eef2';
const SOFT = '#d9c8d2';
const EMMA = '#ff9fbd';
const LEO = '#7fd3ea';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export function chartSvg(r: Result, leoStartAge: number, label: string): string {
  const W = 360;
  const H = 230;
  const L = 14;
  const R = 14;
  const T = 26;
  const B = 34;
  const max = Math.max(20000, r.emmaEnd, r.leoEnd) * 1.08;
  const x = (age: number) => L + ((age - AGE_FROM) / (AGE_TO - AGE_FROM)) * (W - L - R);
  const y = (v: number) => H - B - (v / max) * (H - T - B);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(AGE_FROM + i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const lead = r.emmaEnd >= r.leoEnd ? 'Emma' : 'Leo';
  const axis = [25, 35, 45, 55, 65]
    .map((a) => `<text x="${x(a).toFixed(1)}" y="${H - 16}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">${a}</text>`)
    .join('');
  const endLabel = (v: number, name: string, c: string, dy: number) =>
    `<text x="${W - R}" y="${(y(v) + dy).toFixed(1)}" fill="${c}" font-family="system-ui, sans-serif" font-size="12" font-weight="800" text-anchor="end">${name} ${fmt(v)}</text>`;
  // Put the two end labels apart when the lines finish close together.
  const emmaHigher = r.emmaEnd >= r.leoEnd;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
  <rect width="${W}" height="${H}" rx="12" fill="${BG}"/>
  <line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${SOFT}" stroke-width="1" opacity="0.6"/>
  <line x1="${x(AGE_FROM + EMMA_YEARS).toFixed(1)}" y1="${T}" x2="${x(AGE_FROM + EMMA_YEARS).toFixed(1)}" y2="${H - B}" stroke="${EMMA}" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>
  <line x1="${x(leoStartAge).toFixed(1)}" y1="${T}" x2="${x(leoStartAge).toFixed(1)}" y2="${H - B}" stroke="${LEO}" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>
  <path d="${path(r.emma)}" fill="none" stroke="${EMMA}" stroke-width="3" stroke-linejoin="round"/>
  <path d="${path(r.leo)}" fill="none" stroke="${LEO}" stroke-width="3" stroke-linejoin="round"/>
  ${endLabel(r.emmaEnd, 'Emma', EMMA, emmaHigher ? -8 : 16)}
  ${endLabel(r.leoEnd, 'Leo', LEO, emmaHigher ? 16 : -8)}
  ${axis}
  <text x="${W / 2}" y="${H - 2}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">age</text>
  <text x="${L}" y="16" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="12" font-weight="700">At 65, ${lead} has more</text>
</svg>`;
}
