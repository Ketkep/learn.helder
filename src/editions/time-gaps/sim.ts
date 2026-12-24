// The experiment of "Closer than you think": three rounds. In each one the reader places an event on a line of
// years, the page shows how far it is from the two fixed events, and then reveals where it really sits.
// Nothing is sent anywhere.

import { ROUNDS, closer, fmt, gap } from './model';
import { lineSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-tg-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const title = $<HTMLElement>('[data-tg-title]');
  const prompt = $<HTMLElement>('[data-tg-prompt]');
  const stage = $<HTMLElement>('[data-tg-stage]');
  const range = $<HTMLInputElement>('[data-tg-range]');
  const out = $<HTMLElement>('[data-tg-out]');
  const gaps = $<HTMLElement>('[data-tg-gaps]');
  const lockBtn = $<HTMLButtonElement>('[data-tg-lock]');
  const nextBtn = $<HTMLButtonElement>('[data-tg-next]');
  const reveal = $<HTMLElement>('[data-tg-reveal]');
  const say = $<HTMLElement>('[data-tg-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let i = 0;
  let locked = false;
  const errors: number[] = [];

  function render() {
    const r = ROUNDS[i];
    const g = Number(range.value);
    out.textContent = fmt(g);
    const da = gap(g, r.a.year);
    const db = gap(g, r.b.year);
    const c = closer(r, g);
    if (r.id === 'mammoth') {
      const d = g - r.a.year;
      gaps.textContent = d > 0 ? `Where you put it, the last mammoths died ${d.toLocaleString('en-US')} years after the Great Pyramid was built, so they were alive when it was built.` : `Where you put it, the last mammoths died ${(-d).toLocaleString('en-US')} years before the Great Pyramid was built.`;
    } else {
      gaps.textContent = `Where you put it, ${r.place} is ${da.toLocaleString('en-US')} years from ${r.a.label} and ${db.toLocaleString('en-US')} years from ${r.b.label}. That is closer to ${c === 'equal' ? 'both equally' : c === 'a' ? r.a.label : r.b.label}.`;
    }
    stage.innerHTML = lineSvg(r, g, locked, `A line of years from ${fmt(r.from)} to ${fmt(r.to)}. ${r.a.label} is at ${fmt(r.a.year)} and ${r.b.label} at ${fmt(r.b.year)}. You placed ${r.place} at ${fmt(g)}${locked ? `. It really sits at about ${fmt(r.truth)}` : ''}.`);
    say.textContent = gaps.textContent;
  }

  function begin() {
    const r = ROUNDS[i];
    locked = false;
    title.textContent = `Round ${i + 1} of ${ROUNDS.length}: ${r.title}`;
    prompt.textContent = r.prompt;
    range.min = String(r.from);
    range.max = String(r.to);
    range.step = String(r.step);
    range.value = String(r.start);
    range.disabled = false;
    lockBtn.hidden = false;
    nextBtn.hidden = true;
    reveal.textContent = '';
    render();
  }

  lockBtn.addEventListener('click', () => {
    const r = ROUNDS[i];
    locked = true;
    range.disabled = true;
    lockBtn.hidden = true;
    const g = Number(range.value);
    errors.push(gap(g, r.truth));
    const off = gap(g, r.truth);
    reveal.textContent = `${off <= r.step * 3 ? 'You were very close. ' : `You were ${off.toLocaleString('en-US')} years off. `}${r.reveal}`;
    nextBtn.hidden = false;
    nextBtn.textContent = i < ROUNDS.length - 1 ? 'Next round' : 'See what it adds up to';
    render();
    say.textContent = reveal.textContent;
    goal(`r${i + 1}`);
  });

  nextBtn.addEventListener('click', () => {
    if (i < ROUNDS.length - 1) {
      i++;
      begin();
    } else {
      nextBtn.hidden = true;
      reveal.textContent += ' ' + `In your three placements you were off by ${errors.map((e) => e.toLocaleString('en-US')).join(', ')} years.`;
    }
  });
  range.addEventListener('input', render);

  begin();
}
