// The experiment of "Seven shuffles": the reader riffles a 52 card deck, one riffle at a time, and watches
// the row of cards and the count of original neighbours that still touch. A perfect shuffle button shows a
// shuffle that is exactly repeatable, and brings the deck home after eight. Nothing is sent anywhere.

import { CARDS, RANDOM_LEVEL, averageNeighbours, isSorted, neighbours, newDeck, perfect, riffle, type Deck } from './model';
import { chartSvg, deckSvg } from './draw';
import { seeded } from '../../lib/rand';

const sim = document.querySelector<HTMLElement>('[data-ss-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-ss-deck]');
  const chart = $<HTMLElement>('[data-ss-chart]');
  const line = $<HTMLElement>('[data-ss-line]');
  const say = $<HTMLElement>('[data-ss-say]');
  const riffleBtn = $<HTMLButtonElement>('[data-ss-riffle]');
  const perfectBtn = $<HTMLButtonElement>('[data-ss-perfect]');
  const newBtn = $<HTMLButtonElement>('[data-ss-new]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let deck: Deck = newDeck();
  let count = 0;
  // Which kind of shuffle was used since the deck was new: the goals count only a clean run of one kind.
  let kind: '' | 'riffle' | 'perfect' | 'mixed' = '';
  const rnd = Math.random;

  const avg = averageNeighbours(10, 200, seeded(52));
  chart.innerHTML = chartSvg(avg, 'Bars: the average number of original neighbours still touching after 0 to 10 riffle shuffles, over 200 simulated decks. The dashed line is the level of a deck in random order.');

  function render() {
    const n = neighbours(deck);
    stage.innerHTML = deckSvg(deck, `The deck of ${CARDS} cards as a row of coloured bars. Each colour is where the card started. ${n} cards still sit directly after the card that was above them at the start.`);
    const how = kind === 'perfect' ? 'perfect' : 'riffle';
    const text = count === 0 ? `A new deck. ${n} of 51 cards still sit after their original neighbour.` : `After ${count} ${how} shuffle${count === 1 ? '' : 's'}: ${n} of 51 cards still sit after their original neighbour. A deck in random order keeps about ${RANDOM_LEVEL.toFixed(0)}.`;
    line.textContent = text + (kind === 'perfect' && isSorted(deck) ? ' The deck is back in its starting order.' : '');
    say.textContent = line.textContent;
  }

  function use(k: 'riffle' | 'perfect') {
    kind = kind === '' || kind === k ? k : 'mixed';
    count++;
    deck = k === 'riffle' ? riffle(deck, rnd) : perfect(deck);
    if (kind === 'riffle' && count >= 7) goal('rif');
    if (kind === 'perfect' && count === 8 && isSorted(deck)) goal('faro');
    render();
  }

  riffleBtn.addEventListener('click', () => use('riffle'));
  perfectBtn.addEventListener('click', () => use('perfect'));
  newBtn.addEventListener('click', () => {
    deck = newDeck();
    count = 0;
    kind = '';
    render();
  });
  render();
}
