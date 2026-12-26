// The experiment of "What a rating gap means": the reader sets a gap and sees the expected score, plays 20 game
// matches, and applies a result to two ratings. Nothing is sent anywhere.

import { change, expected, expectedFide, match } from './model';
import { curveSvg, dotsSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-rg-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const range = $<HTMLInputElement>('[data-rg-range]');
  const out = $<HTMLElement>('[data-rg-out]');
  const curve = $<HTMLElement>('[data-rg-curve]');
  const line = $<HTMLElement>('[data-rg-line]');
  const playBtn = $<HTMLButtonElement>('[data-rg-play]');
  const dots = $<HTMLElement>('[data-rg-dots]');
  const matchLine = $<HTMLElement>('[data-rg-matchline]');
  const kSel = $<HTMLSelectElement>('[data-rg-k]');
  const strongBtn = $<HTMLButtonElement>('[data-rg-strong]');
  const weakBtn = $<HTMLButtonElement>('[data-rg-weak]');
  const upd = $<HTMLElement>('[data-rg-update]');
  const say = $<HTMLElement>('[data-rg-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let matches = 0;
  const pct = (p: number) => `${Math.round(p * 1000) / 10}`;

  function render() {
    const g = Number(range.value);
    out.textContent = `${g} points`;
    curve.innerHTML = curveSvg(g, `The expected score of the stronger player for a gap of ${g} points is ${pct(expected(g))} per cent.`);
    line.textContent = `With a gap of ${g} points, the stronger player is expected to score ${pct(expected(g))} out of 100.${g > 400 ? ` FIDE's tables count any gap over 400 as 400, which gives ${pct(expectedFide(g))}.` : ''}`;
    say.textContent = line.textContent;
    if (g >= 400) goal('gap');
  }

  range.addEventListener('input', render);

  playBtn.addEventListener('click', () => {
    const g = Number(range.value);
    const games = 20;
    const wins = match(g, games, Math.random);
    const list = Array.from({ length: games }, (_, i) => i < wins);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    dots.innerHTML = dotsSvg(list, `A match of ${games} games. The stronger player won ${wins} and the weaker player won ${games - wins}.`);
    matchLine.textContent = `Gap ${g}: the stronger player won ${wins} of ${games}. The weaker player won ${games - wins}. The formula expects the stronger player to win about ${Math.round(expected(g) * games)}.`;
    say.textContent = matchLine.textContent;
    matches++;
    if (matches >= 3) goal('match');
  });

  function apply(strongWins: boolean) {
    const g = Number(range.value);
    const k = Number(kSel.value);
    const e = expected(g);
    const d = strongWins ? change(k, 1, e) : change(k, 1, 1 - e);
    const winner = strongWins ? 'stronger' : 'weaker';
    const loser = strongWins ? 'weaker' : 'stronger';
    upd.textContent = `The ${winner} player wins. With K = ${k}, the ${winner} player gains ${d.toFixed(1)} points and the ${loser} player loses ${d.toFixed(1)}.`;
    say.textContent = upd.textContent;
    if (!strongWins) goal('upset');
  }
  strongBtn.addEventListener('click', () => apply(true));
  weakBtn.addEventListener('click', () => apply(false));

  render();
}
