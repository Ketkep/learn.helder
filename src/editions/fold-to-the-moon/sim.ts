// The experiment of "Fold to the Moon": the reader folds an ideal sheet of paper in half, again and
// again, with a button, the keyboard, or by dragging the right edge of the sheet over to the left. The
// scale shows the height of the stack. Nothing moves by itself and nothing is sent anywhere.

import { MAX, foldsPast, gallivan, lengthLabel, longLabel, thickness, LANDMARKS } from './model';
import { scaleSvg, sheetSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-fm-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string, scope: ParentNode = sim) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  let n = 0;
  const sheet = $<HTMLElement>('[data-fm-sheet]')!;
  const moon = LANDMARKS.find((l) => l.id === 'moon')!;
  const next = (id: string) => foldsPast(LANDMARKS.find((l) => l.id === id)!.m);

  function paint() {
    const h = thickness(n);
    const a = $<HTMLElement>('[data-fm-scale]');
    if (a) a.innerHTML = scaleSvg(n);
    const b = $<HTMLElement>('[data-fm-paper]');
    if (b) b.innerHTML = sheetSvg(n);
    text('[data-fm-n]', String(n));
    text('[data-fm-layers]', (2 ** n).toLocaleString('en-US'));
    text('[data-fm-height]', lengthLabel(h));
    text('[data-fm-real]', n === 0 ? 'any strip will do' : longLabel(gallivan(n)));
    const past = LANDMARKS.filter((l) => h >= l.m);
    const upcoming = LANDMARKS.find((l) => h < l.m);
    text('[data-fm-next]', upcoming ? `Next: ${upcoming.name}, after ${foldsPast(upcoming.m)} folds.` : 'You are past the Moon.');
    const say = $<HTMLElement>('[data-fm-say]');
    if (say) say.textContent = `${n} folds: ${(2 ** n).toLocaleString('en-US')} layers, ${lengthLabel(h)} tall.${past.length ? ` Passed: ${past.map((l) => l.name).join(', ')}.` : ''}`;
    $<HTMLButtonElement>('[data-fm-fold]')!.disabled = n >= MAX;
    $<HTMLButtonElement>('[data-fm-fold5]')!.disabled = n >= MAX;
    $<HTMLButtonElement>('[data-fm-reset]')!.disabled = n === 0;
    if (n >= 10) goal('ten');
    if (n >= next('everest')) goal('everest');
    if (n >= foldsPast(moon.m)) goal('moon');
    // The reader's own result, quoted again in the explanation
    if (n > 0) text('[data-fm-mine]', `You folded it ${n} ${n === 1 ? 'time' : 'times'}: ${(2 ** n).toLocaleString('en-US')} layers, ${lengthLabel(h)} tall. To fold real paper that many times in one direction, you would need ${longLabel(gallivan(n))} of it.`, document);
  }

  const fold = (k = 1) => {
    n = Math.min(MAX, n + k);
    paint();
  };
  $('[data-fm-fold]')?.addEventListener('click', () => fold(1));
  $('[data-fm-fold5]')?.addEventListener('click', () => fold(5));
  $('[data-fm-reset]')?.addEventListener('click', () => {
    n = 0;
    paint();
  });

  // Drag the sheet's right edge to the left, over the rest of it: a fold. The keys work on the sheet too.
  let startX: number | null = null;
  sheet.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    try {
      sheet.setPointerCapture(e.pointerId);
    } catch {
      /* older browsers still send the moves over the sheet */
    }
  });
  sheet.addEventListener('pointermove', (e) => {
    if (startX !== null && startX - e.clientX > sheet.getBoundingClientRect().width * 0.18) {
      startX = null;
      fold(1);
    }
  });
  const stop = () => {
    startX = null;
  };
  sheet.addEventListener('pointerup', stop);
  sheet.addEventListener('pointercancel', stop);
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft') {
      e.preventDefault();
      fold(1);
    } else if (e.key === 'ArrowRight' || e.key === 'Backspace') {
      e.preventDefault();
      n = Math.max(0, n - 1);
      paint();
    }
  });
  paint();
}
