// The pictures of "How far is the horizon?": what the eye sees (a ship sinking behind the sea, hull first) and a
// schematic of the line of sight that just touches the sea. Colours are fixed, the same in light and dark mode.

import { SHIP_M, visibleShare } from './model';

const SKY = '#a9d3f0';
const SEA = '#1b5f86';
const SEA_DARK = '#154a6a';
const INK = '#102a3a';
const TEXT = '#f3ead6';

/** The ship, drawn with its waterline at y = 0 and its top at y = -120. */
const SHIP = `<path d="M-50 -32 L50 -32 L40 0 L-40 0 Z" fill="#7a2f23"/><rect x="-30" y="-62" width="60" height="30" fill="#e8e1d0"/><rect x="-18" y="-80" width="30" height="18" fill="#c9c2b0"/><rect x="-3" y="-120" width="5" height="40" fill="#3a2a1c"/><path d="M2 -118 L26 -104 L2 -92 Z" fill="#e5484d"/>`;

/** What an eye eyeM metres up sees of a ship dKm away. */
export function viewSvg(dKm: number, eyeM: number, label: string, id = 'view'): string {
  const f = Math.max(0, Math.min(1, visibleShare(dKm, eyeM)));
  const horizon = 150;
  // Keep the visible top part of the ship, with the bottom of what shows sitting on the horizon line.
  const shown = 120 * f;
  const cutY = -120 + shown;
  const ty = horizon - cutY;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230" role="img" aria-label="${label}">
  <defs><clipPath id="${id}"><rect x="-70" y="-130" width="140" height="${(shown + 10).toFixed(1)}"/></clipPath></defs>
  <rect width="360" height="230" rx="12" fill="${SKY}"/>
  <rect x="0" y="${horizon}" width="360" height="80" fill="${SEA}"/>
  <rect x="0" y="${horizon + 36}" width="360" height="44" fill="${SEA_DARK}"/>
  ${f > 0 ? `<g transform="translate(180 ${ty.toFixed(1)})"><g clip-path="url(#${id})">${SHIP}</g></g>` : ''}
  <line x1="0" y1="${horizon}" x2="360" y2="${horizon}" stroke="${INK}" stroke-width="1.5"/>
  <text x="12" y="22" fill="${INK}" font-family="system-ui, sans-serif" font-size="13" font-weight="700">${f <= 0 ? 'The ship is out of sight' : `Visible: ${Math.round(f * SHIP_M)} of ${SHIP_M} m`}</text>
  <text x="348" y="220" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="10" text-anchor="end">The ship is drawn larger than it would look.</text>
</svg>`;
}

/** The line of sight that just touches the sea. The curve is greatly exaggerated. */
export function geometrySvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200" role="img" aria-label="A drawing of a person standing on a curved sea. A straight line from their eyes just touches the sea at the horizon, and beyond that point the sea curves away below the line.">
  <rect width="360" height="200" rx="12" fill="${SKY}"/>
  <path d="M-20 170 Q180 90 380 170 L380 210 L-20 210 Z" fill="${SEA}"/>
  <circle cx="70" cy="132" r="6" fill="#3a2a1c"/><rect x="68" y="136" width="4" height="22" fill="#3a2a1c"/>
  <line x1="70" y1="132" x2="318" y2="136" stroke="#e5484d" stroke-width="2.5" stroke-dasharray="6 4"/>
  <circle cx="226" cy="134" r="4" fill="#e5484d" stroke="#fff" stroke-width="1.5"/>
  <text x="226" y="122" fill="${INK}" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle">horizon</text>
  <text x="70" y="112" fill="${INK}" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">you</text>
  <text x="180" y="192" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">Curve greatly exaggerated. Not to scale.</text>
</svg>`;
}
