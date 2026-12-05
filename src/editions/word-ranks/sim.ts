// The experiment of "Counting every word": the reader's own text (typed or pasted), this
// page's words, or a monkey's random keys are counted in the browser and drawn on a rank and frequency
// chart. Nothing is sent anywhere, and the page keeps no copy of the text.

import { analyse, monkey, type Analysis } from './model';
import { chartSvg, topTable } from './draw';

const sim = document.querySelector<HTMLElement>('[data-wr-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const area = $<HTMLTextAreaElement>('[data-wr-text]')!;
  let current: Analysis | null = null;
  let pinned: Analysis | null = null;
  let kind: 'own' | 'page' | 'monkey' = 'own';
  let pageText = '';
  let monkeyText = '';
  const text = (sel: string, t: string, scope: ParentNode = sim) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  function show() {
    const a = current;
    const chart = $<HTMLElement>('[data-wr-chart]');
    if (chart) chart.innerHTML = chartSvg(a, pinned);
    const tab = $<HTMLElement>('[data-wr-top]');
    if (tab) tab.innerHTML = topTable(a);
    text('[data-wr-n]', a ? a.total.toLocaleString('en-US') : '0');
    text('[data-wr-distinct]', a ? a.distinct.toLocaleString('en-US') : '0');
    text('[data-wr-once]', a && a.total ? pct(a.once) : 'none yet');
    text('[data-wr-slope]', a && a.slope !== null ? a.slope.toFixed(2) : 'needs 10 different words');
    const ratio = a && a.ranked.length > 1 ? a.ranked[1].n / a.ranked[0].n : null;
    text('[data-wr-ratio]', ratio !== null && a ? `${a.ranked[1].word} against ${a.ranked[0].word}: ${ratio.toFixed(2)}` : 'none yet');
    text('[data-wr-kind-label]', kind === 'monkey' ? 'a monkey’s random keys' : kind === 'page' ? 'the words of this page' : 'your text');
    const pin = $<HTMLButtonElement>('[data-wr-pin]');
    if (pin) pin.disabled = !a || a.distinct < 10;
    const say = $<HTMLElement>('[data-wr-say]');
    if (say && a) say.textContent = `${a.total} words, ${a.distinct} different. Second most common against most common: ${ratio === null ? 'none' : ratio.toFixed(2)}. Slope ${a.slope === null ? 'not yet' : a.slope.toFixed(2)}.`;
    // The reader's own numbers, quoted again in the explanation
    if (a && a.total >= 50) {
      const who = kind === 'monkey' ? 'the monkey’s keys' : kind === 'page' ? 'this page’s words' : 'your text';
      text('[data-wr-mine-' + kind + ']', `${who}: ${a.total.toLocaleString('en-US')} words, ${a.distinct.toLocaleString('en-US')} different. The top word was “${a.ranked[0].word}” (${a.ranked[0].n.toLocaleString('en-US')} times)${a.ranked[1] ? `, the second “${a.ranked[1].word}” (${a.ranked[1].n.toLocaleString('en-US')} times)` : ''}. ${pct(a.once)} of the different words were used only once.`, document);
    }
  }

  function run() {
    current = analyse(area.value);
    if (current.total >= 50) {
      if (kind === 'monkey') goal('monkey');
      else if (kind === 'page') goal('page');
      else goal('own');
    }
    show();
  }

  let timer = 0;
  area.addEventListener('input', () => {
    kind = 'own';
    window.clearTimeout(timer);
    timer = window.setTimeout(run, 250);
  });

  $('[data-wr-fill-page]')?.addEventListener('click', () => {
    if (!pageText) {
      pageText = Array.from(document.querySelectorAll('section.ed-step'))
        .map((s) => s.textContent || '')
        .join(' ');
    }
    kind = 'page';
    area.value = pageText;
    run();
  });
  $('[data-wr-fill-monkey]')?.addEventListener('click', () => {
    if (!monkeyText) monkeyText = monkey();
    kind = 'monkey';
    area.value = monkeyText;
    run();
  });
  $('[data-wr-clear]')?.addEventListener('click', () => {
    kind = 'own';
    area.value = '';
    pinned = null;
    run();
  });
  $('[data-wr-pin]')?.addEventListener('click', () => {
    pinned = current;
    text('[data-wr-pin-note]', 'Pinned in teal. The next text you count is drawn in amber on top of it.');
    show();
  });
  run();
}
