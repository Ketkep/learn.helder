// The experiment of "Earth in one year": five events, each with its own lane for a pin. The reader
// drags every pin (or uses the arrow keys) to where they think the event falls on a one year calendar,
// then asks where they really fall. Nothing moves by itself and nothing is sent anywhere.

import { DAYS, EVENTS, dateLabel, dayAt, gapLabel, realLabel } from './model';

const board = document.querySelector<HTMLElement>('[data-ey-board]');
if (board) start(board);

function start(board: HTMLElement) {
  const root = board.closest<HTMLElement>('[data-ey-sim]') ?? board;
  const guess: Record<string, number> = {};
  const moved = new Set<string>();
  let revealed = false;
  const goal = (id: string) => root.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string, scope: ParentNode = document) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  const reveal = root.querySelector<HTMLButtonElement>('[data-ey-reveal]');
  const again = root.querySelector<HTMLButtonElement>('[data-ey-again]');
  const say = root.querySelector<HTMLElement>('[data-ey-say]');

  const lanes = EVENTS.map((e) => {
    const lane = board.querySelector<HTMLElement>(`[data-ey-lane="${e.id}"]`)!;
    guess[e.id] = DAYS / 2;
    return { e, lane, track: lane.querySelector<HTMLElement>('[data-ey-track]')!, pin: lane.querySelector<HTMLElement>('[data-ey-pin]')!, mine: lane.querySelector<HTMLElement>('[data-ey-mine]')!, real: lane.querySelector<HTMLElement>('[data-ey-real]')!, gap: lane.querySelector<HTMLElement>('[data-ey-gap]')!, said: lane.querySelector<HTMLElement>('[data-ey-said]')! };
  });

  const pct = (d: number) => `${((d / DAYS) * 100).toFixed(2)}%`;

  function paint(l: (typeof lanes)[number]) {
    const d = guess[l.e.id];
    l.pin.style.left = pct(d);
    l.pin.setAttribute('aria-valuenow', String(Math.round(d)));
    l.pin.setAttribute('aria-valuetext', dateLabel(d));
    l.mine.textContent = moved.has(l.e.id) ? `Your pin: ${dateLabel(d)}` : 'Your pin: not placed yet';
  }

  function setDay(l: (typeof lanes)[number], d: number) {
    if (revealed) return;
    guess[l.e.id] = Math.max(0, Math.min(DAYS - 1, d));
    moved.add(l.e.id);
    paint(l);
    if (moved.size === EVENTS.length) {
      if (reveal) reveal.disabled = false;
      goal('placed');
    }
  }

  lanes.forEach((l) => {
    const dayFrom = (ev: PointerEvent) => {
      const r = l.track.getBoundingClientRect();
      return ((ev.clientX - r.left) / r.width) * DAYS;
    };
    let dragging = false;
    l.track.addEventListener('pointerdown', (ev) => {
      if (revealed) return;
      dragging = true;
      try {
        l.track.setPointerCapture(ev.pointerId);
      } catch {
        /* an older browser: the move events still arrive over the track */
      }
      setDay(l, dayFrom(ev));
      l.pin.focus({ preventScroll: true });
    });
    l.track.addEventListener('pointermove', (ev) => {
      if (dragging) setDay(l, dayFrom(ev));
    });
    const stop = () => {
      dragging = false;
    };
    l.track.addEventListener('pointerup', stop);
    l.track.addEventListener('pointercancel', stop);
    l.pin.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 10 : 1;
      const d = guess[l.e.id];
      const key = ev.key;
      let n: number | null = null;
      if (key === 'ArrowRight' || key === 'ArrowUp') n = d + step;
      else if (key === 'ArrowLeft' || key === 'ArrowDown') n = d - step;
      else if (key === 'PageUp') n = d + 30;
      else if (key === 'PageDown') n = d - 30;
      else if (key === 'Home') n = 0;
      else if (key === 'End') n = DAYS - 1;
      if (n === null) return;
      ev.preventDefault();
      setDay(l, n);
    });
    paint(l);
  });

  reveal?.addEventListener('click', () => {
    if (moved.size < EVENTS.length || revealed) return;
    revealed = true;
    let total = 0;
    let early = 0;
    let late = 0;
    const lines: string[] = [];
    lanes.forEach((l) => {
      const real = dayAt(l.e.mya);
      const diff = guess[l.e.id] - real;
      total += Math.abs(diff);
      if (diff < -1.5) early++;
      else if (diff > 1.5) late++;
      l.real.hidden = false;
      l.real.style.left = pct(real);
      l.gap.hidden = false;
      l.gap.style.left = pct(Math.min(real, guess[l.e.id]));
      l.gap.style.width = `${(Math.abs(diff) / DAYS) * 100}%`;
      const verdict = Math.abs(diff) < 1.5 ? 'about right' : `${gapLabel(diff)} ${diff < 0 ? 'too early' : 'too late'}`;
      l.said.hidden = false;
      l.said.textContent = `Real: ${realLabel(l.e)}. You were ${verdict}. ${l.e.note}`;
      lines.push(`${l.e.name}: you said ${dateLabel(guess[l.e.id])}, real ${realLabel(l.e)}, ${verdict}.`);
      l.pin.setAttribute('aria-disabled', 'true');
    });
    const avg = total / EVENTS.length;
    const summary = `On average your pins were ${gapLabel(avg)} from the real date. ${early} too early, ${late} too late.`;
    text('[data-ey-summary]', summary, root);
    // Quoted again in the explanation
    text('[data-ey-mine-avg]', gapLabel(avg), document);
    text('[data-ey-mine-early]', `${early} of ${EVENTS.length}`, document);
    if (say) say.textContent = `${summary} ${lines.join(' ')}`;
    root.classList.add('ey-revealed');
    reveal.disabled = true;
    if (again) again.hidden = false;
    goal('revealed');
  });

  again?.addEventListener('click', () => {
    revealed = false;
    moved.clear();
    lanes.forEach((l) => {
      guess[l.e.id] = DAYS / 2;
      l.real.hidden = true;
      l.gap.hidden = true;
      l.said.hidden = true;
      l.pin.removeAttribute('aria-disabled');
      paint(l);
    });
    text('[data-ey-summary]', '', root);
    if (reveal) reveal.disabled = true;
    again.hidden = true;
    root.classList.remove('ey-revealed');
    if (say) say.textContent = 'The pins are back in the middle of the year.';
  });
}
