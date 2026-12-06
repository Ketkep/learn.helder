// The sums of "Fold to the Moon". An ideal sheet of paper 0.1 mm thick is folded in half again and
// again. Every fold doubles the layers, so after n folds the stack is 2 to the power n sheets thick. The
// second part is Britney Gallivan's formula for the length of real paper needed to fold it n times in
// one direction. Simplifications, named on the page: the ideal sheet folds perfectly flat with no
// bending loss and no limit on how small it gets, and paper is 0.1 mm thick (typical office paper:
// thickness varies from brand to brand).

export const T0 = 0.0001; // metres: one sheet, 0.1 mm
export const MAX = 50;
export const LIGHT_YEAR = 9.4607e15; // metres

export interface Landmark {
  id: string;
  name: string;
  /** Metres. */
  m: number;
}

export const LANDMARKS: Landmark[] = [
  { id: 'a4', name: 'Long side of an A4 sheet', m: 0.297 },
  { id: 'everest', name: 'Mount Everest', m: 8848.86 },
  { id: 'earth', name: 'Once round the Earth', m: 40_075_000 },
  { id: 'moon', name: 'The Moon', m: 384_400_000 },
];

export const thickness = (n: number) => T0 * 2 ** n;

/** The first number of folds that makes the stack taller than m metres. */
export const foldsPast = (m: number) => Math.ceil(Math.log2(m / T0));

/** Gallivan's limit: the shortest paper, in metres, that can be folded n times in one direction. */
export const gallivan = (n: number, t = T0) => ((Math.PI * t) / 6) * (2 ** n + 4) * (2 ** n - 1);

const fmt = (x: number, digits = 3) => {
  const s = x >= 100 ? Math.round(x).toLocaleString('en-US') : Number(x.toPrecision(digits)).toLocaleString('en-US');
  return s;
};

/** A length in plain units: "12.8 mm", "10.2 cm", "6.7 km", "219,902 km". */
export function lengthLabel(m: number): string {
  if (m < 0.01) return `${fmt(m * 1000)} mm`;
  if (m < 1) return `${fmt(m * 100)} cm`;
  if (m < 1000) return `${fmt(m)} m`;
  if (m < 1e12) return `${fmt(m / 1000)} km`;
  return `${fmt(m / LIGHT_YEAR)} light years`;
}

/** A length that may be astronomical, as a short phrase. */
export function longLabel(m: number): string {
  if (m >= LIGHT_YEAR / 10) return `${fmt(m / LIGHT_YEAR)} light years`;
  return lengthLabel(m);
}

/** The sides of the folded sheet in millimetres after n folds: the long side is halved first, then the short side. */
export function sheetSides(n: number): [number, number] {
  let w = 210;
  let h = 297;
  for (let i = 0; i < n; i++) {
    if (h >= w) h /= 2;
    else w /= 2;
  }
  return [w, h];
}
