// The experiment of "The speed limit of a call": the reader picks two cities and sees the shortest possible round
// trip for a message in a vacuum and in glass fibre, then sets the height of a satellite and sees the delay a call
// through it would have. Nothing is sent anywhere.

import { CITIES, FIBRE_KM_S, GEO_KM, C_KM_S, distanceKm, roundTripMs, satelliteRoundTripMs } from './model';
import { barsSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-sl-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const from = $<HTMLSelectElement>('[data-sl-from]');
  const to = $<HTMLSelectElement>('[data-sl-to]');
  const stage = $<HTMLElement>('[data-sl-stage]');
  const line = $<HTMLElement>('[data-sl-line]');
  const satOn = $<HTMLInputElement>('[data-sl-saton]');
  const height = $<HTMLInputElement>('[data-sl-height]');
  const heightOut = $<HTMLElement>('[data-sl-heightout]');
  const satLine = $<HTMLElement>('[data-sl-satline]');
  const say = $<HTMLElement>('[data-sl-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const pairs = new Set<string>();
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
  CITIES.forEach((c, i) => {
    for (const sel of [from, to]) {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = c.name;
      sel.appendChild(o);
    }
  });
  from.value = '0';
  to.value = '10';

  function render(fire = true) {
    const a = CITIES[Number(from.value)];
    const b = CITIES[Number(to.value)];
    const d = distanceKm(a, b);
    const vac = roundTripMs(d, C_KM_S);
    const fib = roundTripMs(d, FIBRE_KM_S);
    const h = Number(height.value);
    const sat = satOn.checked ? satelliteRoundTripMs(h) : null;
    heightOut.textContent = `${fmt(h)} km up`;
    stage.innerHTML = barsSvg(vac, fib, sat, `Shortest possible round trip between ${a.name} and ${b.name}: ${Math.round(vac)} ms in a vacuum, ${Math.round(fib)} ms in glass fibre${sat === null ? '' : `, and ${Math.round(sat)} ms by a satellite ${fmt(h)} km up`}.`);
    line.textContent = a === b ? 'Pick two different cities.' : `${a.name} to ${b.name} is ${fmt(d)} km in a straight line over the Earth. The shortest round trip is about ${Math.round(fib)} ms through glass fibre and ${Math.round(vac)} ms in a vacuum. Real cables are longer, so real calls are slower.`;
    satLine.textContent = satOn.checked ? `A satellite ${fmt(h)} km up, straight overhead, gives a call at least ${Math.round(satelliteRoundTripMs(h))} ms there and back (up and down, twice).` : '';
    say.textContent = `${line.textContent} ${satLine.textContent}`;
    if (fire) {
      if (a !== b) pairs.add([Number(from.value), Number(to.value)].sort().join('-'));
      if (pairs.size >= 3) goal('pairs');
      if (satOn.checked && h >= GEO_KM - 1000) goal('sat');
    }
  }

  from.addEventListener('change', () => render());
  to.addEventListener('change', () => render());
  satOn.addEventListener('change', () => render());
  height.addEventListener('input', () => render());
  sim.querySelectorAll<HTMLButtonElement>('[data-sl-set]').forEach((b) =>
    b.addEventListener('click', () => {
      height.value = b.dataset.slSet!;
      satOn.checked = true;
      render();
    }),
  );
  render();
}
