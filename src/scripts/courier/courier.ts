import { gsap } from 'gsap';
import type { Pose } from './body';
import { forms, type Form, type FormName } from './forms';
import { Stage } from './stage';
import { damp, flight, lerp, locate, toSpans, type Leg, type Span } from './track';
import { Wake, type Pusher } from './wake';

interface Stop {
  el: HTMLElement;
  form: Form;
  rx: number;
  ry: number;
  rz: number;
  /** Extra full turns on the way here. */
  spin: number;
  /** How high it arcs on the way here, in px. */
  arc: number;
  scale: number;
  /** Arrives out of sight instead of flying across the screen. */
  cut: boolean;
}

const RAD = Math.PI / 180;
const FOLLOW = 11;
const REST_LIFT = 16;

const read = (el: HTMLElement, key: string, fallback: number) => {
  const raw = el.dataset[key];
  return raw === undefined ? fallback : Number(raw);
};

const blendForm = (a: Form, b: Form, t: number): Form => ({
  depth: lerp(a.depth, b.depth, t),
  radius: lerp(a.radius, b.radius, t),
  flap: lerp(a.flap, b.flap, t),
  ribs: lerp(a.ribs, b.ribs, t),
  tail: lerp(a.tail, b.tail, t),
  eyeGap: lerp(a.eyeGap, b.eyeGap, t),
  eyeY: lerp(a.eyeY, b.eyeY, t),
  eyeSize: lerp(a.eyeSize, b.eyeSize, t),
});

const newPose = (): Pose => ({
  x: 0, y: 0, w: 100, h: 70, rx: 0, ry: 0, rz: 0, scale: 0, stretch: 1, lift: REST_LIFT,
  form: { ...forms.envelope }, lookX: 0, lookY: 0, blink: 0,
});

/**
 * Drives the message along the stops declared in the page.
 * A stop is an invisible box: its CSS position and size are the message's position and size.
 */
export class Courier {
  /** Channels the scenes animate. */
  readonly fx = { appear: 0, split: 0, reviewer: 0, reviewerGone: 0, hop: 0, squash: 1, press: 1, dropY: 0 };

  private readonly wake = new Wake();
  private readonly pose = newPose();
  private readonly twinPoses = [newPose(), newPose()];
  private readonly reviewerPose = newPose();
  private readonly pointer = { x: 0, y: 0, seen: false };

  private stops: Stop[] = [];
  private spans: Span[] = [];
  private twinAnchors: HTMLElement[] = [];
  private reviewerAnchor: HTMLElement | null = null;
  private vx = 0;
  private vy = 0;
  private snap = true;
  private nextBlink = 2;
  private listeners: AbortController | null = null;
  private onPoke: (() => void) | null = null;

  constructor(private readonly stage: Stage) {}

  attach(root: Document, onPoke: () => void): void {
    this.stops = [...root.querySelectorAll<HTMLElement>('[data-stop]')].map((el) => ({
      el,
      form: forms[(el.dataset.form as FormName | undefined) ?? 'envelope'],
      rx: read(el, 'rx', 0) * RAD,
      ry: read(el, 'ry', 0) * RAD,
      rz: read(el, 'rz', 0) * RAD,
      spin: read(el, 'spin', 0),
      arc: read(el, 'arc', 40),
      scale: read(el, 'scale', 1),
      cut: el.dataset.cut !== undefined,
    }));
    this.twinAnchors = [...root.querySelectorAll<HTMLElement>('[data-twin]')];
    this.reviewerAnchor = root.querySelector<HTMLElement>('[data-reviewer]');
    this.onPoke = onPoke;
    this.wake.attach(root);
    this.measure();
    this.snap = true;

    this.listeners = new AbortController();
    const { signal } = this.listeners;
    window.addEventListener(
      'pointermove',
      (e) => {
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.seen = e.pointerType === 'mouse';
        document.documentElement.classList.toggle('over-message', this.pointer.seen && this.hit(e.clientX, e.clientY));
      },
      { passive: true, signal },
    );
    window.addEventListener(
      'click',
      (e) => {
        const control = (e.target as Element | null)?.closest('a, button, summary');
        if (!control && this.hit(e.clientX, e.clientY)) this.onPoke?.();
      },
      { signal },
    );
  }

  detach(): void {
    this.listeners?.abort();
    this.wake.detach();
    this.stops = [];
    this.spans = [];
    this.twinAnchors = [];
    this.reviewerAnchor = null;
    document.documentElement.classList.remove('over-message');
  }

