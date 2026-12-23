import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { failWebgl, onModeChange, wantsMotion } from './mode';
import { rememberPlace, restorePlace } from './position';
import type { Courier } from './courier/courier';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ ignoreMobileResize: true });

const html = document.documentElement;
let courier: Courier | null = null;
let teardown: (() => void) | null = null;
/** Goes up on every mount, so a slow load cannot start scenes for a page that is gone. */
let visit = 0;
let entered = false;

async function loadCourier(): Promise<Courier | null> {
  if (courier) return courier;
  try {
    const [{ Stage }, { Courier }] = await Promise.all([import('./courier/stage'), import('./courier/courier')]);
    courier = new Courier(new Stage(document.querySelector<HTMLCanvasElement>('#courier')!));
    return courier;
  } catch {
    failWebgl();
    return null;
  }
}

function mount(): void {
  unmount();
  const current = ++visit;
  const undo: (() => void)[] = [];
  teardown = () => undo.forEach((fn) => fn());

  let lenis: Lenis | null = null;
  undo.push(watchHeader(), replies(), sectionLinks(() => lenis));

  const motion = wantsMotion();
  html.classList.toggle('motion', motion);
  if (!motion) {
    html.classList.remove('intro');
    return;
  }

  const smooth = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  lenis = smooth;
  smooth.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => smooth.raf(time * 1000);
  gsap.ticker.add(raf);
  undo.push(() => {
    gsap.ticker.remove(raf);
    smooth.destroy();
    lenis = null;
  });

  void Promise.all([loadCourier(), document.fonts.ready]).then(([ready]) => {
    if (current !== visit) return;
    if (!ready) return mount();
    undo.push(start(ready));
  });
}

function start(ready: Courier): () => void {
  let context: gsap.Context | null = null;
  const poke = () => {
    ready.hop();
    document.dispatchEvent(new CustomEvent('message:poke'));
  };

  ready.attach(document, poke);
  Object.assign(ready.fx, { split: 0, reviewer: 0, reviewerGone: 0, hop: 0, squash: 1, press: 1, dropY: 0 });

  context = gsap.context(() => {
    void import('./scenes').then(({ buildScenes }) => {
      context?.add(() => buildScenes(ready));
      ScrollTrigger.refresh();
      ready.measure();
    });
    enter(ready);
  });

  const measure = () => ready.measure();
  ScrollTrigger.addEventListener('refresh', measure);

  // Opening a job changes the page height.
  const grow = new ResizeObserver(() => gsap.delayedCall(0.1, () => ScrollTrigger.refresh()));
  const jobs = document.querySelector('.experience .jobs');
  if (jobs) grow.observe(jobs);

  const button = document.querySelector('[data-poke]');
  button?.addEventListener('click', poke);

  const tick = (time: number, delta: number) => ready.update(time, Math.min(delta / 1000, 1 / 30));
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    button?.removeEventListener('click', poke);
    grow.disconnect();
    ScrollTrigger.removeEventListener('refresh', measure);
    context?.revert();
    context = null;
    ready.detach();
  };
}

/** The entrance: headline rises, the message drops on it and the letters feel the landing. Once per visit. */
function enter(ready: Courier): void {
  if (entered || window.scrollY > window.innerHeight * 0.5) {
    entered = true;
    html.classList.remove('intro');
    gsap.to(ready.fx, { appear: 1, duration: 0.35, ease: 'power2.out' });
    return;
  }
  entered = true;
  const lines = document.querySelectorAll('.hero .ln-in');
  const sides = document.querySelectorAll('[data-hero-side]');

  gsap.set(lines, { yPercent: 110, y: 0 });
  gsap.set(sides, { opacity: 0 });
  const rise = document.querySelectorAll<HTMLElement>('.hero .ln');
  // Cuts only below, so accents are whole while they rise.
  rise.forEach((ln) => (ln.style.clipPath = 'inset(-0.3em -0.2em 0)'));
  html.classList.remove('intro');
  ready.fx.dropY = -window.innerHeight * 0.85;

  gsap
    .timeline()
    .to(lines, {
      yPercent: 0,
      duration: 0.95,
      ease: 'power4.out',
      stagger: 0.09,
      clearProps: 'transform',
      onComplete: () => {
        rise.forEach((ln) => (ln.style.clipPath = ''));
        ready.measure();
      },
    })
    .set(ready.fx, { appear: 1 }, 0.75)
    .to(ready.fx, { dropY: 0, duration: 0.62, ease: 'power2.in' }, 0.78)
    .add(() => ready.land(1.25), 1.4)
    .to(ready.fx, { squash: 0.66, duration: 0.09, ease: 'power2.out' }, 1.4)
    .to(ready.fx, { squash: 1, duration: 0.8, ease: 'elastic.out(1, 0.42)' }, 1.49)
    .to(sides, { opacity: 1, duration: 0.7, stagger: 0.07, ease: 'power1.out' }, 1.45);
}

/**
 * Links within the page. Handled here, before Astro's router sees the click:
 * the router and Lenis would otherwise cancel each other's scroll.
 */
function sectionLinks(lenis: () => Lenis | null): () => void {
  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (!link || !target) return;
    e.preventDefault();
    history.replaceState(history.state, '', link.hash);
    const smooth = lenis();
    if (smooth) smooth.scrollTo(target, { duration: 1.8, easing: (t) => 1 - (1 - t) ** 4 });
    else target.scrollIntoView();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  };
  document.addEventListener('click', onClick, { capture: true });
  return () => document.removeEventListener('click', onClick, { capture: true });
}

function watchHeader(): () => void {
  const header = document.querySelector<HTMLElement>('[data-header]')!;
  let last = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const past = y > window.innerHeight * 0.6;
    if (Math.abs(y - last) > 6 || !past) {
      header.toggleAttribute('data-hidden', past && y > last);
      header.toggleAttribute('data-solid', past);
      last = y;
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}

/** The message answers when poked. Also works without motion, straight from the button. */
function replies(): () => void {
  const box = document.querySelector<HTMLElement>('[data-reply]')!;
  const button = document.querySelector<HTMLElement>('[data-poke]')!;
  const contact = document.querySelector<HTMLElement>('[data-contact]')!;
  const lines = JSON.parse(box.dataset.replies!) as string[];
  // The first reply is already on the page.
  let next = 1;
  const say = () => {
    box.textContent = lines[next % lines.length]!;
    next += 1;
  };
  const onPoke = () => {
    if (contact.getBoundingClientRect().top < window.innerHeight * 0.6) say();
  };
  const onClick = () => {
    if (!html.classList.contains('motion')) say();
  };
  document.addEventListener('message:poke', onPoke);
  button.addEventListener('click', onClick);
  return () => {
    document.removeEventListener('message:poke', onPoke);
    button.removeEventListener('click', onClick);
  };
}

function unmount(): void {
  teardown?.();
  teardown = null;
}

document.addEventListener('astro:page-load', mount);
document.addEventListener('astro:before-swap', () => {
  rememberPlace();
  visit += 1;
  unmount();
});
document.addEventListener('astro:after-swap', () => {
  // The swap replaces the attributes of <html>.
  html.classList.toggle('motion', wantsMotion());
  restorePlace();
});
onModeChange(mount);
