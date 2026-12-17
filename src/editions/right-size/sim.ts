// The experiment of "The giant who could not stand": one slider scales a person from 1 to 10 times taller
// and the page redraws a straight copy and a body built to cope, with the weight, the bone area and the
// load on each square centimetre of bone. Nothing is sent anywhere.

import { LIMIT, boneArea, copyFails, height, load, weight } from './model';
import { figuresSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-rs-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const range = $<HTMLInputElement>('[data-rs-range]');
  const out = $<HTMLElement>('[data-rs-out]');
  const stage = $<HTMLElement>('[data-rs-stage]');
  const readout = $<HTMLElement>('[data-rs-readout]');
  const say = $<HTMLElement>('[data-rs-say]');
  const gauge = $<HTMLElement>('[data-rs-gauge]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const nf = (n: number) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toFixed(1).replace(/\.0$/, ''));

  function update() {
    const s = Number(range.value);
    out.textContent = `${nf(s)} times taller (${height(s).toFixed(1)} m)`;
    stage.innerHTML = figuresSvg(s, `Two bodies drawn at the same height. A straight copy at ${s} times the size has ${copyFails(s) ? 'broken legs' : 'legs that hold'}. A body built to cope has legs ${Math.sqrt(s).toFixed(1)} times as thick for its height.`);
    readout.textContent = `Weight: ${nf(weight(s))} times as much. Bone area: ${nf(boneArea(s))} times as much. Load on each square centimetre of bone: ${nf(load(s))} times as much.`;
    const pct = Math.min(100, (load(s) / LIMIT) * 100);
    gauge.style.setProperty('--fill', `${pct}%`);
    gauge.classList.toggle('is-over', copyFails(s));
    say.textContent = `${out.textContent}. ${readout.textContent} ${copyFails(s) ? 'The copy breaks.' : 'The copy holds.'}`;
    if (copyFails(s)) goal('break');
    if (s >= 8) goal('stocky');
  }

  range.addEventListener('input', update);
  update();
}