  /** Reads where every stop falls along the scroll. Call after any layout change. */
  measure(): void {
    this.stage.resize();
    this.wake.measure();
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    const marks = this.stops.map((stop) => {
      const { el } = stop;
      const scene = el.closest<HTMLElement>('[data-scene]');
      const sticky = el.closest<HTMLElement>('[data-sticky]');
      const pinned = scene && sticky && getComputedStyle(sticky).position === 'sticky';
      if (pinned && el.dataset.from !== undefined) {
        const top = scene.getBoundingClientRect().top + window.scrollY;
        const range = scene.offsetHeight - vh;
        const from = top + range * read(el, 'from', 0);
        const to = top + range * read(el, 'to', 1);
        return { stop, at: (from + to) / 2, hold: Math.max(0, to - from) / 2 };
      }
      const box = el.getBoundingClientRect();
      const at = box.top + box.height / 2 + window.scrollY - vh * read(el, 'line', 0.5);
      const hold = vh * read(el, 'hold', 0.08);
      return { stop, at, hold, after: el.dataset.after === undefined ? hold : vh * read(el, 'after', 0) };
    });
    // The journey follows the scroll, whatever the order in the markup.
    marks.sort((a, b) => a.at - b.at);
    this.stops = marks.map((m) => m.stop);
    if (marks.length) this.spans = toSpans(marks, max);
  }

  hit(x: number, y: number): boolean {
    const { pose } = this;
    return (
      pose.scale > 0.2 &&
      Math.abs(x - pose.x) < Math.max(pose.w, 44) * 0.62 &&
      Math.abs(y - pose.y) < Math.max(pose.h, 44) * 0.68
    );
  }

