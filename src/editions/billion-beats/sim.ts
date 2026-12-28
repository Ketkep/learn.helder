// The experiment of "A billion beats": the page shows the lifetime heartbeats of a mouse and an elephant from
// their resting rates and long life spans, then works out the reader's own from their pulse and an age they pick.
// The pulse can be counted with the button for 15 seconds, or typed. Nothing is sent anywhere or kept.

import { ANIMALS, MIN_PER_YEAR, beatsRange, billions, lifetimeBeats, mid } from './model';
import { barsSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-bb-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const stage = $<HTMLElement>('[data-bb-stage]');
  const animalsLine = $<HTMLElement>('[data-bb-animals]');
  const bpmIn = $<HTMLInputElement>('[data-bb-bpm]');
  const yearsIn = $<HTMLInputElement>('[data-bb-years]');
  const yearsOut = $<HTMLElement>('[data-bb-yearsout]');
  const meLine = $<HTMLElement>('[data-bb-me]');
  const tapBtn = $<HTMLButtonElement>('[data-bb-tap]');
  const startBtn = $<HTMLButtonElement>('[data-bb-start]');
  const timerOut = $<HTMLElement>('[data-bb-timer]');
  const say = $<HTMLElement>('[data-bb-say]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));

  const [mouse, ele] = ANIMALS;
  const mouseBeats = lifetimeBeats(mid(mouse), mouse.years);
  const eleBeats = lifetimeBeats(mid(ele), ele.years);
  let me: number | null = null;

  function render() {
    stage.innerHTML = barsSvg(mouseBeats, eleBeats, me, `Heartbeats in a life, in billions. A mouse: ${billions(mouseBeats)}. An elephant: ${billions(eleBeats)}.${me === null ? '' : ` You: ${billions(me)}.`}`);
    const [m1, m2] = beatsRange(mouse);
    const [e1, e2] = beatsRange(ele);
    animalsLine.textContent = `A mouse at ${mouse.low} to ${mouse.high} beats a minute for ${mouse.years} years: ${billions(m1)} to ${billions(m2)} billion beats. An elephant at ${ele.low} to ${ele.high} beats a minute for ${ele.years} years: ${billions(e1)} to ${billions(e2)} billion.`;
  }

  function calc(fire = true) {
    const bpm = Number(bpmIn.value);
    const years = Number(yearsIn.value);
    yearsOut.textContent = `${years} years`;
    if (!(bpm >= 20 && bpm <= 220)) {
      meLine.textContent = 'Type a pulse between 20 and 220 beats a minute.';
      return;
    }
    me = lifetimeBeats(bpm, years);
    meLine.textContent = `At ${bpm} beats a minute for ${years} years, your heart would beat about ${billions(me)} billion times. That is about ${(me / eleBeats).toFixed(1)} times as many as the elephant's. By the age of 30 you would have had about ${billions(bpm * MIN_PER_YEAR * 30)} billion.`;
    say.textContent = meLine.textContent;
    render();
    if (fire) goal('me');
  }

  bpmIn.addEventListener('input', () => calc());
  yearsIn.addEventListener('input', () => calc());

  // Count a pulse for 15 seconds, one press for each beat.
  let beats = 0;
  let left = 0;
  let timer = 0;
  startBtn.addEventListener('click', () => {
    window.clearInterval(timer);
    beats = 0;
    left = 15;
    tapBtn.disabled = false;
    startBtn.disabled = true;
    timerOut.textContent = `15 seconds left. Beats counted: 0.`;
    tapBtn.focus({ preventScroll: true });
    timer = window.setInterval(() => {
      left--;
      if (left <= 0) {
        window.clearInterval(timer);
        tapBtn.disabled = true;
        startBtn.disabled = false;
        const bpm = beats * 4;
        timerOut.textContent = `Done. ${beats} beats in 15 seconds is about ${bpm} a minute.`;
        if (bpm >= 20 && bpm <= 220) {
          bpmIn.value = String(bpm);
          calc();
        }
      } else timerOut.textContent = `${left} seconds left. Beats counted: ${beats}.`;
    }, 1000);
  });
  tapBtn.addEventListener('click', () => {
    beats++;
    timerOut.textContent = `${left} seconds left. Beats counted: ${beats}.`;
  });

  render();
  calc(false);
}
