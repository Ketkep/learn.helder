// The experiment of "How far is the horizon?": the reader sets how high their eyes are and how far a ship has
// sailed, and sees how much of the ship is hidden behind the curve of the sea. Nothing is sent anywhere.

import { SHIP_M, hiddenM, horizonKm, seeUntilKm, visibleShare } from './model';
import { viewSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-hz-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-hz-stage]');
  const eye = $<HTMLInputElement>('[data-hz-eye]');
  const dist = $<HTMLInputElement>('[data-hz-dist]');
  const eyeOut = $<HTMLElement>('[data-hz-eyeout]');
  const distOut = $<HTMLElement>('[data-hz-distout]');
  const line = $<HTMLElement>('[data-hz-line]');
  const say = $<HTMLElement>('[data-hz-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const f1 = (n: number) => n.toFixed(1);

  function update() {
    const h = Number(eye.value);
    const d = Number(dist.value);
    const share = visibleShare(d, h);
    eyeOut.textContent = `${f1(h)} m above the sea`;
    distOut.textContent = `${f1(d)} km away`;
    stage.innerHTML = viewSvg(d, h, `A view over the sea from ${f1(h)} metres up. The ship is ${f1(d)} kilometres away and ${share <= 0 ? 'out of sight' : `${Math.round(share * SHIP_M)} of ${SHIP_M} metres of it show`}.`);
    line.textContent = `The horizon is ${f1(horizonKm(h))} km from your eyes. The ship is ${share <= 0 ? 'hidden completely' : `hidden by ${f1(hiddenM(d, h))} m of its ${SHIP_M} m`}. From here you could see its top until it is ${f1(seeUntilKm(h, SHIP_M))} km away.`;
    say.textContent = line.textContent;
    if (h <= 3 && share > 0.05 && share < 0.95) goal('part');
    if (h <= 3 && share <= 0) goal('gone');
    if (h >= 30 && d >= 15 && share >= 0.99) goal('again');
  }

  sim.querySelectorAll<HTMLButtonElement>('[data-hz-set]').forEach((b) =>
    b.addEventListener('click', () => {
      eye.value = b.dataset.hzSet!;
      update();
    }),
  );
  eye.addEventListener('input', update);
  dist.addEventListener('input', update);
  update();
}
