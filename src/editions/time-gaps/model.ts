// The sums of "Closer than you think": events on a line of years (BC as negative numbers), the gaps between
// them, and three rounds in which the reader places one event before the page shows where it really sits.
// Dates are approximate and the page says so: the pyramid date is "about", the mammoth date is a range, and
// Oxford's date is the first evidence of teaching, not a founding day.

export interface Mark {
  label: string;
  year: number;
}

export interface Round {
  id: string;
  title: string;
  prompt: string;
  /** The event the reader places. */
  place: string;
  from: number;
  to: number;
  step: number;
  /** The two fixed events. */
  a: Mark;
  b: Mark;
  /** Where the placed event really sits (the middle of the estimate). */
  truth: number;
  /** The reveal, once the reader has placed it. */
  reveal: string;
  /** The start of the slider. */
  start: number;
}

export const ROUNDS: Round[] = [
  {
    id: 'cleo',
    title: 'Cleopatra',
    prompt: 'Place the end of Cleopatra’s life (her death) between the building of the Great Pyramid and the Moon landing.',
    place: 'Cleopatra’s death',
    from: -2600,
    to: 2000,
    step: 10,
    a: { label: 'Great Pyramid', year: -2560 },
    b: { label: 'Moon landing', year: 1969 },
    truth: -30,
    start: -1000,
    reveal: 'Cleopatra died in 30 BC. That is about 2,530 years after the Great Pyramid and only about 2,000 years before the Moon landing. She lived closer in time to the Moon landing than to the building of the pyramid.',
  },
  {
    id: 'mammoth',
    title: 'The last mammoths',
    prompt: 'Place the last woolly mammoths, which lived on an island in the Arctic, on the line after the Great Pyramid was built.',
    place: 'the last woolly mammoths',
    from: -3000,
    to: 0,
    step: 10,
    a: { label: 'Great Pyramid', year: -2560 },
    b: { label: 'Year 1', year: 1 },
    truth: -2000,
    start: -3000,
    reveal: 'The last mammoths on Wrangel Island died out about 4,000 years ago, around 2000 BC (some estimates say a few centuries later). The Great Pyramid was built about 4,500 years ago. So mammoths were still alive for some centuries after it was finished.',
  },
  {
    id: 'oxford',
    title: 'Oxford and the Aztecs',
    prompt: 'Place the founding of the Aztec city Tenochtitlan on a line that starts with the first teaching at Oxford and ends today.',
    place: 'the founding of Tenochtitlan',
    from: 1000,
    to: 2026,
    step: 5,
    a: { label: 'Oxford teaching', year: 1096 },
    b: { label: 'Today', year: 2026 },
    truth: 1325,
    start: 1800,
    reveal: 'Tenochtitlan was founded in 1325, or thereabouts. Teaching at Oxford is recorded from 1096, so Oxford is about 230 years older than the Aztec capital.',
  },
];

/** A year as words, for example 2560 BC or 1969. */
export const fmt = (y: number) => (y < 0 ? `${Math.abs(y)} BC` : `${y}`);

/** The number of years between two years (there is no year 0, so a gap across it loses one year; ignored here). */
export const gap = (x: number, y: number) => Math.abs(x - y);

/** Which of the two fixed events is closer to the year. */
export function closer(r: Round, year: number): 'a' | 'b' | 'equal' {
  const da = gap(year, r.a.year);
  const db = gap(year, r.b.year);
  return da === db ? 'equal' : da < db ? 'a' : 'b';
}
