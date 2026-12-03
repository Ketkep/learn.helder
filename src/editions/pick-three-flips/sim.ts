// The experiment of "Pick three flips": the reader picks a pattern of three flips, the page answers
// with its own, and a coin is flipped until one of them comes up. Nothing starts by itself: the reader
// flips once, finishes a round, or plays 100 rounds. Nothing is sent anywhere.

import { PATTERNS, playRound, pageChance, reply } from './model';
import { stripSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-pf-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string, scope: ParentNode = document) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  let you = 'HHH';
  let flips = '';
  let winner: 'you' | 'page' | null = null;
  const stats: Record<string, { you: number; page: number }> = {};
  PATTERNS.forEach((p) => (stats[p] = { you: 0, page: 0 }));
  const page = () => reply(you);
  const played = (p: string) => stats[p].you + stats[p].page;

  function paint() {
    const el = $<HTMLElement>('[data-pf-strip]');
    if (el) el.innerHTML = stripSvg(flips, you, page(), winner);
    const s = stats[you];
    const n = played(you);
    text('[data-pf-you]', String(s.you), sim);
    text('[data-pf-page]', String(s.page), sim);
    text('[data-pf-n]', String(n), sim);
    text('[data-pf-share]', n ? `${Math.round((s.page / n) * 100)}%` : 'no rounds yet', sim);
    const bar = $<HTMLElement>('[data-pf-bar-you]');
    if (bar) bar.style.width = n ? `${(s.you / n) * 100}%` : '50%';
    text('[data-pf-pagepat]', page().split('').join(' '), sim);
    sim.querySelectorAll<HTMLButtonElement>('[data-pf-slot]').forEach((b, i) => {
      b.textContent = you[i];
      b.setAttribute('aria-label', `Flip ${i + 1} of your pattern: ${you[i] === 'H' ? 'heads' : 'tails'}. Press to change.`);
      b.dataset.c = you[i];
    });
    const exact = $<HTMLButtonElement>('[data-pf-exact]');
    if (exact) exact.disabled = n < 30;
    sim.querySelectorAll<HTMLTableRowElement>('[data-pf-row]').forEach((r) => r.setAttribute('aria-current', String(r.dataset.pfRow === you)));
    // The reader's own numbers, quoted again in the explanation
    let best = '';
    let bestN = 0;
    PATTERNS.forEach((p) => {
      if (played(p) > bestN) {
        bestN = played(p);
        best = p;
      }
    });
    if (bestN >= 30) {
      text('[data-pf-mine]', `With ${best} you played ${bestN} rounds and the page won ${Math.round((stats[best].page / bestN) * 100)} per cent of them.`);
    }
    if (n >= 30) goal('rounds-30');
    if (PATTERNS.filter((p) => played(p) >= 20).length >= 2) goal('two-picks');
    const say = $<HTMLElement>('[data-pf-say]');
    if (say) say.textContent = winner ? `${winner === 'you' ? 'You' : 'The page'} won the round. Your pattern ${you}, the page ${page()}. Score ${s.you} to ${s.page}.` : `Flips so far: ${flips || 'none'}.`;
  }

  function oneFlip() {
    if (winner) {
      flips = '';
      winner = null;
    }
    flips += Math.random() < 0.5 ? 'H' : 'T';
    if (flips.length >= 3) {
      const last = flips.slice(-3);
      if (last === you) winner = 'you';
      else if (last === page()) winner = 'page';
      if (winner) stats[you][winner]++;
    }
  }

  $('[data-pf-flip]')?.addEventListener('click', () => {
    oneFlip();
    paint();
  });
  $('[data-pf-finish]')?.addEventListener('click', () => {
    if (winner) {
      flips = '';
      winner = null;
    }
    do oneFlip();
    while (!winner);
    paint();
  });
  $('[data-pf-many]')?.addEventListener('click', () => {
    let r = { flips: '', winner: 'you' as 'you' | 'page' };
    for (let i = 0; i < 100; i++) {
      r = playRound(you, page());
      stats[you][r.winner]++;
    }
    flips = r.flips;
    winner = r.winner;
    paint();
  });
  $('[data-pf-reset]')?.addEventListener('click', () => {
    stats[you] = { you: 0, page: 0 };
    flips = '';
    winner = null;
    paint();
  });

  const pick = (p: string) => {
    you = p;
    flips = '';
    winner = null;
    paint();
  };
  sim.querySelectorAll<HTMLButtonElement>('[data-pf-slot]').forEach((b, i) =>
    b.addEventListener('click', () => pick(you.slice(0, i) + (you[i] === 'H' ? 'T' : 'H') + you.slice(i + 1))),
  );
  sim.querySelectorAll<HTMLButtonElement>('[data-pf-row] button').forEach((b) =>
    b.addEventListener('click', () => pick((b.closest('[data-pf-row]') as HTMLElement).dataset.pfRow || 'HHH')),
  );

  const exactBtn = $<HTMLButtonElement>('[data-pf-exact]');
  exactBtn?.addEventListener('click', () => {
    text('[data-pf-exact-out]', `Worked out exactly, the page wins ${(pageChance(you) * 100).toFixed(1)} per cent of rounds against ${you}.`, sim);
  });
  $<HTMLDetailsElement>('[data-pf-details]')?.addEventListener('toggle', (e) => {
    if ((e.target as HTMLDetailsElement).open) goal('table');
  });

  paint();
}
