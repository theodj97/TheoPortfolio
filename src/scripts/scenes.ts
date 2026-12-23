import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Courier } from './courier/courier';

const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;
const all = (selector: string, root: ParentNode = document) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(selector));

type Timeline = gsap.core.Timeline;

/** Builds every scrubbed scene. Pinning is CSS sticky, so nothing here changes the page height. */
export function buildScenes(courier: Courier): void {
  talk(courier);
  prompt();
  sheets(courier);
  discipline();
}

function pinned(scene: string): Timeline {
  return gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: `[data-scene="${scene}"]`,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });
}

function talk({ fx }: Courier): void {
  const lanes = all('.lane');
  const runners = all('[data-runner]');
  const dashes = all('[data-dashes]');
  const beats = all('[data-beat]');
  const width = () => one('.run', lanes[0]!).clientWidth;
  const size = () => runners[0]!.offsetWidth;
  const at = (share: number) => () => Math.min(width() - size(), width() * share);
  // Where the outbox stands, minus the message itself.
  const door = () => {
    const run = one('.run', lanes[0]!);
    return one('[data-outbox]').offsetLeft - run.offsetLeft - size() - 8;
  };
  /** Share of the way to the outbox, so nobody runs past it on a narrow screen. */
  const before = (share: number) => () => door() * share;

  const tl = pinned('talk');
  gsap.set('[data-door]', { scaleY: 0 });
  gsap.set('[data-outbox]', { autoAlpha: 0 });
  gsap.set(runners, { x: before(0.36) });

  tl.fromTo(dashes, { xPercent: 0 }, { xPercent: (i) => [-34, -22, -28][i]!, duration: 1 }, 0)
    .fromTo(fx, { split: 0 }, { split: 1, duration: 0.09, ease: 'power2.inOut', immediateRender: false }, 0.13)
    // Each lane has its own pace.
    .to(runners[0]!, { x: before(0.9), duration: 0.27, ease: 'power1.inOut' }, 0.16)
    .to(runners[1]!, { x: before(0.66), duration: 0.27, ease: 'power1.inOut' }, 0.16)
    .to(runners[2]!, { x: before(0.8), duration: 0.27, ease: 'power1.inOut' }, 0.16)
    // Second job: the outbox closes in front of them.
    .to(beats[0]!, { autoAlpha: 0, y: -24, duration: 0.05 }, 0.42)
    .fromTo(beats[1]!, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.47)
    .to('[data-outbox]', { autoAlpha: 1, duration: 0.02 }, 0.42)
    .to('[data-door]', { scaleY: 1, duration: 0.06, ease: 'power2.out' }, 0.42)
    .to(runners, { x: door, duration: 0.13, ease: 'power2.in', stagger: 0.02 }, 0.46)
    .to(fx, { press: 0.86, duration: 0.02 }, 0.6)
    .to(fx, { press: 1, duration: 0.03 }, 0.62)
    // Committed: it opens and they leave together.
    .to('[data-door]', { scaleY: 0, duration: 0.05, ease: 'power2.in' }, 0.7)
    .to('[data-outbox]', { autoAlpha: 0, duration: 0.03 }, 0.72)
    .to(runners, { x: at(1), duration: 0.12, ease: 'power2.inOut' }, 0.74)
    .to(fx, { split: 0, duration: 0.07, ease: 'power2.inOut' }, 0.87)
    .to({}, { duration: 0.06 }, 0.94);
}

function prompt(): void {
  const typed = one('[data-typed]');
  const letters = all('.c', typed);
  const caret = one('[data-caret]');
  let shown = -1;

  const place = (count: number) => {
    if (count === shown) return;
    shown = count;
    letters.forEach((c, i) => {
      c.style.opacity = i < count ? '1' : '0';
    });
    const last = letters[Math.max(0, count - 1)]!;
    const x = count === 0 ? 0 : last.offsetLeft + last.offsetWidth;
    caret.style.transform = `translate(${x + caret.offsetWidth * 0.3}px, ${last.offsetTop + last.offsetHeight * 0.1}px)`;
  };

  const typing = { count: 0 };
  // The last character is a trailing space, so the caret rests after the full stop.
  const total = letters.length - 1;
  place(0);

  pinned('prompt')
    .to('[data-turn]', { yPercent: -46, autoAlpha: 0, duration: 0.1, ease: 'power2.in' }, 0.17)
    .to(typing, { count: total, duration: 0.36, onUpdate: () => place(Math.round(typing.count)) }, 0.33)
    .fromTo('[data-caption]', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.69)
    .fromTo('[data-statement]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.76)
    .to({}, { duration: 0.15 }, 0.85);

  ScrollTrigger.addEventListener('refresh', () => {
    const count = shown;
    shown = -1;
    place(Math.max(0, count));
  });
}

/** Plays while a sheet arrives and rests, and ends before the next one covers it. */
function sheet(id: string): Timeline {
  const scene = `[data-scene="${id}"]`;
  return gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: scene,
      start: 'top 38%',
      end: () => `+=${window.innerHeight * 0.92}`,
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });
}

