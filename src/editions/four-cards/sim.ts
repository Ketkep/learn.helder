// The experiment of "The four cards": three rounds of Wason's selection task. The reader picks the cards
// they would turn over, turns them, and finds out whether they caught a break in the rule that is hidden
// behind one of the two cards that can hide one. Nothing is sent anywhere.

import { ROUNDS, back, breakCard, judge, useful, type Card, type Kind, type Where } from './model';

const sim = document.querySelector<HTMLElement>('[data-fc-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s);
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const text = (sel: string, t: string, scope: ParentNode = sim) => scope.querySelectorAll(sel).forEach((e) => (e.textContent = t));
  const cardsEl = $<HTMLElement>('[data-fc-cards]')!;
  const turnBtn = $<HTMLButtonElement>('[data-fc-turn]')!;
  const restBtn = $<HTMLButtonElement>('[data-fc-rest]')!;
  const nextBtn = $<HTMLButtonElement>('[data-fc-next]')!;
  const resultEl = $<HTMLElement>('[data-fc-result]')!;
  let index = 0;
  let where: Where = 'A';
  let order: Card[] = [];
  let picked = new Set<number>();
  let locked = false;
  const results: { right: boolean; caught: boolean; title: string }[] = [];

  const shuffle = <T,>(a: T[]) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };

  const why: Record<Kind, string> = {
    p: 'It shows the “if” part, so its back might not be what the rule says. It could break the rule.',
    notq: 'Its back might show the “if” part. If it does, the rule is broken. It could break the rule.',
    notp: 'The rule says nothing about cards that do not show the “if” part. Whatever is on the back, the rule holds. It cannot break the rule.',
    q: 'The rule says what must come with the “if” part. It does not say that nothing else may. Whatever is on the back, the rule holds. It cannot break the rule.',
  };

  function begin() {
    const r = ROUNDS[index];
    where = Math.random() < 0.5 ? 'A' : 'B';
    order = index === 0 ? r.cards.slice() : shuffle(r.cards);
    picked = new Set();
    locked = false;
    text('[data-fc-round]', `Round ${index + 1} of ${ROUNDS.length}: ${r.title}`);
    text('[data-fc-rule]', r.rule);
    resultEl.textContent = '';
    turnBtn.hidden = false;
    turnBtn.disabled = true;
    restBtn.hidden = true;
    nextBtn.hidden = true;
    cardsEl.innerHTML = '';
    order.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fc-card';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.i = String(i);
      b.innerHTML = `<span class="fc-front"></span><span class="fc-back" hidden></span>`;
      (b.querySelector('.fc-front') as HTMLElement).textContent = c.front;
      b.addEventListener('click', () => {
        if (locked) return;
        if (picked.has(i)) picked.delete(i);
        else picked.add(i);
        b.setAttribute('aria-pressed', String(picked.has(i)));
        turnBtn.disabled = picked.size === 0;
      });
      cardsEl.appendChild(b);
    });
  }

  function showBack(i: number, mark = '') {
    const b = cardsEl.children[i] as HTMLElement;
    const el = b.querySelector('.fc-back') as HTMLElement;
    el.hidden = false;
    el.textContent = `Other side: ${back(order[i], where)}`;
    b.classList.add('is-turned');
    if (mark) b.dataset.mark = mark;
  }

  turnBtn.addEventListener('click', () => {
    const r = ROUNDS[index];
    locked = true;
    const kinds = [...picked].map((i) => order[i].kind);
    const o = judge(r, kinds, where);
    results.push({ right: o.right, caught: o.caught, title: r.title });
    const bc = breakCard(r, where);
    picked.forEach((i) => showBack(i));
    const lines: string[] = [];
    lines.push(
      o.caught
        ? `You turned “${bc.front}” and found the break. ${where === 'A' ? r.breakA : r.breakB} The rule is broken.`
        : `You found no break. But there was one: ${where === 'A' ? r.breakA : r.breakB} It was hidden behind “${bc.front}”, which you did not turn.`,
    );
    lines.push(o.right ? 'You picked exactly the two cards that can hide a break. Well done.' : 'The two cards that can hide a break are the one that shows the “if” part and the one that shows the opposite of the “then” part.');
    resultEl.innerHTML = '';
    lines.forEach((l) => {
      const p = document.createElement('p');
      p.textContent = l;
      resultEl.appendChild(p);
    });
    const ul = document.createElement('ul');
    order.forEach((c, i) => {
      const li = document.createElement('li');
      li.textContent = `${c.front}: ${why[c.kind]}`;
      if (picked.has(i)) li.className = 'is-picked';
      ul.appendChild(li);
    });
    resultEl.appendChild(ul);
    turnBtn.hidden = true;
    restBtn.hidden = false;
    nextBtn.hidden = false;
    nextBtn.textContent = index < ROUNDS.length - 1 ? 'Next round' : 'See my result';
    goal(`r${index + 1}`);
    tally();
    const say = $<HTMLElement>('[data-fc-say]');
    if (say) say.textContent = lines.join(' ');
  });

  restBtn.addEventListener('click', () => {
    order.forEach((c, i) => showBack(i, useful(c) ? 'maybe' : 'safe'));
    restBtn.hidden = true;
  });

  nextBtn.addEventListener('click', () => {
    if (index < ROUNDS.length - 1) {
      index++;
      begin();
      cardsEl.scrollIntoView({ block: 'nearest' });
    } else {
      nextBtn.hidden = true;
      const n = results.filter((x) => x.right).length;
      const c = results.filter((x) => x.caught).length;
      resultEl.insertAdjacentHTML('afterbegin', `<p class="fc-final"><strong>All three rounds: you picked exactly the right two cards in ${n} of ${ROUNDS.length}, and found the hidden break in ${c} of ${ROUNDS.length}.</strong></p>`);
    }
  });

  function tally() {
    const n = results.filter((x) => x.right).length;
    const c = results.filter((x) => x.caught).length;
    const first = results[0];
    const rest = results.slice(1);
    const lines = [`You picked the right two cards in ${n} of ${results.length} rounds so far, and found the hidden break in ${c}.`];
    if (first && rest.length) lines.push(`In the first round (letters and numbers) you ${first.right ? 'picked the right two' : 'did not pick the right two'}. In the later rounds you picked the right two ${rest.filter((x) => x.right).length} of ${rest.length} times.`);
    text('[data-fc-mine]', lines.join(' '), document);
  }

  begin();
}
