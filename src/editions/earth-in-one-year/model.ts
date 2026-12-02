// The sums of "Earth in one year". Earth's history (4.54 billion years) is laid on a 365 day calendar,
// 1 January at the start and midnight on 31 December as today. The scale is linear: every day is the
// same length, 12.4 million years. Ages are rounded to what the sources agree on. Simplifications,
// named on the page: the calendar has no leap day, and the dates of the events are best estimates
// that scientists still refine (the start of the Cambrian moved from 542 to 538.8 million years in
// 2022, for example).

export const EARTH_AGE = 4540; // million years, 4.54 billion (USGS)
export const DAYS = 365;
export const MYR_PER_DAY = EARTH_AGE / DAYS;

export interface Ev {
  id: string;
  name: string;
  /** Million years ago. */
  mya: number;
  /** One short line for the result. */
  note: string;
}

export const EVENTS: Ev[] = [
  { id: 'life', name: 'The oldest signs of life', mya: 3500, note: 'Microscopic fossils from about 3.5 billion years ago. Older claims exist, and they are disputed.' },
  { id: 'animals', name: 'Animals fill the fossil record', mya: 538.8, note: 'The start of the Cambrian, when almost every major group of animals first shows up as fossils.' },
  { id: 'dinos', name: 'The first dinosaurs', mya: 230, note: 'The oldest well known dinosaurs are from about 230 million years ago, in the Late Triassic.' },
  { id: 'end', name: 'The dinosaurs die out (birds carry on)', mya: 66, note: 'The end of the non bird dinosaurs, about 66 million years ago.' },
  { id: 'sapiens', name: 'The oldest known Homo sapiens fossils', mya: 0.3, note: 'Fossils from Jebel Irhoud in Morocco, about 300,000 years old.' },
];

/** Days since 1 January 00:00 for an age in million years ago. */
export const dayAt = (mya: number) => ((EARTH_AGE - mya) / EARTH_AGE) * DAYS;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const MONTH_LETTERS = MONTHS.map((m) => m[0]);

/** "26 December" for a day count (0 is 1 January). */
export function dateLabel(d: number): string {
  let i = Math.max(0, Math.min(DAYS - 1, Math.floor(d)));
  for (let m = 0; m < 12; m++) {
    if (i < LENGTHS[m]) return `${i + 1} ${MONTHS[m]}`;
    i -= LENGTHS[m];
  }
  return '31 December';
}

/** How long before the end of the year, as a short phrase: "35 minutes before midnight". */
export function beforeMidnight(mya: number): string {
  const minutes = (mya / EARTH_AGE) * DAYS * 24 * 60;
  if (minutes < 1) return `${Math.round(minutes * 60)} seconds before midnight`;
  if (minutes < 120) return `${Math.round(minutes)} minutes before midnight`;
  return `${Math.round(minutes / 60)} hours before midnight`;
}

/** The true position of an event, shown as a date. Events in the last day also say the time. */
export function realLabel(e: Ev): string {
  const d = dayAt(e.mya);
  return d >= DAYS - 1 ? `${dateLabel(d)}, ${beforeMidnight(e.mya)}` : dateLabel(d);
}

/** A gap in days as a phrase: "4 months", "3 weeks", "12 days". */
export function gapLabel(days: number): string {
  const a = Math.abs(days);
  if (a < 1.5) return 'about right';
  if (a < 21) return `${Math.round(a)} days`;
  if (a < 60) return `${Math.round(a / 7)} weeks`;
  return `${Math.round(a / (DAYS / 12))} months`;
}

/** Month start positions as shares of the year, for the grid. */
export const monthShares = LENGTHS.map((n) => n / DAYS);
