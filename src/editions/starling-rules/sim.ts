// The experiment of "The flock with no leader": a toy flock on a canvas. It starts when the reader
// presses Play, has a pause button, and with reduced motion it only steps ahead on a press.
// Nothing is sent anywhere. The reader can switch each rule off, change how many neighbours a bird
// watches, and send a falcon (a button, or press and hold on the picture).

import { onMedia, reducedMotion } from '../../scripts/util';
import { type Bird, type Falcon, type Rules, ALL, FALCON_RANGE, H, PASS_TICKS, W, centre, falconAt, read, step, unpack } from './model';
import { BAND, FALCON, REEDS, SKY, SUN, headingColour } from './draw';

const sim = document.querySelector<HTMLElement>('[data-sf-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const canvas = $<HTMLCanvasElement>('[data-sf-canvas]');
  const still = $<HTMLElement>('[data-sf-still]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const startRows: number[][] = JSON.parse(sim.dataset.start || '[]');
  let birds: Bird[] = unpack(startRows);
  const rules: Rules = { ...ALL };
  let falcon: Falcon | null = null;
  let pass = -1; // ticks into a scripted falcon pass, or -1
  let passCentre = centre(birds);
  let held = 0; // ticks the pointer falcon stays after the pointer lets go
  let pointerDown = false;
  let playing = false;
  let total = 0;
  let sinceChange = 0;
  let passedSinceChange = false;
  const seen = new Set<string>(); // the rules the reader has switched off at least once
  const mine: Record<string, number | undefined> = {};
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string) => {
    const el = $<HTMLElement>(sel);
    if (el) el.textContent = t;
  };

  // A canvas with the same picture as the still one, sharp on dense screens
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.scale(dpr, dpr);
  canvas.hidden = false;
  if (still) still.hidden = true;

  function paint() {
    if (!ctx) return;
    ctx.fillStyle = SKY;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = BAND;
    ctx.fillRect(0, H - 120, W, 70);
    ctx.fillStyle = SUN;
    ctx.beginPath();
    ctx.arc(470, H - 70, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = REEDS;
    ctx.fillRect(0, H - 34, W, 34);
    const byColour = new Map<string, Bird[]>();
    for (const b of birds) {
      const k = headingColour(b.a);
      const list = byColour.get(k);
      if (list) list.push(b);
      else byColour.set(k, [b]);
    }
    byColour.forEach((list, colour) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      for (const b of list) {
        const c = Math.cos(b.a);
        const s = Math.sin(b.a);
        ctx.moveTo(b.x + c * 8, b.y + s * 8);
        ctx.lineTo(b.x - c * 5 - s * 4, b.y - s * 5 + c * 4);
        ctx.lineTo(b.x - c * 2.5, b.y - s * 2.5);
        ctx.lineTo(b.x - c * 5 + s * 4, b.y - s * 5 - c * 4);
        ctx.closePath();
      }
      ctx.fill();
    });
    if (falcon) {
      ctx.strokeStyle = FALCON;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(falcon.x, falcon.y, FALCON_RANGE, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = FALCON;
      ctx.beginPath();
      ctx.moveTo(falcon.x + 15, falcon.y);
      ctx.lineTo(falcon.x - 10, falcon.y + 10);
      ctx.lineTo(falcon.x - 4, falcon.y);
      ctx.lineTo(falcon.x - 10, falcon.y - 10);
      ctx.closePath();
      ctx.fill();
    }
  }

  function readout() {
    const r = read(birds);
    text('[data-sf-agree]', `${Math.round(r.agree * 100)}%`);
    text('[data-sf-touch]', `${Math.round(r.touching * 100)}%`);
    text('[data-sf-groups]', String(r.groups));
    // Keep what the reader saw once a setup has run long enough to show its effect
    if (sinceChange >= 200 && !rules.line) mine.line = Math.round(r.agree * 100);
    if (sinceChange >= 200 && !rules.apart) mine.touch = Math.round(r.touching * 100);
    if (sinceChange >= 600 && passedSinceChange && !rules.close) mine.groupsOff = r.groups;
    if (sinceChange >= 600 && passedSinceChange && rules.close && rules.apart && rules.line && rules.watch === 7) mine.groupsOn = r.groups;
    showMine();
    return r;
  }

  // The reader's own numbers, quoted again in the explanation
  function showMine() {
    const set = (sel: string, t: string | undefined) => {
      if (t) document.querySelectorAll(sel).forEach((e) => (e.textContent = t));
    };
    const groups = (n: number) => `${n} ${n === 1 ? 'group' : 'groups'}`;
    if (mine.line !== undefined) set('[data-sf-mine-line]', `In your flock, ${mine.line} per cent of the birds pointed the same way.`);
    if (mine.touch !== undefined) set('[data-sf-mine-touch]', `In your flock, ${mine.touch} per cent of the birds were touching another bird.`);
    if (mine.groupsOff !== undefined) set('[data-sf-mine-off]', `Your flock ended in ${groups(mine.groupsOff)}.`);
    if (mine.groupsOn !== undefined) set('[data-sf-mine-on]', `Your flock ended in ${groups(mine.groupsOn)}.`);
  }

  let sayTimer = 0;
  function say() {
    window.clearTimeout(sayTimer);
    sayTimer = window.setTimeout(() => {
      const r = read(birds);
      const names = [rules.apart ? '' : 'Keep apart off', rules.line ? '' : 'Line up off', rules.close ? '' : 'Stay close off'].filter(Boolean);
      text('[data-sf-say]', `${names.length ? names.join(', ') : 'All three rules on'}. Each bird watches ${rules.watch} neighbours. Birds pointing the same way: ${Math.round(r.agree * 100)} per cent. Touching: ${Math.round(r.touching * 100)} per cent. Groups: ${r.groups}.`);
    }, 700);
  }

  function advance(ticks: number) {
    for (let i = 0; i < ticks; i++) {
      if (pass >= 0) {
        falcon = falconAt(passCentre, pass);
        pass++;
        if (pass > PASS_TICKS) {
          pass = -1;
          falcon = null;
          passedSinceChange = true;
          goal('falcon');
        }
      } else if (pointerDown || held > 0) {
        if (!pointerDown) held--;
        if (!pointerDown && held === 0) falcon = null;
      }
      step(birds, rules, falcon);
      total++;
      sinceChange++;
      if (total === 300) goal('ran');
      if (falcon && pass < 0) {
        passedSinceChange = true;
        if (total % 60 === 0) goal('falcon');
      }
    }
  }

  let last = 0;
  function frame(now: number) {
    if (!playing) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    advance(Math.max(1, Math.min(4, Math.round(dt * 180))));
    paint();
    if (total % 12 < 4) readout();
    requestAnimationFrame(frame);
  }

  const playBtn = $<HTMLButtonElement>('[data-sf-play]');
  const stepBtn = $<HTMLButtonElement>('[data-sf-step]');
  function setPlaying(on: boolean) {
    playing = on;
    if (playBtn) {
      playBtn.textContent = on ? 'Pause the flock' : 'Play the flock';
      playBtn.setAttribute('aria-pressed', String(on));
    }
    if (on) {
      last = performance.now();
      requestAnimationFrame(frame);
    } else {
      readout();
      say();
    }
  }

  function motion() {
    const calm = reducedMotion();
    if (playBtn) playBtn.hidden = calm;
    if (stepBtn) stepBtn.hidden = !calm;
    if (calm && playing) setPlaying(false);
  }
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  onMedia(mq, motion);
  motion();

  playBtn?.addEventListener('click', () => setPlaying(!playing));
  stepBtn?.addEventListener('click', () => {
    advance(300);
    paint();
    readout();
    say();
  });

  // Sending the falcon: it crosses the flock once. With reduced motion the whole pass is worked out at once.
  $('[data-sf-falcon]')?.addEventListener('click', () => {
    if (pass >= 0) return;
    passCentre = centre(birds);
    pass = 0;
    if (reducedMotion()) {
      advance(PASS_TICKS + 2);
      paint();
      readout();
      say();
    } else if (!playing) setPlaying(true);
  });

  function changed() {
    sinceChange = 0;
    passedSinceChange = false;
    paint();
    readout();
    say();
  }

  sim.querySelectorAll<HTMLButtonElement>('[data-sf-rule]').forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.sfRule as 'apart' | 'line' | 'close';
      rules[key] = !rules[key];
      b.setAttribute('aria-pressed', String(rules[key]));
      if (!rules[key]) seen.add(key);
      if (seen.size >= 2) goal('rules-2');
      changed();
    }),
  );

  sim.querySelectorAll<HTMLButtonElement>('[data-sf-watch]').forEach((b) =>
    b.addEventListener('click', () => {
      rules.watch = Number(b.dataset.sfWatch);
      sim.querySelectorAll<HTMLButtonElement>('[data-sf-watch]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      changed();
    }),
  );

  $('[data-sf-reset]')?.addEventListener('click', () => {
    birds = unpack(startRows);
    rules.apart = rules.line = rules.close = true;
    rules.watch = 7;
    pass = -1;
    falcon = null;
    sim.querySelectorAll<HTMLButtonElement>('[data-sf-rule]').forEach((b) => b.setAttribute('aria-pressed', 'true'));
    sim.querySelectorAll<HTMLButtonElement>('[data-sf-watch]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sfWatch === '7')));
    changed();
  });

  // Press and hold on the picture to be the falcon. Touch screens keep scrolling, so a tap drops it for a moment.
  const at = (e: PointerEvent): Falcon => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (pass >= 0) return;
    pointerDown = true;
    falcon = at(e);
    held = 40;
    if (!playing && !reducedMotion()) setPlaying(true);
    if (reducedMotion()) {
      advance(60);
      paint();
      readout();
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointerDown) falcon = at(e);
  });
  const lift = () => {
    pointerDown = false;
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('pointerleave', lift);

  paint();
  readout();
}
