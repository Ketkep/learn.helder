// The experiment of "The false start": two tests of five tries on one pad. In the random test the signal
// comes after a wait nobody can guess. In the steady test it always comes after exactly two seconds. The
// browser times the reader's presses with the high resolution clock. Nothing is sent anywhere.

import { EARLY_WINDOW_MS, TRIES, waitFor, summarise, isReaction, type Mode } from './model';
import { stripSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-rt-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const pad = $<HTMLButtonElement>('[data-rt-pad]');
  const padText = $<HTMLElement>('[data-rt-pad-text]');
  const padSub = $<HTMLElement>('[data-rt-pad-sub]');
  const startBtn: Record<Mode, HTMLButtonElement> = { random: $('[data-rt-start="random"]'), steady: $('[data-rt-start="steady"]') };
  const list = $<HTMLElement>('[data-rt-list]');
  const strip = $<HTMLElement>('[data-rt-strip]');
  const say = $<HTMLElement>('[data-rt-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const done: Record<Mode, number[]> = { random: [], steady: [] };
  const early: Record<Mode, number> = { random: 0, steady: 0 };
  let mode: Mode | null = null;
  let times: number[] = [];
  let state: 'idle' | 'wait' | 'go' | 'shown' = 'idle';
  let timer = 0;
  let plannedAt = 0;
  let signalAt = 0;
  let tooEarly = 0;

  function show(s: typeof state, text: string, sub = '') {
    state = s;
    pad.dataset.state = s === 'idle' || s === 'shown' ? 'idle' : s;
    padText.textContent = text;
    padSub.textContent = sub;
    say.textContent = `${text} ${sub}`.trim();
  }

  function begin(m: Mode) {
    clearTimeout(timer);
    mode = m;
    times = [];
    tooEarly = 0;
    list.innerHTML = '';
    startBtn.random.disabled = true;
    startBtn.steady.disabled = true;
    pad.focus({ preventScroll: true });
    nextTry();
  }

  function nextTry() {
    const m = mode!;
    const wait = waitFor(m);
    show('wait', 'Wait for green', `Try ${times.length + 1} of ${TRIES}. Press the pad the moment it turns green.`);
    plannedAt = performance.now() + wait;
    timer = window.setTimeout(() => {
      requestAnimationFrame(() => {
        signalAt = performance.now();
        show('go', 'Now!', 'Press!');
      });
    }, wait);
  }

  function record(ms: number) {
    const t = Math.round(ms);
    times.push(t);
    const li = document.createElement('li');
    const real = isReaction(t);
    li.textContent = `Try ${times.length}: ${t} ms${t < 0 ? ' (before the signal)' : ''}${real ? '' : ' (under 100 ms: too fast to be a reaction)'}`;
    if (!real) li.className = 'is-fast';
    list.appendChild(li);
    if (times.length < TRIES) {
      show('shown', `${t} ms`, 'Next try coming up.');
      timer = window.setTimeout(nextTry, 1300);
    } else finish();
  }

  function finish() {
    const m = mode!;
    done[m] = times.slice();
    early[m] = tooEarly;
    const s = summarise(times);
    show('shown', `${Math.round(s.median)} ms`, 'Median of five.');
    startBtn.random.disabled = false;
    startBtn.steady.disabled = false;
    startBtn[m].textContent = `Do the ${m} test again`;
    mode = null;
    goal(m === 'random' ? 'ra' : 'sb');
    report();
  }

  function report() {
    const r = done.random;
    const s = done.steady;
    const parts: string[] = [];
    if (r.length) {
      const a = summarise(r);
      parts.push(`Random wait: median ${Math.round(a.median)} ms, fastest ${a.fastest} ms, ${a.under} of ${TRIES} under 100 ms${early.random ? `, ${early.random} too early` : ''}.`);
    }
    if (s.length) {
      const b = summarise(s);
      parts.push(`Steady wait: median ${Math.round(b.median)} ms, fastest ${b.fastest} ms, ${b.under} of ${TRIES} under 100 ms${early.steady ? `, ${early.steady} too early` : ''}.`);
    }
    strip.innerHTML = r.length || s.length ? stripSvg(r, s, 'Your times in milliseconds after the signal, for each test. Times left of the dashed line are under 100 ms.') : '';
    strip.hidden = !(r.length || s.length);
    const txt = parts.join(' ');
    document.querySelectorAll('[data-rt-mine]').forEach((e) => (e.textContent = txt || 'Do the two tests and your own times appear here.'));
  }

  function press(t: number) {
    if (state === 'go') {
      record(t - signalAt);
    } else if (state === 'wait') {
      clearTimeout(timer);
      if (mode === 'steady' && t >= plannedAt - EARLY_WINDOW_MS) {
        record(t - plannedAt);
      } else {
        tooEarly++;
        show('shown', 'Too early', 'That try does not count. Wait for green.');
        timer = window.setTimeout(nextTry, 1300);
      }
    }
  }

  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    press(e.timeStamp || performance.now());
  });
  pad.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) press(e.timeStamp || performance.now());
    }
  });
  pad.addEventListener('click', (e) => e.preventDefault());
  startBtn.random.addEventListener('click', () => begin('random'));
  startBtn.steady.addEventListener('click', () => begin('steady'));

  show('idle', 'Press a start button', 'Then press this pad when it turns green.');
  report();
}

