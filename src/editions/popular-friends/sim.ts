// The experiment of "Your friends are more popular than you": the reader meets people in a made up town at
// random, asks one of their friends, and watches the two averages. They can also click a person, and count the
// whole town. Nothing is sent anywhere.

import { degree, friendAverage, makeTown, meanDegree, meanFriendDegree, moreSocialFriends, PEOPLE } from './model';
import { townSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-pf-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-pf-stage]');
  const info = $<HTMLElement>('[data-pf-info]');
  const tally = $<HTMLElement>('[data-pf-tally]');
  const town = $<HTMLElement>('[data-pf-town]');
  const say = $<HTMLElement>('[data-pf-say]');
  const pairBtn = $<HTMLButtonElement>('[data-pf-pair]');
  const moreBtn = $<HTMLButtonElement>('[data-pf-more]');
  const allBtn = $<HTMLButtonElement>('[data-pf-all]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const t = makeTown();
  let me: number | null = null;
  let friends: number[] = [];
  const mine: number[] = [];
  const theirs: number[] = [];

  const f1 = (n: number) => n.toFixed(1);

  function draw() {
    stage.innerHTML = townSvg(t, me, friends, 'A made up town of 40 people as dots, with a line for each friendship.');
  }

  function look(i: number) {
    me = i;
    friends = t.friends[i].slice();
    draw();
    info.textContent = `This person has ${degree(t, i)} friend${degree(t, i) === 1 ? '' : 's'}. Their friends have ${f1(friendAverage(t, i))} friends on average (the numbers on the teal dots).`;
    say.textContent = info.textContent;
  }

  function pair() {
    const i = Math.floor(Math.random() * PEOPLE);
    const fs = t.friends[i];
    const j = fs[Math.floor(Math.random() * fs.length)];
    me = i;
    friends = [j];
    draw();
    mine.push(degree(t, i));
    theirs.push(degree(t, j));
    const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
    info.textContent = `You met a person with ${degree(t, i)} friend${degree(t, i) === 1 ? '' : 's'}. One of their friends has ${degree(t, j)}.`;
    tally.textContent = `After ${mine.length} ${mine.length === 1 ? 'try' : 'tries'}: the people you met had ${f1(avg(mine))} friends on average. The friends you asked had ${f1(avg(theirs))}.`;
    say.textContent = `${info.textContent} ${tally.textContent}`;
    if (mine.length >= 10) goal('pairs');
  }

  pairBtn.addEventListener('click', pair);
  moreBtn.addEventListener('click', () => {
    for (let k = 0; k < 20; k++) pair();
  });
  allBtn.addEventListener('click', () => {
    me = null;
    friends = [];
    draw();
    town.textContent = `The whole town: a person has ${f1(meanDegree(t))} friends on average. A friend has ${f1(meanFriendDegree(t))} friends on average. ${moreSocialFriends(t)} of ${PEOPLE} people have friends who, on average, have more friends than they do.`;
    say.textContent = town.textContent;
    goal('town');
  });
  stage.addEventListener('click', (e) => {
    const g = (e.target as Element).closest('[data-person]');
    if (g) look(Number(g.getAttribute('data-person')));
  });

  draw();
}
