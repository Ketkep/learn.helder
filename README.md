# Helder Labs Learn

The source of learn.helderlabs.com. It has two parts:

- **Learndle**, the daily discovery. The home page (`/`) shows today's edition: one question, a guess, an experiment, the explanation and three new situations, in about 5 to 10 minutes. Everyone gets the same edition on the same day. Older ones stay in the archive (`/archive/`). See "Daily editions" below.
- **The library** (`/library/`): the collection of longer interactive explainers. Every topic is its own page with its own interaction, at its own address (`/<slug>/`), as before.

Built with Astro and TypeScript, static output, plain CSS. No backend, no accounts, no tracking.

## Run it on your computer

You need [Node.js](https://nodejs.org) (LTS, version 22.12 or newer) and [Git](https://git-scm.com). In PowerShell:

```powershell
node -v          # should print v22.12 or higher
npm install      # downloads the packages (first time only)
npm run dev      # starts the site
```

Open http://localhost:4321 in your browser. Changes show up on save. Press `Ctrl+C` in PowerShell to stop.

Other commands:

```powershell
npm run check    # looks for mistakes in the code
npm run build    # builds the real site into the dist folder
npm run preview  # serves the built site, to see what visitors get
```

## Daily editions (Learndle)

One edition a day, the same for everyone. A new edition opens at **midnight in each reader's own time zone**, as their device's clock shows it, as in Wordle. So it reaches Tokyo hours before Amsterdam, and the earliest readers (UTC+14) start a day at 11:00 Amsterdam time the day before (12:00 in summer time). The name, the site address and the home time zone (Europe/Amsterdam, used by the build and the tools) are set in one place: `src/lib/daily.ts`.

**How a day is picked.** The browser works out today's date by the reader's own clock and picks the edition with that date from the schedule, which is built into the page. So the site does not need a rebuild at midnight. Without a script, the home page shows the edition of the day the site was built (Amsterdam time). Because every edition is built at least a day ahead, it is already on the site when the first time zone reaches its date.

- An edition before its day is built, but its page only says when it opens. Add `?preview` to the address to see it anyway (for checking). Nothing done in a preview is saved.
- On a day without an edition, the home page says so plainly and shows the most recent one. It never passes an old edition off as new.
- When midnight passes while the home page is open, a banner offers the new edition. Nothing changes under the reader. An edition page always stays the same edition.

**Progress** is kept in the browser only (`localStorage`, key `learndle:v1`), with no account. A reader who comes back lands on the step they were on. The streak counts a day when that day's edition was finished on that day, by the reader's own clock. Finishing an older one from the archive marks it done, but does not add to the streak. Days without an edition do not break a streak. The rules are in `src/lib/schedule.ts` and are explained on the home page.

**What an edition is.** Six steps, always in this order: the question (a hook that does not add up), your guess, try it (an experiment where one change shows its effect), why (the explanation, which comes back to the reader's own guess), use it (three new situations), done (the discovery in two sentences, a result to share that gives nothing away, the streak, and when the next one opens). A step opens when the reader has done what it asks. Without a script all steps are open and the page reads as an article.

### Add an edition

1. **Schedule it.** Add an entry to `src/data/editions.ts`: the next number, a `slug`, the `date` it opens (`YYYY-MM-DD`), `status: 'draft'`, the title, the one question, a teaser without spoilers, the minutes, a subject, an accent colour and the learning goals. `basedOn` can name the library topic it grew from.
2. **Make its folder**, `src/editions/<slug>/`, with:
   - `Edition.astro`: the six steps, built from the parts in `src/components/daily/` (`Step`, `Question`, `Guess`, `Reveal`, `Done`), inside `EditionLayout`. Copy `src/editions/closer-and-colder/`, the quality example, and change everything.
   - `model.ts` (the sums, with the simplifications written down), `draw.ts` (the pictures as SVG, drawn on the server and again in the browser), `sim.ts` (the experiment), `edition.css`, and `cover.svg` (400 by 300, fixed colours, its own background: it is shown as an image).
   - `Done` takes `share`: two lines about the reader for the text they share, one for a right first guess and one for a wrong one (`{guess}` becomes the number they guessed). They make others curious and give the answer away nowhere. The text then adds their score on the new situations and the address.
   - `preview.png`: the picture apps show when someone pastes the link (1200 by 630). Make it with `npm run og` once the title, the question and the cover are final, look at it, and commit it. After a change, `npm run og -- --all` makes it again. Without it the page falls back to the site's general picture, and `npm run schedule` warns.
   - An experiment tells the edition that the reader did something with `sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: 'tilt-off', bubbles: true }))`. A step lists what it needs: a goal, `answered:<question>` or `correct:<question>`.
3. **Check it** with `npm run dev` (drafts are visible there) and the checks in CLAUDE.md, with `?preview` for a date in the future.
4. **Set `status: 'ready'`** and push. It goes live straight away, but opens for readers only on its date.

The nightly routine (CLAUDE.md) makes one edition a night this way, a day or more ahead of its date, and picks from `docs/edition-ideas.md`. `npm run schedule` prints the schedule and warns about days without an edition in the coming week. The build stops with a clear message when numbers skip, dates do not go forward, a ready edition follows a draft, or an edition has no folder. To take an edition offline, set it back to `'draft'`. Its number stays taken: never reuse a number or move a date that has passed, because people may have shared the address.

### The first editions

- **No. 1, Closer to the Sun, colder outside** (Space, the quality example). A model of the sunlight on one square metre of ground, with two switches that remove one suspected cause each: the changing distance and the tilt. Four pictures move together: the Earth from the side at noon, the beam on the ground, the length of the day, and the whole year.
- **No. 2, Twenty-three strangers** (Maths). A year wheel with a dot for every birthday in a room. One room at a time, or a thousand at once, with a chart that fills up with the reader's own runs. A switch changes the question from "any two" to "someone has my birthday", the mix-up behind most wrong guesses.
- **No. 3, The digit that checks the others** (Technology). A barcode reading the reader can change, digit by digit or by swapping neighbours. The bars, the weights, the total and the scanner's verdict follow every change. The one kind of mistake it misses is left to be found.
- **No. 4, The page that guessed your keys** (The mind). Two lanes read by the same guesser: your F and J keys, and a coin the page flips. The guesser counts what came after each run of up to four keys and bets on the likelier key. A track shows its guess above every key, bars compare the hit rates against the 50 per cent line, and a table shows what it learned. The explanation shows the reader's own switch rate, longest run and hit rate. The guesser is a toy and the page says so.

- **No. 5, The flock with no leader** (Nature). A toy flock of 110 birds on a canvas, after Craig Reynolds's boids. Each bird looks at its nearest few neighbours and follows three rules (keep apart, line up, stay close). The reader switches each rule off, changes how many neighbours a bird watches (1, 3, 7, 40) and sends a falcon (a button, or press and hold on the picture). Three readouts follow: birds pointing the same way, birds touching, separate groups. The start state is a flock settled at build time and carried in `data-start`. The strengths of the rules are made up and the page says so. It plays on a press, pauses, and with reduced motion it steps ahead 5 seconds at a time.
- **No. 6, Earth in one year** (History). Earth's 4.54 billion years laid on a 365 day calendar. Five events each get a lane with a pin the reader drags (pointer or arrow keys) to where they think it falls, then "Show where they really fall" draws the true place and says how far off each pin was. The scale is straight (one day is about 12.4 million years) and the dates are rounded best estimates. Without a script the lanes list the real dates. The sums are in `model.ts`.
- **No. 7, Pick three flips** (Games). Penney's game: the reader sets a pattern of three flips, the page replies with its own (the opposite of the reader's middle flip, then their first two), and a simulated fair coin is flipped until one pattern shows. Buttons flip once, finish a round or play 100 rounds, a scoreboard follows, and a table gives the exact odds from `model.ts` (worked out by following the last two flips and checked against Conway's leading number formula). Nothing plays by itself, so reduced motion needs no special case.
- **No. 8, The coast that grows with your ruler** (Places). A pair of dividers walks once round a shape. The reader drags the end of a ruler (6 to 240 made-up units, on a log scale) and picks a smooth circle, a straight road or a rough island made by a rule (random bumps on bumps, the same every build). The length shown is the mean over 16 starting points, because one start can land badly on a corner. Each setting the reader rests on becomes a point on a log-log chart. The island's length rises about 3 times between the longest and shortest ruler, the circle settles at about 1,131 and the road stays 480. The real Britain figures (2,800 km and 3,400 km) are the only real numbers.
- **No. 9, Counting every word** (Language). The reader types or pastes a text, or fills the box with this page's words or with a monkey's random keys (26 letters and a space one key in five, seeded), and the browser counts the words. A log-log chart shows each word's rank across and its count up, with the dashed line one over the rank, and the reader can pin one chart to compare. A table gives the ten most common words, their share and rank times count. Nothing is stored or sent. The monkey's chart falls in steps, a real text's smoothly, and the slope of the first 100 ranks is about the same.
- **No. 10, Fold to the Moon** (Maths). An ideal sheet of paper, 0.1 mm thick, is folded in half again and again with a button, a drag to the left, or Enter on the sheet (up to 50 folds). The sheet is drawn laid flat with its creases (up to 10 folds), and a tall log scale shows the stack's height climbing past an A4 side (12 folds), Everest (27), once round the Earth (39) and the Moon (42). A readout gives the paper length that Britney Gallivan's formula needs for the same number of real folds in one direction. All the sums are in `model.ts`.
- **No. 11, A jam out of nothing** (Technology). 23 cars on a made-up 350 m ring road, each following the one ahead by the intelligent driver model (`model.ts`). The reader starts the traffic (time runs 5 times faster than real time, with a pause, and "Run 30 seconds" for reduced motion), taps one car's brakes by clicking it or with the arrow keys and Enter, changes the number of cars (19, 21, 23) and adds one calm driver. The ring is drawn on a canvas, and a chart of place against time shows a jam as a red band that leans backwards. The tipping point (a gentle two second tap fades with 21 cars and becomes a jam with 23, and a calm car prevents it) was found by trying the model, and the page says it belongs to the toy.
- **No. 12, The four cards** (The mind). Peter Wason's selection task in three clothes: letters and numbers, a made-up rule about beer and age 18, and a rule about parcels and stickers (`model.ts`). The reader guesses how many of 100 people solve it, picks the cards to turn in each of three rounds, and the rule is broken once, hidden at random behind one of the two cards that can hide a break (the "if" card or the "not then" card), so the break is found only by turning the right card. Plain buttons carry the cards, the result lists why every card could or could not break the rule, and the why step shows the reader's own tally. Without a script the page lists the rounds with their answers. The page says that researchers still disagree about why the drinks version is easier.
- **No. 13, The false start** (The body). A pad that turns from red to green. The reader runs two tests of five tries: a random wait (1.5 to 4 seconds) and a steady wait (exactly 2 seconds), pressing the pad by pointer or with Space or Enter. Times use the event time stamp against the signal. A press under 100 ms is flagged as too fast to be a reaction, and in the steady test a press up to 300 ms before the signal counts as a very early try (negative time). A strip chart shows both tests with the 0.100 s line, and the why step quotes the reader's own medians. The 0.100 s rule, the 2022 case and the 190 and 160 ms textbook values are on the sources list, and the page says researchers argue about the limit. Without a script the page says what people usually find.
- **No. 14, The same face every night** (Space). The Earth in the middle and the Moon on a dashed orbit, seen from above the north pole and not to scale (`draw.ts`, SVG redrawn in `sim.ts`). The Moon is cut into twelve coloured, lettered slices. The reader chooses how often the Moon turns in space for each orbit (not at all, once, twice) and drags the Moon round (pointer, arrow keys, a 30 degree step button, or play when motion is allowed). The slice that faces the Earth is `facingSlice` in `model.ts` (direction to the Earth minus the Moon's own turn). A side panel shows its colour and which slices have been seen: all 12 with no turn or two turns, only one with a single turn. Libration is left out of the picture and named in the text. Without a script the page says what you would find.
- **No. 15, How many shuffles?** (Games). A deck of 52 drawn as a row of thin cards coloured by starting place (`draw.ts`). The reader riffles it (the Gilbert-Shannon-Reeds model: cut by a coin per card, then drop cards in proportion to pile sizes, `riffle` in `model.ts`) or does a perfect shuffle (cut in half and alternate, top card stays on top), and a count shows how many original neighbours still touch (51 in a new deck, about 1 in a random one). A bar chart shows the average over 200 seeded simulated decks. Eight perfect shuffles bring the deck home. The why step writes out 52 factorial exactly (BigInt) and quotes the 1992 table of distances from random (1 up to four riffles, then 0.924, 0.614, 0.334, 0.167). The neighbour count is made up for the page and is not the paper's measure, and the page says so.
- **No. 16, The giant who could not stand** (Nature). One slider scales a made up person from 1 to 10 times taller. Two bodies are drawn at the same height: a straight copy (legs keep their proportions, turning red and cracked when the load per square centimetre of bone reaches the toy limit of 4 times) and one built to cope (legs wider by the square root of the scale, so leg area grows with weight). Readouts give weight (s cubed), bone area (s squared) and load per square centimetre (s), with a gauge. The limit of 4 is made up and the page says that real animals also change posture. Nos. 13 and 14 now carry `basedOn` for the library topics they overlap, so the Done step links to them.
- **No. 17, The sound that rises for ever** (Music). Layers of pure tones spread over six octaves (65 Hz to 4 kHz) all glide up at 0.2 octave a second, and a layer at the top restarts at the bottom (`position` in `model.ts`). Each layer is as loud as a bell curve says (soft edges) or equally loud (hard edges). The reader chooses six, three or one layer and the edges, plays the sound (own Web Audio oscillators, 40 ms updates, low volume, follows the sound switch) or steps a quarter octave with a short chord when motion is reduced. A ladder picture shows the layers and the bell curve, and a trace shows the loudness weighted average pitch: nearly flat with soft edges (wobble 0.09 octave for six layers) and a saw tooth with hard edges (1 octave). The sound could not be listened to when it was built, so the trace is the check. The page works without sound.
- **No. 18, When to stop looking** (Maths). The secretary problem as a flat hunt: twelve flats with made up scores 10 to 99 come one at a time, the reader takes or skips each with no way back and wins only by taking the highest (`makeScores`, `ruleChoice` in `model.ts`, random each game). After five games a rule is tried: let k flats go by, then take the first that beats all seen, run 2,000 times with a seeded generator and compared with the exact chance (`exact`: k over n times the sum of 1 over j minus 1). The bar chart of exact chances for k from 0 to 11 appears after the first run. For twelve flats the best k is 4 with about 40 in 100; the limit for many options is 1 over e. The sources say people stop too early. The page notes that only the very best counts and that a looser goal means stopping earlier.
- **No. 19, A road that makes it worse** (Technology). Braess's paradox on a made up network (`model.ts`): 4,000 drivers, two busy roads (cars divided by 100 minutes), two fixed 45 minute roads and a free shortcut. Drivers switch round by round from the slowest route in use to the fastest until nobody gains by more than 0.2 minute. Without the shortcut everyone ends at 65 minutes, with it everyone ends at 80 (all use the shortcut, the others would take 85). The reader presses to let drivers settle (instant with reduced motion), steps one round, and opens or closes the shortcut. The network is an SVG with roads as wide as the traffic. The real cases (Stuttgart, New York 1990, Seoul) are kept short with the note that the evidence is mixed. Uses the prefix `xr` for its classes.
- **No. 20, Your friends are more popular than you** (The mind). A made up town of 40 people (`makeTown` in `model.ts`: each newcomer befriends two people chosen in proportion to their friends, seed 22, with a spring layout), drawn as dots and lines. The reader meets a random person and a random friend (with a 20 more button), clicks a dot to see its friends and their counts, and counts the whole town: a person has 3.9 friends on average, a friend has 6.0, and 32 of 40 people have friends who on average have more friends. The explanation is the degree weighted mean, the sum of squares over the sum of counts. The class size sum (10 and 50 pupils, about 43) and the Harvard flu study are used as new situations. A large Facebook figure could not be confirmed and is not quoted.
- **No. 21, Down 50, up 50** (Money). Three bars (start 100, after a fall, after a rise) and a dashed start line (`draw.ts`). The reader picks a fall of 20, 50 or 80 per cent and sets the rise by slider or number box (0 to 500, starting at the same number as the fall, which gives 96, 75 and 36) until the third bar returns to 100: 25, 100 and 400 per cent (`needed` in `model.ts`, d over 100 minus d). The goals fire when the rise is within one per cent of the way back. The sources are about the same sum in investment returns (arithmetic against geometric average, called volatility drag by some and disputed as a name). The page says it is arithmetic and not advice. The cover and title avoid the answer 75.
- **No. 22, How far is the horizon?** (Places). A view over the sea (`viewSvg` in `draw.ts`) with a made up 30 m ship that sinks behind the curve, hull first, as the reader slides its distance (0 to 60 km) and the height of their eyes (0.5 to 100 m, with buttons for 1.7, 10 and 30 m). The horizon is the square root of 2 times the radius (6,371 km) times the height, about 3.57 times the square root of h in km (4.7 km at 1.7 m, 19.6 km at 30 m); the hidden part of the ship is the distance beyond the horizon squared over twice the radius (`hiddenM`). The ship is last seen at the two horizons added (24.2 km from a beach). Refraction is left out and named. The geometry drawing is greatly exaggerated and says so. Each SVG with a clip path takes its own id.
- **No. 23, Closer than you think** (History). A line of years (BC as negative numbers) with two fixed events and a yellow marker the reader slides (`lineSvg`, `ROUNDS` in `model.ts`). Three rounds: Cleopatra's death (30 BC) between the Great Pyramid (about 2560 BC) and the Moon landing (1969), the last woolly mammoths (about 2000 BC, some estimates later) after the pyramid, and Tenochtitlan (1325) between the first teaching at Oxford (1096) and today. The page shows the gaps live, then reveals the true place in green with a note on how approximate the dates are. The mammoth round has its own gap text. Every date is marked as approximate on the page and in `sourcesNote`.
- **No. 24, Which word is round?** (Language). The bouba/kiki effect. The reader names six shapes (a smooth blob or a spiky star, `shapePath` in `draw.ts`, drawn with a seeded generator) with one of two made up words (`PAIRS` in `model.ts`, the first being bouba and kiki, the order randomised) and is told whether the choice follows the usual pattern (round sounds for round shapes, sharp sounds for spiky ones). Then they type words of their own and the page draws a shape from `spikiness`, a toy rule that counts round letters (b m l n o u w) against spiky letters (k p t z x i e). The 95 per cent figure is quoted as one early study's and the page says the effect is found in many groups with a few exceptions, and is a tendency and not a rule of language. No data from other people is used or kept.
- **No. 25, What 200 rating points means** (Games). The Elo rating system. A slider sets the rating gap (0 to 800) and an SVG curve shows the stronger player's expected score, 1 over 1 plus 10 to the minus gap over 400 (64 per cent at 100, 76 at 200, 91 at 400, 99 at 800), with a line where FIDE's tables stop (gaps above 400 count as 400). The reader plays 20 game matches (no draws, the chance being the expected score, `match` in `model.ts`, shown as dots) and applies a win to two ratings with K of 40, 20 or 10 (`change`: K times the score minus the expected score, 15.2 for a 1500 beating a 1700 at K = 20). The numbers agree with the figures quoted in the sources. Draws and the pool a rating comes from are named as limits.
- **No. 26, Which digit comes first?** (Maths). Benford's law. Bars show the share of numbers starting with each digit (`barsSvg`), with Benford's share, the log of 1 plus 1 over d, as dots and the even share (11.1) as a dashed line. The reader counts three lists the page computes with exact big numbers (the first 500 powers of 2: 30.0 per cent start with 1, factorials up to 300!: 31.3, the first 500 Fibonacci numbers: 30.2) and then at least ten numbers they make up (nothing is stored). A log ruler explains it (1 to 2 is 30.1 per cent of the length). The page says the law fits lists that span orders of magnitude, and that a gap is a hint, not proof, of made up figures. The accent is a light orange so that the dark header text reaches 4.5 to 1.
- **No. 27, A billion beats** (The body). Lifetime heartbeats are beats a minute times 525,960 minutes a year times years. Bars compare a mouse (mid point 600 a minute, 4 years, the longest recorded life: 1.26 billion; the range from the veterinary table is 0.95 to 1.58) and an elephant (30 a minute, 70 years: 1.10 billion; range 0.92 to 1.29) with the reader. The reader counts a pulse by pressing a button for each beat over 15 seconds (or types it) and picks an age; a person at 70 for 80 years gets 2.95 billion. The page says the rule of about a billion is rough, that primates are above it (a preprint says 2 to 3 billion), that the totals use long lives, and that it is a pattern across species and not a budget for a person. It is not medical advice. The Done step links to the library topic on the heart (`basedOn`).
- **No. 28, The speed limit of a call** (Technology). The shortest round trip is twice the distance divided by the speed: 299,792 km a second in a vacuum and about 204,000 in glass fibre (refractive index 1.4675). Distances are worked out by the page with the haversine formula (Earth radius 6,371 km) for eleven cities, so Amsterdam to Sydney is 16,643 km, 163 ms in fibre and 111 ms in a vacuum. The reader picks two cities and adds a satellite straight overhead at any height up to 40,000 km (high orbit 35,786 km gives 477 ms). The page says the numbers are floors, that real cables are longer than the straight line and routers add time, and that the high orbit height was not checked in the searches. The hook picture has no numbers, so the guess stays open.
- **No. 29, Sunrise to sunrise** (Space). A day counted against the Sun, not the stars: 1 over the solar day is the absolute value of 1 over the spin minus 1 over the year, with a backward spin negative. Venus (spin 243.02 days backwards, year 224.70) gives 116.8 days, Mercury (58.65 and 87.97) gives 175.9, Earth gives 1.00. A top-down SVG shows the planet on its orbit with a half lit disc and a red dot that starts at a sunrise; the reader picks a planet, drags time over 2.2 solar days or jumps to the next sunrise (`planetSvg`). The hook picture shows only the year and the turn of Venus, not the answer. The page says the orbits are circles, the scale is not real, tilt is ignored and that Mercury's real sunrises are uneven (176 days is an average). The lilac accent gives a faded wordmark WARN of 3.89, which is the known one.
- **No. 30, The weight of a tree** (Nature). Van Helmont's willow pot (about 1648): willow 5 to 169 pounds in five years, 200 pounds of dried soil two ounces lighter (the tree gained about 1,300 times what the soil lost). The reader moves the pot between the start and five years later (only those two weighings are real, the growth between is a drawing, `potSvg`) and burns a 100 g log to about 1 g of ash (`logSvg`, firewood ash is about 0.4 to 1.8 per cent of dry mass). A toy ledger treats dry wood as 99 per cent cellulose (C6H10O5, the carbon and oxygen from carbon dioxide, the hydrogen from water) and 1 per cent soil minerals: about 93 g air, 6 g water, 1 g soil (`ledgerSvg`). The page says that van Helmont's two ounces is less than a 1 per cent ash share suggests, that real wood has lignin, and that 44/12 is a rule of thumb. The guess is how many of 100 g of dry wood came from the soil (right is 0 to 3).
- **No. 31, Name the colour** (The mind). The Stroop effect. The guess is about Stroop's 1935 figures (about 63 s to name 100 colour patches, 47.0 s or 74.3 per cent longer for clashing words; right is 35 to 60 s). The reader does four timed rounds of ten items in their own browser (blocks, matching words, clashing words, and the same clashing words read instead of named); the first item of each is a warm-up, keys 1 to 4 or buttons answer, and `performance.now()` times each correct press. The bars and a line of text show their own cost, and the same line is copied into the Why step. Reading the clashing words is barely slower (Stroop: 2.3 s, 5.6 per cent, not reliable), which shows reading is automatic. A skip button is there for anyone who cannot tell the colours apart. The stage sets `transition: none` so that the colour changes at once under reduced motion. The page says it is not a test of intelligence, attention or health.
- **No. 32, The head start** (Money). Compounding, as a toy model with made up steady rates. Two savers pay 100 a month: Emma from 25 to 35, Leo from a start age the reader picks (default 35) to 65. Balances use monthly compounding and end-of-month deposits: payment times ((1 + i)^n minus 1) over i, then growth alone. At 7 per cent Emma ends with 140,484 against Leo's 121,997 (115 per cent), at 5 per cent 69,376 against 83,226 (83 per cent), and the lead flips near 6.2 per cent. The reader moves the rate and Leo's start age and a two line chart redraws (`chartSvg`); the goals are to find a setting where Emma is ahead although she paid in less, and one where Leo is ahead, and they only count input by the reader. The page says it is not financial advice, the rates are not forecasts, and fees, tax, inflation and risk are left out. The cover shows both lines ending at the same point so it does not give the answer.

## Add a new topic (to the library)

Three steps.

**1. Add it to the registry.** Open `src/data/topics.ts` and add an entry to the `topics` list:

```ts
{
  slug: 'my-new-topic',            // becomes the URL: /my-new-topic/
  title: 'My new topic',
  hook: 'One line that makes people want to click.',
  category: 'Science',             // a new category appears in the filter by itself
  accent: '#B8452E',               // the cover color. Text and drawing colors on it are picked for you
  preview: 'my-new-topic',         // name of the drawing in src/previews
  dateAdded: '2026-11-01',         // topics are ordered by this date, oldest first
  status: 'draft',                 // change to 'live' when it is ready
},
```

**2. Draw the cover.** Put a simple SVG at `src/previews/my-new-topic.svg`. Use viewBox `0 0 400 300`. Take the colors from the cover where you can, so the drawing works in both light and dark mode (covers keep their color in both). Copy one of the existing files in that folder and change the shapes. These classes are available inside the SVG:

- `class="a"` a solid shape in the text color. `class="b"` a softer shape. `class="c"` a very faint one. `class="cv"` a shape in the cover color (to cut a hole).
- `class="l"` a line, and `class="l dash"` a dotted line.
- `class="knob"` the orange knob. Every cover has one, it is the brand's signature. Use it for the thing the reader moves.
- `class="m"` with `style="--dx: 40px"` (or `--dy`) slides a shape when the cover is hovered. `class="grow"` with `style="--g: 0.1"` stretches it upwards. Add `--i: 2` to delay it by a few steps.
- Plain `<text>` is styled for you (small, in the text color).

For bigger animations, a drawing can contain its own `<style>` block. The three current covers do this: `gambits-in-chess.svg` plays a whole little story on a board (a legal game: 1.d4 d5 2.c4 dxc4 3.e3 Nf6 4.Bxc4), `pyramids-in-peru.svg` is a drawn stepped pyramid in three flat tones (made with a small script that does the isometric math) where the knob climbs the stairs, goes into the temple and the sun comes up, and `the-dutch-golden-age.svg` sails a ship past canal houses. A few rules keep this tidy:

- Start your class names and `@keyframes` names with a short prefix for the topic (`ch-`, `pe-`, `nl-`), so two drawings never clash.
- Put the selector `:is(a, .head-art):is(:hover, :focus-visible, .is-playing)` in front of a rule to run an animation only while the cover is hovered, focused or playing. The same drawing is shown on the topic page, where `.head-art` is the target. `.is-playing` is set by `src/scripts/cover-play.ts`: on touch screens, which have no hover, a cover plays while it is mostly on screen.
- Wrap animations in `@media (prefers-reduced-motion: no-preference)`, so people who ask for less motion get a still drawing.
- Colors: use `var(--cover)` (the cover color), `var(--on-cover)` (the text color on it) and `var(--accent)` (the orange knob). `var(--cover-b)` and `var(--cover-c)` are two softer shades of the cover. For any other shade, write a plain hex color. Do not use `color-mix()`: phones with an iOS older than 16.2 do not know it, and a drawing that depends on it turns black there. `mix()` in `src/lib/color.ts` works out the hex value for you (it mixes the same way as `color-mix(in oklab, ...)`).

**3. Create the page.** Make the folder `src/pages/my-new-topic/` with a file `index.astro` inside:

```astro
---
import TopicLayout from '../../layouts/TopicLayout.astro';
---

<TopicLayout
  slug="my-new-topic"
  intro="Two sentences that say what you will do on this page."
  takeaways={[
    'First thing to remember.',
    'Second thing to remember.',
  ]}
>
  <!-- The interactive part goes here. -->
</TopicLayout>
```

The slug in the folder name, the registry and the `slug` prop must be identical. Title, hook, color, next-topic link and the header all come from the registry and the layout, so you only build what is inside the slot. Inside it, the CSS variable `var(--topic)` holds the topic's accent color.

## Put it online with Vercel

You do not need to run anything on your own computer for this.

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New**, then **Project**, and import the `learn.helder` repository. If it is not in the list, use **Adjust GitHub App Permissions** and allow that repository.
3. Leave every setting as it is. Vercel detects Astro and uses `npm run build` and the `dist` folder by itself. Click **Deploy**.
4. After about a minute you get a link ending in `.vercel.app`. Every time new code is pushed to the repository, Vercel rebuilds the site by itself.
5. For learn.helderlabs.com: open the project, go to **Settings**, then **Domains**, and add the domain. Vercel shows the exact DNS record to create where helderlabs.com is managed.

All four topics are built and set to `live`. Before you attach learn.helderlabs.com, skim the Sources list at the bottom of each page: the facts were gathered through search results, and some of the source sites could not be opened directly while writing.

## The gambits page: how the film works

The page is a scrolling film. A "screen" with a chess board is pinned next to the text (on a phone, above it). When a scene comes into view, the screen plays it: pieces slide, subtitles appear, and the **ledger** (what the gambit costs and what it gets) fills in. The reader can scrub, step, replay, make a move on the board, or pick an answer.

Everything about the chess is worked out when the site is built, by `src/lib/chess/analyze.ts` (it uses the `chess.js` package). A move that is not legal stops the build, so a typo in the notation cannot reach the page. The browser never runs a chess engine and does not load `chess.js`: it only plays back the finished result (`src/scripts/film/`, about 7 KB compressed).

To change what the page says, edit `src/data/gambits.ts`:

- `lines`: the games, as lists of moves in standard notation without move numbers, with short notes on chosen moves. A note can draw marker arrows and circles. Move numbers here are plies: 1 is White's first move, 2 is Black's reply.
- `scenes`: the text of each scene, and what the screen does. There are three kinds: `replay` (a game plays and can be scrubbed), `try` (the reader makes one move) and `choose` (the reader picks an answer, which can lead to a second question).
- `guide`: the entries of the field guide at the end. The small boards are drawn from the moves.
- `takeaways` and `sources`: the last two blocks of the page.

The ledger counts three simple things, all explained on the page: material (pawn 1, knight and bishop 3, rook 5, queen 9), how many of the four centre squares a side holds, and how many squares around a king are attacked. They are counts, not an engine's opinion.

Other things to know:

- Sound is made in the browser (no audio files) and is on by default, with a button to turn it off. Browsers keep sound locked until the first tap, click or key press, so the first moves of a visit can be silent. The choice is saved in `localStorage` under `sound`.
- With reduced motion switched on, nothing plays by itself: no title cards, no autoplay, no sliding. The reader steps through with the buttons. Moves can be made with a mouse, a finger or the keyboard (Tab to the board, arrow keys to move around, Enter to pick up and put down).
- Without JavaScript the screen is hidden and each scene shows a still board and its moves instead.
- The chess pieces are drawn for this site (`src/lib/chess/pieces.ts`). The board takes its colors from the topic color.
- The history on the page comes from the pages listed under Sources at the bottom. A search for the best move in the traps was done with the Stockfish engine while writing, not at build time.
- `TopicLayout` takes optional props that any topic can use: `sources` (a list shown at the bottom of the page), `sourcesNote` (a sentence above that list), `bare` (no padded box around the explainer) and `wide` (the explainer runs the full width of the screen, like a film frame).

## The Peru page: how the dig works

The page is one hole you scroll down through. A gauge shows the year you have dug down to (it sits at the left edge on a wide screen and along the top on a phone). Each layer of earth is one shot with a short text, a paper tag with an extra fact, and one tool to try: a brush that wipes sand off a pyramid, a wall of bricks to shove, a wall of stamped bricks, a wall you peel open, a switch for the cotton and fish trade, a shaking table, and a year line.

- `src/data/peru.ts` holds all the words, the brick stamps, the year line and the sources.
- `src/components/peru/Dig.astro` is the frame. Each tool is its own file, `Tool*.astro`, and has a matching script in `src/scripts/peru/`.
- The layers get their colors from the cover color with `mix()` (`src/lib/color.ts`), so nothing depends on `color-mix()`.
- The pictures are drawn with small helpers: `src/lib/rand.ts` (the same random numbers on every build) and `src/lib/svgpath.ts` (smooth curves).
- The wall and shake tools are toy models. They show an idea, not engineering numbers, and the page says so.

## The Dutch page: how the film works

The page is a sideways tracking shot. A coin (the orange knob) rolls along a film strip while a set of stops slides past a pinned screen. Each stop pauses for a while so you can use its toy: a wind sawmill race, a share game (the bars are the exact chances, worked out in the script), a voyage to Batavia with a crew that shrinks, the tulip legend next to the records and a price slider, a dark room you light with a lamp, a coin to flip, and a sluice to open.

- `src/data/dutch.ts` holds all the words, the pretend numbers (they are marked as pretend on the page), the sea route and the sources.
- `src/components/dutch/Roll.astro` is the frame (the sky, the far and near strips, the bar with the year, the film strip, the coin, the "Meanwhile" signs). `Station*.astro` is one stop each. A stop has a `.stop` block with a text card (`.story`) and one or more pictures (`.sub`). Two pictures in a `.col` stack on a wide screen and become two screens on a phone. The tulip stop has two `.stop` blocks.
- `src/scripts/dutch/roll.ts` is the camera. It turns the stops into a timeline of waiting and sliding, moves the layers at different speeds, turns the coin, blends the sky color, and updates the bar. A card whose text is too tall gets slightly smaller text instead of running into the coin. One script per stop starts its toy.
- `src/lib/dutch/` has the drawing helpers (`art.ts`: houses, windmill, ship, people, tulip), the repeating background strips (`layers.ts`), the map (`map.ts`) and the Night Watch drawing (`nightwatch.ts`).
- When the screen is too short, or the reader asked for less motion, the camera does not run. The page is then a plain stack and every toy still works. Without scripts only the pictures and the words show.
- The film mode needs a screen at least 40rem tall on a wide screen and 34rem tall on a phone. Change this in `src/scripts/dutch/roll.ts` (`mq`).
- On a wide screen the stops are whole screens. On a phone every `.story` and `.sub` is its own screen, so long stops take more scrolling.
- The sound switch and all the sounds are shared with the other pages: `src/scripts/sound.ts` makes the sounds, `src/scripts/soundButton.ts` runs the switch.

## The radiation page: how the zoom works

The page is a zoom. One round lens sits next to a card with the text and a tool. Scrolling zooms the lens from a treatment room into the body, the tumour, one cell, its DNA and an atom, and then back out through a dish of cells to the person. A scale bar and the number at the top show how wide the picture is in real life. The ring around the lens turns while you zoom, like the focus ring of a camera.

- `src/data/radiation/` holds the page. `en.ts` and `nl.ts` hold all the words (scene texts, tool texts, takeaways, sources). `index.ts` holds what is the same in every language: the sizes used for the scale bar, how far each jump zooms, and the cell cycle numbers. `types.ts` is the shape both languages must follow.
- `src/components/radiation/Zoom.astro` is the frame. `Scene.astro` is one scene: the round picture and the card. `Scene*.astro` are the eight pictures and their tools.
- `src/scripts/radiation/zoom.ts` is the camera. It turns the scenes into a timeline of waiting and zooming, scales and fades the pictures (the next scene appears small on top of the old one and grows), shows the card of the scene you are on, updates the size at the top, and turns the ring. A card whose text is too tall gets smaller text first, and then scrolls inside itself. On a phone only the first paragraph shows, and "Read more" opens the rest.
- One script per tool: `room.ts`, `body.ts` (with `dose.ts`, the model of where radiation lands), `tumour.ts`, `cell.ts`, `dna.ts`, `rays.ts`, `weeks.ts`, `person.ts`. `active.ts` tells a tool when its scene is in front of the reader, so animations rest otherwise.
- To change how far a jump zooms, edit `zoom` in the scene list (`ratio` is how much the picture grows or shrinks, `dir` says in or out). The size at the top comes from `size` (in metres).
- When the screen is too short, or the reader asked for less motion, or pressed the "Plain view" button, the camera does not run. The page is then a stack of sections (a round picture, then its card) and every tool still works. The choice of the plain view is saved in `localStorage` under `zoomView`.
- The tools are simple models and the page says so. The beam model, the weeks model and the numbers in the cell tool are made up to show an idea, not to plan a treatment. Keep it that way, and keep the sentence "It is not medical advice" in the note above the sources.
- The page is based on a school research project. No names are on the page. To credit the authors, add their names to `sourcesNote` in both `src/data/radiation/en.ts` and `nl.ts`, with their permission.

## The tides page: how the quay works

The page is a walk along a harbour wall. A tide staff (a painted ruler) stands at the left edge, and along the top on a phone. Four benches follow one after another, each with one tool: two bulges of water around the Earth, a tide clock, spring and neap tides, and a toy tank that shows resonance. Whatever you move, the water on the staff moves with it. The staff uses a made-up scale.

- `src/data/tides.ts` holds all the words, the takeaways and the sources.
- `src/components/tides/Quay.astro` is the frame (the staff, the opening card, the benches). `Tool*.astro` is one tool each, with its picture, controls and a status line that is read out to screen readers.
- `src/scripts/tides/quay.ts` runs the staff and starts the tools. A tool calls `staff.set(bench, { level, range, text })` to say where its water stands. The staff shows the report of the bench in the middle of the screen. `model.ts` holds the maths (a 12.42 hour tide, 29.53 day month, the Sun at 0.46 of the Moon, a basin that is open at one end). `bulges.ts`, `clock.ts`, `spring.ts` and `basin.ts` are the tools.
- The tide clock starts with a high tide at 06:00 on day 1. That time is made up. Each day the highs move by 24 h 50 min minus 24 h, about 50 minutes.
- The tank toy uses the exact result for a basin that is open at one end and closed at the other: the closed end rises 1 / cos(k L) times as far as the mouth. Friction is made up (`FRICTION` in `model.ts`) so the peak is finite. The page calls it a toy tank.
- Without scripts the benches are plain text and still pictures. The staff and the play button need a script (`.needs-js`). With reduced motion the play button is hidden, and the staff does not animate.

## The primes page: how the cabinet works

The page is a cabinet of five drawers: the sieve (strike out), dots in rectangles, Euclid's trick (no last prime), a window of 100 numbers that slides up the number line (thinning out), and multiplying two primes against splitting the product (easy one way). Each drawer front is a heading. With a script it becomes a button that opens the drawer (the first one starts open). Inside is a cream tray with the words on the left and one tool on the right.

- `src/data/primes.ts` holds all the words, the takeaways and the sources.
- `src/components/primes/Cabinet.astro` is the frame. `Tool*.astro` is one tool each, with its controls and a status line that is read out to screen readers. Elements that a script builds later (the rectangles) are styled with `is:global` and a `.tool-rects` prefix, because Astro scoping only reaches elements that exist at build time.
- `src/scripts/primes/cabinet.ts` wraps each heading's content in a button (`aria-expanded`, `aria-controls`), opens and closes the trays, and starts the tools. `math.ts` holds the number work (prime test, factoring, sieve). `sieve.ts`, `rects.ts`, `euclid.ts`, `density.ts` and `lock.ts` are the tools.
- The sieve only accepts the smallest number that is not struck out, and stops after 7 because 11 times 11 is more than 100.
- The density drawer builds a sieve up to 1,000,000 in the browser (a few milliseconds) and counts primes from it. The log scale of the slider runs from 100 to 1,000,000.
- The last drawer makes two random primes and splits their product by trial division. Numbers stay below 10^14 so JavaScript numbers are exact. The row for 617 digits is a calculation, not a test.
- Without scripts every drawer is open and the page is plain text with a finished sieve and the 12 and 13 examples. Buttons that need a script carry `.needs-js`.

## The strings page: how the strings work

The page is a row of five strings, each stretched across the full width of the page on a dark wooden board. Above a string are the words, below it are the controls and a status line, and paper tags hold extra facts. The strings: a bridge you drag (shorter is higher), two strings in slow motion, tension and thickness, two strings at once (ratios and the sum of two vibrations), and six harmonics you mix into a sound.

- `src/data/strings.ts` holds all the words, the takeaways and the sources.
- `src/components/strings/Strings.astro` is the frame. `Lesson*.astro` is one string each, with its drawing, controls and status line. Labels that would be too small inside a drawing on a phone are plain HTML (`.cap`, `.tick-row`).
- `src/scripts/strings/` has one script per string (`length.ts`, `wave.ts`, `tight.ts`, `ratio.ts`, `build.ts`), `music.ts` (note names) and `strings.ts` (starts everything).
- Sound is made in the browser by `pluck()` in `src/scripts/sound.ts`: sine partials with a fade, no audio files. It plays after the first click or key press and follows the sound switch.
- The made-up numbers are the starting note (110 Hz for the whole string, `BASE_HZ` in `music.ts`) and the scale of the tension and thickness sliders. The frequency rule (1 / length, square root of tension, 1 / thickness) is the real one.
- The pictures use a slowed-down swing. With reduced motion the plucks and the play buttons do not animate: the strings flash instead, and the time slider stays.
- Without scripts every string is a still drawing and the words read in order. Buttons and sliders carry `.needs-js`.

## The seasons page: how the wall works

The page is a wall of four instruments under a night sky: the Earth on its orbit (not the distance), the length of the days through the year for any tilt, a 24 hour clock with daylight and night, and the noon shadow of a stick. Each instrument is a cream card with words on top and a dark dial below. On a wide screen the cards sit two by two.

- `src/data/seasons.ts` holds all the words, the places for the latitude buttons, the takeaways and the sources.
- `src/components/seasons/Observatory.astro` is the frame (the stars are a tiny SVG made with `rand.ts`). `Inst*.astro` is one instrument each, with its dial, controls and a status line that is read out to screen readers.
- `src/scripts/seasons/sun.ts` holds the maths: the Sun's declination as 23.44 degrees times sin(360/365 x (day minus 81)), the day length from latitude (sunrise when the middle of the Sun is 0.833 degrees under the horizon), the noon height 90 minus the distance between latitude and declination, and the Earth to Sun distance. It was checked against the Amsterdam day lengths (16 h 48 min and 7 h 40 min) and the Tromso midnight sun (a few days out). `orbit.ts`, `tilt.ts`, `day.ts` and `shadow.ts` are the instruments.
- The clock uses sun time, with noon at the top. Summer time and time zones are left out on purpose and the page says so.
- Without scripts every dial is a still drawing (Amsterdam on 21 June, the Earth at the June solstice). The sliders and buttons carry `.needs-js`.

## The Morse page: how the tape works

The page is a strip of paper tape coming out of a telegraph, on a dark desk. The tape has holes down both edges and a tear line between messages. Four messages, each with one tool: a key you hold (a short press is a dot, a long one a dash), a tree you walk (dot left, dash right), the most common letters having the shortest codes (sort the bars, shuffle the codes), and a player that sends a message with the right timing and a game that plays a word to copy by ear or by lamp.

- `src/data/morse.ts` holds all the words, the takeaways and the sources.
- `src/components/morse/Tape.astro` is the frame. `Tool*.astro` is one tool each.
- `src/scripts/morse/code.ts` holds the alphabet, the timing (dot 1 unit, dash 3, gap in a letter 1, between letters 3, between words 7) and the English letter frequencies. `key.ts`, `tree.ts`, `common.ts` and `play.ts` are the tools. The tree rows are built at build time from the alphabet.
- Sound comes from two new functions in `src/scripts/sound.ts`: `hold()` (a tone while the key is down) and `beeps()` (a whole message scheduled ahead, cut off by the function it returns).
- Speed: one word is PARIS plus the gap after it, 50 units, so one unit lasts 1.2 divided by the words per minute, in seconds.
- With reduced motion the lamp does not flash and the timeline does not move. The tools still work with the buttons, and the typed message still plays as sound.
- Without scripts the tape shows the finished examples (SOS, the whole tree, the bars sorted by how common each letter is) and no controls. Controls carry `.needs-js`.
- The English letter table is a standard one. The five largest values were checked in two places, and the page says so.

## The bridges page: how the crossing works

The page is a river crossing with four spans, one after another, with a column between each pair. Each span has its words on the left and a blueprint on the right (on top of each other on a phone). On the blueprints orange means pushing (compression) and light blue means pulling (tension). The spans: a plank that bends (top squeezed, bottom stretched), an arch and a cable (the same curve upside down), a square frame that folds unless it has a diagonal, and a two-rafter truss with a tie.

- `src/data/bridges.ts` holds all the words, the takeaways and the sources.
- `src/components/bridges/Crossing.astro` is the frame. `Tool*.astro` is one blueprint each, with controls and a status line that is read out to screen readers.
- `src/scripts/bridges/model.ts` holds the maths in relative units: the sag of a beam with a weight at any point (scaled so a weight of 1 in the middle of a plank of depth 1 gives 1, and stiffness goes with depth cubed), the sideways force of an arch or a cable (load x span / (8 x rise)), the racking of a frame, and the truss forces (rafter = weight / (2 sin angle), tie = weight / (2 tan angle)). `beam.ts`, `arch.ts`, `frame.ts` and `truss.ts` are the tools.
- No bridge is named as the longest. Only two main spans are quoted (Golden Gate 1,280 m, Akashi Kaikyo 1,991 m), because a newer bridge may have passed them.
- The numbers are relative and the page says they are not a design. Keep that note.
- Without scripts every blueprint is a still drawing and the controls are hidden (`.needs-js`).

## The clocks page: how the movement works

The page is a clock movement taken apart into four brass plates on a dark wooden case. On each plate the picture comes first and the words after it (on a wide screen the pictures swap sides). The plates: a pendulum (length, weight and the size of the swing), an escapement (30 teeth, one tooth per half swing), a clock face with three hands (the gear ratios 60 to 1 and 12 to 1), and a quartz crystal (32,768 Hz halved 15 times, with a drift slider).

- `src/data/clocks.ts` holds all the words, the takeaways and the sources.
- `src/components/clocks/Movement.astro` is the frame. `Tool*.astro` is one plate each, with controls and a status line that is read out to screen readers.
- `src/scripts/clocks/physics.ts` holds the maths: the period 2 x pi x the square root of (length / g) with the first correction for a wide swing, the length of the seconds pendulum (g / pi squared, about 0.994 m), the drift of a clock built for a 2 second swing, and the drift for a number of parts per million. `pendulum.ts`, `escapement.ts`, `gears.ts` and `quartz.ts` are the tools.
- No dates for the escapement are given, because the sources disagreed. Keep it that way unless a clock history reference can be read.
- With reduced motion the pendulum, the running escapement and the blinking lamp do not animate. They are replaced by a still picture and text, and the buttons that start them are hidden or change what they do.
- Without scripts every picture is still and the controls are hidden (`.needs-js`).

## The chance page: how the notebook works

The page is a lab notebook on squared paper with a red margin line and binder holes. Four pages, each with the words on the left (with sticky notes) and an experiment on the right: two dice (a bar for each total, with a mark at the exact odds), flipping coins (the share of heads on a log scale up to 10,000 flips, and how often the flip after a run of five of the same side matches the run), the shared birthday (the curve for 1 to 80 people, a room you can fill, and 1,000 rooms at once) and the three doors puzzle (play by hand, or let the computer play 1,000 games always staying or always switching).

- `src/data/chance.ts` holds all the words, the takeaways and the sources.
- `src/components/chance/Notebook.astro` is the frame. `Tool*.astro` is one experiment each, with controls and a status line that is read out to screen readers.
- `src/scripts/chance/stats.ts` holds the maths (the ways to make each total with two dice, the exact birthday chance with 365 equal days, day names) and the random helper `pick()`, which uses `Math.random`. `dice.ts`, `coins.ts`, `birthday.ts` and `doors.ts` are the experiments. The automatic door games use the fact that staying wins when the first pick is right and switching wins when it is wrong, which holds when the host always opens an empty door and always makes the offer.
- The page is about the maths of chance. It says it gives no advice about gambling. Keep that note.
- Without scripts the dice chart shows the exact odds, the coins and birthday charts are empty or fixed, and the doors are closed. Controls carry `.needs-js`.

## The water page: how the river works

The page is a river that runs down the left side of the page as a wavy blue ribbon, with an orange knob at each of four stops: where the water is (three bars, each a closer look at a small slice of the one before), air that cannot hold it (a box of air as 52 slots, one for each gram of water, that you cool), the mountain (air pushed over a mountain: cloud, rain and a dry far side), and a drop's trail (a drop moving between the sea, the air, rivers, soil, groundwater and ice).

- `src/data/water.ts` holds all the words, the shares of the world's water from the USGS, the takeaways and the sources.
- `src/components/water/River.astro` is the frame. `Tool*.astro` is one stop each.
- `src/scripts/water/air.ts` holds the air maths: the most vapour a cubic metre of air can hold (the Magnus formula, checked against the HyperPhysics table at 0, 10, 20 and 30 degrees), the dew point, and the air over a mountain (dry air cools 9.8 degrees a kilometre, cloudy air 6.5, and the air that comes down is dry). It is a simple model and says so. `journey.ts` holds the places of the drop game: the average stays are rough (sources disagree) and the chances of each move are made up. `where.ts`, `airtool.ts`, `mountain.ts` and `drop.ts` are the tools.
- The word that the hard rules forbid is not used on the page. The file `journey.ts` keeps its name only because renaming adds nothing.
- Without scripts the bars show the first step, the air is the 20 degree example, the mountain is 2 km high, and the table of places shows the rough times. Controls carry `.needs-js`.

## The bits page: how the dock works

The page is a dark board with eight switches fixed at the bottom of the screen (the dock). The switches set one shared byte, from 0 to 255. Four panels above read the same byte in four ways: as a number (place values 128 to 1), as a letter (ASCII), as a counter (add 1, take away 1, double, halve, with carry and wrap at 255) and as a colour (the byte is red, two sliders set green and blue). Without a script the dock is a picture of the byte 65 and each panel shows one example.

- `src/data/bits.ts` holds all the words, the takeaways and the sources.
- `src/components/bits/Machine.astro` is the frame. `Dock.astro` is the switches and `Panel*.astro` is one reading each.
- `src/scripts/bits/byte.ts` holds the shared byte. A panel calls `setByte(v)` to change it and `watch(fn)` to hear about changes. `dock.ts`, `number.ts`, `letter.ts`, `count.ts` and `colour.ts` are the panels. The letter panel uses plain ASCII (128 places), so bytes over 127 say "outside the table".

## The light page: how the beam works

The page is a dark control room with one beam of light fixed at the top of the screen: Earth on the left, a far dot on the right, a pulse between them and a clock. Four panels send the beam somewhere and the clock shows the true travel time: a pulse to the mirrors on the Moon and back, nine places from the Moon to Proxima Centauri (a table without a script), a talk with a rover on Mars where every message takes minutes, and a trip to Proxima Centauri at walking speed, jet speed, Voyager speed and light speed. The animation is sped up and squeezed, but the numbers are true.

- `src/data/light.ts` holds all the words, the takeaways and the sources.
- `src/lib/light.ts` holds the maths shared by the build and the browser: the speed of light, the light-year, the nine places and the time and distance formatting. Distances are typical values, because the planets move.
- `src/components/light/Signal.astro` is the frame and `Beam.astro` is the beam. `Panel*.astro` is one call each.
- `src/scripts/light/beam.ts` runs the beam. A panel calls `send({ name, km, kmS, legs, done })`. With reduced motion it jumps to the end. `moon.ts`, `ladder.ts`, `talk.ts` and `year.ts` are the panels.

## The maps page: how the globe and its copy work

The page has three panels. Each one shows a globe on the left (the truth) and a flat copy on the right, and a drop-down picks the projection of the copy. The drop-downs of all panels stay the same. Panel 1 stamps the same small circle at 30 places (Tissot's circles) and says how much bigger a circle looks at 30 and 60 degrees than on the equator. Panel 2 slides a patch with the area of Greenland north next to a patch with the area of Africa. Panel 3 draws the shortest route and the constant compass bearing route between two of ten cities. There are no coastlines: the pictures only show a grid and shapes made for the page, and the Earth is a ball of radius 6,371 km.

- `src/data/maps.ts` holds all the words, the takeaways and the sources.
- `src/lib/projections.ts` holds the maths: six projections (Mercator, plate carrée, cylindrical equal-area, sinusoidal, Mollweide and Equal Earth), circles on a ball, great circles and constant bearing routes, and the globe seen from space. `src/lib/maplayers.ts` turns that into the path data each panel draws. The page uses it at build time for the first picture and the scripts use it again in the browser.
- `src/components/maps/Atlas.astro` is the frame. `Twin.astro` is a globe and map pair, and `Panel*.astro` is one panel each.
- `src/scripts/maps/state.ts` holds the chosen projection. `draw.ts` puts new paths into a pair. `circles.ts`, `size.ts` and `route.ts` are the panels.

## The lock page: how the workshop works

The page is a dark workshop with four benches, from a wooden peg lock to a pin lock. Bench 1 is the wooden lock: a bolt with three holes, three loose pegs and three keys (one right, one with the prongs too far apart, one with a prong missing). Bench 2 pushes four keys into a pin lock, and each pin rides the cuts of the key. Bench 3 lets you set the five cuts of your own key and shows which pair of pins blocks the plug. Bench 4 counts possible keys from the number of pins and depths, with and without a limit on neighbouring cuts. The locks are toy models, the count says nothing about how safe a real lock is, and the page does not explain how to defeat a lock.

- `src/data/lock.ts` holds all the words, the takeaways and the sources.
- `src/lib/lock.ts` holds the maths shared by the build and the browser: where each pin sits for a key pushed in by some amount (a pair of pins splits at the shear line when its key pin top is on the line), the key shape, the springs, the wooden lock and the key count (checked against counting every key one by one).
- `src/components/lock/Workshop.astro` is the frame. `PinLock.astro` is the pin lock picture used by benches 2 and 3, and `Panel*.astro` is one bench each.
- `src/scripts/lock/pins.ts` redraws the pin lock. `wood.ts`, `insert.ts`, `cut.ts` and `count.ts` are the benches.

## The bread page: how the day with one loaf works

The page follows one loaf through a day in four stops, each headed by a time of day: 07:30 kneading (a slice of dough whose gluten net gets stronger and holds more gas), 09:00 the rise (dough in a jar, with a temperature and hours to move), 12:00 the oven (a loaf that grows as the gas warms, until the loaf sets at about 76 degrees) and 12:40 the crust (a slice whose crust browns as the surface gets hotter, while the crumb stays near 100 degrees). Without a script each stop shows a picture and a table. Every curve is a toy model with typical numbers, and the page says so.

- `src/data/bread.ts` holds all the words, the takeaways and the sources.
- `src/lib/bread.ts` holds the models (yeast speed against temperature, gluten strength against kneading time, the gas law, crust colour against temperature) and draws the pictures as SVG text, so the build and the browser draw the same thing.
- `src/components/bread/Kitchen.astro` is the frame and `Panel*.astro` is one stop each.
- `src/scripts/bread/` has one script per stop: `knead.ts`, `rise.ts`, `spring.ts` and `crust.ts`.

## The Königsberg page: how the town works

The page is one drawn river town with four pieces of land (A, B, C, D) and places for eleven bridges, shown in four panels. Panel 1 lets you walk the old seven bridges by pressing a land and then the bridges next to you. Panel 2 counts the bridges at each land (3, 3, 5 and 3) and shows that the counts add up to twice the number of bridges. Panel 3 lets you build and remove bridges and says whether a walk over every bridge exists (the town is shared with panel 4). Panel 4 finds such a walk from a start you choose and numbers the bridges in the order of the walk. The shapes of the bridges are pressable SVG shapes with a keyboard focus. The map is a simple drawing, not to scale, and the page does not say which bridges Kaliningrad has today, because the sources disagree.

- `src/data/konigsberg.ts` holds all the words, the takeaways and the sources.
- `src/lib/konigsberg.ts` holds the graph maths: the bridges and where they are drawn, the counts at each land, whether the bridges are joined up, the rule (0 or 2 odd lands) and a walk over every bridge (Hierholzer's method).
- `src/components/konigsberg/Walk.astro` is the frame, `Map.astro` is the town and `Panel*.astro` is one panel each.
- `src/scripts/konigsberg/` has `map.ts` (helpers that make SVG shapes pressable), `build.ts` (the shared town) and one script per panel: `try.ts`, `count.ts`, `build.ts` and `route.ts`.

## The sky page: how the windows work

The page is a dusk blue room with four windows, each an arch of sky with one thing to move. Window 1 slides through the colours (400 to 700 nm) and says how many times more strongly air scatters each colour than red light (one over the wavelength to the fourth power, computed). Window 2 slides the sun from overhead to the horizon and shows the colour of the sun and of the sky overhead, with a toy model of three colours and one layer of air (air mass is one over the sine of the height, capped at 38). Window 3 switches three effects on one at a time (short waves scatter more, the sun gives less violet, the eye notices violet less) and shows how the light is shared between four colour bands. It only counts brightness and says so. Window 4 slides the size of a particle from a gas molecule to a cloud drop and shows the colour it scatters, with a toy curve between blue and white. Without a script each window shows a picture and a table.

- `src/data/sky.ts` holds all the words, the takeaways and the sources.
- `src/lib/sky.ts` holds the models: the colour of a wavelength, scattering against red, the optical depth of the air, the sunlight (a blackbody at 5772 K), the eye curve and the particle size curve.
- `src/components/sky/Windows.astro` is the frame and `Panel*.astro` is one window each.
- `src/scripts/sky/` has one script per window: `waves.ts`, `sun.ts`, `violet.ts` and `cloud.ts`.

## The rhythm page: how the drum machine works

The page is a dark drum machine with four boards, and nothing plays until you press play (the sound can be switched off). Board 1 is a steady beat with a tempo (40 to 200 BPM) and a time signature, and the first beat of each bar sounds different. Board 2 is a grid of 16 steps with presets. Board 3 spreads a number of hits as evenly as possible over a number of steps (Toussaint's Euclidean rhythms) on a ring and names the ones that have names. Board 4 plays two evenly spaced beats at once, such as 3 against 2, on two rings. Only one board plays at a time. The lit step is shown with an outline, not a flash. Without a script each board shows its patterns as rows of x and dots.

- `src/data/rhythm.ts` holds all the words, the takeaways and the sources.
- `src/lib/rhythm.ts` holds the maths: seconds per beat, the evenly spread pattern, the named rhythms, the points of a ring and the least common multiple.
- `src/components/rhythm/Stage.astro` is the frame and `Panel*.astro` is one board each.
- `src/scripts/rhythm/clock.ts` is the small looping clock that plays the hits (one loop at a time). `beat.ts`, `grid.ts`, `euclid.ts` and `poly.ts` are the boards.

## The cannon page: how the mountain works

The page is about Newton's cannonball: a cannon on a very high mountain fires a ball sideways over a round planet with no air. Panel 1 draws the path for a planet (Earth, the Moon, Mars or Jupiter), a mountain height and a speed, and says whether the ball falls back (and where), goes round in a circle or an oval (with the closest and farthest height and the time for one lap) or escapes. A button moves the ball along the path. Panel 2 shows that in one second the ball falls about 4.9 metres while the ground curves away by the same amount at about 7.9 km a second. Panel 3 gives the speed and lap time of a circular orbit at four heights on Earth. The shots are worked out by stepping the motion in small time steps (velocity Verlet) and the class of the shot (falls, orbit, escape) comes from the energy and the closest point. Without a script each panel shows one picture and a table.

- `src/data/cannon.ts` holds all the words, the takeaways and the sources.
- `src/lib/orbit.ts` holds the maths: the four planets, circular and escape speed, the stepped shot, the curve of the ground and the picture of a shot as SVG text, so the build and the browser draw the same thing.
- `src/components/cannon/Range.astro` is the frame and `Panel*.astro` is one panel each.
- `src/scripts/cannon/` has one script per panel: `fire.ts`, `second.ts` and `heights.ts`.

## The cipher page: how the wheel works

The page is a dark writing desk with a cipher wheel and four tries. Try 1 is a wheel of two rings of letters: type a message, turn the inner ring by a number of places and read the result (it also decodes, and has a button for a shift of 13). Try 2 breaks a shifted message by counting letters: a bar chart of the letter counts is drawn against the usual English pattern, you turn a guess until the two line up, or let the computer pick the shift that fits English best. Try 3 counts the keys of a shift cipher (25) and of a cipher where every letter has its own partner (26 factorial, about 4 times 10 to the power of 26) and shows how long trying them would take at a made up speed. Try 4 uses a keyword (Vigenère) and shows how the letter counts flatten. These are toy ciphers and the page says they are not safe to use. Without a script each panel shows a worked example.

- `src/data/cipher.ts` holds all the words, the takeaways and the sources.
- `src/lib/cipher.ts` holds the maths: the shift, the keyword cipher, letter counts, the English table, the best shift and the bar charts as HTML text, so the build and the browser draw the same thing.
- `src/components/cipher/Wheel.astro` is the frame and `Panel*.astro` is one try each.
- `src/scripts/cipher/` has one script per try: `wheel.ts`, `break.ts`, `keys.ts` and `keyword.ts`.

## The leaves page: how the leaf works

The page has three panels about the colours of a leaf. Panel 1 is a mixer: three sliders for green chlorophyll, yellow and orange carotenoids and red anthocyanins, and a leaf that takes the colour left over when each pigment soaks up its colours of light. Panel 2 is a strip of paper (paper chromatography) where a summer or an autumn leaf is pulled apart as the liquid climbs: carotene travels farthest, then xanthophyll, then chlorophyll a, then chlorophyll b. Panel 3 slides through the weeks of autumn, with sunny days and cool nights or dull weather, and a hard frost in week 4 that stops any more red being made. All of it is a toy model of rules of thumb and the page says so. Without a script each panel shows a table.

- `src/data/leaves.ts` holds all the words, the takeaways and the sources.
- `src/lib/leaves.ts` holds the models: the leaf colour from the three pigments, the season and the bands of the paper strip.
- `src/components/leaves/Turn.astro` is the frame and `Panel*.astro` is one panel each.
- `src/scripts/leaves/` has one script per panel: `mix.ts`, `paper.ts` and `season.ts`.

## The bee page: how the hive works

The page is a dark honey room with four looks into a hive, each with the comb (a bee dancing on an upright comb, where straight up means the direction of the sun) next to a map of the garden from above (the hive in the middle, the sun at the edge, the flowers). Look 1 reads a dance: the angle of the waggle run and its length give the direction and distance of the flowers. Look 2 goes the other way: press the map or move the sliders and the comb shows the dance. Look 3 slides the sun through the day with the flowers fixed, and the angle of the dance changes. Look 4 shows noise: each run is off by up to about 15 degrees and 15 per cent, and the average of more runs lands closer, with the typical error over many tries worked out by a seeded simulation. The distance scale is a rule of thumb of one kilometre a second and the page says so. The sun is a toy (15 degrees an hour, south at noon).

- `src/data/bees.ts` holds all the words, the takeaways and the sources.
- `src/lib/bees.ts` holds the maths: the map points, the angle of the dance, the sun, the noisy runs, the typical error, and the comb and garden as SVG text.
- `src/components/bees/Hive.astro` is the frame, `Pair.astro` is the comb and the map, and `Panel*.astro` is one look each.
- `src/scripts/bees/` has `draw.ts` (redraws a pair) and one script per look: `read.ts`, `send.ts`, `sun.ts` and `noise.ts`.

## The thermostat page: how the strip charts work

The page shows four strip charts, like the paper strips of a chart recorder: a room over one day (24 hours, one step a minute) with a thermostat that switches a heater on and off. The grey blue band is the gap between switching on and switching off, the dashed line is the set temperature, the green dotted line is the outside temperature, the orange marks show when the heater is on and the red line is the room temperature. Strip 1 changes the temperature you want and the outside temperature (the loop). Strip 2 changes the gap (hysteresis). Strip 3 changes how fast the room loses heat (the walls). Strip 4 gives the heater a lag so the room overshoots. The room, the heater power (3 degrees an hour) and the leak numbers are a toy model and the page says so. Without a script each panel shows one chart.

- `src/data/thermostat.ts` holds all the words, the takeaways and the sources.
- `src/lib/thermostat.ts` holds the model (`simulate`) and the chart as SVG text, so the build and the browser draw the same thing.
- `src/components/thermostat/Room.astro` is the frame and `Panel*.astro` is one strip each.
- `src/scripts/thermostat/strip.ts` redraws a strip when a slider moves, and `thermostat.ts` sets up the four strips and the sentences they say.

## The growth page: how the ledger works

The page is about compound growth, with made up coins and a clear note that nothing on it is money advice. Page 1 draws simple growth (a straight line) against compound growth (a curve) for a rate and a number of years. Page 2 compares the rule of 72 with the exact doubling time. Page 3 shows what coins can buy once prices rise (the exact form of the Fisher equation). Page 4 shows what happens when growth is added once a year, monthly, daily or all the time. The charts are drawn as SVG text from `src/lib/growth.ts`, so the build and the browser draw the same thing. Without a script each panel shows one chart or table.

- `src/data/growth.ts` holds all the words, the takeaways and the sources.
- `src/lib/growth.ts` holds the sums and the line chart.
- `src/components/growth/Ledger.astro` is the frame and `Panel*.astro` is one page each.
- `src/scripts/growth/growth.ts` starts all four panels.

## The leap year page: how the almanac works

The page has four almanac pages about why the calendar needs leap years. Page 1 runs a calendar with no leap days and shows the spring equinox slipping later (a quarter of a day a year). Page 2 runs the Julian rule (a leap day every four years, an average year of 365.25 days) and shows the equinox slipping earlier, about 10 days after about 1,300 years. Page 3 checks any year against the Julian rule and the Gregorian rule and counts the 400 year cycle (365.2425 days). Page 4 draws the month pages of October 1582 and September 1752 with the skipped days left out, so the weekdays stay true (Thursday 4 October is followed by Friday 15 October, and Wednesday 2 September by Thursday 14 September). The sums are year length differences times years, and the model uses the average year. The page gives no date for the Netherlands because the sources did not agree. Without a script each page shows one chart or table.

- `src/data/leap.ts` holds all the words, the takeaways and the sources.
- `src/lib/calendar.ts` holds the maths: the three year lengths, the leap rules, the shift of the equinox, the drift chart and the month pages as HTML text.
- `src/components/leap/Almanac.astro` is the frame and `Panel*.astro` is one page each.
- `src/scripts/leap/leap.ts` starts all four pages.

## The tree ring page: how the four cuts work

The page is a stump cut four ways. Cut 1 grows a stump year by year from a seeded made-up climate and shows that a wide ring is a good year and a narrow ring a poor one. Cut 2 asks the reader to count the rings of a stump and checks the count. Cut 3 slides the ring pattern of a beam along a long record and shows the correlation r at every start year, with a button that finds the best match (cross dating). Cut 4 chains overlapping samples (a living tree, a fallen tree, beams) so the record reaches further back. The climate, the beams and the matches are a toy model: the weather is a seeded random series, not real data, and the page says so. The real facts (earlywood and latewood, cross dating, bristlecone pines of about 4,765 years, records of about 8,500 years) come from the sources. Without a script each cut shows one drawing or table.

- `src/data/rings.ts` holds all the words, the takeaways and the sources.
- `src/lib/rings.ts` holds the seeded climate, the ring widths, the stump and chart drawings as SVG text, the correlation and the best-fit search.
- `src/components/rings/Stump.astro` is the frame and `Panel*.astro` is one cut each.
- `src/scripts/rings/rings.ts` starts all four cuts.

## The loudness page: how the four meters work

The page is a bench with a sound level meter. Meter 1 is a ruler from 0 to 140 decibels with real examples, and shows that every 10 dB is ten times the sound intensity (60 dB is a million times 0 dB). Meter 2 adds two sounds (two equal sounds add 3 dB, not double). Meter 3 moves away from a sound source and shows the level drop by 6 dB each time the distance doubles (free field, a toy model). Meter 4 shows how long a level can be listened to with the NIOSH rule (3 dB halves the time, 85 dB for 8 hours) and the OSHA rule (5 dB halves the time, 90 dB for 8 hours). The page is not medical advice and says so. Without a script each meter shows one table or picture.

- `src/data/loud.ts` holds all the words, the takeaways and the sources.
- `src/lib/decibel.ts` holds the decibel maths, the exposure rules and the example sounds.
- `src/components/loud/` is the meter frame, one meter and `Panel*.astro` for each of the four.
- `src/scripts/loud/loud.ts` starts all four meters.

## The Moon page: how the four stations work

The page is a dark room with a lamp and four stations. Station 1 moves the Moon round the Earth with a days slider, and shows a top view of the orbit next to the Moon as seen from the northern hemisphere, with the lit fraction and the phase name (the shape is the lit half seen at an angle, never the shadow of the Earth). Station 2 shows when each of the eight phases rises and sets in a toy sky (Sun up 06:00 to 18:00, the Moon rising about 50 minutes later each day). Station 3 keeps the stars fixed and shows why the phases repeat every 29.53 days while one lap against the stars takes 27.32 days. Station 4 is a side view of a made up year of 13 new moons and 13 full moons, with the 5.145 degree tilt, and counts how many bring an eclipse. The eclipse limits (1.5 and 0.9 degrees), the year and its start angle are made up, and the page says so. Without a script each station shows one picture or table.

- `src/data/moon.ts` holds all the words, the takeaways and the sources.
- `src/lib/moon.ts` holds the maths (elongation, lit fraction, rise hour, the tilt and the eclipse limits) and the drawings as SVG text.
- `src/components/moon/Room.astro` is the frame and `Panel*.astro` is one station each.
- `src/scripts/moon/moon.ts` starts all four stations.

## The search engine page: how the four drawers work

The page is a card room with four drawers on a made up web of eight small garden club pages. Drawer 1 runs a crawl one page at a time (a queue, breadth first) and shows that a page no other page links to is never found. Drawer 2 is the index: for every word the pages that contain it, with a search box that keeps only the pages on every card. Drawer 3 orders the matches by the share of the page made of the query words, with a switch that weighs rare words more (tf idf, with the log of pages over pages with the word, so a word on every page counts for nothing). Drawer 4 runs PageRank by rounds with a damping factor of 0.85 and lets the reader add one link. The web, the texts and every score are made up, and the page says so. Without a script each drawer shows one picture or table.

- `src/data/search.ts` holds all the words, the takeaways and the sources.
- `src/lib/search.ts` holds the pages and links, the index, the crawl, the scores, PageRank and the drawing of the web as SVG text.
- `src/components/search/Cards.astro` is the frame and `Panel*.astro` is one drawer each.
- `src/scripts/search/search.ts` starts all four drawers.

## The Nim page: how the table works

The page is a table with rows of matchsticks and four things to try. Try 1 plays the classic game (heaps of 1, 3, 5 and 7, last stick wins) against a machine that plays at random or perfectly, with the choice of who starts. Try 2 shows the heaps in binary with the nim-sum (XOR). Try 3 asks for the winning move in seeded positions and checks it. Try 4 plays the version where the last stick loses. The strategy in `src/lib/nim.ts` was checked by computer against every position of up to four heaps of at most five sticks in both versions. Without a script the sticks are a picture and the binary table is shown.

- `src/data/nim.ts` holds all the words, the takeaways and the sources.
- `src/lib/nim.ts` holds the nim-sum, the winning moves for both versions and the practice positions.
- `src/components/nim/Table.astro` is the frame, `Sticks.astro` draws the heaps and `Panel*.astro` is one try each.
- `src/scripts/nim/nim.ts` starts all four tries.

## The earthquake page: how the four strips work

The page is a dark wall of seismograph strips and a map table. Strip 1 draws a seismogram for a station at a chosen distance, with the P wave and the S wave arriving. The wave speeds are a toy (6.0 and 24/7 km/s) that gives the rule of thumb of 8 km for every second between the two. Strip 2 gives the gap at three stations on a map and lets the reader set three circles; when the radii are within 15 km of the true distances the epicentre shows up. Strip 3 is the magnitude scale (each whole number is 10 times the wave height and 10 to the power 1.5 times the energy). Strip 4 draws a cut through the Earth and the zones where P and S waves arrive (S waves stop beyond 103 degrees, the P wave shadow zone is 103 to 142 degrees). The map, the stations and the speeds are a toy model and the page says so. Without a script each strip shows one picture or table.

- `src/data/quake.ts` holds all the words, the takeaways and the sources.
- `src/lib/quake.ts` holds the wave maths, the stations and quakes, and the seismogram, map and Earth drawings as SVG text.
- `src/components/quake/Wall.astro` is the frame and `Panel*.astro` is one strip each.
- `src/scripts/quake/quake.ts` starts all four strips.

## The file compression page: how the four packs work

The page is a dark packing table with four things to try, each a small toy version of an idea in a zip file. Pack 1 turns a row of 32 dots into runs (1 bit a dot plain, 1 bit plus 6 bits a run) and shows that a checker row gets longer. Pack 2 replaces repeated text with pointers back (a letter costs 9 bits, a pointer 13), which is the LZ77 idea. Pack 3 builds Huffman codes for the letters of a text and counts the table that must be stored too (12 bits a letter). Pack 4 compares the ideas on four texts, including random letters that do not shrink, and counts the messages of 10 bits against the shorter ones (1,024 against 1,023). All sizes are counted by `src/lib/shrink.ts`, so the page shows exactly what the toy gives. Without a script each pack shows one table.

- `src/data/shrink.ts` holds all the words, the takeaways and the sources.
- `src/lib/shrink.ts` holds the runs, the repeats, the Huffman codes, the sample texts and the bit counts.
- `src/components/shrink/Bench.astro` is the frame and `Panel*.astro` is one pack each.
- `src/scripts/shrink/shrink.ts` starts all four packs.

## The eye page: how the four tests work

The page is a dark room with four tests of your own eyes. Test 1 is the blind spot: a cross and a dot, with the dot placed at the angle of about 15 degrees for a chosen distance from the screen (distance times the tangent of 15 degrees, with a CSS pixel taken as 1/96 inch). Test 2 is the pupil: a toy that moves it from 8 mm to 2 mm in a straight line with brightness, and shows that the light that gets in goes with the area. Test 3 is an afterimage that the reader makes with their own eyes: stare at a colour patch and look at a blank one (the ghost colour is the opponent colour). Test 4 is the side of vision: a letter whose readable size grows with the angle from the cross (a toy, with 33 pixels for a degree at about 50 cm). The page is not an eye test and not medical advice, and says so. Without a script each test shows one picture.

- `src/data/eye.ts` holds all the words, the takeaways and the sources.
- `src/lib/eye.ts` holds the blind spot geometry, the pupil toy, the afterimage colours and the letter size rule.
- `src/components/eye/Room.astro` is the frame and `Panel*.astro` is one test each.
- `src/scripts/eye/eye.ts` starts all four tests.

## The languages page: how the four cards work

The page is a light paper desk of word cards with four things to try. Card 1 shows twelve basic words in English, Dutch, German, French and Spanish, with bars for how alike each word is to the English one (spelling, counted as edit distance divided by the longer word). Card 2 builds a family tree from those differences by joining the two closest groups again and again (average distance, UPGMA) and draws it sideways step by step. Card 3 applies Grimm's law to the first sound of a Latin word (p to f, t to th, c as k to h) and shows the real English, Dutch and German words. Card 4 is a small quiz of Dutch words that English borrowed (about 1 per cent of English words). Spelling is a toy for how alike languages are, and the page says so. Without a script each card shows one table, and the tree and the quiz answers are shown.

- `src/data/tongues.ts` holds all the words, the takeaways and the sources.
- `src/lib/tongues.ts` holds the word cards, the similarity, the tree joins and drawing, the sound shifts and the loanwords.
- `src/components/tongues/Desk.astro` is the frame and `Panel*.astro` is one card each.
- `src/scripts/tongues/tongues.ts` starts all four cards.

## The solar system page: how the four stops work

The page is a long dark road from the Sun with four stops. Stop 1 shrinks the Sun to a pea, an apple or a beach ball and lists the distance and width of every planet in the model (everything is scaled by the same number, so it is exact). Stop 2 is a strip with the planets to scale for an apple Sun and a slider that walks along it (1.4 m a second). Stop 3 is a guessing game for the distance of a planet. Stop 4 gives the trip time from the Sun at the speed of walking, a car, a jet, Voyager 1 (17 km/s) and light. The distances are the mean values from NASA and JPL sources, and Voyager 1 is put at about 160 astronomical units (2025). Without a script each stop shows one table.

- `src/data/scale.ts` holds all the words, the takeaways and the sources.
- `src/lib/scale.ts` holds the planets, the scale model maths, the trip times and the formatting of lengths and times.
- `src/components/scale/Road.astro` is the frame and `Panel*.astro` is one stop each.
- `src/scripts/scale/scale.ts` starts all four stops.

## The sound page: how the four screens work

The page is a dark bench with a scope screen and four things to try, with play buttons that use the shared sound helpers (`src/scripts/sound.ts`, with the sound switch). Screen 1 draws one sine wave for a chosen frequency over a hundredth of a second, names the nearest note and holds the tone while the button is down. Screen 2 adds eight harmonics with sliders (presets for sine, square, sawtooth and triangle) and draws the sum. Screen 3 compares toy recipes for a flute, a clarinet, a violin and an organ at the same pitch. Screen 4 draws two close notes added together (the fast wiggle is drawn slowly, the beat envelope is true to time) and plays both. The instrument recipes are toys, and the page says so. Without a script each screen shows one picture.

- `src/data/scope.ts` holds all the words, the takeaways and the sources.
- `src/lib/wave.ts` holds the wave sums, the note names, the recipes and the scope drawings as SVG text.
- `src/components/scope/Screen.astro` is the frame and `Panel*.astro` is one screen each.
- `src/scripts/scope/scope.ts` starts all four screens.

## The aqueduct page: how the four hills work

The page is a dark hillside with four things to try. Hill 1 draws a channel from a spring to a town and works out the fall as the slope (cm per km) times the length (km), with the Nîmes values (34 cm/km over 50 km, 17 m) as the start. Hill 2 draws a siphon and gives the pressure at the bottom (0.0981 bar for each metre of depth) and the head the far tank must lose. Hill 3 is a quiz of four pieces of land (follow the slope, tunnel, arches, siphon), with the reason for each choice. Hill 4 is a guessing game for the share of Rome's water line on arches (about 48 of about 500 km). The fall is drawn much bigger than life, and the page says so. Without a script each hill shows one picture.

- `src/data/aqueduct.ts` holds all the words, the takeaways and the sources.
- `src/lib/aqueduct.ts` holds the fall and pressure maths, the four pieces of land and the drawings as SVG text.
- `src/components/aqueduct/Channel.astro` is the frame and `Panel*.astro` is one hill each.
- `src/scripts/aqueduct/aqueduct.ts` starts all four hills.

## The time zone page: how the four maps work

The page is a dark navy room with a flat map of the world in four versions. Map 1 moves the Sun over the map with a UTC slider: the daylight band is 180 degrees wide around the point where the Sun is highest (15 degrees an hour), and the numbers under the map are the clock hour of each hourly zone. Map 2 gives the clocks of eight cities for a chosen time in Amsterdam (winter offsets, with the day shown). Map 3 shows how many minutes each city's clock is ahead of or behind its Sun (offset minus longitude divided by 15), with a switch for summer time in Europe and the US. Map 4 flies across zones and works out the clock at the other end. The offsets are standard winter time and the city longitudes are general knowledge. Without a script each map shows one picture or table.

- `src/data/zones.ts` holds all the words, the takeaways and the sources.
- `src/lib/zones.ts` holds the cities, the clock sums, the flights and the map drawing as SVG text.
- `src/components/zones/Map.astro` is the frame and `Panel*.astro` is one map each.
- `src/scripts/zones/zones.ts` starts all four maps.

## The loan page: how the five lines work

The page is a dark ledger with five things to try on a made up loan (a fixed yearly rate, one payment a month, no fees and no taxes, amounts in euros). Line 1 works out the level payment from the amount, the yearly rate and the years, and the total interest. Line 2 draws every payment of a loan of 100,000 at 5 per cent over 25 years as interest under repayment, with a month slider and the month where repayment passes interest. Line 3 compares terms of 10 to 30 years. Line 4 adds an extra amount each month (the page's own sum) and shows months and interest saved. Line 5 compares a level (annuity) payment with a falling (linear) one. The sums match the examples in the sources (a level payment of 2,387 and a linear payment from 3,056 to 1,394 for 500,000 at 4 per cent over 30 years, and the crossover in month 223). The page explains maths and is not financial advice. Without a script each line shows one picture or table.

- `src/data/loan.ts` holds all the words, the takeaways and the sources.
- `src/lib/loan.ts` holds the payment and schedule maths and the two charts as SVG text.
- `src/components/loan/Ledger.astro` is the frame and `Panel*.astro` is one line each.
- `src/scripts/loan/loan.ts` starts all five lines.

## The volcano page: how the four vents work

The page is a dark ash room with a cone and four things to try. Vent 1 sets the silica (45 to 75 per cent) and the dissolved gas of a magma and shows an eruption: the rock type (basalt below 52, rhyolite from 69), a toy temperature and a rough viscosity, and a toy score that turns stickiness and gas into a quiet flow, a fountain or an explosion, drawn as lava or an ash column. Vent 2 works out the pressure from the weight of rock (2,500 kg for every cubic metre) and how much a gas bubble grows on its way up (in proportion to the drop in pressure, constant temperature). Vent 3 draws four plate settings and says how magma is made in each. Vent 4 shows the VEI scale, each step about ten times the one before, with Mount St. Helens (1980) at 5. The scores are toys, and the page says so. Without a script each vent shows one picture.

- `src/data/volcano.ts` holds all the words, the takeaways and the sources.
- `src/lib/volcano.ts` holds the magma maths, the toy score, the pressure and growth sums, and the drawings as SVG text.
- `src/components/volcano/Cone.astro` is the frame and `Panel*.astro` is one vent each.
- `src/scripts/volcano/volcano.ts` starts all four vents.

## The battery page: how the four benches work

The page is a dark bench with four things to try. Bench 1 stacks Volta's pile of zinc discs, cards and copper discs, with a toy of 1.1 volts for each pair (the voltage of a zinc and copper cell). Bench 2 goes through the five steps of a Daniell cell and lights up the part that is working (zinc gives up electrons, they go round the wire, copper takes them up, ions finish the circuit). Bench 3 wires four toy cells of 1.5 V and 2,000 mAh in series, two by two or in parallel and shows the voltage, the capacity and the energy (volts times amp hours, the same in each layout). Bench 4 divides the energy by the power of a device to give hours, and says that real batteries give less when drained fast. The cell values are made up, and the page explains how batteries work and gives no advice on using or charging them. Without a script each bench shows one picture.

- `src/data/cell.ts` holds all the words, the takeaways and the sources.
- `src/lib/battery.ts` holds the pile, the cell steps, the layouts, the run time sum and the drawings as SVG text.
- `src/components/cell/Bench.astro` is the frame and `Panel*.astro` is one bench each.
- `src/scripts/cell/cell.ts` starts all four benches.

## The heart page: how the four beats work

The page is a dark room with a flat drawing of the heart and four things to try. Beat 1 goes through the eight steps of the blood's trip (body, right atrium, right ventricle, lungs, left atrium, left ventricle, aorta, body) with a drop that is blue before the lungs and red after. Beat 2 multiplies beats a minute by millilitres a beat to give litres a minute, and beats and litres in a day. Beat 3 multiplies a resting rate by an age to give the beats of a life. Beat 4 shows the four valves open or shut in the two halves of a beat. All sums are plain arithmetic and the page says it is not medical advice and gives no targets. Without a script each beat shows one picture.

- `src/data/heart.ts` holds all the words, the takeaways and the sources.
- `src/lib/heart.ts` holds the route, the sums and the drawings as SVG text.
- `src/components/heart/Pump.astro` is the frame and `Panel*.astro` is one beat each.
- `src/scripts/heart/heart.ts` starts all four beats.

## The rainbow page: how the four drops work

The page is a dark rain room with four things to try. Drop 1 sends a ray through a round drop (entry, one reflection, exit) and plots the total turn against where the ray hits, with the smallest turn of about 138 degrees marked (180 minus 138 gives the bow at about 42 degrees). Drop 2 uses a fitted formula for the refractive index of water (about 1.330 for red, 1.343 for violet) to give each colour its own bow angle (red 42.5, violet 40.6). Drop 3 draws the sky for a Sun at a chosen height, with the bow as a circle round the point opposite the Sun, and says when the whole bow is below the horizon (the page's own geometry). Drop 4 switches between one and two bounces, with the second bow at about 51 degrees and the colours reversed. The angles come from Snell's law, worked out in `src/lib/rainbow.ts`, and agree with the sources. Without a script each drop shows one picture.

- `src/data/bow.ts` holds all the words, the takeaways and the sources.
- `src/lib/rainbow.ts` holds the optics maths and the drawings of the drop, the curve and the sky as SVG text.
- `src/components/bow/Shower.astro` is the frame and `Panel*.astro` is one drop each.
- `src/scripts/bow/bow.ts` starts all four drops.

## The camera page: how the four shots work

The page is a dark room with four things to try. Shot 1 is a pinhole: the brightness goes with the area of the hole and the blur is the width of the hole plus the spreading of light at a small hole (2.44 times the wavelength times the box depth over the hole width), so there is a best size (about 0.37 mm in a box 10 cm deep, the page's own simple optics). Shot 2 is the f-number series 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, each full step halving the light, with blurred lights that grow with a wider opening. Shot 3 sets aperture, shutter time and ISO against a toy scene that needs f/4, 1/250 s and ISO 100, and shows the picture too bright or too dark in stops, a moving ball smeared by the shutter and grain from a high ISO. Shot 4 shows a face with 2, 4, 8 or 16 squares a side and the size of a 12 megapixel picture kept as three bytes a pixel (36 megabytes). The toy scene is made up. Without a script each shot shows one picture.

- `src/data/camera.ts` holds all the words, the takeaways and the sources.
- `src/lib/camera.ts` holds the pinhole, f-number, exposure and pixel maths and the drawings as SVG text.
- `src/components/camera/Darkroom.astro` is the frame and `Panel*.astro` is one shot each.
- `src/scripts/camera/camera.ts` starts all four shots.

## The printing press page: how the four benches work

The page is a dark printer's workshop with four things to try. Bench 1 goes through seven steps (steel punch, matrix, cast type, set type, ink, press, lift the page) with a picture for each, using the usual punch and matrix account and noting that it is debated. Bench 2 shows a line of type as it stands in the frame (mirrored and running right to left) and as it prints, and counts the pieces of type of each letter. Bench 3 compares copying a book by hand (7 pages a day, from a source) with setting type once (1,000 letters an hour, from a source) and printing copies, using made up page size, press speed and working day. Bench 4 is a guessing game for three numbers on a scale that rises ten times each step: towns with a press by 1500 (282), different editions before 1501 (about 30,000) and surviving copies (about 550,000). Without a script each bench shows one picture or table.

- `src/data/press.ts` holds all the words, the takeaways and the sources.
- `src/lib/press.ts` holds the steps, the letter counts, the time sums, the numbers and the drawings as SVG text.
- `src/components/press/Workshop.astro` is the frame and `Panel*.astro` is one bench each.
- `src/scripts/press/press.ts` starts all four benches.

## The Dutch version and other languages

The radiation page also exists in Dutch, at `/nl/radiotherapie/`. The English page stays the default, and each page links to the other.

- All the words of the page sit in two files with the same shape: `src/data/radiation/en.ts` and `nl.ts`. TypeScript (`npm run check`) fails if a line is missing in one of them. Lines with `{name}` in them are templates, and a pair like `[one, many]` is picked by the count (`src/lib/text.ts`).
- The scripts hold no sentences. `Zoom.astro` puts the words they need on the root element as JSON (`data-ui`), in the language of the page, and `src/scripts/radiation/ui.ts` reads them. So the English page never downloads the Dutch words.
- The frame around a topic (header, footer, "Key takeaways", "Sources", the skip link) is in `src/lib/siteText.ts`. `TopicLayout` and `BaseLayout` take a `lang` prop that sets `<html lang>`, the words around the page, and the `hreflang` links for search engines.
- The home page and the other topics are English only. So the Dutch page has no "next topic" card, and its "all topics" links say "(Engels)".
- For now the home page card for this topic leads to the Dutch page. It shows the Dutch title and text, with a small "NL" mark, and it still sits under "Medicine" in the category filter. The "next topic" card at the end of the topic before it does the same. This is one line in `src/data/topics.ts`: `hubLanguage: 'nl'`. Remove it and both cards lead to the English page again.
- Dutch uses a decimal comma in the size at the top (2,5 m). The Dutch text follows the school project where it can (afweersysteem, uitzaaiing, bronhouders, zaadjes). Facts that the project got wrong were corrected in both languages.
- To translate another topic: add `translations: { nl: { slug, title, hook, category } }` to its entry in `src/data/topics.ts`, put the page in `src/pages/nl/<slug>/index.astro` with `lang="nl"` on `TopicLayout`, and keep the same ids, numbers and links in both languages. Draft topics take their translations down with them in `npm run build`.

## Draft and live

- `status: 'draft'` topics show in `npm run dev` with a small "Draft" label.
- `status: 'live'` topics show everywhere.
- In `npm run build`, the pages of draft topics are deleted from the output, so unfinished work never goes online.

## The tic-tac-toe page: how the four slates work

The page is a dark green school slate with chalk and four things to try. Slate 1 plays the machine, which looks at every continuation (minimax) and picks at random among equally good moves, so it never errs, with a score of your games on the page. Slate 2 picks the first move of cross and marks every reply of the nought as a draw or a loss, from the computed values. Slate 3 shows how many of the 255,168 games end on each move (5 to 9), and has a button that makes the browser play out every game again and compare. Slate 4 asks for the best move in five positions and says whether a move wins, draws or loses. Without a script each slate shows one board or table.

- `src/data/ttt.ts` holds all the words, the takeaways and the sources.
- `src/lib/ttt.ts` holds the rules, the minimax values, the counts (positions, games, symmetry classes) and the practice positions. The counts match the published figures (5,478 positions, 255,168 games, 765 up to turning and mirroring).
- `src/lib/tttview.ts` makes the board as HTML text, used at build time and in the browser. Pieces and marks always carry words as well as colour.
- `src/components/ttt/Slate.astro` is the frame and `Panel*.astro` is one slate each.
- `src/scripts/ttt/ttt.ts` starts all four slates.

## The GPS page: how the four channels work

The page is a dark ground station console with four modules and a toy map screen in each. Channel 1 draws a ring around one, two or three satellites from the distances to a point you move, and marks where the rings cross. Channel 2 gives the phone clock a secret error (23 toy units), so every ring is too big, and the reader slides a fix until the three rings meet. The misfit is found by a small least squares search. Channel 3 slides the angle between two satellites (10 to 90 degrees) and shows the patch where two bands of timing noise (made up, 5 metres) cross, with the dilution factor sqrt(2) over sin(angle). Channel 4 shows the clock offsets of a satellite, +45 microseconds a day for gravity and -7 for speed, and what the net 38 microseconds comes to as light travel over 1 to 10 days. Without a script each module shows one picture.

- `src/data/gps.ts` holds all the words, the takeaways and the sources.
- `src/lib/gps.ts` holds the toy map, ring crossings, the misfit search, the spread geometry, the clock numbers and the drawings as SVG text.
- `src/components/gps/Console.astro` is the frame and `Panel*.astro` is one channel each.
- `src/scripts/gps/gps.ts` starts all four channels.

## The photosynthesis page: how the five parts of the day work

The page is a pale leaf green day with a 24 hour dial beside each part (the hand points at the hour, the day half is lit). Part 1 (06:00) slides the colour of light and shows a toy absorption curve of chlorophyll with its peaks at the measured 430 and 662 nm. Part 2 (09:00) is Blackman's idea as a toy: light, carbon dioxide and temperature each give a number from 0 to 1 and the smallest one sets the speed and is named. Part 3 (12:00) takes grams of carbon dioxide and works out water, glucose and oxygen from the atomic masses (C 12.011, H 1.008, O 15.999) and shows that the two sides weigh the same. Part 4 (15:00) is van Helmont's willow (5 lb to about 169 lb, soil 200 lb losing about 2 oz) with a guess of where the weight came from. Only the two ends are from the story, the curve between is made up. Part 5 (21:00) scrubs 24 hours of sunlight, sugar made and the balance after breathing (made up numbers). Without a script each part shows one picture or table.

- `src/data/photo.ts` holds all the words, the takeaways and the sources.
- `src/lib/photo.ts` holds the toy curves, the mass balance, the willow numbers, the day curves and the dial drawing.
- `src/components/photo/Day.astro` is the frame and `Panel*.astro` is one part each.
- `src/scripts/photo/photo.ts` starts all five parts. The colour of light comes from `src/lib/sky.ts`.

## The parallax page: how the four plates work

The page is a night sky atlas: navy paper, gold rules, four plates numbered I to IV with a framed sky window or table in each, and the words swapping sides on a wide screen. Plate I slides a star from 4 to 1,000 light years and through the months and draws the small circle it traces against fixed far stars (magnified, 120 pixels to the arcsecond). Plate II turns a parallax into parsecs and light years (distance in parsecs is one over the parallax in arcseconds, 1 parsec is 3.26156 light years) and lets the reader pick five real stars. Their distances come from the sources and the parallax is worked out from them. Plate III shows how far a one euro coin is when it spans an angle, and the rough reach of four instruments (Bessel, the ground, Hipparcos, Gaia) as the distance where the parallax equals the instrument's precision. Plate IV says how long the light of each star has travelled. Without a script each plate shows one picture or table.

- `src/data/plx.ts` holds all the words, the takeaways and the sources.
- `src/lib/plx.ts` holds the unit maths, the five stars, the instruments and the drawing of the shift. The far stars use `seeded()` so the sky is the same on every visit.
- `src/components/plx/Atlas.astro` is the frame and `Panel*.astro` is one plate each.
- `src/scripts/plx/plx.ts` starts all four plates.

## The ear page: how the four rooms work

The page is a blueprint (white lines on blueprint blue, a faint grid) of a building cut open, with a lift sign for each floor: G, 1, S (the back stairs) and 2. Room G is the ear canal as a tube closed at one end (resonance 343 over four times the length), with the standing wave drawn inside it. Room 1 multiplies an area ratio (10 to 35, default 14) by a lever (1.0 to 2.0, default 1.3) and shows the pressure gain and the decibels (20 log10 of the gain). Room S is the air pipe: climb and land change the outside pressure in steps (percent, made up), swallow evens out the middle ear, and the eardrum bulges toward the lower pressure. Room 2 maps a pitch to a place along the cochlea with a made up smooth curve from 20 Hz at the tip to 20,000 Hz at the base and plays the note (a held tone while the button is pressed, a plucked note from the keyboard). Without a script each room shows one picture or table.

- `src/data/ear.ts` holds all the words, the takeaways and the sources.
- `src/lib/ear.ts` holds the tube, lever, pressure and place maths and the drawings as SVG text.
- `src/components/ear/Building.astro` is the frame and `Panel*.astro` is one room each.
- `src/scripts/ear/ear.ts` starts all four rooms.

## The Antikythera page: how the four parts work

The page is a dark bronze gearbox with a front face, a back face and an inside (two columns on a wide screen, the back face split into two dials, the inside across the bottom). The front part turns a crank from 0 to 400 days: the Moon ball (half pale, half dark, drawn from the age in days of the 29.53059 day month, starting at a new moon) and a ring with the Sun going round 365.2422 days. The upper back part shows the Moon's age on the same date after 1 to 19 years, which is nearly new again after 19 years (about 2 hours short, computed from 235 months against 19 years). The lower back part counts Saros periods (223 months, 6,585.32 days) and draws where the eclipse shadow falls, about 116 degrees farther west each time, nearly a full turn after three. The inside part has four gears in two stages with sliders for the teeth (10 to 60) and a crank, and compares the ratio with 235 over 19 (47 over 19 times 50 over 10 is exact). The gears are made up, not the machine's. Without a script each part shows one picture or table.

- `src/data/antikythera.ts` holds all the words, the takeaways and the sources.
- `src/lib/antikythera.ts` holds the cycle lengths, the Moon, Sun, Earth and gear drawings as SVG text and the ratio maths.
- `src/components/antikythera/Gearbox.astro` is the frame and `Panel*.astro` is one part each.
- `src/scripts/antikythera/antikythera.ts` starts all four parts.

## The error correcting codes page: how the four counters work

The page is a kraft paper sorting office with four postcards, each with a postmark number. Counter 1 sends the letter H as eight bits through a wire that flips each bit with a chance you choose (0 to 30 per cent) and shows the bits that flipped. The chance that all eight arrive is (1 minus p) to the eighth. Counter 2 compares that with three copies and a majority vote, which fails with chance 3p squared times (1 minus p) plus p cubed per bit. Counter 3 adds an even parity bit and lets you flip bits to see that one flip is caught but not located and two flips slip through. Counter 4 is the Hamming (7,4) code drawn as three overlapping circles: four message bits plus three check bits, each circle holding an even number of ones, and the failed circles read as a binary position. On load the page tries all 16 messages with all 7 single flips (112 cases, all put right) and all 21 double flips of each (336 cases, none right) and says so. Without a script each counter shows one picture or table.

- `src/data/ecc.ts` holds all the words, the takeaways and the sources.
- `src/lib/ecc.ts` holds the bit helpers, the vote and parity sums, the Hamming encoder, decoder and self test, and the circle drawing.
- `src/components/ecc/Office.astro` is the frame and `Panel*.astro` is one counter each.
- `src/scripts/ecc/ecc.ts` starts all four counters.

## The river page: how the four stops work

The page is a river drawn down the page as a ribbon beside each stop, getting wider towards the sea, on warm sand paper. Stop 1 slides along a made up river (500 km, starting at 1,000 m) with a smooth concave profile and says which course it is and what the river mostly does there. Stop 2 is a Hjulstrom style chart: slide the grain size (0.001 to 100 mm) and the water speed (1 to 300 cm/s) and the page says whether the river lifts, carries or drops the grain, from two made up curves with the real shape (sand is lifted at the lowest speed). Stop 3 draws a sine shaped river across a valley, measures its sinuosity (channel length over valley length) and names the class (below 1.05, 1.25, 1.5 and above). Stop 4 turns river, wave and tide strength up and down, and the biggest decides which of three delta drawings is shown. Without a script each stop shows one picture.

- `src/data/river.ts` holds all the words, the takeaways and the sources.
- `src/lib/river.ts` holds the profile, the grain curves, the sinuosity and the drawings as SVG text.
- `src/components/river/Valley.astro` is the frame and `Panel*.astro` is one stop each.
- `src/scripts/river/river.ts` starts all four stops.

## The alphabet page: how the four drawers work

The page is a museum cabinet: four wooden drawers, each a `details` element that is open by default and can be closed by hand, with a cream inside. Drawer 1 turns one drawing, an ox head with horns, through 180 degrees in a slider, with the horns fading out and a crossbar fading in, so it ends as an A (four named steps from Proto-Sinaitic to Latin). The drawing is ours, not an ancient sign. Drawer 2 picks one of six letters (aleph, beth, gimel, daleth, mem, nun) and says what it meant, its Greek name and our letter, with a note where the meaning is argued. Drawer 3 shows the number of letters of seven alphabets (12 to 33) as bars. Drawer 4 steps along the chain from Egyptian hieroglyphs to English, with dates and letter counts, one step at a time. Without a script every drawer is open and every step is listed.

- `src/data/alpha.ts` holds all the words, the takeaways and the sources.
- `src/lib/alpha.ts` holds the stages, the letters, the alphabets, the chain and the drawing of the turning letter.
- `src/components/alpha/Cabinet.astro` is the frame and `Panel*.astro` is one drawer each.
- `src/scripts/alpha/alpha.ts` starts all four drawers.

## The Pythagoras page: how the four slabs work

The page is a patio of four paving slabs (stone grey with grout lines between them, two by two on a wide screen). Slab 1 draws a right triangle with short sides a and b (1 to 12) and a square on each side with its area written inside, and says whether the long side is a whole number. Slab 2 slides four copies of the 3, 4, 5 triangle from the corners of a 7 by 7 square (a tilted square of area 25 left in the middle) into two rectangles (squares of 9 and 16 left). Each triangle is turned and slid without bending, from its start pose to its end pose, so the area left over stays 25. Slab 3 uses Euclid's formula (m squared minus n squared, 2mn, m squared plus n squared) with sliders for m and n and lists every triple with a long side up to 100, found by trying every pair of short sides (52 in all, 16 primitive). Slab 4 takes three sides, sorts them, compares the squares and says whether the corner is right, sharper or wider, with the angle. Without a script each slab shows one picture or table.

- `src/data/pyth.ts` holds all the words, the takeaways and the sources.
- `src/lib/pyth.ts` holds the squares, the triangle moves, the triple search, the classification and the drawings as SVG text.
- `src/components/pyth/Patio.astro` is the frame and `Panel*.astro` is one slab each.
- `src/scripts/pyth/pyth.ts` starts all four slabs.

## The Moon face page: how the four prints work

The page is a darkroom: a near black page with four white prints pegged on a rope, each tilted a little (not with reduced motion). Print 1 shows the Earth and the Moon seen from above with one side of the Moon marked. Three modes (not spinning, once per orbit, twice per orbit) and an orbit slider show where the marked side points (towards Earth, away, sideways). Print 2 is a toy: the Moon starts spinning once in 10 hours (made up), and each step shrinks the gap to the orbit rate by 40 per cent until it reaches 27.32 days, with a bulge drawn ahead of the line to Earth. Print 3 adds 3.8 cm a year to the distance of 384,400 km for up to 500 million years and works out the orbit time with Kepler's rule (the period grows as the distance to the power 1.5), with a warning that the rate has not been constant. Print 4 is a short list of other worlds (the Moon, Pluto and Charon, Mercury). Without a script each print shows one picture or table.

- `src/data/face.ts` holds all the words, the takeaways and the sources.
- `src/lib/face.ts` holds the modes, the spin down toy, the distance and orbit sums and the drawings as SVG text.
- `src/components/face/Darkroom.astro` is the frame and `Panel*.astro` is one print each.
- `src/scripts/face/face.ts` starts all four prints.

## The lungs page: how the four jars work

The page is a laboratory bench: four glass jar cards in pale teal (two by two on a wide screen). Jar 1 is a syringe from 20 to 100 mL with 28 fixed dots of gas, showing Boyle's law (pressure times volume stays the same, starting at 1.00 at 50 mL). Jar 2 is a bell jar model with a balloon and a rubber sheet pulled down by up to 0.5 L (a made up 2.5 L model lung): with the tube blocked the pressure falls to 0.83, with the tube open the air flows in and the pressure stays about the same. Jar 3 multiplies breaths a minute by litres a breath, per minute and per day (12 by 0.5 gives 6 L and 8,640 L). Jar 4 compares the air breathed in (21 per cent oxygen, 0.04 per cent carbon dioxide) with the air breathed out (16 and 4). Without a script each jar shows one picture or table. The page says it is not medical advice.

- `src/data/lungs.ts` holds all the words, the takeaways and the sources.
- `src/lib/lungs.ts` holds Boyle's law, the model chest, the ventilation sums, the air figures and the drawings as SVG text.
- `src/components/lungs/Bench.astro` is the frame and `Panel*.astro` is one jar each.
- `src/scripts/lungs/lungs.ts` starts all four jars.

## The Towers of Hanoi page: how the four altars work

The page is a dark stone temple with gold disks: four altars stacked down the page, each with a numbered plinth. Altar 1 is the playable puzzle (3 to 7 disks): press a peg (a button) to pick up its top disk and another to drop it. Illegal moves are refused, moves are counted against 2 to the n minus 1, and the page says whether you found the best way. Altar 2 steps through the best solution (2 to 6 disks), made by the recursive rule, and notes that the biggest disk moves once, in the middle. Altar 3 gives the fewest moves for 1 to 64 disks (exact, with BigInt for the big ones) and the time at one move a second (64 disks: 18,446,744,073,709,551,615 moves, about 585 billion years). Altar 4 shows the move number in binary and which disk moves (the place of the lowest 1), for four disks. The best solution is checked move by move against the rules and the ruler pattern when the library is tested. Without a script each altar shows one picture or table.

- `src/data/hanoi.ts` holds all the words, the takeaways and the sources.
- `src/lib/hanoi.ts` holds the puzzle rules, the recursive solution, the move and time counts, the ruler and the drawing of the pegs as SVG text.
- `src/components/hanoi/Temple.astro` is the frame and `Panel*.astro` is one altar each.
- `src/scripts/hanoi/hanoi.ts` starts all four altars.

## The musical scale page: how the four keys work

The page is a black page with four ivory keys (white cards with black tabs at the top corners, two by two on a wide screen). Key 1 lights two octaves of a drawn keyboard for a chosen starting note and kind of scale (major, natural minor, major and minor pentatonic) from the semitone offsets, names the notes (sharps only) and writes the gaps as W, H or a number, and plays the scale. Key 2 slides 0 to 12 half steps up from A at 440 hertz with the multiplier 2 to the power n over 12. Key 3 stacks 1 to 12 pure fifths (3 to 2) from C, folded into an octave, and shows the gap to the equal notes, which is the Pythagorean comma of 23.46 cents at 12. Key 4 plays a scale on a random starting note and asks major or minor, with a score. Without a script each key shows a picture, a table or the rule. This page's files are named `keys` because `scale` is taken by the solar system page.

- `src/data/keys.ts` holds all the words, the takeaways and the sources.
- `src/lib/keys.ts` holds the scales, the keyboard drawing, the frequencies and the fifths sums.
- `src/components/keys/Keys.astro` is the frame and `Panel*.astro` is one key each.
- `src/scripts/keys/keys.ts` starts all four keys.

## The compass page: how the four charts work

The page is a navigator's chart table: parchment charts with navy ink and a red needle, two by two on a wide screen. Chart 1 draws the Earth as a bar magnet with dipole field lines and a needle at a latitude from 90 south to 90 north: the dip is the arctangent of twice the tangent of the latitude, and the level pull on a compass needle is the cosine of the latitude. Chart 2 turns the compass north away from the true north by a declination (30 west to 30 east) and works out how far to the side you end up after walking 1 to 20 km (distance times the tangent of the angle). Chart 3 multiplies three pole speeds (10, 55 and 40 km a year, from the sources) by 1 to 100 years, and warns that the speed has not been steady. Chart 4 slides a made up magnet (as strong as the Earth's pull at 20 cm, falling with the cube of the distance) towards the needle and shows the turn of the needle. Without a script each chart shows one picture or table.

- `src/data/compass.ts` holds all the words, the takeaways and the sources.
- `src/lib/compass.ts` holds the dip, the pull, the miss distance, the pole speeds, the magnet and the drawings as SVG text.
- `src/components/compass/Table.astro` is the frame and `Panel*.astro` is one chart each.
- `src/scripts/compass/compass.ts` starts all four charts.

## The telescope page: how the four stations work

The page is a telescope tube cut into four stations along a brass beam with an arrowhead (dark slate, brass rays). Station 1 slides the focal lengths of a big lens and an eyepiece, draws the rays through both lenses and gives the magnification (their ratio) and how wide the Moon (about half a degree) would look. Station 2 gives how many times more light an opening of a width gathers than a 5 mm eye (the square of the ratio of widths) with chips for a 50 mm telescope, a 150 mm one, Hubble (2,400 mm) and Webb (6,500 mm). Station 3 gives the Rayleigh limit for green light (1.22 times 550 nm over the width, 138 over the width in mm, in arcseconds) as a fraction of the width of the Moon. Station 4 steps through the history: Lippershey 1608, Galileo 1609 and 1610, Newton 1668, Hubble 1990 and Webb. Without a script each station shows one picture, a table or the whole list.

- `src/data/tele.ts` holds all the words, the takeaways and the sources.
- `src/lib/tele.ts` holds the magnification, the light gathering, the Rayleigh limit, the history and the drawings as SVG text.
- `src/components/tele/Tube.astro` is the frame and `Panel*.astro` is one station each.
- `src/scripts/tele/tele.ts` starts all four stations.

## The Roman numerals page: how the four carvings work

The page is a wall of grey stone blocks (two by two on a wide screen) with letters carved and painted red. Carving 1 converts a number from 1 to 3,999 to a numeral and a numeral to a number, and says whether the numeral is the standard way of writing it (the standard form is made by the greedy rule with the six subtractive pairs, so IIII, VIIII and IC are understood but flagged). Carving 2 builds a numeral from letter tiles with the value and the standard form. Carving 3 tries every number from 1 to 3,999, finds the longest numeral (3,888, with 15 letters) and counts how many numbers have each length. Carving 4 adds two numbers the old way: write the additive forms, join and sort the letters, trade five of a kind for the next letter up, then write the answer in the usual way. Without a script each carving shows one table or list.

- `src/data/roman.ts` holds all the words, the takeaways and the sources.
- `src/lib/roman.ts` holds the conversions, the judging of a numeral, the lengths and the addition steps.
- `src/components/roman/Wall.astro` is the frame and `Panel*.astro` is one carving each.
- `src/scripts/roman/roman.ts` starts all four carvings.

## The salty sea page: how the four pans work

The page is a salt works: four shallow pans with a white rim on a pale sea blue page (two by two on a wide screen). Pan 1 is a toy bathtub: salt comes in at a steady rate and goes out in proportion to how salty the sea is, starting fresh. It settles where in matches out, with 35 as today's sea (made up units). Pan 2 evaporates a pan from 0 to 90 per cent of its water and works out the salt in a kilogram (35 over the share left), with the Dead Sea at about 342 g/kg as a reference. It ignores salts that crystallise out. Pan 3 shows the six main ions as shares of the dissolved salts, computed from a table in mg per litre (chloride 55.0, sodium 30.6, sulfate 7.7, magnesium 3.7, calcium 1.2, potassium 1.1 per cent). Pan 4 spreads a share of the sea's salt on the land: 166 m for all of it, by one estimate. Without a script each pan shows one picture or table.

- `src/data/brine.ts` holds all the words, the takeaways and the sources.
- `src/lib/brine.ts` holds the toy tub, the drying pan, the ion table, the land layer and the drawings as SVG text.
- `src/components/brine/Works.astro` is the frame and `Panel*.astro` is one pan each.
- `src/scripts/brine/brine.ts` starts all four pans.

## Hilbert's hotel page: how the four floors work

The page is a hotel corridor in navy and brass: a lobby and four floors, one under the other, each with a brass floor number. Floor 1 moves every guest k doors along to fit k new guests (room n becomes n plus k). Floor 2 doubles every room number (n becomes 2n) and seats the bus passengers in the odd rooms (passenger m takes 2m minus 1), with a box to try a number up to a million. Floor 3 lists the fractions in a staircase where p plus q grows row by row, skipping any fraction not in lowest terms, and works out the place of any fraction up to 60 over 60. Floor 4 is a list of eight strings of eight digits whose digits can be flipped, with the diagonal flipped into a string that is not on the list (a small copy of Cantor's argument, said so on the page). Without a script each floor shows one picture or table.

- `src/data/hotel.ts` holds all the words, the takeaways and the sources.
- `src/lib/hotel.ts` holds the shifts, the fraction order, the place finder, the digit lists and the drawings as SVG text.
- `src/components/hotel/Hotel.astro` is the frame and `Panel*.astro` is one floor each.
- `src/scripts/hotel/hotel.ts` starts all four floors.

## The muscle page: how the four whiteboards work

The page is a gym floor in maple with four whiteboards, each with a thick frame and a pen tray, and the words on sticky notes beside them (text and board swap sides on a wide screen). Board 1 slides one sarcomere from 2.00 to 3.80 micrometres and counts how many of 14 drawn heads sit on a thin filament (thick filament 1.6, thin filaments reach 1.025 from each Z disc, bare middle 0.2). Overlap ends at 3.65 and is complete from 2.05 to 2.25. The drawn heads are a made up number. Board 2 steps one head through ready, attach, power stroke and release, and counts the pulls (11 nm each, one study, not to scale). Board 3 slides how much each sarcomere shortens (0 to 25 per cent, a toy cap) and works out one centimetre of sarcomeres (about 4,545 at 2.2 micrometres). Board 4 has three states: signal on with ATP, signal off, and signal on with no ATP (stuck, as in rigor mortis). Without a script each board shows one picture or table.

- `src/data/muscle.ts` holds all the words, the takeaways and the sources.
- `src/lib/muscle.ts` holds the overlap sums, the head cycle, the chain and the drawings as SVG text.
- `src/components/muscle/Board.astro` is the frame and `Panel*.astro` is one whiteboard each.
- `src/scripts/muscle/muscle.ts` starts all four boards.

## The transit map page: how the four sheets work

The page is a drafting desk: four sheets of tracing paper with a faint grid and the sheets underneath showing at the edge, on a pale grey-blue desk. The city is made up: Maplebury, twelve stations on three lines, with made up positions in kilometres and a made up diagram on a grid. Sheet 1 slides every station from the real layout to the diagram and counts the stretches that lie flat, upright or at 45 degrees (2 of 12 to 12 of 12). Sheet 2 pushes the real layout outward from the centre (distance r becomes 12 times (r over 12) to the power g) and reports how many times wider the box around the four middle stations is. Sheet 3 finds the route with the fewest stops, then the fewest changes, and gives the straight line distance. Sheet 4 marks two trips in orange and violet and asks which covers more ground in a straight line. In all five pairs the trip with more stops is the shorter one. The history (Beck in 1931, 500 copies in 1932, 700,000 in 1933) comes from the sources. Without a script each sheet shows one picture or table.

- `src/data/transit.ts` holds all the words, the takeaways and the sources.
- `src/lib/transit.ts` holds the stations, the lines, the drawings as SVG text, the route search and the trip pairs.
- `src/components/transit/Desk.astro` is the frame and `Panel*.astro` is one sheet each.
- `src/scripts/transit/transit.ts` starts all four sheets.

## The barcode page: how the four scanner windows work

The page is a checkout lane: four dark scanner windows with an amber frame and a belt strip under each (two by two on a wide screen), all sharing one code. The code is a UPC-A: 95 slots (guard 3, six digits of 7, middle guard 5, six digits of 7, guard 3), with the right half patterns the left ones turned inside out. Window 1 takes 11 typed digits, works out the twelfth and draws the bars. Window 2 shows the check sum step by step (3 times the odd places plus the even places, then 10 minus the last digit). Window 3 changes a digit or swaps two neighbours and says if the check still matches, and counts every one digit mistake (all caught) and every swap (all caught except digits that differ by 5). Window 4 flips one or two slots and reads the bars back as a scanner does: a single flip is never a valid digit pattern, and two flips inside one digit can make a wrong digit that the check then catches. The counts for the example code are 95 single flips and 4,465 pairs (4,401 unreadable, 64 rejected by the check, 0 accepted). The history (first scan on 26 June 1974, Woodland and Silver in 1949, Laurer) comes from the sources. Without a script each window shows one picture or table.

- `src/data/barcode.ts` holds all the words, the takeaways and the sources.
- `src/lib/barcode.ts` holds the patterns, the check sum, the decoder, the mistake and smudge counts and the bars as SVG text.
- `src/components/barcode/Lane.astro` is the frame and `Panel*.astro` is one window each.
- `src/scripts/barcode/barcode.ts` starts all four windows.

## The mountains page: how the four trays work

The page is a model maker's workshop: four trays with a thin frame and four bands of rock along the bottom (two by two on a wide screen), on a stone coloured page. Tray 1 squeezes a stack of five layers from the side (0 to 50 per cent) and works out how much thicker the stack must get if its volume stays the same (1 over the width left). The folds are a toy shape. Tray 2 floats a block of crust: the root is the height times 2.7 over (3.3 minus 2.7), so 4.5 times the height, on 35 km of normal crust. Tray 3 races lifting against wearing away in millimetres a year (one millimetre a year for a million years is a kilometre), with Everest at 8.85 km as a reference line and the distance a plate at 5 cm a year would travel. Tray 4 shows the three kinds of mountain (fold, fault block, volcanic) as cross sections. Sources differ on the crust thickness and density, and the page says so. Without a script each tray shows one picture or table.

- `src/data/mountains.ts` holds all the words, the takeaways and the sources.
- `src/lib/mountains.ts` holds the squeeze sum, the root formula, the race and the drawings as SVG text.
- `src/components/mountains/Sandbox.astro` is the frame and `Panel*.astro` is one tray each.
- `src/scripts/mountains/mountains.ts` starts all four trays.

## The punctuation page: how the three spreads work

The page is an open book in parchment and ink: a title page and three spreads, with the words on the left leaf and the thing to try on the right leaf (stacked on a narrow screen). Spread 1 shows a line of capitals with no spaces and asks you to type it with the spaces back, checked by `judge()` (same letters, then a known reading). The first line has two readings. Spread 2 switches commas on and off in three made up sentences and shows what each version means (the last one is based on the 2017 Maine overtime ruling). Spread 3 shows one text written four ways: run together, dots at three heights, spaces, and the marks we know. The history comes from the sources, and the question mark is left out because its origin is disputed. Without a script each spread shows one picture or table.

- `src/data/quill.ts` holds all the words, the takeaways and the sources.
- `src/lib/quill.ts` holds the puzzles, the comma sentences, the stages of writing and the checks.
- `src/components/quill/Book.astro` is the frame and `Panel*.astro` is one spread each.
- `src/scripts/quill/quill.ts` starts all three spreads.

## The music box page: how the three compartments work

The page is a music box opened up: a lid and three felt lined compartments with a brass rim (side by side on a wide screen), on dark mahogany. Compartment 1 draws a comb of eight teeth for a C major scale (A at 440 Hz) with lengths worked out as one over the square root of the pitch (the longest tooth is 1.41 times the shortest), plays each tooth, and has sliders for length and thickness (pitch goes as thickness over length squared, from the formula for a bar fixed at one end). Compartment 2 is the cylinder rolled flat: an 8 by 16 grid of pins you can place with the mouse or the arrow keys, a play button that turns the cylinder, and a speed slider for the governor, with Twinkle, twinkle as the preset. Compartment 3 lists four changes to a tooth (shorter, thicker, weight at the tip, thinner root) and whether the note goes up or down. The sums are computed on the page, the history (Favre, 1796) comes from the sources, and the grid and tune are made up. Nothing plays by itself. Without a script each compartment shows one picture or table.

- `src/data/musicbox.ts` holds all the words, the takeaways and the sources.
- `src/lib/musicbox.ts` holds the notes, the tooth lengths, the pitch rule, the pin grid and the drawings as SVG text.
- `src/components/musicbox/Box.astro` is the frame and `Panel*.astro` is one compartment each.
- `src/scripts/musicbox/musicbox.ts` starts all three compartments.

## The rock age page: how the three alcoves work

The page is a museum wall with three arched alcoves (side by side on a very wide screen), in sandstone and teal. Alcove 1 shows 16, 100 or 1,000 atoms that each have an even chance of decaying in a half-life, drawn at random from a fixed seed, next to what the rule expects. Alcove 2 reads an age from the share of the parent left (the half-life times how many times the share has halved) for carbon-14 (5,730 years) and uranium-238 (4.47 billion years). Alcove 3 slides the age of a sample from 100 years to 5 billion and shows which clock can read it. The limits (under 0.2 per cent left, over 99 per cent left) are a rule of thumb made up for the page, and with them carbon-14 reads to about 51 thousand years, which agrees with the sources. The age of the Earth (4.54 billion years, give or take 50 million) comes from the sources. Without a script each alcove shows one picture or table.

- `src/data/halflife.ts` holds all the words, the takeaways and the sources.
- `src/lib/halflife.ts` holds the decay run, the age sums, the verdicts and the drawings as SVG text.
- `src/components/halflife/Alcoves.astro` is the frame and `Panel*.astro` is one alcove each.
- `src/scripts/halflife/halflife.ts` starts all three alcoves.

## The sudoku page: how the four puzzles work

The page is a newspaper puzzle page: four boxed puzzles with a hard shadow on newsprint, in pencil blue (two by two on a wide screen). Puzzle 1 is a 4 by 4 grid to play: click a cell to cycle its digit or type 1 to 4, repeats turn red, and a hint fills one cell from the solver. Puzzle 2 is a 9 by 9 puzzle (made for the page, 34 digits, one solution) where a click shows the row, column and box of a cell and its candidates, with pencil marks, a button that finds a naked single and one that places it. Puzzle 3 uses the same grid: pick a digit and the cells where it cannot go are shaded and the hidden singles are marked. Puzzle 4 starts from a finished 4 by 4 grid and counts every way to finish it as you take digits away (it finds 288 grids in all). The count of 9 by 9 grids (6,670,903,752,021,072,936,960) and the history come from the sources. The grids are buttons made by `src/scripts/sudoku/board.ts` (arrow keys move between cells), and the page without a script shows plain tables. Without a script each puzzle shows one grid or table.

- `src/data/sudoku.ts` holds all the words, the takeaways and the sources.
- `src/lib/sudoku.ts` holds the candidates, the singles, the solution counter and the grids.
- `src/components/sudoku/Page.astro` is the frame, `Grid.astro` the plain table and `Panel*.astro` one puzzle each.
- `src/scripts/sudoku/sudoku.ts` starts all four puzzles and `board.ts` builds the grids.

## The nerve page: how the four screens work

The page is an oscilloscope bench: four scope screens with a thick bezel on a near black page, with green traces and cyan edges (two by two on a wide screen). Screen 1 pushes a model cell from rest (minus 70 millivolts) and shows a full spike only if the push reaches the threshold (minus 55), always the same size. Screen 2 gives a steady push for a tenth of a second to a leaky membrane and counts the spikes (the refractory period caps the rate under 500 a second). Screen 3 sends a second push after the first spike: nothing in the absolute period (2 ms), a push 2.5 times as big in the relative period (to 5 ms), the usual push after. Screen 4 compares the time along a fibre at 1 metre a second and at 100. The voltages, the speed ranges and the history come from the sources. The timings and the 2.5 times rule are made up and marked. Not medical advice. Without a script each screen shows one picture or table.

- `src/data/nerve.ts` holds all the words, the takeaways and the sources.
- `src/lib/nerve.ts` holds the spike shape, the threshold rule, the leaky membrane, the refractory rules and the charts as SVG text.
- `src/components/nerve/Scope.astro` is the frame and `Panel*.astro` is one screen each.
- `src/scripts/nerve/nerve.ts` starts all four screens.

## The rocket stages page: how the three sheets work

The page is a set of blueprint sheets: three drawing sheets with a double white border and a title block in the corner (side by side on a wide screen), on blueprint blue. Sheet 1 plots the gain in speed against the share of the launch mass that is propellant (the rocket equation: exhaust speed times the natural log of launch mass over final mass) for a kerosene engine (348 s, 3.4 km/s) and a hydrogen engine (452.3 s, 4.4 km/s), and works out the propellant share needed for 9.4 km/s. Sheet 2 gives one stage a made up share of structure and 2 per cent payload and shows whether it reaches 9.4. Sheet 3 splits the rocket into one to four stages of equal step in mass and adds their gains. The engine figures, 7.8 km/s for orbit and 9.4 km/s with losses, and the history come from the sources. The structure share, the payload and the equal steps are made up and marked. Without a script each sheet shows one picture or table.

- `src/data/stages.ts` holds all the words, the takeaways and the sources.
- `src/lib/stages.ts` holds the rocket equation, the engines, the one stage and staging sums and the drawings as SVG text.
- `src/components/stages/Sheets.astro` is the frame and `Panel*.astro` is one sheet each.
- `src/scripts/stages/stages.ts` starts all three sheets.

## The insurance page: how the four jars work

The page is a village hall with four jars on a shelf (two by two on a wide screen), each a rounded body with a green lid, in warm paper. All the numbers are made up: each person has a 1 in 100 chance of a loss of 10,000 units a year, and the fair price is the expected loss. Jar 1 draws twenty years of claims as a share of what was collected for villages of 10 to 10,000 people (random draws from fixed seeds, with a button for twenty more years). Jar 2 shows the usual swing in the number of losses as a share of the expected number (the square root of (1 minus p) over (n times p)). Jar 3 works out from the exact binomial odds the chance that what was collected, with an extra charge, covers the claims in a year. Jar 4 compares independent losses with one event that hits everyone at once. The idea of pooling, the history (the Great Fire of London, Barbon, Lloyd's, Bernoulli) and the roles of reserves and reinsurance come from the sources. It explains pooling and gives no money advice. Without a script each jar shows one picture or table.

- `src/data/jars.ts` holds all the words, the takeaways and the sources.
- `src/lib/jars.ts` holds the seeded years, the swing, the exact odds and the bar charts as SVG text.
- `src/components/jars/Hall.astro` is the frame and `Panel*.astro` is one jar each.
- `src/scripts/jars/jars.ts` starts all four jars.

## The abacus page: how the three frames work

The page is a counting house: three frames in red lacquer on bamboo (side by side on a wide screen). Frame 1 is a seven rod soroban made of buttons (`build()` in `src/scripts/abacus/abacus.ts`): push a bead and it moves with the beads between it and the beam, and the page reads the number (five for each upper bead, one for each lower bead); a box also takes a typed number. Frame 2 adds two numbers rod by rod from the units, with a carry when a rod would pass nine, one step at a time (`addSteps()`), with a shortcut to 999 plus 1. Frame 3 compares the soroban (one above, four below, 0 to 9, one way each) with the suanpan (two above, five below, 0 to 15, some values in two ways) and draws every way to show a value on one rod. The history (the Salamis tablet, the suanpan, the Roman hand abacus) comes from the sources, and the sources that disagree on dates are named on the page. Without a script each frame shows one picture or table.

- `src/data/abacus.ts` holds all the words, the takeaways and the sources.
- `src/lib/abacus.ts` holds the rods, the layouts, the addition steps and the drawing as SVG text.
- `src/components/abacus/Counting.astro` is the frame and `Panel*.astro` is one frame each.
- `src/scripts/abacus/abacus.ts` starts all three frames.

## The aurora page: how the three stops work

The page is a column down through the sky: a dotted line runs down the page and each stop hangs on it with its height written above it (space, the thin air, one atom), on a night blue page with green. Stop 1 draws the Earth from above the north pole with the auroral oval, whose edge is at 66 degrees of geomagnetic latitude minus 2 degrees for each step of the Kp index (the NOAA rule, an average). Stop 2 is a column from 60 to 400 km with the colour at each height (nitrogen blue and purple low, oxygen green at about 100 to 150 km, red above about 300), with the part where the sources disagree drawn dashed. Stop 3 slides a wavelength across the visible colours and gives the energy of a photon (1239.84 divided by the wavelength in nanometres) and the frequency, with the two oxygen lines at 557.7 and 630 nm. The colours on screen are a rough drawing. Without a script each stop shows one picture or table.

- `src/data/aurora.ts` holds all the words, the takeaways and the sources.
- `src/lib/aurora.ts` holds the oval rule, the colour bands, the photon sums and the drawings as SVG text.
- `src/components/aurora/Sky.astro` is the frame and `Panel*.astro` is one stop each.
- `src/scripts/aurora/aurora.ts` starts all three stops.

## The thermos page: how the three boards work

The page is a kitchen shelf: three boards on a cream wall with a faint blue tile grid, each with a plank under it (side by side on a wide screen). Board 1 explains the three ways heat travels (conduction, convection, radiation) and what stops each. Board 2 is a cross section of a flask with three parts you can switch on and off (a vacuum gap, silvered walls, a stopper). The arrows get thinner as each way out is closed, and the page adds up the toy rates (an open mug loses 60 per cent of the gap to the room each hour, a full flask under 5). Board 3 draws the cooling curves for an open mug, a flask with only a vacuum and a full flask (Newton's law of cooling, an exponential fall toward the room temperature), for a hot or cold drink and a room temperature you choose, and says when the drink reaches a target. The shape of the cooling and the history (Dewar in 1892, Thermos in 1904) come from the sources. The rates are made up and marked. Without a script each board shows one picture or table.

- `src/data/flask.ts` holds all the words, the takeaways and the sources.
- `src/lib/flask.ts` holds the ways heat travels, the toy rates, the cooling law and the drawings as SVG text.
- `src/components/flask/Shelf.astro` is the frame and `Panel*.astro` is one board each.
- `src/scripts/flask/flask.ts` starts all three boards.

## The kaleidoscope page: how the three eyepieces work

The page is a tube with three eyepieces, each a panel in a thick brass ring on dark violet (side by side on a very wide screen). Eyepiece 1 shows one wedge between two mirrors (90, 60, 45, 36 or 30 degrees, so that 360 over the angle is even) next to the round view where every wedge is the neighbour's mirror image (`placed()`: wedge m is turned for even m and flipped and turned for odd m). You can click inside the wedge to drop a bead, add or shake in beads, or clear them. Eyepiece 2 gives the copies (360 over the angle), the images (one fewer, the rule in the sources) and the mirror lines (n over 2 for n wedges) for any angle, and says when the angle does not divide 360 or gives an odd number of wedges (the sources disagree, so the page does not draw those). Eyepiece 3 follows one bead and its numbered images as the bead slides across the wedge. The history (Brewster, 1816 and 1817) comes from the sources. Beads come from fixed seeds. Without a script each eyepiece shows one picture or table.

- `src/data/kaleido.ts` holds all the words, the takeaways and the sources.
- `src/lib/kaleido.ts` holds the mirror rule, the placing of beads and the drawings as SVG text.
- `src/components/kaleido/Tube.astro` is the frame and `Panel*.astro` is one eyepiece each.
- `src/scripts/kaleido/kaleido.ts` starts all three eyepieces.

## The misleading charts page: how the three slides work

The page is a slide show: a dark slate page with three white slides, each with a coloured title bar and a slide number (one under the other). All the data are made up. Slide 1 draws two bars for 50 and 52 on an axis that starts where you choose, and says how many times as tall the second bar looks against the true ratio (1.04). Slide 2 draws a made up series of 24 months from a fixed seed and shades the window you choose (or the best or worst stretch of at least six months, found by trying every window) and gives the change from the first to the last month of the window against the change over the whole series. Slide 3 compares a circle whose radius grows by a factor (area grows by the square) with a fair circle whose area grows by the factor (radius by the square root). The ideas (Huff in 1954, the 83.5 per cent study, which tricks mislead most) come from the sources, and the page says where the sources found little effect. Without a script each slide shows one picture or table.

- `src/data/charts.ts` holds all the words, the takeaways and the sources.
- `src/lib/charts.ts` holds the bar ratio, the made up series, the window search, the circle sums and the drawings as SVG text.
- `src/components/charts/Slides.astro` is the frame and `Panel*.astro` is one slide each.
- `src/scripts/charts/charts.ts` starts all three slides.

## The blood types page: how the three branches work

The page is a family album: three cards with photo corners on a sepia page (side by side on a very wide screen). All the maths is the ABO inheritance from the sources: one gene with three versions, A and B both showing and O hidden by either, one copy from each parent. Branch 1 fills in a Punnett square for two chosen genotypes (AA, AO, BB, BO, AB, OO) and adds up the chances of each genotype and group. Branch 2 takes two blood groups and tries every pair of genotypes the parents could have (a group A parent is AA or AO) to list which groups a child can have and the lowest and highest chance (so group AB with group O gives only A and B, and no child can be O). Branch 3 draws a family of up to 16 children by chance from fixed seeds, with a button for another family, to show that chances are not counts. It does not cover the Rh factor or how common each group is, because the search did not confirm them. Nothing on the page is medical advice. Without a script each branch shows one picture or table.

- `src/data/bloodtypes.ts` holds all the words, the takeaways and the sources.
- `src/lib/bloodtypes.ts` holds the genotypes, the chances, the search of possible children and the drawings as SVG text.
- `src/components/bloodtypes/Tree.astro` is the frame and `Panel*.astro` is one branch each.
- `src/scripts/bloodtypes/bloodtypes.ts` starts all three branches.

## The lighthouse page: how the three rooms work

The page is a night tower cut into three rooms, one above the other, each with the words on the left and a tool in a round-topped window on the right (stacked on a narrow screen). Room 1 uses the rule of thumb from the sources: range in nautical miles is 2.08 times the sum of the square roots of the height of the light and of the eye, in metres. A ship slider and a weather switch add the second limit, how far the lamp reaches through the air. The page takes the smaller of the two. The three lamp ranges for clear, haze and fog (25, 12 and 3 nautical miles) are made up and marked as such. The drawing puts the Earth far too small so the curve shows, and says so. Room 2 is a toy model of a Fresnel lens: a flat-sided lens, glass with an index of 1.5, rings of equal width, and the glass left as a share of a solid lens. Room 3 shows six example light patterns (Fl 5s, Fl(2) 10s, Fl(3) 15s, Fl(2+1) 15s, Oc 6s, Iso 4s) as strips of 30 seconds, with a button to watch the lamp and a quiz that picks a strip by seed and asks for its code. The patterns are examples, not real lighthouses. Nothing is advice for sailing. Without a script each room shows one picture or table.

- `src/data/lighthouse.ts` holds all the words, the takeaways and the sources.
- `src/lib/lighthouse.ts` holds the range rule, the glass sums, the example patterns and the drawings as SVG text.
- `src/components/lighthouse/Tower.astro` is the frame and `Panel*.astro` is one room each.
- `src/scripts/lighthouse/lighthouse.ts` starts all three rooms.

## The retrograde page: how the three seats work

The page is a dark dome with three seats shown as tabs, one at a time (one after the other without a script). The orbits are flat circles around the Sun, with the distances and periods from the sources (Mercury 0.387 AU and 87.97 days, Venus 0.723 and 224.7, Earth 1 and 365.25, Mars 1.524 and 686.98, Jupiter 5.203 and 4332.59). Day 0 is when the Earth and the planet are level, the middle of the backwards swing. Seat 1 looks down on the Sun, with a slider for the day, a planet picker and a line of sight that is green going forwards and orange going backwards. Seat 2 graphs the direction of the planet in the sky against the stars for a window around day 0, and says how many days the loop lasts and how far back the planet moves. These lengths (22, 42, 72 and 120 days) are worked out on the page for the flat circular model, so the page calls them that and does not give them as real loops. Seat 3 puts Ptolemy’s circle on a circle beside the Sun in the middle, for Mars, and shows that both point at the same place in the sky. It does not include Saturn, because its distance was not confirmed. The tabs follow the usual keyboard pattern (arrow keys, Home and End).

- `src/data/retro.ts` holds all the words, the takeaways and the sources.
- `src/lib/retro.ts` holds the orbits, the loops and the drawings as SVG text.
- `src/components/retro/Dome.astro` is the frame with the tabs and `Panel*.astro` is one seat each.
- `src/scripts/retro/retro.ts` starts the tabs and all three seats.

## The Game of Life page: how the three sheets work

The page is three sheets of graph paper, each with the words on top and one tool under them. The rule is the one from the sources: a live square with 2 or 3 live neighbours stays alive, an empty square with exactly 3 comes alive, and every other square is empty next round (written B3/S23). Sheet 1 is a 7 by 7 board with the middle square marked. You click squares and the page counts the live neighbours of the middle one and says what happens to it and why. Next round applies the rule to the whole board, and the squares past the edge count as empty. Sheet 2 is a 24 by 16 board that wraps round at the edges, with six patterns (block, beehive, blinker, toad, glider, R-pentomino), a Next round button, a Run button that the reader presses and a way to edit squares by hand. The page does not play by itself. Sheet 3 scatters a random soup from a fixed seed at 15, 30 or 45 per cent full, jumps 100 rounds at once and graphs the number of live squares. It reports when the sheet only has patterns that stay or repeat every two rounds. The squares are real buttons with labels, and the arrow keys move between them. The wrap makes patterns that grow forever on an endless sheet behave differently, and the page says so. Without a script each sheet shows one picture.

- `src/data/life.ts` holds all the words, the takeaways and the sources.
- `src/lib/life.ts` holds the rule, the patterns, the soups and the drawings as SVG text.
- `src/components/life/Paper.astro` is the frame and `Panel*.astro` is one sheet each.
- `src/scripts/life/life.ts` builds the grids of squares and starts all three sheets.

## The sundial page: how the three slabs work

The page is three stone slabs in a warm sandstone palette, with the words on one side and the tool on the other, swapping sides on every second slab on a wide screen. Slab 1 draws a flat dial seen from above. The hour lines use the rule from the sources, tan(angle) = sin(latitude) x tan(hour angle), with the hour angle 15 degrees an hour from noon. Hour and latitude sliders move the shadow, and at latitude 0 the lines all fall on the noon line, which the page says. Slab 2 draws the side view with the pole of the sky at the latitude and an edge tilted by the reader, and works out the time the dial would read from the wrong tilt, and how many minutes off that is. Slab 3 graphs the equation of time from the usual approximate formula (about 16 minutes ahead in early November, about 14 or 15 behind in February), with a day slider. The sources disagree on the sign, so the page says it means sundial minus clock. The four city latitudes are rounded. Without a script each slab shows one picture or table.

- `src/data/dial.ts` holds all the words, the takeaways and the sources.
- `src/lib/dial.ts` holds the hour lines, the wrong-tilt reading, the equation of time and the drawings as SVG text.
- `src/components/dial/Slabs.astro` is the frame and `Panel*.astro` is one slab each.
- `src/scripts/dial/dial.ts` starts all three slabs.

## The inflation page: how the three lines of the receipt work

The page is one long till receipt in monospace on a grey background, with one line to try per item, stacked in a single narrow column. All prices, weights and pay are made up and marked as such. Line 1 grows a made-up price by a steady rate each year and shows what the same money buys, as one divided by the growth. Its check is the example in the sources, that 1000 loses value to 744 after ten years at 3 per cent. Line 2 is a basket of five made-up items with weights, and one slider for the price change of each. The basket change is the weights times the changes, and the page says which item moves the figure most. Line 3 sets a pay rise against a price rise and works out what the pay buys: one plus the pay rise, divided by one plus the price rise, minus one. The page says it explains an idea and is not money advice, gives no current inflation rate because the sources disagreed, and gives the rough real euro area shares only in a note. Without a script each line shows one picture or table.

- `src/data/prices.ts` holds all the words, the takeaways and the sources.
- `src/lib/prices.ts` holds the growth, the basket, the pay sums and the drawings as SVG text.
- `src/components/prices/Receipt.astro` is the frame and `Panel*.astro` is one line each.
- `src/scripts/prices/prices.ts` starts all three lines and builds the basket sliders.

## The honeycomb page: how the three cells work

The page is a dark hive frame with three amber-walled cells stacked in a column, every second one shifted to the right on a wide screen like a comb. Cell 1 puts as many copies of a regular shape (triangle to octagon) as fit round one corner and shows the gap that is left, in a second colour: 360 over the corner angle gives 6, 4 and 3 for the triangle, square and hexagon with no gap, and gaps for the others. Cell 2 shows the outline of a regular shape of area 1, 2 times the square root of n times tan(180 over n), for the triangle, square, hexagon and circle, and the wax for a comb of a chosen number of cells (each wall shared by two cells counts half). The hexagon is about 7 per cent shorter than the square and 18 per cent shorter than the triangle. Cell 3 is a toy model: round cells that touch, walls moved outwards towards a hexagon with a slider, and the gaps counted (9.3 per cent for circles, none for hexagons). The page says how real wax and bees make the shape is still debated, because sources disagree between warm flowing wax and mechanical squeezing. It gives no wax-to-honey ratio because none was found. Without a script each cell shows one picture or table.

- `src/data/comb.ts` holds all the words, the takeaways and the sources.
- `src/lib/comb.ts` holds the tiling, the outlines, the squeezed cells and the drawings as SVG text.
- `src/components/comb/Hive.astro` is the frame and `Panel*.astro` is one cell each.
- `src/scripts/comb/comb.ts` starts all three cells.

## The beats page: how the three movements work

The page is a pale score: each movement is a sheet with a double bar line on the left and five staff lines across the top, the words on one side and the tool on the other. Movement 1 adds two waves. The first note is fixed at 220 hertz and the second is chosen, and the sum swells and fades at a rate equal to the difference of the two frequencies, with the pitch heard at the average. The picture is drawn slowed down (30 and 32 cycles in a window of two swells) and says so. Movement 2 tunes a string: a reference note of 440 hertz, a string that starts off by a seeded amount (9, minus 6, 3.5, minus 12, 7), and a peg slider, with a gauge and a swell rate. When the swells stop within a quarter of a hertz it says the string is in tune. Movement 3 moves the notes up to 60 hertz apart and describes swells, flutter and roughness. Sources disagree between about 7 and 40 hertz on where beats turn into roughness, so the zones are called rough guides. The Listen buttons play two pure tones with `hold()` from `sound.ts` for three seconds, only when pressed. Without a script each movement shows one picture or table.

- `src/data/beats.ts` holds all the words, the takeaways and the sources.
- `src/lib/beats.ts` holds the beat sums and the drawings as SVG text.
- `src/components/beats/Score.astro` is the frame and `Panel*.astro` is one movement each.
- `src/scripts/beats/beats.ts` starts all three movements and plays the notes.

## The sunflower page: how the three rings work

The page is three full-width brown bands, like the zones of a flower head, each with the words on one side and a round picture on the other (the sides swap on the second band). The model is Vogel's: seed n sits at a distance proportional to the square root of n and is turned by a fixed angle from the one before. Ring 1 has an angle slider (90 to 180 degrees), a seed count and four picks (90, 120, 144 and 137.5 golden). The golden angle is 180 times (3 minus the square root of 5), about 137.508, and the page notes that 137.5 is rounded. It says how many straight rays a simple fraction gives. Ring 2 colours seeds by their number modulo a Fibonacci number to show that many spiral arms, and gives the neighbouring Fibonacci numbers for the other direction. The typical pairs (34 and 55 for sunflowers, 8 and 13 for pine cones) are marked as typical. Ring 3 is a toy gap measure made for the page: the biggest empty circle as a share of the average seed spacing, drawn for each angle from 100 to 180. It spikes at 120, 144 and 180 degrees. The page says many other angles look about as good as the golden one at this size, as one source says, and mentions a gerbera study that found spirals without the golden angle. Without a script each ring shows one picture.

- `src/data/phyllo.ts` holds all the words, the takeaways and the sources.
- `src/lib/phyllo.ts` holds the seed model, the gap measure and the drawings as SVG text.
- `src/components/phyllo/Head.astro` is the frame and `Panel*.astro` is one ring each.
- `src/scripts/phyllo/phyllo.ts` starts all three rings.

## The pendulum page: how the three pendulums work

The page is a dark wood wall with a thin line under each section, the words on one side and a pendulum drawing on the other (sides swap on the second). The small-swing rule is the one from the sources: one full swing takes 2 pi times the square root of length over gravity. Pendulum 1 changes the length and the place (Earth 9.81, Mars 3.71, Moon 1.62, rounded). Pendulum 2 changes the weight, which makes no difference, and the size of the swing, for which the page uses the exact period from the arithmetic-geometric mean (about 0.4 per cent longer at 15 degrees, 1.7 at 30, 7.3 at 60 and 18 at 90). Pendulum 3 sets a length against the seconds pendulum of about 0.994 metres and works out the seconds a clock would gain or lose in a day. The Swing buttons run a twelve second swing, drawn with a plain cosine, only after they are pressed, and press again to stop. Jupiter is left out because its gravity depends on the definition. Without a script each pendulum shows one picture or table.

- `src/data/pendulum.ts` holds all the words, the takeaways and the sources.
- `src/lib/pendulum.ts` holds the periods, the drift of a clock and the drawing as SVG text.
- `src/components/pendulum/Wall.astro` is the frame and `Panel*.astro` is one pendulum each.
- `src/scripts/pendulum/pendulum.ts` starts all three pendulums and the Swing buttons.

## The sorting page: how the three trays work

The page is a green card table with three rounded trays with a cream rim, one after the other, side by side on a very wide screen. The three methods are plain bubble sort, insertion sort and top-down merge sort, written out in `src/lib/sorting.ts` so each step can be shown and each comparison counted. Tray 1 is a row of eight bars that are real buttons: pressing one swaps it with its right neighbour. The fewest swaps of neighbours that sort a row is the number of inversions, which the page counts and compares with the reader's swaps. Tray 2 steps or runs one method on a seeded list of twelve and shows the comparisons and moves, with a note for each step. The Run button runs only when pressed. Tray 3 sorts a seeded list of up to 500 items with each method, counts the real comparisons and shows the n times n minus 1, over 2 maximum and the floor of log base 2 of n factorial. The page says that other versions of a method, for example a bubble sort that does not stop early, may count differently. Without a script each tray shows one picture or table.

- `src/data/sorting.ts` holds all the words, the takeaways and the sources.
- `src/lib/sorting.ts` holds the three methods, the counts, the bounds and the drawings as SVG text.
- `src/components/sorting/Table.astro` is the frame and `Panel*.astro` is one tray each.
- `src/scripts/sorting/sorting.ts` builds the bars and starts all three trays.

## The Rosetta Stone page: how the three bands work

The page is a dark basalt slab with gold lettering, three rows, each with the words on one side and a tool on the other (swapping sides on the second). The history is from the sources: a decree for Ptolemy V of 196 BCE in hieroglyphs, demotic and Greek, found in 1799, in the British Museum since 1802, Champollion's announcement on 27 September 1822 and Thomas Young's earlier steps. Where sources differ (July or August for the find, 1801 or 1802 for the transfer) the page gives both. Band 1 draws the stone in three bands and describes each script. Band 2 puts the cartouches of Ptolemy and Cleopatra in two rows of signs, and pressing a sign of the first name lights the same sign in the second with its sound (p, t, o and l are shared). The signs are simplified shapes made for the page, not the real hieroglyphs, the spelling of the names is simplified, and the page says so. Band 3 is a toy picture puzzle in English that shows how pictures can stand for sounds, to introduce sound signs, whole word signs and determinatives. The title avoids the banned word "unlocked", which the topic check caught. Without a script each band shows one picture or table.

- `src/data/rosetta.ts` holds all the words, the takeaways and the sources.
- `src/lib/rosetta.ts` holds the scripts, the simplified signs, the two names, the puzzles and the drawings as SVG text.
- `src/components/rosetta/Slab.astro` is the frame and `Panel*.astro` is one band each.
- `src/scripts/rosetta/rosetta.ts` starts all three bands.

## The moon page: how the three boards work

The page is a green chalkboard with chalk white lettering, three rows, each with the words on one side and a chalk drawing on the other (sides swap on the second). Kepler's third law is for things going round the Sun, with years and astronomical units. Board 1 slides a distance and gives the time as the distance to the power of one and a half, and its table checks five planets (the time squared over the distance cubed comes out within a thousandth of 1). Board 2 uses Newton's form, mass = 4 pi squared times distance cubed over G times time squared, in metres, kilograms and seconds. The Moon gives the Earth's mass to about 1 per cent (computed 1.010, as a source says) and Ganymede and Callisto both give Jupiter's accepted mass to within a thousandth. Board 3 keeps the distance at 384,400 kilometres and changes the mass of the planet on a log scale from a tenth of an Earth to about 3000, with the time falling as the square root of the mass. The page says it is a made-up moon. Orbit numbers, G, and the masses of the Earth and Jupiter come from the sources named on the page. Without a script each board shows one picture or table.

- `src/data/kepler.ts` holds all the words, the takeaways and the sources.
- `src/lib/kepler.ts` holds Kepler's law, Newton's form, the moons and the drawings as SVG text.
- `src/components/kepler/Chalk.astro` is the frame and `Panel*.astro` is one board each.
- `src/scripts/kepler/kepler.ts` starts all three boards.

## The four colours page: how the three tables work

The page is a map room in warm paper tones, three rows with the words on one side and a round made-up map on the other (sides swap on the second). A map is a set of regions, and two regions that share a border get different colours. The page uses the usual rule that regions meeting only at a point are not neighbours, and says so. Table 1 is a made-up map of eleven regions (a hub, a ring of five and an outer ring of five turned half a step) that the reader colours by hand: the regions are real buttons in the picture (Enter or Space colours one, with a visible focus ring), the four colours are numbered and each region shows its number so colour is not the only clue, and clashing neighbours get a dark outline. Table 2 is a wheel, a hub with a ring of 3 to 11 regions, and runs a full search with three or four colours. An even ring needs three colours and an odd ring four. Table 3 colours the map by a quick rule (greedy, in a seeded order) and shows that it can use four, five or six colours, then runs a full search that finds four. The page says that the greedy result was found by running it and is not from a source. The history (Guthrie 1852, Kempe 1879, Heawood 1890, Appel and Haken 1976, a shorter proof in the 1990s) is from the sources, and where they differ on a year the page says so. Without a script each table shows one picture.

- `src/data/colours.ts` holds all the words, the takeaways and the sources.
- `src/lib/colours.ts` holds the maps, the searches and the drawings as SVG text.
- `src/components/colours/Room.astro` is the frame and `Panel*.astro` is one table each.
- `src/scripts/colours/colours.ts` starts all three tables.

## The ocean waves page: how the three stretches work

The page is deep sea blue with foam white lettering, three stretches of shore with the words on one side and a drawing on the other (sides swap on the second). Stretch 1 uses the deep-water speed, the square root of gravity times the wavelength over 2 pi, so a longer wave is faster, with a table of the time to cross 1000 kilometres (so a swell outruns short waves) and the rule that deep means deeper than half a wavelength. Stretch 2 uses the shallow-water speed, the square root of gravity times the depth, for a very long wave such as a tsunami: 198 metres a second, 713 kilometres an hour, in 4000 metres, and 113 in 100 metres. The slider is on a log scale. Stretch 3 follows a long wave along a made-up beach that slopes evenly from 4000 metres to the shore over 200 kilometres, with the time worked out in steps (about 33 minutes against about 17 at open-sea speed). The height of the wave in the drawing is not to scale, and the page says it is not a guide to safety. The depth at which a wave breaks is left out because no source was found. Without a script each stretch shows one picture or table.

- `src/data/waves.ts` holds all the words, the takeaways and the sources.
- `src/lib/waves.ts` holds the wave speeds, the made-up beach and the drawings as SVG text.
- `src/components/waves/Shore.astro` is the frame and `Panel*.astro` is one stretch each.
- `src/scripts/waves/waves.ts` starts all three stretches.

## The password page: how the three locks work

The page is a dark steel vault door with brass, three rows, each with the words on one side and a drawing on the other (sides swap on the second). It explains the maths of guessing and says it is not security advice. The strength of a random password is its length times the base 2 logarithm of the size of the set, written in bits, and each bit doubles the tries. Lock 1 picks a set of characters (10, 26, 52, 62 or 94) and a length, and shows the bits and the average time to hit the password, which is the time to try half of all possibilities, for three made-up speeds: one guess a second for a web login that limits guesses, ten thousand a second for a stolen file with a slow hash, and ten billion a second for a stolen file with a fast hash. The speeds are round numbers inspired by the order of magnitude in the sources. Lock 2 compares random words from a list of 7776 (about 12.9 bits a word, general knowledge that the page says was not confirmed in the search) with random characters from 94. Lock 3 shows four kinds of password, including a habit with a made-up set of 100,000 words, and why a habit is weaker than it looks. The page gives no minimum length because sources disagree. Without a script each lock shows one picture or table.

- `src/data/vault.ts` holds all the words, the takeaways and the sources.
- `src/lib/vault.ts` holds the sums, the made-up speeds and the drawings as SVG text.
- `src/components/vault/Door.astro` is the frame and `Panel*.astro` is one lock each.
- `src/scripts/vault/vault.ts` starts all three locks.

## The ice page: how the three layers work

The page is deep winter blue with ice white lettering, three layers of a frozen lake with the words on one side and a drawing on the other (sides swap on the second). Layer 1 uses the rule that the share of a floating thing under the surface is its density over the density of the water: ice is about 917 kilograms per cubic metre, fresh water 1000 and sea water 1025, so 91.7 and 89.5 per cent. A density slider (200 to 1300) shows a block that sinks above the density of the water. The page says that real icebergs vary and that about 90 per cent is the usual figure. Layer 2 steps a lake through four stages (warm summer, autumn, winter cold, ice on top) with typical temperatures, the idea that fresh water is heaviest at about 4 degrees, and the layered lake under ice. No table of the density of water against temperature was found, so none is given. Layer 3 is a toy bottle that shows water taking 1000 over 917, about 9 per cent, more room as ice. Without a script each layer shows one picture or table.

- `src/data/ice.ts` holds all the words, the takeaways and the sources.
- `src/lib/ice.ts` holds the floating rule, the lake stages, the bottle and the drawings as SVG text.
- `src/components/ice/Lake.astro` is the frame and `Panel*.astro` is one layer each.
- `src/scripts/ice/ice.ts` starts all three layers.

## The guitar fret page: how the three positions work

The page is warm dark wood with brass, three positions on a neck, with the words on one side and a drawing on the other (sides swap on the second). The pitch of a string is inversely proportional to the length that vibrates, so halving it doubles the pitch. In equal temperament each fret raises the pitch by the twelfth root of 2, about 1.0595, so the distance from the nut to fret n is the scale length times 1 minus 2 to the power minus n over 12, and the twelfth fret is at half. Position 1 draws frets 1 to 12 for two common scale lengths (648 mm and 629 mm, the conversions of 25.5 and 24.75 inches, which the page does not tie to a maker) and tells how far each fret is from the nut and how much string is left. Position 2 shows the shrinking gaps (each fret takes about 5.6 per cent off what is left, the rule of dividing by 17.817 is a shortcut for it) and plays the note at a fret with `pluck()` from `sound.ts` only when Play is pressed, for the six open strings of the usual tuning. Position 3 compares the fret of equal temperament with the place of a simple fraction for an octave, fifth, fourth and major third, in millimetres and cents (0, 2, 2 and 13.7). Without a script each position shows one picture or table.

- `src/data/frets.ts` holds all the words, the takeaways and the sources.
- `src/lib/frets.ts` holds the fret formula, the strings, the intervals and the drawings as SVG text.
- `src/components/frets/Neck.astro` is the frame and `Panel*.astro` is one position each.
- `src/scripts/frets/frets.ts` starts all three positions and plays the notes.

## The noise cancelling page: how the three parts work

The page is dark graphite with a soft teal, three parts of a pair of headphones, with the words on one side and a drawing on the other (sides swap on the second). The model is plain: a steady tone is cancelled by adding the same tone turned upside down, and if that copy is late by a time the part left is 2 times the sine of half the phase error, as a share of the noise. Part 1 draws the noise, the late copy and the sum for a chosen pitch (100 to 2000 hertz) and delay (0 to 1 millisecond). Past a sixth of a period late the sum is louder than the noise. Part 2 graphs what is left against pitch for a chosen delay and says where the copy stops helping, one over six times the delay. The graph comes and goes at higher pitches because the delay is sometimes a whole number of periods, which the page says is a quirk of the model. Part 3 turns a phase error into what is left (5.7 degrees leaves about a tenth, a cut of 20 decibels) and into the time it takes at 100, 500, 1000 and 2000 hertz. The sources say the method works best on steady, low sounds and that the cups block the higher sounds. No cutoff of about 1000 hertz was found, so none is given. No sound is played on this page. Without a script each part shows one picture or table.

- `src/data/anc.ts` holds all the words, the takeaways and the sources.
- `src/lib/anc.ts` holds the delay model and the drawings as SVG text.
- `src/components/anc/Cups.astro` is the frame and `Panel*.astro` is one part each.
- `src/scripts/anc/anc.ts` starts all three parts.

## The eclipse page: how the three parts work

The page is a night sky with a pale gold edge, three parts with the words on one side and a drawing on the other (sides swap on the second). The Sun is about 1.39 million kilometres across and the Moon about 3475, so about 400 times wider, and the Sun is about 400 times further away. Part 1 draws the Sun and the Moon one over the other as they look in the sky for a chosen Moon distance (about 363,100 to 405,700 kilometres) and Sun distance (147.5 to 152.6 million kilometres): the Moon looks 29.4 to 32.9 arcminutes wide and the Sun 31.4 to 32.4, which agrees with a table in the sources, so a near Moon covers the Sun (total) and a far one leaves a ring (annular). Part 2 works out the length of the Moon's shadow by similar triangles (369,000 to 382,000 kilometres, against the Moon's distance) and draws the cone, with the Moon and Earth much too big and the page saying so. Part 3 shows the height of the Moon at new moon round its orbit with a tilt of 5.14 degrees. The limit of about 1.5 degrees, and so the share of one new moon in five, is a rough value worked out for the page and not from a source, and the page says so. No sound is played on this page. Without a script each part shows one picture or table.

- `src/data/eclipse.ts` holds all the words, the takeaways and the sources.
- `src/lib/eclipse.ts` holds the sizes, the shadow, the tilt and the drawings as SVG text.
- `src/components/eclipse/Sky.astro` is the frame and `Panel*.astro` is one part each.
- `src/scripts/eclipse/eclipse.ts` starts all three parts.

## The reaction time page: how the three tests work

The page is a dark bench with a bright signal box, three tests with the words on one side and the test on the other (sides swap on the second). The tests run in the browser, nothing is saved or sent anywhere, and the page says it is a toy and not a medical test. Test 1 times your own reaction: Start, a random wait of 1 to 4.5 seconds, the box turns green and says Now, and you press the big box, or Space or Enter, as fast as you can. A press before Now does not count. The last five times are drawn as bars with the average. The cue is a colour and a word, not a flash. Test 2 multiplies a speed by a time (distance is speed times time) and shows the fall of a ruler, half the pull of gravity times the time squared, about 20 centimetres in 200 milliseconds. Test 3 is a choice between Left and Right, with the left and right arrow keys as well as the buttons, to compare with the simple test, after Donders's work of 1868. Typical times come from the sources, which differ, so the page says to compare your own tries with each other. Age, tiredness and the like are not mentioned because no source was found. Without a script each test shows one picture or table.

- `src/data/react.ts` holds all the words, the takeaways and the sources.
- `src/lib/react.ts` holds the distance and ruler sums and the drawings as SVG text.
- `src/components/react/Bench.astro` is the frame and `Panel*.astro` is one test each.
- `src/scripts/react/react.ts` runs the three tests in the browser.

## The calendar page: how the three parts work

The page is a calendar paper that shows the days around a change, with three parts. Part 1 turns a date from the Julian calendar into the Gregorian one and back, and says which weekday it falls on. A date that never happened, such as 10 October 1582, is named as one that was skipped. Part 2 is a slider for the length of the year. It shows how far a calendar drifts from the seasons over the years, with the Julian year of 365.25 days and the Gregorian one of 365.2425 days against 365.2422. Part 3 lists six places that changed at different times, from 1582 to 1923, and draws the days around each change and how many were left out. The sums use the Julian day number and were checked against the dates in the sources. The page gives no date for Holland because the sources differ. Without a script each part shows one picture or table.

- `src/data/cal.ts` holds all the words, the takeaways and the sources.
- `src/lib/cal.ts` holds the date sums, the six changes and the drawings as SVG text.
- `src/components/cal/Page.astro` is the frame and `Panel*.astro` is one part each.
- `src/scripts/cal/cal.ts` runs the three parts in the browser.

## The Monty Hall page: how the three acts work

The page is a dark red stage with gold, three acts with the words on one side and the tool on a panel on the other (sides swap on the second act). Act 1 is the game: three doors that are buttons, the host opens a goat door, then Stay or Switch, with one score for stays and one for switches kept for the visit. Act 2 changes the number of doors from 3 to 100 and shows the chances (staying wins 1 in n, switching n minus 1 in n), and a button plays 1,000 random games. Act 3 lists every case for three kinds of host (one who knows and always opens a goat, one who opens at random, one who offers a switch only when you picked the car) and works out the chance from the cases that fit. The play is random each time (`Math.random`) and nothing is saved or sent. The page says it is a toy. The trick host is made up for the page, and the page says so. Without a script each act shows one table or picture.

- `src/data/monty.ts` holds all the words, the takeaways and the sources.
- `src/lib/monty.ts` holds the chances, the list of cases and the drawings as SVG text.
- `src/components/monty/Stage.astro` is the frame and `Panel*.astro` is one act each.
- `src/scripts/monty/monty.ts` runs the three acts in the browser.

## The braille page: how the three spreads work

The page is a paper book with a spread for each idea, the words on the left page and the tool on the right (the pages stack on a phone). Spread 1 is one cell: six round buttons, numbered like the dots (1, 2, 3 down the left, 4, 5, 6 down the right). Raise some and the page says whether the pattern is a letter, the capital sign, the number sign or the space, and how many patterns there are (2 to the power 6 is 64, or 63 with at least one dot). Spread 2 draws the alphabet in three rows and lets you pick a row to see the dots that are new in it (K to T add dot 3, U to Z add dots 3 and 6, W is J with dot 6). Spread 3 writes your own text in cells, with a capital sign before a capital letter and a number sign before a run of digits. Only English letters, numbers and spaces are shown. Punctuation and short forms are left out because the sources were not checked for them, and the page says so. Without a script each spread shows one picture or table.

- `src/data/braille.ts` holds all the words, the takeaways and the sources.
- `src/lib/braille.ts` holds the letter patterns and the cell drawings as SVG text.
- `src/components/braille/Book.astro` is the frame and `Panel*.astro` is one spread each.
- `src/scripts/braille/braille.ts` runs the three spreads in the browser.

## The birthday page: how the three rooms work

The page is a night blue party wall with three rooms side by side (stacked on a phone), the words first and the tool under them. Room 1 is a year of 365 small squares. Next guest gives a random birthday and fills that day, a second guest on a filled day turns it red, and Run 1,000 parties plays the game a thousand times and reports the average (near 25) and the middle. Room 2 slides the number of people from 2 to 100 and draws the chance of a shared birthday, 1 minus 365/365 times 364/365 and so on, with the number of pairs (n times n minus 1 over 2). Room 3 slides the room size to 365 and draws a second, dashed curve for a match with you, 1 minus (364/365) to the power n, which needs 253 other people to pass 50 per cent (worked out here). Leap days and the uneven spread of real birthdays are left out and the page says so. The play is random (`Math.random`) and the page says it is a toy. Without a script each room shows a table or a made-up room drawn from a fixed seed.

- `src/data/birthday.ts` holds all the words, the takeaways and the sources.
- `src/lib/birthday.ts` holds the chances, the year grid and the charts as SVG text.
- `src/components/birthday/Hall.astro` is the frame and `Panel*.astro` is one room each.
- `src/scripts/birthday/birthday.ts` runs the three rooms in the browser.

## Where things are

```
src/lib/daily.ts         the daily settings (name, time zone, address) and date sums in that time zone
src/lib/schedule.ts      which edition is today's, and the streak rules
src/data/editions.ts     the schedule of daily editions: number, date, status, title, question, goals
src/editions/<slug>/     one daily edition: Edition.astro, model.ts, draw.ts, sim.ts, edition.css, cover.svg, preview.png
src/components/daily/    the parts every edition shares: steps, questions, guesses, reveals, the end
src/scripts/daily/       the edition flow, the home page, and the progress kept in the browser
src/styles/daily.css     the shared look of the editions, the home page and the archive
src/pages/index.astro    the home page: today's discovery
src/pages/archive/       all editions so far
src/pages/daily/[n]/     the address of each edition, /daily/<number>/, and its cover
src/pages/library/       the library: the grid of all topics (this used to be the home page)
tools/schedule.mjs       prints the schedule and warns about empty days (npm run schedule)
tools/og-images.mjs      makes the link preview picture of each edition (npm run og)
docs/edition-ideas.md    ideas for coming editions, with the bar each one has to meet
drafts/                  editions that were started but not finished (outside src, so not built)
src/data/topics.ts       the list of all topics
src/data/gambits.ts      everything the chess page says: games, scenes, field guide, sources
src/data/peru.ts         everything the Peru page says: shots, brick stamps, year line, sources
src/data/dutch.ts        everything the Dutch page says: stops, pretend numbers, route, sources
src/data/radiation/      the radiation page: en.ts and nl.ts (the words), index.ts (the numbers), types.ts
src/data/tides.ts        everything the tides page says: benches, takeaways, sources
src/data/primes.ts       everything the primes page says: drawers, takeaways, sources
src/data/strings.ts      everything the strings page says: lessons, takeaways, sources
src/data/seasons.ts      everything the seasons page says: instruments, places, takeaways, sources
src/data/morse.ts        everything the Morse page says: messages, takeaways, sources
src/data/bridges.ts      everything the bridges page says: spans, takeaways, sources
src/data/clocks.ts       everything the clocks page says: plates, takeaways, sources
src/data/chance.ts       everything the chance page says: experiments, takeaways, sources
src/data/bits.ts         everything the bits page says: panels, takeaways, sources
src/data/light.ts        everything the light page says: panels, takeaways, sources
src/data/maps.ts         everything the maps page says: panels, takeaways, sources
src/data/lock.ts         everything the lock page says: benches, takeaways, sources
src/data/bread.ts        everything the bread page says: stops, takeaways, sources
src/data/konigsberg.ts   everything the Königsberg page says: panels, takeaways, sources
src/data/sky.ts           everything the sky page says: windows, takeaways, sources
src/data/rhythm.ts        everything the rhythm page says: boards, takeaways, sources
src/data/cannon.ts        everything the cannon page says: panels, takeaways, sources
src/data/cipher.ts        everything the cipher page says: tries, takeaways, sources
src/data/leaves.ts        everything the leaves page says: panels, takeaways, sources
src/data/bees.ts          everything the bee page says: looks, takeaways, sources
src/data/thermostat.ts    everything the thermostat page says: strips, takeaways, sources
src/data/growth.ts        everything the growth page says: pages, takeaways, sources
src/data/leap.ts          everything the leap year page says: pages, takeaways, sources
src/data/rings.ts         everything the tree ring page says: cuts, takeaways, sources
src/data/loud.ts          everything the loudness page says: meters, takeaways, sources
src/data/moon.ts          everything the Moon page says: stations, takeaways, sources
src/data/search.ts        everything the search engine page says: drawers, takeaways, sources
src/data/nim.ts           everything the Nim page says: tries, takeaways, sources
src/data/quake.ts         everything the earthquake page says: strips, takeaways, sources
src/data/shrink.ts        everything the file compression page says: packs, takeaways, sources
src/data/eye.ts           everything the eye page says: tests, takeaways, sources
src/data/tongues.ts       everything the languages page says: cards, takeaways, sources
src/data/scale.ts          everything the solar system page says: stops, takeaways, sources
src/data/scope.ts          everything the sound page says: screens, takeaways, sources
src/data/aqueduct.ts       everything the aqueduct page says: hills, takeaways, sources
src/data/zones.ts          everything the time zone page says: maps, takeaways, sources
src/data/loan.ts           everything the loan page says: lines, takeaways, sources
src/data/volcano.ts        everything the volcano page says: vents, takeaways, sources
src/data/cell.ts           everything the battery page says: benches, takeaways, sources
src/data/heart.ts          everything the heart page says: beats, takeaways, sources
src/data/bow.ts            everything the rainbow page says: drops, takeaways, sources
src/data/camera.ts         everything the camera page says: shots, takeaways, sources
src/data/press.ts          everything the printing press page says: benches, takeaways, sources
src/data/ttt.ts            everything the tic-tac-toe page says: slates, takeaways, sources
src/data/gps.ts            everything the GPS page says: channels, takeaways, sources
src/data/photo.ts          everything the photosynthesis page says: hours, takeaways, sources
src/data/plx.ts            everything the parallax page says: plates, takeaways, sources
src/data/ear.ts            everything the ear page says: rooms, takeaways, sources
src/data/antikythera.ts   everything the Antikythera page says: parts, takeaways, sources
src/data/ecc.ts            everything the error correcting codes page says: counters, takeaways, sources
src/data/river.ts          everything the river page says: stops, takeaways, sources
src/data/alpha.ts          everything the alphabet page says: drawers, takeaways, sources
src/data/pyth.ts           everything the Pythagoras page says: slabs, takeaways, sources
src/data/face.ts           everything the Moon face page says: prints, takeaways, sources
src/data/lungs.ts          everything the lungs page says: jars, takeaways, sources
src/data/hanoi.ts          everything the Towers of Hanoi page says: altars, takeaways, sources
src/data/keys.ts           everything the musical scale page says: keys, takeaways, sources
src/data/compass.ts         everything the compass page says: charts, takeaways, sources
src/data/tele.ts           everything the telescope page says: stations, takeaways, sources
src/data/roman.ts          everything the Roman numerals page says: carvings, takeaways, sources
src/data/brine.ts          everything the salty sea page says: pans, takeaways, sources
src/data/hotel.ts          everything the Hilbert hotel page says: floors, takeaways, sources
src/data/muscle.ts         everything the muscle page says: boards, takeaways, sources
src/data/transit.ts        everything the transit map page says: sheets, takeaways, sources
src/data/barcode.ts        everything the barcode page says: windows, takeaways, sources
src/data/mountains.ts      everything the mountains page says: trays, takeaways, sources
src/data/quill.ts          everything the punctuation page says: spreads, takeaways, sources
src/data/musicbox.ts       everything the music box page says: compartments, takeaways, sources
src/data/halflife.ts       everything the rock age page says: alcoves, takeaways, sources
src/data/sudoku.ts         everything the sudoku page says: puzzles, takeaways, sources
src/data/water.ts        everything the water page says: stops, the shares of Earth's water, takeaways, sources
src/data/nerve.ts          everything the nerve page says: screens, takeaways, sources
src/data/stages.ts         everything the rocket stages page says: sheets, takeaways, sources
src/data/jars.ts           everything the insurance page says: jars, takeaways, sources
src/data/abacus.ts         everything the abacus page says: frames, takeaways, sources
src/data/aurora.ts         everything the aurora page says: stops, takeaways, sources
src/data/flask.ts          everything the thermos page says: boards, takeaways, sources
src/data/kaleido.ts        everything the kaleidoscope page says: eyepieces, takeaways, sources
src/data/charts.ts         everything the misleading charts page says: slides, takeaways, sources
src/data/bloodtypes.ts     everything the blood types page says: branches, takeaways, sources
src/data/lighthouse.ts     everything the lighthouse page says: rooms, takeaways, sources
src/data/retro.ts          everything the retrograde page says: seats, takeaways, sources
src/data/life.ts           everything the Game of Life page says: sheets, takeaways, sources
src/data/dial.ts           everything the sundial page says: slabs, takeaways, sources
src/data/prices.ts         everything the inflation page says: lines, takeaways, sources
src/data/comb.ts           everything the honeycomb page says: cells, takeaways, sources
src/data/beats.ts          everything the beats page says: movements, takeaways, sources
src/data/phyllo.ts         everything the sunflower page says: rings, takeaways, sources
src/data/pendulum.ts       everything the pendulum page says: hooks, takeaways, sources
src/data/sorting.ts        everything the sorting page says: trays, takeaways, sources
src/data/rosetta.ts        everything the Rosetta Stone page says: bands, takeaways, sources
src/data/kepler.ts         everything the moon page says: boards, takeaways, sources
src/data/colours.ts        everything the four colours page says: tables, takeaways, sources
src/data/waves.ts          everything the ocean waves page says: stretches, takeaways, sources
src/data/vault.ts          everything the password page says: locks, takeaways, sources
src/data/ice.ts            everything the ice page says: layers, takeaways, sources
src/data/frets.ts          everything the guitar fret page says: positions, takeaways, sources
src/data/anc.ts            everything the noise cancelling page says: parts, takeaways, sources
src/data/eclipse.ts        everything the eclipse page says: parts, takeaways, sources
src/data/react.ts          everything the reaction time page says: tests, takeaways, sources
src/data/cal.ts          everything the calendar page says: parts, takeaways, sources
src/data/monty.ts          everything the Monty Hall page says: acts, takeaways, sources
src/data/braille.ts        everything the braille page says: spreads, takeaways, sources
src/data/birthday.ts       everything the birthday page says: rooms, takeaways, sources
src/pages/index.astro    the homepage (hero, filter, grid)
src/pages/<slug>/        one folder per topic.  src/pages/nl/<slug>/: the Dutch versions
src/layouts/             BaseLayout (page shell) and TopicLayout (topic frame)
src/components/          header, footer, topic card, "coming soon" block
src/components/chess/    the chess page: the film, the field guide, the piece sprite
src/components/peru/     the Peru page: the dig and its seven tools
src/components/dutch/    the Dutch page: the film frame, one file per stop, the coin
src/components/radiation/ the radiation page: the zoom frame, one file per scene
src/components/tides/    the tides page: the quay with its staff, one file per tool
src/components/primes/   the primes page: the cabinet of drawers, one file per tool
src/components/strings/  the strings page: the row of strings, one file per lesson
src/components/seasons/  the seasons page: the wall with its four instruments
src/components/morse/    the Morse page: the tape and its four tools
src/components/bridges/  the bridges page: the crossing and its four blueprints
src/components/clocks/   the clocks page: the movement and its four plates
src/components/chance/   the chance page: the notebook and its four experiments
src/components/bits/     the bits page: the dock, the four panels and the frame
src/components/light/    the light page: the beam, the four panels and the frame
src/components/maps/     the maps page: the globe and map pairs, three panels and the frame
src/components/lock/     the lock page: the pin lock picture, four benches and the frame
src/components/bread/    the bread page: four stops and the frame
src/components/konigsberg/ the Königsberg page: the town map, four panels and the frame
src/components/sky/       the sky page: four windows and the frame
src/components/rhythm/    the rhythm page: four boards and the frame
src/components/cannon/    the cannon page: three panels and the frame
src/components/cipher/    the cipher page: the wheel, four tries and the frame
src/components/leaves/    the leaves page: three panels and the frame
src/components/bees/      the bee page: the comb and map pair, four looks and the frame
src/components/thermostat/ the thermostat page: four strip charts and the frame
src/components/growth/    the growth page: four panels and the frame
src/components/leap/       the leap year page: four almanac pages and the frame
src/components/rings/      the tree ring page: four cuts and the stump frame
src/components/loud/       the loudness page: four meters and the meter frame
src/components/moon/       the Moon page: four stations and the room frame
src/components/search/     the search engine page: four drawers and the card frame
src/components/nim/        the Nim page: four tries, the table frame and the sticks
src/components/quake/      the earthquake page: four strips and the wall frame
src/components/shrink/     the file compression page: four packs and the table frame
src/components/eye/        the eye page: four tests and the room frame
src/components/tongues/    the languages page: four cards and the desk frame
src/components/scale/      the solar system page: four stops and the road frame
src/components/scope/      the sound page: four screens and the scope frame
src/components/aqueduct/   the aqueduct page: four hills and the channel frame
src/components/zones/      the time zone page: four maps and the world frame
src/components/loan/       the loan page: five lines and the ledger frame
src/components/volcano/    the volcano page: four vents and the cone frame
src/components/cell/       the battery page: four benches and the bench frame
src/components/heart/      the heart page: four beats and the pump frame
src/components/bow/        the rainbow page: four drops and the shower frame
src/components/camera/     the camera page: four shots and the darkroom frame
src/components/press/      the printing press page: four benches and the workshop frame
src/components/ttt/        the tic-tac-toe page: four slates and the slate frame
src/components/gps/        the GPS page: four channels and the console frame
src/components/photo/      the photosynthesis page: five parts and the day frame
src/components/plx/        the parallax page: four plates and the atlas frame
src/components/ear/        the ear page: four rooms and the building frame
src/components/antikythera/  the Antikythera page: four parts and the gearbox frame
src/components/ecc/        the error correcting codes page: four counters and the office frame
src/components/river/      the river page: four stops and the valley frame
src/components/alpha/      the alphabet page: four drawers and the cabinet frame
src/components/pyth/       the Pythagoras page: four slabs and the patio frame
src/components/face/       the Moon face page: four prints and the darkroom frame
src/components/lungs/      the lungs page: four jars and the bench frame
src/components/hanoi/      the Towers of Hanoi page: four altars and the temple frame
src/components/keys/       the musical scale page: four keys and the keyboard frame
src/components/compass/     the compass page: four charts and the chart table frame
src/components/tele/       the telescope page: four stations and the tube frame
src/components/roman/      the Roman numerals page: four carvings and the wall frame
src/components/brine/      the salty sea page: four pans and the salt works frame
src/components/hotel/      the Hilbert hotel page: four floors and the hotel frame
src/components/muscle/     the muscle page: four whiteboards and the gym frame
src/components/transit/    the transit map page: four sheets and the desk frame
src/components/barcode/    the barcode page: four scanner windows and the lane frame
src/components/mountains/  the mountains page: four trays and the workshop frame
src/components/quill/      the punctuation page: three spreads and the book frame
src/components/musicbox/   the music box page: three compartments and the box frame
src/components/halflife/   the rock age page: three alcoves and the gallery frame
src/components/sudoku/    the sudoku page: four boxed puzzles and the plain table grid
src/components/water/    the water page: the river and its four stops
src/components/nerve/      the nerve page: four scope screens and the bench frame
src/components/stages/     the rocket stages page: three blueprint sheets and the title block frame
src/components/jars/       the insurance page: four jars and the village hall frame
src/components/abacus/     the abacus page: three frames and the counting house frame
src/components/aurora/     the aurora page: three stops down the sky column
src/components/flask/      the thermos page: three boards on a kitchen shelf
src/components/kaleido/    the kaleidoscope page: three eyepieces in brass rings
src/components/charts/     the misleading charts page: three slides on a dark deck
src/components/bloodtypes/ the blood types page: three branches as album pages
src/components/lighthouse/ the lighthouse page: three rooms of a tower
src/components/retro/      the retrograde page: three seats under a dome, as tabs
src/components/life/       the Game of Life page: three sheets of graph paper
src/components/dial/       the sundial page: three stone slabs
src/components/prices/     the inflation page: a till receipt with three lines
src/components/comb/       the honeycomb page: three cells of a hive
src/components/beats/      the beats page: a score in three movements
src/components/phyllo/     the sunflower page: three rings of a flower head
src/components/pendulum/   the pendulum page: a clockmaker's wall with three pendulums
src/components/sorting/    the sorting page: a card table with three trays
src/components/rosetta/    the Rosetta Stone page: a slab in three bands
src/components/kepler/     the moon page: a chalkboard with three boards
src/components/colours/    the four colours page: a map room with three tables
src/components/waves/      the ocean waves page: a shore with three stretches
src/components/vault/      the password page: a vault door with three locks
src/components/ice/        the ice page: a frozen lake in three layers
src/components/frets/      the guitar fret page: a neck with three positions
src/components/anc/        the noise cancelling page: headphones in three parts
src/components/eclipse/    the eclipse page: a sky in three parts
src/components/react/      the reaction time page: a bench with three tests
src/components/cal/      the calendar page: a calendar paper with three parts
src/components/monty/      the Monty Hall page: a stage with three acts
src/components/braille/    the braille page: a book with three spreads
src/components/birthday/   the birthday page: a party wall with three rooms
src/styles/global.css    colors, fonts, spacing: change the look here
src/styles/chess.css     boards and pieces
src/styles/dig.css       the Peru dig: gauge, layers, controls
src/styles/roll.css      the Dutch film: plain mode, film mode, bar, strip, controls
src/styles/zoom.css      the radiation zoom: plain mode, film mode, lens, bar, controls
src/styles/tides.css     the tides quay: staff, benches, controls
src/styles/primes.css    the primes cabinet: drawer fronts, trays, controls
src/styles/strings.css   the strings page: boards, strings, controls
src/styles/seasons.css   the seasons page: night wall, cards, dials, controls
src/styles/morse.css     the Morse page: desk, tape, key, tree, bars, player
src/styles/bridges.css   the bridges page: spans, piers, blueprints, controls
src/styles/clocks.css    the clocks page: case, brass plates, dials, ladder
src/styles/notebook.css  the chance page: squared paper, sticky notes, charts, doors
src/styles/bits.css      the bits page: dark board, sticky dock, panels
src/styles/light.css     the light page: dark control room, sticky beam, panels, tables
src/styles/maps.css      the maps page: atlas paper, panels, globe and map pairs
src/styles/lock.css      the lock page: dark workshop, benches, lock pictures
src/styles/bread.css     the bread page: flour white, stops with a time of day, pictures
src/styles/konigsberg.css the Königsberg page: old map paper, the town, bridges and lands
src/styles/sky.css        the sky page: dusk blue room, arches, bars
src/styles/rhythm.css     the rhythm page: dark drum machine, pads, rings
src/styles/cannon.css     the cannon page: deep space blue, planet and ball pictures
src/styles/cipher.css     the cipher page: dark writing desk, wheel and bar charts
src/styles/leaves.css     the leaves page: dark autumn room, leaf and paper strip
src/styles/bees.css       the bee page: dark honey room, comb and garden map
src/styles/thermostat.css the thermostat page: dark blue room, strip charts
src/styles/growth.css     the growth page: dark green ledger room, ruled charts
src/styles/leap.css        the leap year page: dark violet room, drift charts, month pages
src/styles/rings.css       the tree ring page: dark brown bench, stumps, charts
src/styles/loud.css        the loudness page: dark red bench, meter zones
src/styles/moon.css        the Moon page: dark room, top views, Moon face, strips
src/styles/search.css      the search engine page: dark green desk, the web, bars
src/styles/nim.css         the Nim page: dark table, matchsticks, binary table
src/styles/quake.css       the earthquake page: dark wall, seismograms, map, Earth cut
src/styles/shrink.css      the file compression page: dark table, dots, chips, bars
src/styles/eye.css         the eye page: dark room, cross and dot, eye, colour patch
src/styles/tongues.css     the languages page: light paper desk, bars, tree, quiz
src/styles/scale.css       the solar system page: dark road, strip, tables
src/styles/scope.css       the sound page: dark bench, scope screen, bars
src/styles/aqueduct.css    the aqueduct page: dark hillside, side views, quiz
src/styles/zones.css       the time zone page: dark navy room, world map, bars
src/styles/loan.css        the loan page: dark ledger, stacked charts, bars
src/styles/volcano.css     the volcano page: dark ash room, cone, bubbles, plate sections
src/styles/cell.css        the battery page: dark bench, discs, two beakers, cells
src/styles/heart.css       the heart page: dark room, flat heart, valves, big numbers
src/styles/bow.css         the rainbow page: dark rain room, drop, curve, sky
src/styles/camera.css      the camera page: dark room, pinhole, blur, toy scene, pixels
src/styles/press.css       the printing press page: dark workshop, type, frame, bars
src/styles/ttt.css         the tic-tac-toe page: dark green slate, chalk board, bars
src/styles/gps.css         the GPS page: dark console, map screens, bars
src/styles/photo.css       the photosynthesis page: pale leaf green day, dials, charts, bars
src/styles/plx.css         the parallax page: navy atlas, gold rules, sky window, bar
src/styles/ear.css         the ear page: blueprint blue, rooms, lift signs, drawings
src/styles/antikythera.css  the Antikythera page: dark bronze, plates, dials, gears
src/styles/ecc.css         the error correcting codes page: kraft paper, postcards, bits, circles
src/styles/river.css       the river page: sand paper, ribbon, charts
src/styles/alpha.css       the alphabet page: wooden drawers, plate, bars, chain
src/styles/pyth.css        the Pythagoras page: stone slabs, squares, triangles
src/styles/face.css        the Moon face page: darkroom, pegged prints, Moon and Earth drawings
src/styles/lungs.css       the lungs page: teal bench, glass jar cards, syringe and bell jar
src/styles/hanoi.css       the Towers of Hanoi page: dark stone temple, gold disks, pegs
src/styles/keys.css        the musical scale page: black page, ivory keys, keyboard drawing
src/styles/compass.css      the compass page: parchment charts, navy ink, needle drawings
src/styles/tele.css        the telescope page: night slate, brass beam, lens drawings
src/styles/roman.css       the Roman numerals page: grey stone blocks, carved letters, bars
src/styles/brine.css       the salty sea page: salt white and sea blue, pans, bars
src/styles/hotel.css       the Hilbert hotel page: navy and brass, floors, doors, digit grid
src/styles/muscle.css      the muscle page: maple floor, whiteboards, filaments
src/styles/transit.css     the transit map page: drafting desk, tracing paper, lines
src/styles/barcode.css     the barcode page: charcoal and amber, windows, bars
src/styles/mountains.css   the mountains page: stone and clay, trays, strata
src/styles/quill.css       the punctuation page: parchment and ink, spreads, lines of text
src/styles/musicbox.css    the music box page: mahogany and brass, compartments, pin grid
src/styles/halflife.css    the rock age page: sandstone and teal, arched alcoves
src/styles/sudoku.css      the sudoku page: newsprint and pencil, boxed puzzles, grids
src/styles/water.css     the water page: the river ribbon, stops, bars, air box, mountain
src/styles/nerve.css       the nerve page: near black and cyan, scope screens, traces
src/styles/stages.css      the rocket stages page: blueprint blue and white, sheets, bars
src/styles/jars.css        the insurance page: warm paper and green, jars, bars
src/styles/abacus.css      the abacus page: bamboo and red lacquer, frames, beads
src/styles/aurora.css      the aurora page: night blue and green, the dotted column, drawings
src/styles/flask.css       the thermos page: cream and blue tiles, boards, curves
src/styles/kaleido.css     the kaleidoscope page: dark violet and brass, rings, mirrors
src/styles/charts.css      the misleading charts page: slate and white slides, bars, lines, circles
src/styles/bloodtypes.css  the blood types page: sepia and rose, album cards, squares
src/styles/lighthouse.css  the lighthouse page: night blue and lamp yellow, rooms with round windows
src/styles/retro.css       the retrograde page: night violet, a dome edge, tabs
src/styles/life.css        the Game of Life page: graph paper and green ink
src/styles/dial.css        the sundial page: sandstone slabs
src/styles/prices.css      the inflation page: grey receipt paper in monospace
src/styles/comb.css        the honeycomb page: dark hive frame and amber walls
src/styles/beats.css       the beats page: pale score with staff lines
src/styles/phyllo.css      the sunflower page: brown bands and amber seeds
src/styles/pendulum.css    the pendulum page: dark wood and brass
src/styles/sorting.css     the sorting page: green felt and cream bars
src/styles/rosetta.css     the Rosetta Stone page: dark basalt and gold
src/styles/kepler.css      the moon page: green chalkboard
src/styles/colours.css     the four colours page: warm paper and a round map
src/styles/waves.css       the ocean waves page: deep blue and foam white
src/styles/vault.css       the password page: dark steel and brass
src/styles/ice.css         the ice page: winter blue and ice white
src/styles/frets.css       the guitar fret page: dark wood and brass
src/styles/anc.css         the noise cancelling page: graphite and teal
src/styles/eclipse.css     the eclipse page: night sky and pale gold
src/styles/react.css       the reaction time page: dark bench and a bright signal
src/styles/cal.css       the calendar page: paper and ink
src/styles/monty.css       the Monty Hall page: dark red curtain and gold
src/styles/braille.css     the braille page: paper and purple ink
src/styles/birthday.css    the birthday page: night blue and coral
src/previews/            one SVG drawing per topic, shown on its cover
src/lib/                 small helpers (cover text color, loading the drawings)
src/lib/siteText.ts      the words around the topics (header, footer, headings) in English and Dutch
src/lib/text.ts          fill {slots} in a line, and pick singular or plural
src/lib/chess/           chess pieces, still diagrams, and the build-time analysis of games
src/lib/dutch/           drawing helpers, background strips, map and painting for the Dutch page
src/lib/rand.ts          repeatable random numbers.  src/lib/svgpath.ts: smooth curves for drawings
src/lib/calendar.ts        calendar maths for the leap year page
src/lib/rings.ts           seeded climate, ring widths and best-fit search for the tree ring page
src/lib/decibel.ts         decibel maths and exposure rules for the loudness page
src/lib/moon.ts            Moon phase, rise time and eclipse maths and drawings for the Moon page
src/lib/search.ts          the web of eight pages, index, crawl, scores and PageRank
src/lib/nim.ts             nim-sum and winning moves for the Nim page
src/lib/quake.ts           wave maths and drawings for the earthquake page
src/lib/shrink.ts          runs, repeats, Huffman codes and bit counts for the compression page
src/lib/eye.ts             blind spot, pupil, afterimage and letter size maths for the eye page
src/lib/tongues.ts         word cards, similarity, family tree and sound shifts for the languages page
src/lib/scale.ts           planets, scale model and trip time maths for the solar system page
src/lib/wave.ts            wave sums, note names and scope drawings for the sound page
src/lib/aqueduct.ts        fall, pressure and crossing maths and drawings for the aqueduct page
src/lib/zones.ts           cities, clock sums and the world map for the time zone page
src/lib/loan.ts            payment and schedule maths for the loan page
src/lib/volcano.ts         magma, pressure, bubble and VEI maths for the volcano page
src/lib/battery.ts         pile, cell, layout and run time maths for the battery page
src/lib/heart.ts           route, sums and drawings for the heart page
src/lib/rainbow.ts         refraction maths and drawings for the rainbow page
src/lib/camera.ts          pinhole, f-number, exposure and pixel maths for the camera page
src/lib/press.ts           steps, type, time sums and drawings for the printing press page
src/lib/ttt.ts            tic-tac-toe rules, minimax values and counts
src/lib/tttview.ts        the board as HTML for the tic-tac-toe page
src/lib/gps.ts            toy map, ring and spread maths and drawings for the GPS page
src/lib/photo.ts          toy curves, mass balance and willow numbers for the photosynthesis page
src/lib/plx.ts            parallax, parsec and light travel maths for the parallax page
src/lib/ear.ts            ear canal, lever, air pipe and cochlea maths for the ear page
src/lib/antikythera.ts    cycles, Moon, eclipse and gear maths and drawings for the Antikythera page
src/lib/ecc.ts            noise, vote, parity and Hamming code maths for the error correcting codes page
src/lib/river.ts          long profile, grain, sinuosity and delta maths for the river page
src/lib/alpha.ts          stages, letters, alphabets and chain for the alphabet page
src/lib/pyth.ts           squares, triangle moves, triples and corner checks for the Pythagoras page
src/lib/face.ts           spin modes, spin down toy, distance and orbit sums for the Moon face page
src/lib/lungs.ts          Boyle's law, model chest, ventilation and air figures for the lungs page
src/lib/hanoi.ts           Hanoi rules, solution, move counts and drawings for the Towers of Hanoi page
src/lib/keys.ts            scales, keyboard drawing, frequencies and fifths for the musical scale page
src/lib/compass.ts         dip, declination, pole speed and magnet maths for the compass page
src/lib/tele.ts            magnification, light gathering and resolution maths for the telescope page
src/lib/roman.ts           Roman numeral conversion, lengths and addition steps for the Roman numerals page
src/lib/brine.ts           toy sea, drying pan, ion table and land layer for the salty sea page
src/lib/hotel.ts           room shifts, fraction order, place finder and digit lists for the hotel page
src/lib/muscle.ts          sarcomere overlap, head cycle and chain sums for the muscle page
src/lib/transit.ts         stations, lines, route search and drawings for the transit map page
src/lib/barcode.ts         UPC-A patterns, check sum, decoder and drawings for the barcode page
src/lib/mountains.ts       squeeze, root, race sums and drawings for the mountains page
src/lib/quill.ts           puzzles, comma sentences and stages of writing for the punctuation page
src/lib/musicbox.ts        notes, tooth lengths, pitch rule and pin grid for the music box page
src/lib/halflife.ts        decay run, age sums and verdicts for the rock age page
src/lib/sudoku.ts          candidates, singles and the solution counter for the sudoku page
src/lib/thermostat.ts    room and thermostat model for the thermostat page
src/lib/growth.ts        growth sums and charts for the growth page
src/lib/bees.ts          dance maths for the bee page
src/lib/cipher.ts        cipher maths for the cipher page
src/lib/leaves.ts        leaf colour models for the leaves page
src/lib/orbit.ts         orbit maths for the cannon page: shots, speeds, lap times
src/lib/sky.ts           sky colour models for the sky page
src/lib/rhythm.ts        rhythm maths for the rhythm page
src/lib/konigsberg.ts    graph maths for the Königsberg page: bridges, counts, the rule, a walk
src/lib/bread.ts         bread models and pictures for the bread page
src/lib/lock.ts          lock maths for the lock page: pins, keys, the wooden lock, key counts
src/lib/projections.ts   map maths for the maps page: projections, circles, routes, the globe.  src/lib/maplayers.ts: what each panel draws
src/lib/light.ts         light travel maths for the light page
src/lib/nerve.ts           spike shape, threshold, leaky membrane and refractory rules for the nerve page
src/lib/stages.ts          rocket equation, engines and staging sums for the rocket stages page
src/lib/jars.ts            seeded years, swing and exact odds for the insurance page
src/lib/abacus.ts          rods, layouts and addition steps for the abacus page
src/lib/aurora.ts          oval rule, colour bands and photon sums for the aurora page
src/lib/flask.ts           ways heat travels, toy rates and the cooling law for the thermos page
src/lib/kaleido.ts         mirror rule, bead placing and drawings for the kaleidoscope page
src/lib/charts.ts          bar ratio, made up series, window search and circle sums for the misleading charts page
src/lib/bloodtypes.ts      genotypes, chances and possible children for the blood types page
src/lib/lighthouse.ts      the range rule, the glass sums, the light patterns and the drawings
src/lib/retro.ts           the orbits, the loops and the drawings for the retrograde page
src/lib/life.ts            the rule, the patterns, the soups and the drawings for the Game of Life page
src/lib/dial.ts            the hour lines, the wrong tilt, the equation of time and the drawings for the sundial page
src/lib/prices.ts          the growth, the basket, the pay sums and the drawings for the inflation page
src/lib/comb.ts            the tiling, the outlines, the squeezed cells and the drawings for the honeycomb page
src/lib/beats.ts           the beat sums and the drawings for the beats page
src/lib/phyllo.ts          the seed model, the gap measure and the drawings for the sunflower page
src/lib/pendulum.ts        the periods, the drift of a clock and the drawing for the pendulum page
src/lib/sorting.ts         the three sorting methods, the counts, the bounds and the drawings for the sorting page
src/lib/rosetta.ts         the scripts, the simplified signs, the two names and the drawings for the Rosetta Stone page
src/lib/kepler.ts          Kepler's law, Newton's form, the moons and the drawings for the moon page
src/lib/colours.ts         the maps, the searches and the drawings for the four colours page
src/lib/waves.ts           the wave speeds, the made-up beach and the drawings for the ocean waves page
src/lib/vault.ts           the password sums, the made-up speeds and the drawings for the password page
src/lib/ice.ts             the floating rule, the lake stages, the bottle and the drawings for the ice page
src/lib/frets.ts           the fret formula, the strings, the intervals and the drawings for the guitar fret page
src/lib/anc.ts             the delay model and the drawings for the noise cancelling page
src/lib/eclipse.ts         the sizes, the shadow, the tilt and the drawings for the eclipse page
src/lib/react.ts           the distance and ruler sums and the drawings for the reaction time page
src/lib/cal.ts           the date sums, the six changes and the drawings for the calendar page
src/lib/monty.ts           the chances, the cases and the drawings for the Monty Hall page
src/lib/braille.ts         the letter patterns and the cell drawings for the braille page
src/lib/birthday.ts        the chances, the year grid and the charts for the birthday page
src/scripts/             lamp.ts (pull the cord to switch light and dark) and cover-play.ts (plays the covers on touch screens)
src/scripts/film/        the browser side of the chess film: board and controller
src/scripts/peru/        one script per Peru tool, plus the gauge
src/scripts/dutch/       the camera (roll.ts) and one script per Dutch stop
src/scripts/radiation/   the camera (zoom.ts), the dose model, and one script per scene
src/scripts/tides/       the staff (quay.ts), the tide maths (model.ts) and one script per tool
src/scripts/primes/      the cabinet (cabinet.ts), the number work (math.ts) and one script per tool
src/scripts/strings/     one script per string, plus note names (music.ts)
src/scripts/seasons/     the sun maths (sun.ts) and one script per instrument
src/scripts/morse/       the alphabet and timing (code.ts) and one script per tool
src/scripts/bridges/     the statics (model.ts) and one script per blueprint
src/scripts/clocks/      the clock maths (physics.ts) and one script per plate
src/scripts/chance/      the chance maths (stats.ts) and one script per experiment
src/scripts/bits/        the shared byte (byte.ts) and one script per panel
src/scripts/light/       the beam (beam.ts) and one script per panel
src/scripts/maps/        the chosen projection (state.ts), drawing (draw.ts) and one script per panel
src/scripts/lock/        redrawing the pin lock (pins.ts) and one script per bench
src/scripts/bread/       one script per stop: knead, rise, spring and crust
src/scripts/konigsberg/  pressable map shapes, the shared town (build.ts) and one script per panel
src/scripts/sky/         one script per window: waves, sun, violet and cloud
src/scripts/rhythm/      the looping clock (clock.ts) and one script per board
src/scripts/cannon/       one script per panel: fire, second and heights
src/scripts/cipher/       one script per try: wheel, break, keys and keyword
src/scripts/leaves/       one script per panel: mix, paper and season
src/scripts/bees/        redrawing a pair (draw.ts) and one script per look
src/scripts/thermostat/   redrawing a strip (strip.ts) and the four strips (thermostat.ts)
src/scripts/growth/       all four growth panels (growth.ts)
src/scripts/leap/         all four leap year pages (leap.ts)
src/scripts/rings/        all four tree ring cuts (rings.ts)
src/scripts/loud/         all four loudness meters (loud.ts)
src/scripts/moon/         all four Moon stations (moon.ts)
src/scripts/search/       all four search engine drawers (search.ts)
src/scripts/nim/          all four Nim tries (nim.ts)
src/scripts/quake/        all four earthquake strips (quake.ts)
src/scripts/shrink/       all four compression packs (shrink.ts)
src/scripts/eye/          all four eye tests (eye.ts)
src/scripts/tongues/      all four language cards (tongues.ts)
src/scripts/scale/        all four solar system stops (scale.ts)
src/scripts/scope/        all four sound screens (scope.ts)
src/scripts/aqueduct/     all four aqueduct hills (aqueduct.ts)
src/scripts/zones/        all four time zone maps (zones.ts)
src/scripts/loan/         all five loan lines (loan.ts)
src/scripts/volcano/      all four volcano vents (volcano.ts)
src/scripts/cell/         all four battery benches (cell.ts)
src/scripts/heart/        all four heart beats (heart.ts)
src/scripts/bow/          all four rainbow drops (bow.ts)
src/scripts/camera/       all four camera shots (camera.ts)
src/scripts/press/        all four printing press benches (press.ts)
src/scripts/ttt/         all four tic-tac-toe slates (ttt.ts)
src/scripts/gps/         all four GPS channels (gps.ts)
src/scripts/photo/       all five photosynthesis parts (photo.ts)
src/scripts/plx/         all four parallax plates (plx.ts)
src/scripts/ear/         all four ear rooms (ear.ts)
src/scripts/antikythera/ all four Antikythera parts (antikythera.ts)
src/scripts/ecc/         all four error correcting code counters (ecc.ts)
src/scripts/river/       all four river stops (river.ts)
src/scripts/alpha/       all four alphabet drawers (alpha.ts)
src/scripts/pyth/        all four Pythagoras slabs (pyth.ts)
src/scripts/face/        all four Moon face prints (face.ts)
src/scripts/lungs/       all four lungs jars (lungs.ts)
src/scripts/hanoi/       all four Hanoi altars (hanoi.ts)
src/scripts/keys/        all four musical scale keys (keys.ts)
src/scripts/compass/     all four compass charts (compass.ts)
src/scripts/tele/        all four telescope stations (tele.ts)
src/scripts/roman/       all four Roman numeral carvings (roman.ts)
src/scripts/brine/       all four salty sea pans (brine.ts)
src/scripts/hotel/       all four hotel floors (hotel.ts)
src/scripts/muscle/      all four muscle boards (muscle.ts)
src/scripts/transit/     all four transit map sheets (transit.ts)
src/scripts/barcode/     all four barcode windows (barcode.ts)
src/scripts/mountains/   all four mountain trays (mountains.ts)
src/scripts/quill/       all three punctuation spreads (quill.ts)
src/scripts/musicbox/    all three music box compartments (musicbox.ts)
src/scripts/halflife/    all three rock age alcoves (halflife.ts)
src/scripts/sudoku/      all four sudoku puzzles (sudoku.ts) and the grid builder (board.ts)
src/scripts/water/       the air maths (air.ts), the drop game (journey.ts) and one script per stop
src/scripts/sound.ts     the sounds (made in the browser).  soundButton.ts: the on/off switch.  util.ts: small shared helpers
src/scripts/nerve/         all four nerve screens (nerve.ts)
src/scripts/stages/        all three rocket stages sheets (stages.ts)
src/scripts/jars/          all four insurance jars (jars.ts)
src/scripts/abacus/        all three abacus frames (abacus.ts)
src/scripts/aurora/        all three aurora stops (aurora.ts)
src/scripts/flask/         all three thermos boards (flask.ts)
src/scripts/kaleido/       all three kaleidoscope eyepieces (kaleido.ts)
src/scripts/charts/        all three chart slides (charts.ts)
src/scripts/bloodtypes/    all three blood types branches (bloodtypes.ts)
src/scripts/lighthouse/    starts the three rooms of the lighthouse page
src/scripts/retro/         starts the tabs and three seats of the retrograde page
src/scripts/life/          the grids of squares and the three sheets of the Game of Life page
src/scripts/dial/          starts the three slabs of the sundial page
src/scripts/prices/        starts the three lines of the inflation page
src/scripts/comb/          starts the three cells of the honeycomb page
src/scripts/beats/         starts the three movements of the beats page and plays the notes
src/scripts/phyllo/        starts the three rings of the sunflower page
src/scripts/pendulum/      starts the three pendulums of the pendulum page
src/scripts/sorting/       builds the bars and starts the three trays of the sorting page
src/scripts/rosetta/       starts the three bands of the Rosetta Stone page
src/scripts/kepler/        starts the three boards of the moon page
src/scripts/colours/       starts the three tables of the four colours page
src/scripts/waves/         starts the three stretches of the ocean waves page
src/scripts/vault/         starts the three locks of the password page
src/scripts/ice/           starts the three layers of the ice page
src/scripts/frets/         starts the three positions of the guitar fret page and plays the notes
src/scripts/anc/           starts the three parts of the noise cancelling page
src/scripts/eclipse/       starts the three parts of the eclipse page
src/scripts/react/         runs the three tests of the reaction time page in the browser
src/scripts/cal/         runs the three parts of the calendar page in the browser
src/scripts/monty/         runs the three acts of the Monty Hall page in the browser
src/scripts/braille/       runs the three spreads of the braille page in the browser
src/scripts/birthday/      runs the three rooms of the birthday page in the browser
public/                  favicon and the link preview image
CLAUDE.md                the rules for working on the site, and the daily routine for new topics
docs/daily-log.md        what the daily routine published, skipped and wants to do next
tools/check-topic.mjs    checks a page at 8 widths, with no script, with reduced motion, by keyboard, and makes screenshots
```

## Design notes

- The idea: the topics are a series, like small books. Each topic is a cover in its own color with a spine and a little paper grain, standing on a shelf. The topic page is the inside of that book and uses the same color.
- The page is a colored wall, not white: sky blue in light mode and a deep navy in dark mode. The planks, the footer (the baseboard), the lamp and the marker marks all belong to that room. Other wall colors were tried (blush pink, mint, butter yellow). Sky blue was chosen, and the orange marker stands out well on it. To change the wall, edit the color variables at the top of `src/styles/global.css` (there are two dark blocks, keep them the same).
- The recurring detail is the slider knob. It is the logo, it sits on every cover, and it ends the lamp's pull cord. Most explainers have something you drag or move, so the knob stands for all of them.
- The lamp ("helder" means bright) hangs in the hero. Pull its cord (drag it, tap it, or press Enter or Space on it) and the page switches between light and dark. The lamp is on in light mode and off in dark mode. The choice is saved in the browser (`localStorage`, key `theme`) and wins over the system setting from then on. The code is in `src/scripts/lamp.ts` and `src/components/Lamp.astro`.
- The marks drawn in orange marker (the circle around "Learn") and the hand-written "pull me" hint draw themselves on the first visit of a session. They are plain SVG paths drawn with a stroke animation. The hint disappears after the first pull. To see the intro again, open the site in a new private window.
- Colors, fonts and spacing are CSS variables at the top of `src/styles/global.css`. Covers keep their color in both modes, like objects on a shelf.
- Fonts are Young Serif (headings and titles), Hanken Grotesk (text) and Covered By Your Grace (only the hand-written notes), installed through `@fontsource` so they are served from this site and not from Google. Young Serif has one weight, so do not make it bold or italic.
- Picking a cover color: take a mid-dark or mid-light color with some personality. Cream text is used on dark covers and near-black text on light ones. Check the result is readable before you publish.
- Older phones: the site avoids `color-mix()` and other very new CSS where it can, gives size rules a `vh` fallback next to `svh`, and builds its scripts for Safari 13 and newer (`vite.build.target` in `astro.config.mjs`). To test an old browser without owning one, rename `color-mix(` to something unknown while the page loads and compare screenshots.
- Touch screens (tablets and phones) have no hover, so a cover plays its animation while it is mostly on screen, and stops when you scroll away. With a mouse, covers play on hover or keyboard focus.
- Movement is switched off for people who ask for reduced motion: no lamp swing, no drawing animation, no cover lift. The lamp still works when used.
- The whole cover is one link (cover and caption), so clicking anywhere on it opens the topic.
- The favicon is a placeholder. The link preview image `public/og-image.png` is a 1200 by 630 picture of the hero. Replace both when the brand artwork is ready.

## Writing rules for this site

Short, plain sentences. Sentence case for headings. No em dashes or en dashes anywhere, no emojis, and no marketing words. Use a period, comma, colon or parentheses instead.