function sheets({ fx }: Courier): void {
  // The covered sheet steps back a little.
  const pile = all('[data-sheet]');
  pile.slice(0, -1).forEach((el, i) => {
    gsap.to(one('[data-sheet-inner]', el), {
      scale: 0.93,
      transformOrigin: '50% 0%',
      ease: 'none',
      scrollTrigger: { trigger: pile[i + 1]!, start: 'top bottom', end: 'top top', scrub: true },
    });
  });

  rules();
  skills();
  limits(fx);
  review(fx);
  gates();
  evals(fx);
}

function rules(): void {
  const items = all('[data-rule]');
  const list = one('[data-rules]');
  const stop = one('[data-rule-stop]');
  const x = () => list.offsetLeft + list.offsetWidth - stop.offsetWidth;
  const y = (i: number) => () => list.offsetTop + items[i]!.offsetTop - list.offsetTop + items[i]!.offsetHeight / 2 - stop.offsetHeight / 2;

  const tl = sheet('rules');
  gsap.set(stop, { x, y: y(0) });
  items.forEach((item, i) => {
    tl.to(stop, { y: y(i), duration: 0.7, ease: 'power2.inOut' }, i)
      .fromTo(item, { opacity: 0.32 }, { opacity: 1, duration: 0.5 }, i + 0.15);
  });
}

function skills(): void {
  const list = one('[data-stairs]');
  const steps = all('[data-step]');
  const stop = one('[data-step-stop]');
  const x = (i: number) => () => steps[i]!.offsetLeft + steps[i]!.offsetWidth - stop.offsetWidth * 0.96;
  const y = (i: number) => () => steps[i]!.offsetTop - stop.offsetHeight;

  const tl = sheet('skills');
  gsap.set(list, { transformOrigin: 'left top' });
  gsap.set(stop, { x: x(0), y: y(0) });
  tl.fromTo(steps[0]!, { opacity: 0.3 }, { opacity: 1, duration: 0.4 }, 0);
  steps.slice(1).forEach((step, k) => {
    const i = k + 1;
    tl.to(stop, { x: x(i), duration: 0.8 }, i)
      .to(stop, { y: () => y(i - 1)() - 26, duration: 0.32, ease: 'power2.out' }, i)
      .to(stop, { y: y(i), duration: 0.48, ease: 'power2.in' }, i + 0.32)
      .fromTo(step, { opacity: 0.3 }, { opacity: 1, duration: 0.25 }, i + 0.7);
  });
  tl.to({}, { duration: 0.5 });
}

function limits(fx: Courier['fx']): void {
  const rows = all('[data-limits] li');
  const stop = one('[data-charge-stop]');
  const list = one('[data-limits]');
  const y = (i: number) => () => list.offsetTop + rows[i]!.offsetTop - (rows[i]!.offsetParent === list ? 0 : list.offsetTop) + rows[i]!.offsetHeight / 2 - stop.offsetHeight / 2;
  const start = (i: number) => () => one('code', rows[i]!).offsetLeft + one('code', rows[i]!).offsetWidth + 14;
  const hit = (i: number) => () => one('[data-bar]', rows[i]!).offsetLeft - stop.offsetWidth * 1.02;

  const tl = sheet('limits');
  gsap.set(stop, { x: start(0), y: y(0) });
  rows.forEach((row, i) => {
    const t = i * 2;
    const bar = one('[data-bar]', row);
    if (i > 0) tl.to(stop, { x: start(i), y: y(i), duration: 0.6, ease: 'power2.inOut' }, t - 0.6);
    tl.to(stop, { x: hit(i), duration: 0.5, ease: 'power3.in' }, t + 0.1)
      .to(fx, { press: 0.74, duration: 0.08 }, t + 0.58)
      .to(fx, { press: 1, duration: 0.25 }, t + 0.66)
      .to(bar, { x: 9, rotation: 2.4, duration: 0.07 }, t + 0.6)
      .to(bar, { x: -4, rotation: -1, duration: 0.1 }, t + 0.67)
      .to(bar, { x: 0, rotation: 0, duration: 0.12 }, t + 0.77)
      .fromTo(one('[data-deny]', row), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.12 }, t + 0.6)
      .to(stop, { x: () => (start(i)() + hit(i)()) / 2, duration: 0.45, ease: 'power3.out' }, t + 0.68);
  });
}

