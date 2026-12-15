// The experiment of "The same face every night": the reader drags the Moon round its orbit (or steps or
// plays it), chooses how many times the Moon turns in space for each orbit (0, 1 or 2), and watches which
// slice of its surface faces the Earth. Nothing is sent anywhere.

import { LETTERS, SLICES, facingSlice, mod, sliceColour, type Spin } from './model';
import { sceneSvg } from './draw';
import { reducedMotion } from '../../scripts/util';

const sim = document.querySelector<HTMLElement>('[data-of-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-of-stage]');
  const stepBtn = $<HTMLButtonElement>('[data-of-step]');
  const playBtn = $<HTMLButtonElement>('[data-of-play]');
  const resetBtn = $<HTMLButtonElement>('[data-of-reset]');
  const swatch = $<HTMLElement>('[data-of-swatch]');
  const tally = $<HTMLElement>('[data-of-tally]');
  const line = $<HTMLElement>('[data-of-line]');
  const say = $<HTMLElement>('[data-of-say]');
  const radios = sim.querySelectorAll<HTMLInputElement>('input[name="of-spin"]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let theta = 30;
  let k: Spin = 1;
  let seen = new Set<number>();
  let travel = 0;
  let playing = false;
  let last = 0;
  let dragging = false;
  let lastAngle = 0;

  const label = () => `The Earth in the middle and the Moon on its orbit at ${Math.round(mod(theta, 360))} degrees. Its slices are coloured, and the slice facing the Earth has a white edge.`;

  function render() {
    stage.innerHTML = sceneSvg(theta, k, label());
    const f = facingSlice(theta, k);
    seen.add(f);
    swatch.style.background = sliceColour(f);
    swatch.textContent = LETTERS[f];
    tally.innerHTML = '';
    for (let i = 0; i < SLICES; i++) {
      const s = document.createElement('span');
      s.className = 'of-chip' + (seen.has(i) ? ' is-seen' : '');
      if (seen.has(i)) s.style.background = sliceColour(i);
      s.textContent = seen.has(i) ? LETTERS[i] : '';
      tally.appendChild(s);
    }
    const turns = k === 0 ? 'does not turn in space' : k === 1 ? 'turns once in space for each orbit' : 'turns twice in space for each orbit';
    line.textContent = `The Moon ${turns}. Earth sees slice ${LETTERS[f]}. Slices seen so far: ${seen.size} of ${SLICES}.`;
    say.textContent = line.textContent;
  }

  function move(delta: number) {
    theta = mod(theta + delta, 360);
    travel += Math.abs(delta);
    if (travel >= 355) goal(`k${k}`);
    render();
  }

  function reset() {
    seen = new Set();
    travel = 0;
    render();
  }

  function angleOf(e: PointerEvent) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    return (Math.atan2(x, -y) * 180) / Math.PI;
  }

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastAngle = angleOf(e);
    stage.setPointerCapture(e.pointerId);
    stop();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angleOf(e);
    let d = a - lastAngle;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    lastAngle = a;
    move(d);
  });
  const end = () => (dragging = false);
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 30 : 10;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') move(step);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') move(-step);
    else return;
    e.preventDefault();
  });

  stepBtn.addEventListener('click', () => move(30));
  resetBtn.addEventListener('click', () => {
    stop();
    theta = 30;
    reset();
  });
  radios.forEach((r) =>
    r.addEventListener('change', () => {
      if (!r.checked) return;
      k = Number(r.value) as Spin;
      reset();
    }),
  );

  function stop() {
    playing = false;
    playBtn.textContent = 'Play';
    playBtn.setAttribute('aria-pressed', 'false');
  }
  function frame(t: number) {
    if (!playing) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    move(40 * dt);
    requestAnimationFrame(frame);
  }
  playBtn.addEventListener('click', () => {
    if (playing) return stop();
    playing = true;
    playBtn.textContent = 'Pause';
    playBtn.setAttribute('aria-pressed', 'true');
    last = performance.now();
    requestAnimationFrame(frame);
  });
  if (reducedMotion()) playBtn.hidden = true;

  render();
}
