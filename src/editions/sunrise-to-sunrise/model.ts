// The sums of "Sunrise to sunrise". A planet turns once in `spin` Earth days (negative: it turns backwards, against
// its orbit) and goes round the Sun once in `year` Earth days. Seen from the Sun, the Sun returns to the same
// place in the sky after a "solar day", and 1 / solar day = |1 / spin - 1 / year|.
// Numbers: NASA and standard planetary fact sheets (see the sources on the page).

export interface Planet {
  key: 'earth' | 'mercury' | 'venus';
  name: string;
  spin: number;
  year: number;
  note: string;
}

export const PLANETS: Planet[] = [
  { key: 'earth', name: 'Earth', spin: 0.99726968, year: 365.25636, note: 'Spins forwards, once in 23 h 56 min.' },
  { key: 'mercury', name: 'Mercury', spin: 58.6462, year: 87.969, note: 'Spins forwards, once in 58.6 days.' },
  { key: 'venus', name: 'Venus', spin: -243.0226, year: 224.701, note: 'Spins backwards, once in 243 days.' },
];

/** Earth days from one sunrise to the next. */
export const solarDay = (p: Planet) => 1 / Math.abs(1 / p.spin - 1 / p.year);

/** Turns of the planet relative to the Sun after t Earth days: negative when the Sun moves the other way. */
export const relTurns = (p: Planet, t: number) => t / p.spin - t / p.year;

/** Sunrises seen at the red dot by time t. The dot starts at a sunrise, which is not counted. */
export const sunrises = (p: Planet, t: number) => Math.floor(Math.abs(relTurns(p, t)) + 1e-9);

/** Angles in degrees, counterclockwise seen from above. The planet's place on its orbit, and the red dot's
 *  angle round the planet's own middle. Zero for the dot is the side facing the Sun. */
export function angles(p: Planet, t: number) {
  const orbit = (360 * t) / p.year;
  const rate = 1 / p.spin - 1 / p.year;
  const start = rate >= 0 ? -90 : 90; // the dot begins on the side where the Sun is about to rise
  const sunSide = start + 360 * relTurns(p, t);
  return { orbit, sunSide, dot: orbit + 180 + sunSide };
}

/** True when the red dot is on the lit half. */
export const isDay = (p: Planet, t: number) => Math.cos((angles(p, t).sunSide * Math.PI) / 180) > -0.001;
