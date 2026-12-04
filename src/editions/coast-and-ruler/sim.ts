// The experiment of "The coast that grows with your ruler": the reader drags the end of a ruler to set
// its length, and the dividers walk once round the shape with it. A circle, a straight road and a rough
// island can be measured. Each setting the reader stops on is added to a chart. Nothing moves by
// itself and nothing is sent anywhere.

import { R_MAX, R_MIN, SHAPES, type ShapeId, measure } from './model';
import { boardSvg, chartSvg, type Dot } from './draw';

const sim = document.querySelector<HTMLElement>('[data-cr-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string, scope: ParentNode = document) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  let id: ShapeId = 'island';
  let s = 160;
  const dots: Dot[] = [];
  const track = $<HTMLElement>('[data-cr-track]')!;
  const handle = $<HTMLElement>('[data-cr-handle]')!;
  const bar = $<HTMLElement>('[data-cr-bar]')!;
  const lo = Math.log(R_MIN);
  const hi = Math.log(R_MAX);
  const frac = (v: number) => (Math.log(v) - lo) / (hi - lo);
  const names: Record<ShapeId, string> = { circle: 'smooth circle', road: 'straight road', island: 'rough island' };

  let recordTimer = 0;
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

  function paint() {
    const m = measure(SHAPES[id], s);
    const pic = $<HTMLElement>('[data-cr-board]');
    if (pic) pic.innerHTML = boardSvg(id, s, `The ${names[id]} measured with a ruler of ${Math.round(s)} units: ${m.steps} steps, about ${fmt(m.mean)} units long.`);
    handle.style.left = `${frac(s) * 100}%`;
    bar.style.width = `${frac(s) * 100}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(s)));
    handle.setAttribute('aria-valuetext', `${Math.round(s)} units`);
    text('[data-cr-ruler]', `${Math.round(s)} units`, sim);
    text('[data-cr-steps]', String(m.steps), sim);
    text('[data-cr-length]', `about ${fmt(m.mean)} units`, sim);
    const say = $<HTMLElement>('[data-cr-say]');
    if (say) say.textContent = `${names[id]}, ruler ${Math.round(s)}: ${m.steps} steps, about ${fmt(m.mean)} units.`;
    sim.querySelectorAll<HTMLButtonElement>('[data-cr-shape]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.crShape === id)));
    window.clearTimeout(recordTimer);
    recordTimer = window.setTimeout(() => record(m.mean), 500);
  }

  // A setting the reader rests on becomes a point on the chart, unless it is within a few per cent of one
  function record(len: number) {
    if (dots.some((d) => d.id === id && Math.abs(Math.log(d.r / s)) < 0.12)) return;
    dots.push({ id, r: s, len });
    const chart = $<HTMLElement>('[data-cr-chart]');
    if (chart) chart.innerHTML = chartSvg(dots);
    summarise();
  }

  function span(which: ShapeId) {
    const d = dots.filter((p) => p.id === which).sort((a, b) => b.r - a.r);
    if (d.length < 2 || d[0].r / d[d.length - 1].r < 4) return null;
    return { from: d[0], to: d[d.length - 1], pct: Math.round((d[d.length - 1].len / d[0].len - 1) * 100) };
  }

  function summarise() {
    const isl = span('island');
    const cir = span('circle');
    if (isl) goal('island');
    if (cir) goal('circle');
    if (dots.some((d) => d.id === 'road')) goal('road');
    if (isl) text('[data-cr-mine-island]', `On your island you went from ${fmt(isl.from.len)} units with a ruler of ${Math.round(isl.from.r)} to ${fmt(isl.to.len)} with a ruler of ${Math.round(isl.to.r)}: ${isl.pct} per cent longer.`);
    if (cir) text('[data-cr-mine-circle]', `On your circle the same change moved the length from ${fmt(cir.from.len)} to ${fmt(cir.to.len)}: ${cir.pct} per cent.`);
  }

  const fromPointer = (ev: PointerEvent) => {
    const r = track.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    s = Math.exp(lo + f * (hi - lo));
    paint();
  };
  let dragging = false;
  track.addEventListener('pointerdown', (ev) => {
    dragging = true;
    try {
      track.setPointerCapture(ev.pointerId);
    } catch {
      /* older browsers still send the moves over the track */
    }
    fromPointer(ev);
    handle.focus({ preventScroll: true });
  });
  track.addEventListener('pointermove', (ev) => {
    if (dragging) fromPointer(ev);
  });
  const stop = () => {
    dragging = false;
  };
  track.addEventListener('pointerup', stop);
  track.addEventListener('pointercancel', stop);
  handle.addEventListener('keydown', (ev) => {
    const k = ev.key;
    const f = ev.shiftKey ? 1.4 : 1.12;
    let n: number | null = null;
    if (k === 'ArrowRight' || k === 'ArrowUp') n = s * f;
    else if (k === 'ArrowLeft' || k === 'ArrowDown') n = s / f;
    else if (k === 'Home') n = R_MIN;
    else if (k === 'End') n = R_MAX;
    if (n === null) return;
    ev.preventDefault();
    s = Math.max(R_MIN, Math.min(R_MAX, n));
    paint();
  });

  sim.querySelectorAll<HTMLButtonElement>('[data-cr-shape]').forEach((b) =>
    b.addEventListener('click', () => {
      id = (b.dataset.crShape as ShapeId) || 'island';
      paint();
    }),
  );
  $('[data-cr-clear]')?.addEventListener('click', () => {
    dots.length = 0;
    const chart = $<HTMLElement>('[data-cr-chart]');
    if (chart) chart.innerHTML = chartSvg(dots);
  });

    paint();
}
