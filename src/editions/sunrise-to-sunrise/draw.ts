// The pictures of "Sunrise to sunrise": a top-down view of a planet on its orbit with a red dot on its surface, and
// two bars for the hook. Colours are fixed, the same in light and dark mode.
import { PLANETS, angles, type Planet } from './model';

const BG = '#16142e';
const TEXT = '#f4efe2';
const SOFT = '#c9c3e6';
const SUN = '#ffd166';
const DAYSIDE: Record<Planet['key'], string> = { earth: '#7fb4e8', mercury: '#c9bfb2', venus: '#f2d9a0' };
const NIGHT = '#2a2750';
const DOT = '#ff5d4a';

const rad = (d: number) => (d * Math.PI) / 180;

/** The view from above the Sun's north pole: the Sun in the middle, the orbit as a dashed ring. */
export function planetSvg(p: Planet, t: number, label: string): string {
  const { orbit, sunSide, dot } = angles(p, t);
  const cx = 150;
  const cy = 150;
  const R = 98;
  const r = 28;
  const px = cx + R * Math.cos(rad(orbit));
  const py = cy - R * Math.sin(rad(orbit));
  // The half of the planet that faces the Sun: a half disc whose flat edge crosses the planet's middle.
  const toSun = 180 + orbit;
  const a0 = rad(toSun - 90);
  const a1 = rad(toSun + 90);
  const pt = (a: number) => `${(px + r * Math.cos(a)).toFixed(2)} ${(py - r * Math.sin(a)).toFixed(2)}`;
  const lit = `M ${pt(a0)} A ${r} ${r} 0 0 0 ${pt(a1)} Z`;
  const dx = px + (r + 1) * Math.cos(rad(dot));
  const dy = py - (r + 1) * Math.sin(rad(dot));
  const day = Math.cos(rad(sunSide)) > -0.001;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" role="img" aria-label="${label}">
  <rect width="300" height="300" rx="12" fill="${BG}"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${SOFT}" stroke-width="1" stroke-dasharray="3 6" opacity="0.6"/>
  <circle cx="${cx}" cy="${cy}" r="20" fill="${SUN}"/>
  <circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${r}" fill="${NIGHT}" stroke="${SOFT}" stroke-width="1"/>
  <path d="${lit}" fill="${DAYSIDE[p.key]}"/>
  <circle cx="${dx.toFixed(2)}" cy="${dy.toFixed(2)}" r="6" fill="${DOT}" stroke="${TEXT}" stroke-width="2"/>
  <text x="150" y="290" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="13" font-weight="700" text-anchor="middle">${p.name}: it is ${day ? 'day' : 'night'} at the red dot</text>
</svg>`;
}

/** The hook: one turn of Venus against one trip round the Sun. */
export function hookSvg(label: string): string {
  const bar = (y: number, w: number, c: string, name: string, v: string) =>
    `<text x="14" y="${y - 6}" fill="${SOFT}" font-family="system-ui, sans-serif" font-size="13">${name}</text><rect x="14" y="${y}" width="${w}" height="26" rx="4" fill="${c}"/><text x="${w + 22}" y="${y + 18}" fill="${TEXT}" font-family="system-ui, sans-serif" font-size="14" font-weight="800">${v}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 130" role="img" aria-label="${label}">
  <rect width="360" height="130" rx="12" fill="${BG}"/>
  ${bar(34, 200, SUN, 'One year on Venus: once round the Sun', '225 days')}
  ${bar(88, 216, DAYSIDE.venus, 'One turn of Venus on its own axis', '243 days')}
</svg>`;
}

export { PLANETS };
