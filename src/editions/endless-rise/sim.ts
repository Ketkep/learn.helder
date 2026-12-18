// The experiment of "The sound that rises for ever": layers of pure tones rise together on a pitch ladder.
// The reader chooses the number of layers and whether the edges are soft, plays the sound (or steps through
// it when motion is reduced) and watches the average pitch. Sound follows the sound switch and is made here
// with the Web Audio API at a low volume. Nothing is sent anywhere.

import { RANGE, RATE, centre, frequency, loudness, position, wobble, type Edges } from './model';
import { ladderSvg, traceSvg } from './draw';
import { isSoundOn } from '../../scripts/sound';
import { reducedMotion } from '../../scripts/util';

const sim = document.querySelector<HTMLElement>('[data-er-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const ladder = $<HTMLElement>('[data-er-ladder]');
  const trace = $<HTMLElement>('[data-er-trace]');
  const line = $<HTMLElement>('[data-er-line]');
  const say = $<HTMLElement>('[data-er-say]');
  const playBtn = $<HTMLButtonElement>('[data-er-play]');
  const stepBtn = $<HTMLButtonElement>('[data-er-step]');
  const layerRadios = sim.querySelectorAll<HTMLInputElement>('input[name="er-layers"]');
  const edgeRadios = sim.querySelectorAll<HTMLInputElement>('input[name="er-edges"]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let n = 6;
  let edges: Edges = 'soft';
  let shift = 0;
  let travel = 0;
  let playing = false;
  let last = 0;
  let history: number[] = [];
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let oscs: { osc: OscillatorNode; gain: GainNode }[] = [];
  let audioTimer = 0;
  let raf = 0;

  function render() {
    ladder.innerHTML = ladderSvg(n, shift, edges, `Layers of tone on a pitch ladder, ${n} of them, ${edges} edges.`);
    const c = centre(n, shift, edges);
    history.push(c);
    if (history.length > 240) history.shift();
    trace.innerHTML = traceSvg(history, `The average pitch of the whole sound over time: ${edges === 'soft' ? 'nearly flat' : 'a saw tooth that climbs and drops'} for ${n} layers.`);
    const w = wobble(n, edges);
    line.textContent = `${n} layer${n === 1 ? '' : 's'}, ${edges} edges. Each layer has risen ${travel.toFixed(1)} octaves since you started. The average pitch moves by at most ${w.toFixed(1)} octave${w >= 1.05 ? 's' : ''}.`;
    say.textContent = line.textContent;
  }

  function advance(d: number) {
    shift += d;
    travel += d;
    if (travel >= 2 && n === 6) goal(edges === 'soft' ? 'soft' : 'hard');
    render();
  }

  function reset() {
    stop();
    travel = 0;
    history = [];
    render();
  }

  // Sound: one sine for each layer, updated every 40 ms with a short glide to where it will be next.
  function startAudio() {
    if (!isSoundOn()) return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = ctx ?? new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    oscs = Array.from({ length: n }, () => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = 'sine';
      gain.gain.value = 0;
      osc.connect(gain).connect(master!);
      osc.start();
      return { osc, gain };
    });
    audioTimer = window.setInterval(tickAudio, 40);
    tickAudio();
  }

  function tickAudio() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const amp = 0.18 / Math.sqrt(n);
    oscs.forEach(({ osc, gain }, i) => {
      const p = position(i, n, shift);
      const p2 = p + RATE * 0.05;
      osc.frequency.cancelScheduledValues(t);
      gain.gain.cancelScheduledValues(t);
      osc.frequency.setValueAtTime(frequency(p), t);
      gain.gain.setValueAtTime(amp * loudness(p, edges), t);
      if (p2 < RANGE) {
        osc.frequency.exponentialRampToValueAtTime(frequency(p2), t + 0.05);
        gain.gain.linearRampToValueAtTime(amp * loudness(p2, edges), t + 0.05);
      }
    });
  }

  function stopAudio() {
    window.clearInterval(audioTimer);
    if (!ctx) return;
    const t = ctx.currentTime;
    oscs.forEach(({ osc, gain }) => {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, 0.03);
      osc.stop(t + 0.2);
    });
    oscs = [];
  }

  /** A short chord of the layers where they are now, for the step button. */
  function chord() {
    if (!isSoundOn()) return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = ctx ?? new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    const amp = 0.18 / Math.sqrt(n);
    for (let i = 0; i < n; i++) {
      const p = position(i, n, shift);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = frequency(p);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(amp * loudness(p, edges), t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    }
  }

  function frame(now: number) {
    if (!playing) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    advance(RATE * dt);
    raf = requestAnimationFrame(frame);
  }

  function play() {
    playing = true;
    playBtn.textContent = 'Pause';
    playBtn.setAttribute('aria-pressed', 'true');
    startAudio();
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    playing = false;
    cancelAnimationFrame(raf);
    stopAudio();
    playBtn.textContent = 'Play';
    playBtn.setAttribute('aria-pressed', 'false');
  }

  playBtn.addEventListener('click', () => (playing ? stop() : play()));
  stepBtn.addEventListener('click', () => {
    stop();
    advance(0.25);
    chord();
  });
  layerRadios.forEach((r) =>
    r.addEventListener('change', () => {
      if (!r.checked) return;
      n = Number(r.value);
      reset();
    }),
  );
  edgeRadios.forEach((r) =>
    r.addEventListener('change', () => {
      if (!r.checked) return;
      edges = r.value as Edges;
      reset();
    }),
  );
  if (reducedMotion()) playBtn.hidden = true;

  render();
}

