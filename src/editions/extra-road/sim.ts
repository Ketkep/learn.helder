// The experiment of "A road that makes it worse": 4,000 drivers on a small network. The reader lets drivers
// switch to their fastest route (one round at a time, or all the way), opens and closes the shortcut, and
// watches the trip times. Nothing is sent anywhere.

import { average, close, settle, start, step, times, type Flows } from './model';
import { networkSvg } from './draw';
import { reducedMotion } from '../../scripts/util';

const sim = document.querySelector<HTMLElement>('[data-xr-sim]');
if (sim) begin(sim);

function begin(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-xr-stage]');
  const readout = $<HTMLElement>('[data-xr-readout]');
  const say = $<HTMLElement>('[data-xr-say]');
  const allBtn = $<HTMLButtonElement>('[data-xr-all]');
  const stepBtn = $<HTMLButtonElement>('[data-xr-step]');
  const toggle = $<HTMLButtonElement>('[data-xr-toggle]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  let f: Flows = start();
  let open = false;
  let timer = 0;

  const fmt = (n: number) => Math.round(n).toString();

  function render() {
    const t = times(f);
    const avg = average(f);
    stage.innerHTML = networkSvg(f, open, `A small road network from S to E with two busy roads, two fixed roads and a shortcut that is ${open ? 'open' : 'closed'}. The average trip is ${fmt(avg)} minutes.`);
    const routes = [`top route ${fmt(t.top)} min`, `bottom route ${fmt(t.bottom)} min`];
    if (open) routes.push(`shortcut route ${fmt(t.cut)} min`);
    readout.textContent = `Average trip: ${fmt(avg)} minutes. ${routes.join(', ')}.`;
    say.textContent = readout.textContent;
  }

  function settled() {
    const copy = { ...f };
    return !step(copy, open);
  }

  function check() {
    if (!settled()) return;
    const avg = Math.round(average(f));
    if (!open && avg === 65) goal('closed');
    if (open && avg === 80) goal('open');
  }

  function stop() {
    window.clearTimeout(timer);
    allBtn.disabled = false;
  }

  function run() {
    if (reducedMotion()) {
      settle(f, open);
      render();
      check();
      return;
    }
    allBtn.disabled = true;
    const tick = () => {
      if (step(f, open)) {
        render();
        timer = window.setTimeout(tick, 120);
      } else {
        stop();
        render();
        check();
      }
    };
    tick();
  }

  allBtn.addEventListener('click', () => {
    stop();
    run();
  });
  stepBtn.addEventListener('click', () => {
    stop();
    step(f, open);
    render();
    check();
  });
  toggle.addEventListener('click', () => {
    stop();
    open = !open;
    if (!open) close(f);
    toggle.textContent = open ? 'Close the shortcut' : 'Open the shortcut';
    toggle.setAttribute('aria-pressed', String(open));
    render();
  });

  render();
}
