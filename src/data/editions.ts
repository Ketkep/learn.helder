// The schedule of daily editions. One entry per edition, in order. Everything an edition SAYS lives in
// its own folder, src/editions/<slug>/. This list only says WHEN it appears and what the home page and
// the archive show about it.
//
// How publishing works (see README, "Daily editions"):
// - status 'draft': being made. Built only in `npm run dev`, never on the live site.
// - status 'ready': checked and scheduled. It is built, and it opens for everyone at midnight
//   (Europe/Amsterdam) on its date. Before that its page only says when it opens, unless you add
//   ?preview to the address.
// - Numbers count up by one, dates go forward, and no two editions share a day. The build stops with
//   a clear message when that is not true.
//
// This file has no imports on purpose, so tools/schedule.mjs can read it with plain Node.

export type EditionStatus = 'draft' | 'ready';

export interface Edition {
  /** Its number in the series, and its address: /daily/<number>/ */
  number: number;
  /** The folder in src/editions that holds its content and pictures. */
  slug: string;
  /** The day it opens, 'YYYY-MM-DD', in the publication time zone. */
  date: string;
  status: EditionStatus;
  /** A short title, a few words. */
  title: string;
  /** The one question the edition answers. Shown big on the home page. */
  question: string;
  /** One or two sentences on why it is worth seven minutes. No spoilers. */
  teaser: string;
  /** About how long it takes, in minutes. */
  minutes: number;
  /** One word for the kind of subject: Space, Maths, Technology... */
  subject: string;
  /** The edition's own colour (hex). Cream or near-black text is picked for it. */
  accent: string;
  /** What a reader can do afterwards. Shown at the start, checked by the questions at the end. */
  goals: string[];
  /** The library explainer it grew from, if any (a slug from src/data/topics.ts). */
  basedOn?: string;
}

