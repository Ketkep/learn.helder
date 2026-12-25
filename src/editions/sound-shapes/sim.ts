// The experiment of "Which word is round?": the reader names six shapes (a round blob or a spiky star) with one of
// two made up words, then types words of their own and sees the shape the page draws for them. Nothing is sent anywhere.

import { makeRounds, spikiness, type Round } from './model';
import { roundOrSpiky, shapeSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-ss-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const title = $<HTMLElement>('[data-ss-title]');
  const stage = $<HTMLElement>('[data-ss-stage]');
  const btnA = $<HTMLButtonElement>('[data-ss-a]');
  const btnB = $<HTMLButtonElement>('[data-ss-b]');
  const result = $<HTMLElement>('[data-ss-result]');
  const nextBtn = $<HTMLButtonElement>('[data-ss-next]');
  const tally = $<HTMLElement>('[data-ss-tally]');
  const input = $<HTMLInputElement>('[data-ss-word]');
  const maker = $<HTMLElement>('[data-ss-maker]');
  const makerLine = $<HTMLElement>('[data-ss-makerline]');
  const say = $<HTMLElement>('[data-ss-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const rounds: Round[] = makeRounds(Math.random);
  let i = 0;
  let usual = 0;
  let answered = false;
  const tried = new Set<string>();

  function show() {
    const r = rounds[i];
    answered = false;
    title.textContent = `Shape ${i + 1} of ${rounds.length}: which name fits it?`;
    stage.innerHTML = roundOrSpiky(r.shape, r.seed, r.shape === 'round' ? 'A round, soft blob.' : 'A sharp, spiky star.');
    btnA.textContent = r.words[0];
    btnB.textContent = r.words[1];
    btnA.disabled = false;
    btnB.disabled = false;
    nextBtn.hidden = true;
    result.textContent = '';
  }

  function pick(k: 0 | 1) {
    if (answered) return;
    answered = true;
    const r = rounds[i];
    const same = r.usual === k;
    if (same) usual++;
    btnA.disabled = true;
    btnB.disabled = true;
    const rule = r.shape === 'round' ? 'round sounds for a round shape' : 'sharp sounds for a spiky shape';
    result.textContent = same ? `You named it “${r.words[k]}”. That follows the usual pattern: ${rule}.` : `You named it “${r.words[k]}”. That goes against the usual pattern, which is ${rule}.`;
    tally.textContent = `You matched the usual pattern ${usual} of ${i + 1} times so far.`;
    say.textContent = `${result.textContent} ${tally.textContent}`;
    nextBtn.hidden = false;
    nextBtn.textContent = i < rounds.length - 1 ? 'Next shape' : 'See my result';
  }

  btnA.addEventListener('click', () => pick(0));
  btnB.addEventListener('click', () => pick(1));
  nextBtn.addEventListener('click', () => {
    if (i < rounds.length - 1) {
      i++;
      show();
    } else {
      nextBtn.hidden = true;
      tally.textContent = `All ${rounds.length} shapes: you matched the usual pattern ${usual} times.`;
      result.textContent = '';
      goal('named');
    }
  });

  function make() {
    const w = input.value.trim();
    const s = spikiness(w);
    maker.innerHTML = shapeSvg(s, 5 + w.length, w ? `The shape the page draws for the word ${w}.` : 'A shape.');
    if (!w) {
      makerLine.textContent = 'Type a made up word to see its shape.';
      return;
    }
    makerLine.textContent = `“${w}” sounds ${Math.round(s * 100)} per cent spiky by this toy rule, so the page draws a ${s < 0.35 ? 'soft, round' : s > 0.65 ? 'sharp, spiky' : 'in between'} shape.`;
    say.textContent = makerLine.textContent;
  }
  input.addEventListener('input', make);
  $<HTMLFormElement>('[data-ss-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const w = input.value.trim().toLowerCase();
    if (w.length >= 3) tried.add(w);
    make();
    if (tried.size >= 3) goal('made');
  });

  show();
  make();
}
