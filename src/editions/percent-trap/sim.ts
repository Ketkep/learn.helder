// The experiment of "Down 50, up 50": the amount falls by 20, 50 or 80 per cent, and the reader sets the rise
// that brings it back to where it started. Three bars show the start, the fall and the rise. Nothing is sent anywhere.

import { afterRise, isBack, needed } from './model';
import { barsSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-pt-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-pt-stage]');
  const range = $<HTMLInputElement>('[data-pt-range]');
  const num = $<HTMLInputElement>('[data-pt-num]');
  const line = $<HTMLElement>('[data-pt-line]');
  const found = $<HTMLElement>('[data-pt-found]');
  const say = $<HTMLElement>('[data-pt-say]');
  const radios = sim.querySelectorAll<HTMLInputElement>('input[name="pt-drop"]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let drop = 50;
  const solved = new Set<number>();

  const r1 = (n: number) => Math.round(n * 10) / 10;

  function render() {
    const rise = Number(range.value);
    num.value = String(rise);
    stage.innerHTML = barsSvg(drop, rise, `Three bars. Start at 100. After a fall of ${drop} per cent: ${r1(100 - drop)}. After a rise of ${rise} per cent: ${r1(afterRise(drop, rise))}.`);
    const same = rise === drop;
    line.textContent = `Fall of ${drop} per cent, then a rise of ${rise} per cent: you have ${r1(afterRise(drop, rise))}.${same ? ' Same percentage both ways, and you are not back.' : ''}`;
    if (isBack(drop, rise)) {
      solved.add(drop);
      goal(`back${drop}`);
    }
    found.textContent = solved.size
      ? `You found the way back for a fall of ${[...solved].sort((a, b) => a - b).map((d) => `${d} per cent (a rise of ${r1(needed(d))})`).join(', ')}.`
      : '';
    say.textContent = line.textContent;
  }

  range.addEventListener('input', render);
  num.addEventListener('input', () => {
    const v = Math.max(0, Math.min(500, Number(num.value) || 0));
    range.value = String(v);
    render();
  });
  radios.forEach((r) =>
    r.addEventListener('change', () => {
      if (!r.checked) return;
      drop = Number(r.value);
      range.value = String(drop);
      render();
    }),
  );
  range.value = String(drop);
  render();
}