export const editions: Edition[] = [
  {
    number: 1,
    slug: 'closer-and-colder',
    date: '2026-11-28',
    status: 'ready',
    title: 'Closer to the Sun, colder outside',
    question: 'The Earth is closest to the Sun in January. So why is January cold?',
    teaser:
      'Every day this autumn the Earth moves a little closer to the Sun, and every day it gets a little colder in Europe. Two switches on a model of the Earth show which explanation holds up.',
    minutes: 7,
    subject: 'Space',
    accent: '#1F4E79',
    goals: [
      'Explain what causes the seasons, and why the distance to the Sun does not.',
      'Use the angle of sunlight and the length of the day to say how strong the sunlight is at a place and time.',
      'Predict the seasons in another hemisphere, on an Earth without tilt, and on Mars.',
    ],
    basedOn: 'why-we-have-seasons',
  },
  {
    number: 2,
    slug: 'twenty-three-strangers',
    date: '2026-11-29',
    status: 'ready',
    title: 'Twenty-three strangers',
    question: 'How many people does it take before two of them probably share a birthday?',
    teaser:
      'Half the squads at the 2014 World Cup had two players born on the same day. Run a thousand parties and find out whether that was luck.',
    minutes: 7,
    subject: 'Maths',
    accent: '#8C2F4B',
    goals: [
      'Explain why shared birthdays turn up in surprisingly small groups.',
      'Tell apart "any two people match" and "someone matches me".',
      'Estimate when random codes or numbers start to repeat.',
    ],
    basedOn: 'why-shared-birthdays-are-common',
  },
  {
    number: 3,
    slug: 'the-check-digit',
    date: '2026-11-30',
    status: 'ready',
    title: 'The digit that checks the others',
    question: 'How does a barcode scanner know it has misread a code?',
    teaser:
      'The last digit of a supermarket barcode says nothing about the product. Try to slip a mistake past the scanner, and find the one kind it misses.',
    minutes: 8,
    subject: 'Technology',
    accent: '#2F6B4F',
    goals: [
      'Explain how one check digit catches every single wrong digit in a barcode.',
      'Say which swapped digits a barcode check cannot catch, and why.',
      'Judge whether another check digit rule is stronger or weaker.',
    ],
    basedOn: 'how-a-barcode-is-read',
  },
  {
    number: 4,
    slug: 'read-my-mind',
    date: '2026-12-01',
    status: 'ready',
    title: 'The page that guessed your keys',
    question: 'Can you press two keys in a truly random order, when a page tries to guess every one first?',
    teaser:
      'Press F or J a hundred times, as randomly as you can. The page writes down its guess before each key. Then a coin plays the same game, and the page struggles.',
    minutes: 7,
    subject: 'The mind',
    accent: '#92440F',
    goals: [
      'Explain why keys made up by feel are easier to guess than a coin.',
      'Name two habits people have when they try to be random.',
      'Choose a way to get an unpredictable result, and say why it works.',
    ],
  },
  {
    number: 5,
    slug: 'starling-rules',
    date: '2026-12-02',
    status: 'ready',
    title: 'The flock with no leader',
    question: 'Who is leading a flock of thousands of starlings?',
    teaser:
      'No bird is in charge, and each one only watches a handful of others. Switch off one rule at a time, send in a falcon, and see what each rule is for.',
    minutes: 8,
    subject: 'Nature',
    accent: '#4B3F72',
    goals: [
      'Explain how a flock can move as one with no leader.',
      'Say what each of the three flocking rules prevents.',
      'Tell why a few neighbours are enough, and spot the same idea in a school of fish or a robot swarm.',
    ],
  },
  {
    number: 6,
    slug: 'earth-in-one-year',
    date: '2026-12-03',
    status: 'ready',
    title: 'Earth in one year',
    question: 'If the whole history of the Earth were one calendar year, on which day would the dinosaurs die out?',
    teaser:
      'Drag five events onto a calendar that holds 4.54 billion years, then see where they really fall. Your gut will be off by months.',
    minutes: 7,
    subject: 'History',
    accent: '#7A5A12',
    goals: [
      'Place events from deep time on a scale you can picture.',
      'Say which came later, the first animals, the dinosaurs or people, and by roughly how much.',
      'Use a scale to compare two spans of time, such as T. rex, Stegosaurus and us.',
    ],
  },
  {
    number: 7,
    slug: 'pick-three-flips',
    date: '2026-12-04',
    status: 'ready',
    title: 'Pick three flips',
    question: 'You pick any three coin flips, then the page picks its own. Who wins more often?',
    teaser:
      'Every pattern of three flips is as likely as any other. Play the page with a fair coin, and find out why it still comes out ahead.',
    minutes: 7,
    subject: 'Games',
    accent: '#0F6270',
    goals: [
      'Tell apart "which pattern is likelier" and "which pattern comes first".',
      'Say why picking second gives an edge, and build the reply to a pick.',
      'Spot the same idea in waiting times and in games where no choice is best.',
    ],
  },
  {
    number: 8,
    slug: 'coast-and-ruler',
    date: '2026-12-05',
    status: 'ready',
    title: 'The coast that grows with your ruler',
    question: 'How long is the coast of Britain, if a shorter ruler always gives a longer answer?',
    teaser:
      'Walk a ruler round a rough coast, a smooth circle and a straight road. Make the ruler shorter, and watch which lengths settle and which never do.',
    minutes: 7,
    subject: 'Places',
    accent: '#5A6B1A',
    goals: [
      'Explain why the length of a rough coast depends on the ruler.',
      'Say why a circle and a straight road do not do this.',
      'Compare two lengths fairly, such as shores, borders or trails, by using the same ruler.',
    ],
  },
  {
    number: 9,
    slug: 'word-ranks',
    date: '2026-12-06',
    status: 'ready',
    title: 'Counting every word',
    question: 'In a long English text, how much less often is the second most common word used than the first?',
    teaser:
      'Paste in your own writing and count its words. Then let a monkey type at random, and see how much of the pattern survives.',
    minutes: 7,
    subject: 'Language',
    accent: '#A3322B',
    goals: [
      'Say how word counts fall with rank, and check it on your own text.',
      'Use the pattern to guess how often a word at another rank turns up.',
      'Tell why a falling line alone does not prove that a text has meaning.',
    ],
  },
  {
    number: 10,
    slug: 'fold-to-the-moon',
    date: '2026-12-07',
    status: 'ready',
    title: 'Fold to the Moon',
    question: 'How many times must you fold a sheet of paper in half before the stack reaches the Moon?',
    teaser:
      'Fold an ideal sheet again and again, and watch the stack climb past a mountain and round the Earth. Then see why real paper gives up.',
    minutes: 7,
    subject: 'Maths',
    accent: '#2A4A8B',
    goals: [
      'Say what doubling does over many steps, and why it feels slower than it is.',
      'Find how many folds it takes to pass a given height.',
      'Spot doubling in a pond, a chain message and a fold of any other number.',
    ],
  },
  {
    number: 11,
    slug: 'phantom-jam',
    date: '2026-12-08',
    status: 'ready',
    title: 'A jam out of nothing',
    question: 'Can a traffic jam start with no accident, no roadworks and no bottleneck?',
    teaser:
      'Tap the brakes of one car on a busy toy ring road and watch a jam form and creep backwards. Then try fewer cars, and one calm driver.',
    minutes: 7,
    subject: 'Technology',
    accent: '#2F5D50',
    goals: [
      'Explain how a small slowdown can grow into a jam with no accident.',
      'Say which way a jam moves, and why.',
      'Name two things that keep a busy road moving: bigger gaps and a calm driver.',
    ],
  },
  {
    number: 12,
    slug: 'four-cards',
    date: '2026-12-09',
    status: 'ready',
    title: 'The four cards',
    question: 'Four cards, one rule: which cards must you turn over to find out whether the rule is true?',
    teaser:
      'Most people get this puzzle wrong, and most people get the same puzzle about beer and ages right. Play three rounds and find out why.',
    minutes: 7,
    subject: 'The mind',
    accent: '#8C2F4B',
    goals: [
      'Say which cases can break a rule of the form "if P, then Q".',
      'Spot the habit of looking for cases that fit an idea instead of ones that could disprove it.',
      'Use the idea to test claims about emails, swans and apples.',
    ],
  },
  {
    number: 13,
    slug: 'start-gun',
    basedOn: 'how-fast-can-you-react',
    date: '2026-12-10',
    status: 'ready',
    title: 'The false start',
    question: 'You press a button the moment a light turns green. How fast is too fast?',
    teaser:
      'A hurdler was disqualified for reacting too fast. Time your own reaction twice, and find out how that can happen.',
    minutes: 7,
    subject: 'The body',
    accent: '#9A3F0A',
    goals: [
      'Say what a reaction time is, and about how long one takes.',
      'Tell a real reaction from a timed guess.',
      'Turn a reaction time into a distance moved.',
    ],
  },
  {
    number: 14,
    slug: 'one-face',
    basedOn: 'why-we-always-see-the-same-side-of-the-moon',
    date: '2026-12-16',
    status: 'ready',
    title: 'The same face every night',
    question: 'We always see the same side of the Moon. Does that mean the Moon does not spin?',
    teaser:
      'One side of the Moon never turns toward us. Drag the Moon round its orbit and find out what that says about its spin.',
    minutes: 6,
    subject: 'Space',
    accent: '#6B2E6F',
    goals: [
      'Say how often the Moon turns on its axis for each orbit.',
      'Explain why one face always points at the Earth.',
      'Spot the same idea in a ball on a string and in other locked moons.',
    ],
  },
  {
    number: 15,
    slug: 'seven-shuffles',
    date: '2026-12-17',
    status: 'ready',
    title: 'How many shuffles?',
    question: 'How many times must you shuffle a deck of cards before it is truly mixed?',
    teaser:
      'A well shuffled deck is in an order that has almost certainly never existed before. Riffle one yourself and see how fast that happens.',
    minutes: 6,
    subject: 'Games',
    accent: '#46515E',
    goals: [
      'Say roughly how many riffle shuffles mix a deck of 52 cards.',
      'Explain why a perfect shuffle does not mix a deck.',
      'Use the idea for a new deck and for a bigger deck.',
    ],
  },
  {
    number: 16,
    slug: 'right-size',
    date: '2026-12-18',
    status: 'ready',
    title: 'The giant who could not stand',
    question: 'Make a person ten times taller in every direction. Can they stand up?',
    teaser:
      'A giant scaled up from a person would break its own legs. Scale a body up yourself and see why elephants have thick ones.',
    minutes: 6,
    subject: 'Nature',
    accent: '#2E6B3A',
    goals: [
      'Say how length, area and weight grow when a body is scaled up.',
      'Explain why a straight copy of a person ten times taller could not stand.',
      'Use the idea for icing, falling mice and film giants.',
    ],
  },
  {
    number: 17,
    slug: 'endless-rise',
    date: '2026-12-19',
    status: 'ready',
    title: 'The sound that rises for ever',
    question: 'Can a sound keep rising for ever without ever getting higher?',
    teaser:
      'There is a sound that seems to climb and climb. Build it from layers of tone, then break it to see how it works.',
    minutes: 6,
    subject: 'Music',
    accent: '#5B3A1E',
    goals: [
      'Explain how layers of tone make a sound that seems to rise for ever.',
      'Say what breaks the illusion: hard edges, or too few layers.',
      'Spot the same idea in a barber pole and in film music.',
    ],
  },
  {
    number: 18,
    slug: 'stop-looking',
    date: '2026-12-20',
    status: 'ready',
    title: 'When to stop looking',
    question: 'You see options one at a time and cannot go back. When should you stop looking and choose?',
    teaser:
      'Twelve flats, one at a time, no going back. Play it by hand, then find the rule that wins about 4 times in 10.',
    minutes: 7,
    subject: 'Maths',
    accent: '#233D5C',
    goals: [
      'Say what a rule of letting some options go by does for a one-way search.',
      'Explain why looking too little and looking too long both lose.',
      'Use the 37 per cent idea for flats, parking and other choices.',
    ],
  },
  {
    number: 19,
    slug: 'extra-road',
    date: '2026-12-21',
    status: 'ready',
    title: 'A road that makes it worse',
    question: 'Can adding a free shortcut make everyone\'s trip longer?',
    teaser:
      'Four thousand drivers, one new road, and every trip gets slower. Watch it happen on a small network, with exact numbers.',
    minutes: 6,
    subject: 'Technology',
    accent: '#B5174F',
    goals: [
      'Explain why each driver\'s best choice can leave everyone worse off.',
      'Say what has to be true for a new road to slow traffic.',
      'Spot the same idea in other shared systems.',
    ],
  },
  {
    number: 20,
    slug: 'popular-friends',
    date: '2026-12-22',
    status: 'ready',
    title: 'Your friends are more popular than you',
    question: 'On average, do your friends have more friends than you do?',
    teaser:
      'For most people they do. Meet people in a made up town, ask their friends, and find out why it is not about you.',
    minutes: 6,
    subject: 'The mind',
    accent: '#8E3B7A',
    goals: [
      'Say why the average friend has more friends than the average person.',
      'Explain why this says nothing about how popular you are.',
      'Use the idea for class sizes and for spotting an outbreak early.',
    ],
  },
  {
    number: 21,
    slug: 'percent-trap',
    date: '2026-12-23',
    status: 'ready',
    title: 'Down 50, up 50',
    question: 'Your pay is cut by half and then raised by half. Are you back where you started?',
    teaser:
      'Find the rise that undoes a fall for yourself, and see why the way back is always steeper than the way down.',
    minutes: 6,
    subject: 'Money',
    accent: '#3D2C8D',
    goals: [
      'Say why a rise and a fall of the same percentage do not cancel.',
      'Work out the rise that undoes a fall.',
      'Spot the same trap in discounts, prices and averages.',
    ],
  },
  {
    number: 22,
    slug: 'the-horizon',
    date: '2026-12-24',
    status: 'ready',
    title: 'How far is the horizon?',
    question: 'How far away is the horizon from a beach, and why does a ship sink hull first?',
    teaser:
      'The horizon is nearer than it looks. Sail a ship over it, then climb to see farther.',
    minutes: 6,
    subject: 'Places',
    accent: '#1B6B93',
    goals: [
      'Say roughly how far the horizon is from a beach and from higher up.',
      'Explain why a ship sinks hull first.',
      'Use the square root rule for eye height and for a tower or a mast.',
    ],
  },
  {
    number: 23,
    slug: 'time-gaps',
    date: '2026-12-25',
    status: 'ready',
    title: 'Closer than you think',
    question: 'Did Cleopatra live closer in time to the Moon landing or to the building of the Great Pyramid?',
    teaser:
      'The past is not spaced the way it feels. Place three events on a line of years and see how far off your sense of time is.',
    minutes: 7,
    subject: 'History',
    accent: '#0E6E6E',
    goals: [
      'Say why events that feel close in history can be far apart.',
      'Put two dates on one line and work out the gaps.',
      'Spot where stories make times feel closer or further than they are.',
    ],
  },
  {
    number: 24,
    slug: 'sound-shapes',
    date: '2026-12-26',
    status: 'ready',
    title: 'Which word is round?',
    question: 'One shape is called bouba and the other kiki. Which is which?',
    teaser:
      'Most people agree on this puzzle without being told. Name six shapes and make some of your own to find out why.',
    minutes: 6,
    subject: 'Language',
    accent: '#D9A441',
    goals: [
      'Say what the bouba/kiki effect is.',
      'Explain why it is not just about how letters look.',
      'Tell a tendency in people’s choices from a rule of language.',
    ],
  },
  {
    number: 25,
    slug: 'rating-gap',
    date: '2026-12-27',
    status: 'ready',
    title: 'What 200 rating points means',
    question: 'A chess player is rated 200 points above you. How often do they beat you?',
    teaser:
      'A rating is a number that only means something as a gap. Play matches at different gaps and find out what 200 points really is.',
    minutes: 7,
    subject: 'Games',
    accent: '#1565C0',
    goals: [
      'Say what an expected score of a rating gap is, for 100, 200 and 400 points.',
      'Explain how a rating changes after a game.',
      'Tell why ratings from different pools cannot be compared.',
    ],
  },
  {
    number: 26,
    slug: 'first-digit',
    date: '2026-12-28',
    status: 'ready',
    title: 'Which digit comes first?',
    question: 'In a long list of real numbers, how often does each digit come first?',
    teaser:
      'Some first digits turn up far more than others. Count three lists, then try to fool the pattern with numbers you make up.',
    minutes: 7,
    subject: 'Maths',
    accent: '#DC7A1E',
    goals: [
      'Say about how often each first digit turns up in many lists of numbers.',
      'Explain the pattern with a ruler where doubling is one step.',
      'Tell which lists follow it, and why it is only a hint of made up figures.',
    ],
  },
  {
    number: 27,
    slug: 'billion-beats',
    basedOn: 'how-the-heart-pumps',
    date: '2026-12-29',
    status: 'ready',
    title: 'A billion beats',
    question: 'A mouse\'s heart beats twenty times as fast as an elephant\'s. Which has more heartbeats in a life?',
    teaser:
      'A fast heart and a slow heart, and a surprise about the total. Count your own pulse and work out your lifetime beats.',
    minutes: 6,
    subject: 'The body',
    accent: '#E8767A',
    goals: [
      'Say how the heart rate and life span of a small and a large animal trade off.',
      'Work out lifetime heartbeats from a pulse and an age.',
      'Tell a pattern across species from a budget for one person.',
    ],
  },
  {
    number: 28,
    slug: 'speed-limit',
    date: '2026-12-30',
    status: 'ready',
    title: 'The speed limit of a call',
    question: 'Why is there always a lag on a video call to the other side of the world?',
    teaser:
      'No money can make a call faster than the speed of light allows. Pick two cities, add a satellite, and see the shortest possible time.',
    minutes: 6,
    subject: 'Technology',
    accent: '#8BC34A',
    goals: [
      'Work out the shortest possible round trip from a distance.',
      'Say why a message in glass fibre is slower than one in a vacuum.',
      'Explain why a call by a high orbit satellite has a long pause.',
    ],
  },
  {
    number: 29,
    slug: 'sunrise-to-sunrise',
    date: '2026-12-31',
    status: 'ready',
    title: 'Sunrise to sunrise',
    question: 'How long is a day on Venus?',
    teaser:
      'On Venus a day is longer than a year, yet the Sun comes up again sooner than the planet turns. Ride a planet and count the sunrises.',
    minutes: 6,
    subject: 'Space',
    accent: '#B39DDB',
    goals: [
      'Say what a day is counted against.',
      'Work out the time from sunrise to sunrise from a spin and a year.',
      'Explain why a backward spin shortens the day.',
    ],
  },
  {
    number: 30,
    slug: 'weight-of-a-tree',
    date: '2027-01-01',
    status: 'ready',
    title: 'The weight of a tree',
    question: 'Where does the wood of a tree come from?',
    teaser:
      'A willow grew from 5 to 169 pounds in a pot, and the soil hardly lost any weight. Weigh the pot, burn a log and find out what a tree is made of.',
    minutes: 6,
    subject: 'Nature',
    accent: '#D8B48A',
    goals: [
      'Say where most of the weight of a tree comes from.',
      'Explain why only about 1 per cent of wood is left as ash.',
      'Use the idea in a new situation: soil-free lettuce, a stove and carbon dioxide.',
    ],
  },
  {
    number: 31,
    slug: 'name-the-colour',
    date: '2027-01-02',
    status: 'ready',
    title: 'Name the colour',
    question: 'Can you stop yourself from reading?',
    teaser:
      'Name the colour of a word and ignore what it says. Time yourself in four short rounds and find out which job your mind does without being asked.',
    minutes: 6,
    subject: 'The mind',
    accent: '#7FCDE0',
    goals: [
      'Say what it means that reading is automatic.',
      'Read your own timings from four rounds.',
      'Explain why the same words slow naming but hardly slow reading.',
    ],
  },
  {
    number: 32,
    slug: 'head-start',
    date: '2027-01-03',
    status: 'ready',
    title: 'The head start',
    question: 'Can saving for ten years beat saving for thirty?',
    teaser:
      'Emma saves for ten years and stops. Leo saves for thirty. Move the rate and the start age and find where the lead flips.',
    minutes: 6,
    subject: 'Money',
    accent: '#F4B6C2',
    goals: [
      'Say what compounding is and why early years count for more.',
      'Find the rate at which an early saver and a late saver end level.',
      'Use the idea on a doubling time, a debt and a start date.',
    ],
  },
];

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Stops the build when the schedule does not add up. Returns the list sorted by number. */
export function checkSchedule(list: Edition[]): Edition[] {
  const sorted = [...list].sort((a, b) => a.number - b.number);
  const problems: string[] = [];
  sorted.forEach((e, i) => {
    const name = `Edition ${e.number} (${e.slug})`;
    if (e.number !== i + 1) problems.push(`${name}: numbers must run 1, 2, 3... without gaps. Expected ${i + 1}.`);
    if (!DAY.test(e.date) || Number.isNaN(Date.parse(`${e.date}T12:00:00Z`))) problems.push(`${name}: date "${e.date}" is not YYYY-MM-DD.`);
    if (i > 0 && e.date <= sorted[i - 1].date) problems.push(`${name}: its date ${e.date} must come after edition ${sorted[i - 1].number} (${sorted[i - 1].date}).`);
    if (!['draft', 'ready'].includes(e.status)) problems.push(`${name}: status must be 'draft' or 'ready'.`);
    for (const key of ['slug', 'title', 'question', 'teaser', 'subject', 'accent'] as const) {
      if (!String(e[key] ?? '').trim()) problems.push(`${name}: ${key} is empty.`);
    }
    if (!(e.minutes >= 3 && e.minutes <= 12)) problems.push(`${name}: minutes should be between 3 and 12.`);
    if (!e.goals.length) problems.push(`${name}: add at least one learning goal.`);
  });
  // A ready edition after a draft would leave a hole in the published series
  const firstDraft = sorted.find((e) => e.status === 'draft');
  if (firstDraft) {
    for (const e of sorted) {
      if (e.status === 'ready' && e.number > firstDraft.number) problems.push(`Edition ${e.number} is ready, but edition ${firstDraft.number} before it is still a draft.`);
    }
  }
  const slugs = new Set<string>();
  for (const e of sorted) {
    if (slugs.has(e.slug)) problems.push(`Two editions use the slug "${e.slug}".`);
    slugs.add(e.slug);
  }
  if (problems.length) throw new Error(`The edition schedule in src/data/editions.ts has problems:\n- ${problems.join('\n- ')}`);
  return sorted;
}

/** The editions that are built: every ready one, and drafts too while developing. */
export function getEditions(includeDrafts = false): Edition[] {
  return checkSchedule(editions).filter((e) => includeDrafts || e.status === 'ready');
}

export const editionPath = (e: Pick<Edition, 'number'>) => `/daily/${e.number}/`;