function review(fx: Courier['fx']): void {
  const lines = all('[data-rl]');
  const red = one('[data-reviewer]');
  const block = one('[data-review]');
  const y = (share: number) => () => share * block.offsetHeight - red.offsetHeight / 2;

  const tl = sheet('review');
  gsap.set(red, { y: y(0.06) });
  gsap.set(lines, { opacity: 0.34 });
  tl.fromTo(fx, { reviewer: 0 }, { reviewer: 1, duration: 0.12, ease: 'back.out(1.6)', immediateRender: false }, 0)
    .to(red, { y: y(0.94), duration: 0.78 }, 0.14)
    .to(lines, { opacity: 1, duration: 0.1, stagger: 0.075 }, 0.12);

  // It leaves with its sheet.
  gsap.to(fx, {
    reviewerGone: 1,
    ease: 'power2.in',
    scrollTrigger: { trigger: '[data-scene="gates"]', start: 'top 118%', end: 'top 101%', scrub: true },
  });
}

function gates(): void {
  const doors = all('[data-gate]');
  const results = all('[data-result]');
  const stop = one('[data-pass-stop]');
  const wrap = (i: number) => doors[i]!.parentElement!;
  const x = (i: number) => () => wrap(i).offsetLeft + wrap(i).offsetWidth / 2 - stop.offsetWidth / 2;
  const y = () => wrap(0).offsetTop + wrap(0).offsetHeight / 2 - stop.offsetHeight / 2;

  const tl = sheet('gates');
  gsap.set(stop, { x: () => x(0)() - wrap(0).offsetWidth * 0.95, y });
  doors.forEach((door, i) => {
    tl.fromTo(door, { scaleY: 1 }, { scaleY: 0.08, duration: 0.45, ease: 'power2.inOut' }, i)
      .to(stop, { x: x(i), duration: 0.6, ease: 'power2.inOut' }, i + 0.28)
      .fromTo(results[i]!, { opacity: 0 }, { opacity: 1, duration: 0.2 }, i + 0.62);
  });
}

function evals(fx: Courier['fx']): void {
  const stop = one('[data-eval-stop]');
  const list = one('[data-evals]');
  const columns = all('[data-dots]');
  const x = (i: number) => () => columns[i]!.offsetLeft + columns[i]!.offsetWidth / 2 - stop.offsetWidth / 2;
  const y = (i: number) => () => columns[i]!.offsetTop + columns[i]!.offsetHeight - columnHeight(columns[i]!) - stop.offsetHeight * 1.25;

  const tl = sheet('evals');
  gsap.set(list, { zIndex: 0 });
  gsap.set(stop, { x: x(0), y: y(0) });
  gsap.set(all('[data-dot]', list), { scale: 0 });
  columns.forEach((column, i) => {
    const dots = all('[data-dot]', column).reverse();
    if (i > 0) tl.to(stop, { x: x(i), y: y(i), duration: 0.5, ease: 'power2.inOut' }, i - 0.2);
    tl.to(dots, { scale: 1, duration: 0.18, stagger: 0.32 / dots.length, ease: 'power2.out' }, i + 0.28);
  });
  tl.to(fx, { press: 0.9, duration: 0.1 }, columns.length).to(fx, { press: 1, duration: 0.15 });
}

function columnHeight(column: HTMLElement): number {
  const dots = all('[data-dot]', column);
  const last = dots[dots.length - 1]!;
  return last.offsetTop + last.offsetHeight - dots[0]!.offsetTop;
}

function discipline(): void {
  all('[data-pair]').forEach((row) => {
    gsap.fromTo(
      one('[data-pair-to]', row),
      { xPercent: -16, opacity: 0 },
      {
        xPercent: 0,
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: { trigger: row, start: 'top 66%', end: 'top 50%', scrub: 0.4 },
      },
    );
  });
}
