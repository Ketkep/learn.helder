// The experiment of "Sunrise to sunrise": the reader picks a planet, drags time and watches a red dot on the surface
// go through day and night. Jumping to the next sunrise shows how long a day really is. Nothing is sent anywhere.

import { PLANETS, solarDay, sunrises, isDay } from './model';
import { planetSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-sd-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-sd-stage]');
  const time = $<HTMLInputElement>('[data-sd-time]');
  const readout = $<HTMLElement>('[data-sd-read]');
  const say = $<HTMLElement>('[data-sd-say]');
  const next = $<HTMLButtonElement>('[data-sd-next]');
  const again = $<HTMLButtonElement>('[data-sd-again]');
  const note = $<HTMLElement>('[data-sd-note]');
  const picks = Array.from(sim.querySelectorAll<HTMLButtonElement>('[data-sd-planet]'));
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const seen = new Set<string>();
  let idx = 0;
  let t = 0;
  const p = () => PLANETS[idx];
  // The slider runs from 0 to 2.2 solar days of the chosen planet, in 1000 steps.
  const maxT = () => solarDay(p()) * 2.2;
  const days = (v: number) => (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : String(Math.round(v)));

  function render() {
    const pl = p();
    const n = sunrises(pl, t);
    stage.innerHTML = planetSvg(pl, t, `${pl.name} seen from above, with a red dot on its surface. After ${days(t)} Earth days the dot has seen ${n} sunrises, and it is ${isDay(pl, t) ? 'day' : 'night'} there.`);
    readout.textContent = `After ${days(t)} Earth days: ${n} ${n === 1 ? 'sunrise' : 'sunrises'} at the red dot, and ${Math.abs(t / pl.year).toFixed(2)} trips round the Sun.`;
    time.value = String(Math.round((t / maxT()) * 1000));
    note.textContent = pl.note;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
  }

  function choose(i: number) {
    idx = i;
    t = 0;
    seen.add(p().key);
    say.textContent = `${p().name}. Time is back at the start, with the red dot at sunrise.`;
    render();
    if (seen.size >= 3) goal('planets');
  }

  time.addEventListener('input', () => {
    t = (Number(time.value) / 1000) * maxT();
    render();
  });

  next.addEventListener('click', () => {
    const pl = p();
    const day = solarDay(pl);
    t = (Math.floor(t / day + 1e-9) + 1) * day;
    if (t > maxT()) t = day; // past the end of the slider: go round again from the first sunrise
    render();
    const n = sunrises(pl, t);
    say.textContent = `Sunrise ${n} came after ${days(t)} Earth days. One trip round the Sun takes ${days(pl.year)} days.`;
    if (pl.key === 'venus' && n >= 1) goal('venus');
  });

  again.addEventListener('click', () => {
    t = 0;
    say.textContent = 'Back at the start.';
    render();
  });

  picks.forEach((b, i) => b.addEventListener('click', () => choose(i)));
  choose(2); // Venus first: it is the one in the question
}
