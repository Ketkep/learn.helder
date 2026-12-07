// The experiment of "A jam out of nothing": cars on a ring road, drawn live. The reader starts the
// traffic, taps the brakes of one car (by clicking it, or with the arrow keys and Enter), changes how many
// cars are on the ring, and adds one calm driver. A chart of place against time shows the jam as a red
// band leaning backwards. The time runs 5 times faster than real time. Nothing is sent anywhere.

import { onMedia, reducedMotion } from '../../scripts/util';
import { CAR, DT, newRing, step, stats, type Ring } from './model';
import { CALM, LINE, NIGHT, ROAD, speedColour } from './draw';

const sim = document.querySelector<HTMLElement>('[data-pj-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string, scope: ParentNode = sim) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  const ringCanvas = $<HTMLCanvasElement>('[data-pj-ring]')!;
  const chartCanvas = $<HTMLCanvasElement>('[data-pj-chart]')!;
  const still = $<HTMLElement>('[data-pj-still]');
  const rc = ringCanvas.getContext('2d')!;
  const cc = chartCanvas.getContext('2d')!;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const RW = 320;
  const CW = 400;
  const CH = 240;
  ringCanvas.width = RW * dpr;
  ringCanvas.height = RW * dpr;
  chartCanvas.width = CW * dpr;
  chartCanvas.height = CH * dpr;
  rc.scale(dpr, dpr);
  cc.scale(dpr, dpr);
  ringCanvas.hidden = false;
  if (still) still.hidden = true;

  let ring: Ring = newRing(23);
  let playing = false;
  let selected = 0;
  let acc = 0;
  let lastSecond = 0;
  let tap: { at: number; n: number; calm: boolean } | null = null;
  let judged = false;
  const SPEED = 5; // simulated seconds per real second
  const ROWS = 80; // seconds of history in the chart
  const history: { v: number[]; x: number[] }[] = [];
  const kmh = (v: number) => Math.round(v * 3.6);

  function drawChart() {
    cc.fillStyle = NIGHT;
    cc.fillRect(0, 0, CW, CH);
    const rowH = CH / ROWS;
    history.forEach((row, k) => {
      const y = (k / ROWS) * CH;
      row.v.forEach((v, i) => {
        // each car is a short block at its place on the road
        const x = row.x[i] / ring.length;
        cc.fillStyle = speedColour(v);
        const w = Math.max(3, (CAR / ring.length) * CW);
        cc.fillRect(x * CW - w / 2, y, w, rowH + 0.5);
      });
    });
    // Labels on small dark plates, so they stay readable over the cars
    cc.font = '12px system-ui, sans-serif';
    cc.fillStyle = 'rgba(22, 34, 30, 0.85)';
    cc.fillRect(4, 4, 52, 20);
    cc.fillRect(4, CH - 26, 262, 22);
    cc.fillStyle = '#f3ead6';
    cc.fillText('Time ↓', 10, 19);
    cc.fillText('Place on the road, in the driving direction →', 10, CH - 11);
  }

  function drawRing() {
    rc.fillStyle = NIGHT;
    rc.fillRect(0, 0, RW, RW);
    const cx = RW / 2;
    const R = 118;
    rc.strokeStyle = ROAD;
    rc.lineWidth = 30;
    rc.beginPath();
    rc.arc(cx, cx, R, 0, Math.PI * 2);
    rc.stroke();
    rc.strokeStyle = LINE;
    rc.lineWidth = 1.5;
    rc.setLineDash([6, 8]);
    rc.beginPath();
    rc.arc(cx, cx, R, 0, Math.PI * 2);
    rc.stroke();
    rc.setLineDash([]);
    ring.x.forEach((x, i) => {
      const a = (x / ring.length) * Math.PI * 2 - Math.PI / 2;
      rc.save();
      rc.translate(cx + R * Math.cos(a), cx + R * Math.sin(a));
      rc.rotate(a + Math.PI / 2);
      const w = 9;
      const h = Math.max(7, (CAR / ring.length) * Math.PI * 2 * R * 0.95);
      if (ring.calm === i) {
        rc.strokeStyle = CALM;
        rc.lineWidth = 2;
        rc.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      }
      rc.fillStyle = speedColour(ring.v[i]);
      rc.fillRect(-w / 2, -h / 2, w, h);
      if (ring.hold[i] > 0) {
        rc.strokeStyle = '#ff4d4d';
        rc.lineWidth = 2;
        rc.strokeRect(-w / 2 - 2, h / 2 - 1, w + 4, 3);
      }
      if (i === selected) {
        rc.strokeStyle = '#ffb257';
        rc.lineWidth = 2;
        rc.beginPath();
        rc.arc(0, 0, 13, 0, Math.PI * 2);
        rc.stroke();
      }
      rc.restore();
    });
  }

  function readout() {
    const s = stats(ring);
    text('[data-pj-time]', `${Math.round(ring.time)} s`);
    text('[data-pj-slow]', String(s.slow));
    text('[data-pj-speed]', `${kmh(s.lo)} to ${kmh(s.hi)} km/h`);
    text('[data-pj-mean]', `${kmh(s.mean)} km/h`);
    text('[data-pj-state]', s.slow >= 3 ? 'A jam is standing.' : s.slow >= 1 ? 'A few cars are crawling.' : 'Traffic is flowing.');
    return s;
  }

  function judge(s: ReturnType<typeof stats>) {
    if (!tap || judged || ring.time - tap.at < 80) return;
    judged = true;
    if (tap.calm && s.slow === 0 && tap.n >= 23) {
      goal('calm');
      text('[data-pj-mine-calm]', `With one calm driver and ${tap.n} cars, the tap faded out: 80 seconds later no car was crawling.`, document);
    } else if (!tap.calm && tap.n >= 23 && s.slow >= 3) {
      goal('jam');
      text('[data-pj-mine-jam]', `With ${tap.n} cars, one tap on the brakes left ${s.slow} cars crawling 80 seconds later.`, document);
    } else if (!tap.calm && tap.n <= 19 && s.slow === 0) {
      goal('fewer');
      text('[data-pj-mine-fewer]', `With ${tap.n} cars, the same tap faded out: 80 seconds later no car was crawling.`, document);
    }
  }

  function advance(seconds: number) {
    const steps = Math.round(seconds / DT);
    for (let k = 0; k < steps; k++) {
      step(ring);
      if (ring.time - lastSecond >= 1) {
        lastSecond = ring.time;
        history.push({ v: ring.v.slice(), x: ring.x.slice() });
        if (history.length > ROWS) history.shift();
      }
    }
    judge(stats(ring));
  }

  function paint() {
    drawRing();
    drawChart();
    readout();
    const say = $<HTMLElement>('[data-pj-say]');
    if (say) {
      const s = stats(ring);
      say.textContent = `${ring.n} cars. ${s.slow} crawling. Speeds from ${kmh(s.lo)} to ${kmh(s.hi)} km per hour.`;
    }
  }

  let last = 0;
  function frame(now: number) {
    if (!playing) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    acc += dt * SPEED;
    const whole = Math.floor(acc / DT) * DT;
    if (whole > 0) {
      advance(whole);
      acc -= whole;
    }
    paint();
    requestAnimationFrame(frame);
  }

  const playBtn = $<HTMLButtonElement>('[data-pj-play]');
  const runBtn = $<HTMLButtonElement>('[data-pj-run]');
  function setPlaying(on: boolean) {
    playing = on;
    if (playBtn) {
      playBtn.textContent = on ? 'Pause the traffic' : 'Start the traffic';
      playBtn.setAttribute('aria-pressed', String(on));
    }
    if (on) {
      last = performance.now();
      requestAnimationFrame(frame);
    } else paint();
  }
  function motion() {
    const calm = reducedMotion();
    if (playBtn) playBtn.hidden = calm;
    if (runBtn) runBtn.hidden = !calm;
    if (calm && playing) setPlaying(false);
  }
  onMedia(matchMedia('(prefers-reduced-motion: reduce)'), motion);
  motion();
  playBtn?.addEventListener('click', () => setPlaying(!playing));
  runBtn?.addEventListener('click', () => {
    advance(30);
    paint();
  });

  function doTap(i: number) {
    ring.hold[i] = 2;
    // The calm driver sits half a ring away from the tap, wherever the tap lands, so the toggle order does not matter
    if (ring.calm !== null) ring.calm = (i + Math.floor(ring.n / 2)) % ring.n;
    tap = { at: ring.time, n: ring.n, calm: ring.calm !== null };
    judged = false;
    selected = i;
    if (!playing && !reducedMotion()) setPlaying(true);
    paint();
  }
  $('[data-pj-tap]')?.addEventListener('click', () => doTap(selected));

  ringCanvas.addEventListener('pointerdown', (e) => {
    const r = ringCanvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * RW;
    const py = ((e.clientY - r.top) / r.height) * RW;
    let best = -1;
    let bd = 26 * 26;
    ring.x.forEach((x, i) => {
      const a = (x / ring.length) * Math.PI * 2 - Math.PI / 2;
      const dx = RW / 2 + 118 * Math.cos(a) - px;
      const dy = RW / 2 + 118 * Math.sin(a) - py;
      if (dx * dx + dy * dy < bd) {
        bd = dx * dx + dy * dy;
        best = i;
      }
    });
    if (best >= 0) doTap(best);
  });
  ringCanvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') selected = (selected + 1) % ring.n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') selected = (selected + ring.n - 1) % ring.n;
    else if (e.key === 'Enter' || e.key === ' ') doTap(selected);
    else return;
    e.preventDefault();
    paint();
  });

  function restart(n: number) {
    ring = newRing(n);
    history.length = 0;
    lastSecond = 0;
    acc = 0;
    tap = null;
    judged = false;
    selected = 0;
    calmOn(false);
    sim.querySelectorAll<HTMLButtonElement>('[data-pj-cars]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.pjCars) === n)));
    paint();
  }
  function calmOn(on: boolean) {
    ring.calm = on ? (selected + Math.floor(ring.n / 2)) % ring.n : null;
    $<HTMLButtonElement>('[data-pj-calm]')?.setAttribute('aria-pressed', String(on));
  }
  sim.querySelectorAll<HTMLButtonElement>('[data-pj-cars]').forEach((b) => b.addEventListener('click', () => restart(Number(b.dataset.pjCars))));
  $('[data-pj-calm]')?.addEventListener('click', () => {
    calmOn(ring.calm === null);
    paint();
  });
  $('[data-pj-reset]')?.addEventListener('click', () => restart(ring.n));

  paint();
}