  /** Jump and land, sending a ripple through any giant letters nearby. */
  hop(now = gsap.ticker.time): void {
    gsap.killTweensOf(this.fx, 'hop,squash');
    gsap
      .timeline()
      .to(this.fx, { squash: 0.76, duration: 0.11, ease: 'power2.out' })
      .to(this.fx, { hop: 1, squash: 1.16, duration: 0.3, ease: 'power3.out' })
      .to(this.fx, { hop: 0, squash: 1.05, duration: 0.26, ease: 'power2.in' })
      .add(() => this.land(1, gsap.ticker.time))
      .to(this.fx, { squash: 0.8, duration: 0.08, ease: 'power2.out' })
      .to(this.fx, { squash: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)' });
    this.nextBlink = now;
  }

  land(force: number, now = gsap.ticker.time): void {
    this.wake.ripple(this.pose.x, this.pose.y + this.pose.h / 2, force, now);
  }

  update(now: number, dt: number): void {
    if (!this.stops.length || !this.spans.length) return;
    const leg = locate(this.spans, window.scrollY);
    if (leg.t > 0 && this.stops[leg.to]!.cut) {
      const stop = leg.t < 0.5 ? leg.from : leg.to;
      if (stop !== this.lastCut) this.snap = true;
      this.lastCut = stop;
      leg.from = leg.to = stop;
      leg.t = 0;
    } else {
      this.lastCut = leg.to;
    }
    this.aim(leg, now, dt);
    this.blink(now);

    const { stage, pose } = this;
    stage.main.apply(pose);
    const pushers: Pusher[] = [{ x: pose.x, y: pose.y, reach: Math.max(pose.w, pose.h) * 0.5 * Math.min(1, pose.scale) }];
    this.updateTwins(now);
    this.updateReviewer(now, dt);
    this.wake.update(pose.scale > 0.1 ? pushers : [], now, dt);
    stage.render();
    this.snap = false;
  }

  private aim(leg: Leg, now: number, dt: number): void {
    const a = this.stops[leg.from]!;
    const b = this.stops[leg.to]!;
    const ra = a.el.getBoundingClientRect();
    const rb = leg.from === leg.to ? ra : b.el.getBoundingClientRect();
    const t = flight(leg.t);
    const air = Math.sin(Math.PI * leg.t);
    const { pose, fx, stage } = this;

    const w = lerp(ra.width, rb.width, t);
    const h = lerp(ra.height, rb.height, t);
    const margin = Math.min(w, h) * 0.6;
    const ax = ra.left + ra.width / 2;
    const ay = ra.top + ra.height / 2;
    let x = lerp(ax, rb.left + rb.width / 2, t);
    let y = lerp(ay, rb.top + rb.height / 2, t) - air * b.arc;
    if (leg.t > 0) {
      // In flight it never leaves the screen, even if both stops are far away.
      x = Math.min(stage.width - margin, Math.max(margin, x));
      y = Math.min(stage.height - margin, Math.max(margin, y));
    }

    const follow = this.snap ? Infinity : FOLLOW;
    const px = pose.x;
    const py = pose.y - this.offsetY;
    const nx = damp(px, x, follow, dt);
    const ny = damp(py, y, follow, dt);
    if (!this.snap && dt > 0) {
      this.vx = damp(this.vx, (nx - px) / dt, 9, dt);
      this.vy = damp(this.vy, (ny - py) / dt, 9, dt);
    } else {
      this.vx = this.vy = 0;
    }

    const lookX = this.pointer.seen ? (this.pointer.x - nx) / 320 : Math.sin(now * 0.7) * 0.5 + this.vx / 900;
    const lookY = this.pointer.seen ? (this.pointer.y - ny) / 260 : Math.sin(now * 0.43) * 0.3 + this.vy / 900;
    pose.lookX = damp(pose.lookX, clamp1(lookX), 8, dt);
    pose.lookY = damp(pose.lookY, clamp1(lookY), 8, dt);

    this.offsetY = fx.dropY - fx.hop * Math.max(60, h * 0.75) + Math.sin(now * 1.9) * 2.5;
    pose.x = nx;
    pose.y = ny + this.offsetY;
    pose.w = damp(pose.w, w, follow, dt);
    pose.h = damp(pose.h, h, follow, dt);
    pose.form = blendForm(a.form, b.form, t);

    const spin = b.spin * Math.PI * 2 * t * (leg.t > 0 ? 1 : 0);
    pose.rx = lerp(a.rx, b.rx, t) + pose.lookY * 0.14 + clamp1(this.vy / 2600) * 0.35;
    pose.ry = lerp(a.ry, b.ry, t) + spin + pose.lookX * 0.2 + clamp1(this.vx / 2600) * 0.4;
    pose.rz = lerp(a.rz, b.rz, t) - clamp1(this.vx / 2400) * 0.22 + Math.sin(now * 1.3) * 0.018;

    const speed = Math.min(1, Math.hypot(this.vx, this.vy) / 3200);
    pose.lift = REST_LIFT + air * 60 + fx.hop * 70 + speed * 24 + Math.min(260, Math.abs(fx.dropY) * 0.35);
    pose.scale = fx.appear * lerp(a.scale, b.scale, t) * (1 + air * 0.1);
    pose.stretch = fx.squash * fx.press * (1 + speed * 0.1);
  }

  private offsetY = 0;
  private lastCut = -1;

  private updateTwins(now: number): void {
    const { pose, fx, stage } = this;
    stage.twins.forEach((body, i) => {
      const anchor = this.twinAnchors[i];
      const twin = this.twinPoses[i]!;
      twin.scale = anchor ? Math.min(1, fx.split * 3) * pose.scale : 0;
      if (twin.scale > 0 && anchor) this.follow(twin, anchor, fx.split, now + i * 1.7);
      body.apply(twin);
    });
  }

  /** Places a copy between the main message and its own anchor. */
  private follow(copy: Pose, anchor: HTMLElement, t: number, now: number): void {
    const box = anchor.getBoundingClientRect();
    const { pose } = this;
    copy.x = lerp(pose.x, box.left + box.width / 2, t);
    copy.y = lerp(pose.y, box.top + box.height / 2 + Math.sin(now * 1.9) * 2.5, t);
    copy.w = pose.w;
    copy.h = pose.h;
    copy.rx = pose.rx;
    copy.ry = pose.ry;
    copy.rz = Math.sin(now * 1.3) * 0.02;
    copy.form = pose.form;
    copy.stretch = pose.stretch;
    copy.lift = pose.lift;
    copy.lookX = pose.lookX;
    copy.lookY = pose.lookY;
    copy.blink = pose.blink;
  }

  private updateReviewer(now: number, dt: number): void {
    const { reviewerPose: r, reviewerAnchor: anchor, fx, stage } = this;
    r.scale = anchor ? fx.reviewer * (1 - fx.reviewerGone) : 0;
    if (anchor && r.scale > 0) {
      const box = anchor.getBoundingClientRect();
      const y = box.top + box.height / 2;
      r.x = box.left + box.width / 2;
      r.y = r.scale < 0.05 ? y : damp(r.y, y, 14, dt);
      r.w = box.width;
      r.h = box.height;
      r.form = forms.packet;
      // It reads: eyes fixed on the text, sweeping from side to side.
      r.lookX = -0.55 + Math.sin(now * 5) * 0.45;
      r.lookY = 0.1;
      r.ry = -0.42;
      r.rx = 0.08;
      r.rz = Math.sin(now * 1.1) * 0.03;
      r.blink = Math.max(0, Math.sin(now * 0.9) * 40 - 39);
    }
    stage.reviewer.apply(r);
  }

  private blink(now: number): void {
    const since = now - this.nextBlink;
    if (since > 0.18) {
      this.nextBlink = now + 1.8 + Math.random() * 3.2;
      this.pose.blink = 0;
    } else if (since >= 0) {
      this.pose.blink = Math.sin((since / 0.18) * Math.PI);
    }
  }
}

const clamp1 = (v: number) => Math.min(1, Math.max(-1, v));

