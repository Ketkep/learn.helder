// The experiment of "Name the colour": four rounds of ten items. The reader presses the button for the ink (or, in the
// last round, for the word), and the page times each press in the browser. Nothing is sent anywhere.

import { INKS, ROUNDS, makeItems, meanMs, type Item } from './model';
import { barsSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-sn-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const title = $<HTMLElement>('[data-sn-title]');
  const task = $<HTMLElement>('[data-sn-task]');
  const stage = $<HTMLElement>('[data-sn-stage]');
  const prog = $<HTMLElement>('[data-sn-prog]');
  const go = $<HTMLButtonElement>('[data-sn-start]');
  const skip = $<HTMLButtonElement>('[data-sn-skip]');
  const bars = $<HTMLElement>('[data-sn-bars]');
  const read = $<HTMLElement>('[data-sn-read]');
  const say = $<HTMLElement>('[data-sn-say]');
  const btns = Array.from(sim.querySelectorAll<HTMLButtonElement>('[data-sn-ans]'));
  const own = document.querySelector<HTMLElement>('[data-sn-own]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const means: number[] = [0, 0, 0, 0];
  const errors: number[] = [0, 0, 0, 0];
  let round = 0;
  let items: Item[] = [];
  let at = 0;
  let t0 = 0;
  let times: number[] = [];
  let running = false;
  let waiting = 0;

  const setButtons = (on: boolean) => btns.forEach((b) => (b.disabled = !on));

  function intro() {
    const r = ROUNDS[round];
    title.textContent = r.title;
    task.textContent = r.say;
    go.textContent = round === 0 && !means[0] ? 'Start round 1' : `Start round ${round + 1}`;
    go.hidden = false;
    stage.textContent = 'Ready?';
    stage.style.color = '';
    prog.textContent = '10 items. The first is a warm-up.';
    setButtons(false);
  }

  function show() {
    const it = items[at];
    stage.textContent = it.word ?? '\u2588\u2588\u2588\u2588';
    stage.style.color = INKS[it.ink].hex;
    prog.textContent = `Item ${at + 1} of ${items.length}`;
    t0 = performance.now();
  }

  function next() {
    stage.textContent = '';
    window.clearTimeout(waiting);
    waiting = window.setTimeout(show, 350);
  }

  function begin() {
    items = makeItems(ROUNDS[round], 31000 + round * 7 + Date.now() % 1000);
    at = 0;
    times = [];
    errors[round] = 0;
    running = true;
    go.hidden = true;
    setButtons(true);
    say.textContent = '';
    stage.textContent = '';
    window.clearTimeout(waiting);
    waiting = window.setTimeout(show, 600);
  }

  function answer(i: number) {
    if (!running || !stage.textContent) return;
    const it = items[at];
    if (i !== it.answer) {
      errors[round]++;
      prog.textContent = `Not that one. Item ${at + 1} of ${items.length}, try again.`;
      return;
    }
    times.push(performance.now() - t0);
    at++;
    if (at < items.length) return next();
    finish();
  }

  function finish() {
    running = false;
    setButtons(false);
    means[round] = meanMs(times);
    render();
    say.textContent = `${ROUNDS[round].title} done. ${errors[round]} wrong ${errors[round] === 1 ? 'press' : 'presses'}.`;
    stage.textContent = 'Done';
    stage.style.color = '';
    if (round < 3) {
      round++;
      intro();
    } else {
      prog.textContent = 'Finished.';
      title.textContent = 'All four rounds done';
      task.textContent = 'You can run them again to see if practice changes anything.';
      go.textContent = 'Run all four again';
      go.hidden = false;
      round = 0;
      goal('rounds');
    }
  }

  const pct = (a: number, b: number) => Math.round(((a - b) / b) * 100);

  function render() {
    bars.innerHTML = barsSvg(means, `Mean time per item, in milliseconds: ${means.map((m, i) => (m ? `${['blocks', 'matching words', 'clashing words', 'reading the clashing words'][i]} ${Math.round(m)}` : '')).filter(Boolean).join(', ')}.`);
    const lines: string[] = [];
    if (means[0] && means[2]) {
      const c = pct(means[2], means[0]);
      lines.push(c > 0 ? `Naming the ink of clashing words took ${c} per cent longer than naming blocks (${Math.round(means[2] - means[0])} ms more per item).` : 'Naming the ink of clashing words was not slower than naming blocks for you this time.');
    }
    if (means[1] && means[3]) {
      const r = pct(means[3], means[1]);
      lines.push(`Reading the same clashing words took ${r > 0 ? `${r} per cent longer` : 'no longer'} than naming matching words.`);
    }
    read.textContent = lines.join(' ');
    if (own) own.textContent = lines.length ? `Your own result: ${lines.join(' ')} This was measured in your browser on your device, and nothing was sent anywhere.` : '';
  }

  go.addEventListener('click', () => {
    if (round === 0 && means[3]) means.fill(0);
    begin();
  });
  btns.forEach((b, i) => b.addEventListener('click', () => answer(i)));
  document.addEventListener('keydown', (e) => {
    if (!running || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = INKS.findIndex((k) => k.key === e.key);
    if (i >= 0) {
      e.preventDefault();
      answer(i);
    }
  });
  skip.addEventListener('click', () => {
    skip.hidden = true;
    read.textContent = 'Skipped. In the 1935 study, naming the ink of clashing words took about three quarters longer than naming coloured patches.';
    if (own) own.textContent = 'You skipped the timing, so there is no result of your own here.';
    goal('rounds');
  });

  bars.innerHTML = barsSvg(means, 'No rounds done yet.');
  intro();
}
