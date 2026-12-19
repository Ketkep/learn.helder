// The experiment of "When to stop looking": the reader plays the flat hunting game by hand (twelve flats, one at
// a time, no going back, only the best counts) and then runs the "let k go by" rule two thousand times with a seeded
// random generator. Nothing is sent anywhere.

import { N, exact, isBest, makeScores, simulate } from './model';
import { chartSvg } from './draw';
import { seeded } from '../../lib/rand';

const sim = document.querySelector<HTMLElement>('[data-sl-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const card = $<HTMLElement>('[data-sl-card]');
  const takeBtn = $<HTMLButtonElement>('[data-sl-take]');
  const skipBtn = $<HTMLButtonElement>('[data-sl-skip]');
  const newBtn = $<HTMLButtonElement>('[data-sl-new]');
  const row = $<HTMLElement>('[data-sl-row]');
  const result = $<HTMLElement>('[data-sl-result]');
  const tally = $<HTMLElement>('[data-sl-tally]');
  const range = $<HTMLInputElement>('[data-sl-range]');
  const kOut = $<HTMLElement>('[data-sl-kout]');
  const runBtn = $<HTMLButtonElement>('[data-sl-run]');
  const simOut = $<HTMLElement>('[data-sl-simout]');
  const chart = $<HTMLElement>('[data-sl-chart]');
  const say = $<HTMLElement>('[data-sl-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let scores: number[] = [];
  let i = 0;
  let over = true;
  let played = 0;
  let won = 0;
  const ks = new Set<number>();
  const rng = Math.random;

  function chips(chosen = -1) {
    row.innerHTML = '';
    scores.forEach((s, j) => {
      const c = document.createElement('span');
      const shown = over || j <= i;
      c.className = 'sl-chip' + (j === chosen ? ' is-chosen' : '') + (over && isBest(scores, j) ? ' is-best' : '');
      c.textContent = shown ? String(s) : '?';
      row.appendChild(c);
    });
  }

  function show() {
    const top = Math.max(...scores.slice(0, i));
    card.textContent = i === 0 ? `Flat 1 of ${N}: score ${scores[0]}. It is the first, so it is the best so far.` : `Flat ${i + 1} of ${N}: score ${scores[i]}. The best of the ones you have seen is ${top}${scores[i] > top ? ', and this one beats it.' : '.'}`;
    skipBtn.disabled = i === N - 1;
    say.textContent = card.textContent;
    chips();
  }

  function begin() {
    scores = makeScores(N, rng);
    i = 0;
    over = false;
    takeBtn.disabled = false;
    newBtn.hidden = true;
    result.textContent = '';
    show();
  }

  function finish(pick: number) {
    over = true;
    takeBtn.disabled = true;
    skipBtn.disabled = true;
    played++;
    const win = isBest(scores, pick);
    if (win) won++;
    const topAt = scores.indexOf(Math.max(...scores)) + 1;
    result.textContent = win ? `You took flat ${pick + 1}, score ${scores[pick]}. It was the best of all twelve. You win.` : `You took flat ${pick + 1}, score ${scores[pick]}. The best was flat ${topAt}, score ${Math.max(...scores)}. You lose.`;
    card.textContent = 'Game over. All the scores are shown below.';
    say.textContent = result.textContent;
    tally.textContent = `You got the best flat in ${won} of ${played} games. Picking at random would win about 1 in ${N}.`;
    chips(pick);
    newBtn.hidden = false;
    if (played >= 5) goal('play');
  }

  takeBtn.addEventListener('click', () => !over && finish(i));
  skipBtn.addEventListener('click', () => {
    if (over || i >= N - 1) return;
    i++;
    show();
    if (i === N - 1) skipBtn.disabled = true;
  });
  newBtn.addEventListener('click', begin);

  function showK() {
    const k = Number(range.value);
    kOut.textContent = `Let ${k} flat${k === 1 ? '' : 's'} go by, then take the first that beats them all`;
    chart.innerHTML = chartSvg(k, `Bars: the chance of getting the best flat of ${N} for each number of flats let go by first. Letting ${k} go by gives ${Math.round(exact(N, k) * 100)} in 100.`);
  }
  range.addEventListener('input', showK);
  runBtn.addEventListener('click', () => {
    const k = Number(range.value);
    const p = simulate(N, k, 2000, seeded(100 + k));
    simOut.textContent = `Played 2,000 times with ${k} let go by: the best flat was taken ${Math.round(p * 1000) / 10} times in 100. The exact chance is ${(exact(N, k) * 100).toFixed(1)} in 100.`;
    chart.hidden = false;
    ks.add(k);
    if (ks.size >= 2) goal('rule');
  });

  showK();
  begin();
}
