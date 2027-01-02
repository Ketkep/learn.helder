// The experiment of "The head start": the reader moves the yearly rate and the age at which Leo starts, and sees
// both savers' balances up to 65. Nothing is sent anywhere.

import { run } from './model';
import { chartSvg } from './draw';

const sim = document.querySelector<HTMLElement>('[data-hs-sim]');
if (sim) start(sim);

function start(sim: HTMLElement) {
  const $ = <T extends Element>(s: string) => sim.querySelector<T>(s)!;
  const rate = $<HTMLInputElement>('[data-hs-rate]');
  const age = $<HTMLInputElement>('[data-hs-age]');
  const rateOut = $<HTMLElement>('[data-hs-rateout]');
  const ageOut = $<HTMLElement>('[data-hs-ageout]');
  const stage = $<HTMLElement>('[data-hs-stage]');
  const line = $<HTMLElement>('[data-hs-line]');
  const goal = (id: string) => sim.dispatchEvent(new CustomEvent('learndle:goal', { detail: id, bubbles: true }));
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

  let touched = false;
  function render() {
    const r = Number(rate.value);
    const a = Number(age.value);
    const res = run(r, a);
    rateOut.textContent = `${r.toFixed(1)} per cent a year`;
    ageOut.textContent = `age ${a}, so ${65 - a} years of saving`;
    const emmaAhead = res.emmaEnd > res.leoEnd;
    stage.innerHTML = chartSvg(res, a, `Two balance lines from age 25 to 65 at ${r.toFixed(1)} per cent a year. Emma saved for 10 years and ends with ${fmt(res.emmaEnd)}. Leo started at ${a}, saved for ${65 - a} years and ends with ${fmt(res.leoEnd)}.`);
    const share = Math.round((res.emmaPaid / res.leoPaid) * 100);
    line.textContent = `Emma paid in ${fmt(res.emmaPaid)} and ends with ${fmt(res.emmaEnd)}. Leo paid in ${fmt(res.leoPaid)} and ends with ${fmt(res.leoEnd)}. ${emmaAhead ? `Emma is ahead, and she paid in ${share} per cent of what Leo paid.` : 'Leo is ahead.'}`;
    // The goals count only what the reader does, not the picture the page starts with.
    const id = !emmaAhead ? 'leo' : res.emmaPaid < res.leoPaid ? 'emma' : '';
    if (touched && id) goal(id);
  }

  const onInput = () => {
    touched = true;
    render();
  };
  rate.addEventListener('input', onInput);
  age.addEventListener('input', onInput);
  render();
}
