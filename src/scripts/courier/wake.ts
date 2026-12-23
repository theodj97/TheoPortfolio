import { wakeOffset } from './track';

interface Letter {
  el: HTMLElement;
  /** Resting centre, relative to the headline. */
  cx: number;
  cy: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  still: boolean;
}

interface Headline {
  el: HTMLElement;
  letters: Letter[];
  size: number;
  visible: boolean;
}

interface Ripple {
  x: number;
  y: number;
  born: number;
  force: number;
}

export interface Pusher {
  x: number;
  y: number;
  reach: number;
}

const STIFFNESS = 190;
const DAMPING = 17;
const RIPPLE_SPEED = 1500;
const RIPPLE_LIFE = 1.6;

/** Giant letters that step aside when the message flies past, and jump when it lands. */
export class Wake {
  private headlines: Headline[] = [];
  private ripples: Ripple[] = [];
  private observer: IntersectionObserver | null = null;

  attach(root: ParentNode): void {
    this.observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const headline = this.headlines.find((h) => h.el === entry.target);
        if (headline) headline.visible = entry.isIntersecting;
      }
    });
    this.headlines = [...root.querySelectorAll<HTMLElement>('[data-wake]')].map((el) => {
      this.observer!.observe(el);
      return {
        el,
        size: 0,
        visible: false,
        letters: [...el.querySelectorAll<HTMLElement>('.ch')].map((ch) => ({
          el: ch, cx: 0, cy: 0, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, still: true,
        })),
      };
    });
    this.measure();
  }

  measure(): void {
    for (const headline of this.headlines) {
      headline.size = parseFloat(getComputedStyle(headline.el).fontSize);
      for (const letter of headline.letters) {
        letter.cx = letter.el.offsetLeft + letter.el.offsetWidth / 2;
        letter.cy = letter.el.offsetTop + letter.el.offsetHeight / 2;
      }
    }
  }

  ripple(x: number, y: number, force: number, now: number): void {
    this.ripples.push({ x, y, force, born: now });
  }

  update(pushers: Pusher[], now: number, dt: number): void {
    this.ripples = this.ripples.filter((r) => now - r.born < RIPPLE_LIFE);

    for (const headline of this.headlines) {
      if (!headline.visible) continue;
      const box = headline.el.getBoundingClientRect();
      const travel = headline.size * 0.62;

      for (const letter of headline.letters) {
        const x = box.left + letter.cx;
        const y = box.top + letter.cy;
        let tx = 0;
        let ty = 0;
        let tr = 0;

        for (const p of pushers) {
          const push = wakeOffset(x - p.x, y - p.y, p.reach + headline.size * 0.55);
          tx += push.x * travel;
          ty += push.y * travel;
          tr += push.r * 26;
        }

        for (const ripple of this.ripples) {
          const distance = Math.hypot(x - ripple.x, y - ripple.y);
          const age = now - ripple.born - distance / RIPPLE_SPEED;
          if (age <= 0) continue;
          const fade = Math.exp(-age * 5.5) / (1 + distance / 420);
          ty -= Math.sin(age * 15) * fade * ripple.force * headline.size * 0.3;
        }

        if (letter.still && tx === 0 && ty === 0) continue;

        letter.vx += ((tx - letter.x) * STIFFNESS - letter.vx * DAMPING) * dt;
        letter.vy += ((ty - letter.y) * STIFFNESS - letter.vy * DAMPING) * dt;
        letter.vr += ((tr - letter.r) * STIFFNESS - letter.vr * DAMPING) * dt;
        letter.x += letter.vx * dt;
        letter.y += letter.vy * dt;
        letter.r += letter.vr * dt;

        const energy = Math.abs(letter.x) + Math.abs(letter.y) + Math.abs(letter.vx) + Math.abs(letter.vy);
        letter.still = tx === 0 && ty === 0 && energy < 0.4;
        if (letter.still) {
          letter.x = letter.y = letter.r = letter.vx = letter.vy = letter.vr = 0;
          letter.el.style.transform = '';
        } else {
          letter.el.style.transform = `translate(${letter.x.toFixed(2)}px, ${letter.y.toFixed(2)}px) rotate(${letter.r.toFixed(2)}deg)`;
        }
      }
    }
  }

  detach(): void {
    this.observer?.disconnect();
    this.headlines = [];
    this.ripples = [];
  }
}
