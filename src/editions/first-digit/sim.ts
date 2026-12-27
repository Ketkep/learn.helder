// The experiment of "The first digit is usually 1": the reader counts the first digits of three lists that the
// page computes (powers of 2, factorials, Fibonacci numbers), then types a list of made up numbers and sees
// the same count. Nothing is sent anywhere, and nothing typed is kept.

import { SERIES, benford, countDigits, shares } from './model';
import { barsSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-fd-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-fd-stage]');
  const line = $<HTMLElement>('[data-fd-line]');
  const say = $<HTMLElement>('[data-fd-say]');
  const area = $<HTMLTextAreaElement>('[data-fd-area]');
  const check = $<HTMLButtonElement>('[data-fd-check]');
  const buttons = sim.querySelectorAll<HTMLButtonElement>('[data-fd-series]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const seen = new Set<string>();
  const f1 = (n: number) => (Math.round(n * 1000) / 10).toFixed(1);

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const s = SERIES.find((x) => x.id === b.dataset.fdSeries)!;
      const counts = countDigits(s.list);
      const sh = shares(counts);
      stage.innerHTML = barsSvg(sh, `${s.name}: the share of numbers starting with each digit. Digit 1: ${f1(sh[0])} per cent.`);
      line.textContent = `${s.name} (${s.note}): ${f1(sh[0])} per cent start with 1, ${f1(sh[1])} with 2, and ${f1(sh[8])} with 9. Benford's shares are ${f1(benford(1))}, ${f1(benford(2))} and ${f1(benford(9))}.`;
      say.textContent = line.textContent;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      seen.add(s.id);
      if (seen.size >= SERIES.length) goal('lists');
    }),
  );

  check.addEventListener('click', () => {
    const items = area.value.split(/[\s;]+/).filter((t) => /[1-9]/.test(t));
    const counts = countDigits(items);
    const n = counts.reduce((s, v) => s + v, 0);
    if (n < 10) {
      line.textContent = `Type at least 10 numbers, one after another with spaces or new lines. You have ${n}.`;
      say.textContent = line.textContent;
      return;
    }
    const sh = shares(counts);
    stage.innerHTML = barsSvg(sh, `Your ${n} numbers: the share starting with each digit. Digit 1: ${f1(sh[0])} per cent.`);
    const ones = sh[0];
    const verdict = ones >= 0.2 ? 'That is near the Benford share for 1.' : ones < 0.1 ? 'That is lower even than the equal share.' : ones <= 0.15 ? 'That is nearer the equal share than the Benford share.' : 'That is in between.';
    line.textContent = `Your ${n} numbers: ${f1(ones)} per cent start with 1 (Benford ${f1(benford(1))}, all digits alike 11.1). ${verdict} With only ${n} numbers the share can wander a long way.`;
    say.textContent = line.textContent;
    buttons.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    goal('mine');
  });

  stage.innerHTML = barsSvg(null, 'An empty chart. Press one of the buttons to count a list.');
  line.textContent = 'Press a list to count its first digits.';
}
