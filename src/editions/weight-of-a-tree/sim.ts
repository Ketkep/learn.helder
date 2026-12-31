// The experiment of "The weight of a tree": the reader moves between the start and the end of van Helmont's pot,
// then burns a log of 100 g to ash. Nothing is sent anywhere.

import { reducedMotion } from '../../scripts/util';
import { HELMONT, massLeft } from './model';
import { potSvg, logSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-tw-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const pot = $<HTMLElement>('[data-tw-pot]');
  const potSay = $<HTMLElement>('[data-tw-potsay]');
  const log = $<HTMLElement>('[data-tw-log]');
  const fire = $<HTMLInputElement>('[data-tw-fire]');
  const fireSay = $<HTMLElement>('[data-tw-firesay]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const ends = Array.from(sim.querySelectorAll<HTMLButtonElement>('[data-tw-end]'));

  let g = 0;
  let timer = 0;
  function drawPot(label: string) {
    pot.innerHTML = potSvg(g, label);
  }
  const potLabel = (end: boolean) =>
    end
      ? 'A pot after five years: the willow has grown from 5 to 169 pounds and the soil is two ounces lighter, 199 pounds 14 ounces.'
      : 'A pot at the start: a 5 pound willow in 200 pounds of dried soil.';

  function go(end: boolean) {
    const target = end ? 1 : 0;
    window.clearInterval(timer);
    ends.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.twEnd === 'end') === end)));
    const done = () => {
      g = target;
      drawPot(potLabel(end));
      potSay.textContent = end
        ? `After ${HELMONT.years} years the willow weighs 169 pounds. The soil lost two ounces.`
        : 'At the start: willow 5 pounds, soil 200 pounds.';
      if (end) goal('grow');
    };
    if (reducedMotion()) return done();
    // Grow a little each step, not a single jump: it is a picture, not a measurement between the weighings.
    timer = window.setInterval(() => {
      g += g < target ? 0.05 : -0.05;
      if (Math.abs(g - target) < 0.03) {
        window.clearInterval(timer);
        done();
      } else drawPot('The pot while the willow grows.');
    }, 40);
  }
  ends.forEach((b) => b.addEventListener('click', () => go(b.dataset.twEnd === 'end')));
  drawPot(potLabel(false));
  potSay.textContent = 'At the start: willow 5 pounds, soil 200 pounds.';
  ends[0]?.setAttribute('aria-pressed', 'true');

  function drawLog() {
    const b = Number(fire.value) / 100;
    const left = massLeft(b);
    log.innerHTML = logSvg(b, left, `A log of 100 grams of dry wood, burned ${Math.round(b * 100)} per cent of the way. ${left.toFixed(0)} grams are left.`);
    fireSay.textContent =
      b >= 1
        ? 'All burned. About 1 gram of ash is left. The other 99 grams rose as gas, carbon dioxide and water vapour.'
        : b === 0
          ? 'A log of 100 grams of dry wood.'
          : `${left.toFixed(0)} grams are left, and the rest has gone up as gas.`;
    if (b >= 1) goal('burn');
  }
  fire.addEventListener('input', drawLog);
  $<HTMLButtonElement>('[data-tw-burn]').addEventListener('click', () => {
    fire.value = '100';
    drawLog();
  });
  drawLog();
}
