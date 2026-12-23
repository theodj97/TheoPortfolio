/** Pure maths behind the message's journey. No DOM and no WebGL, so it can be tested. */

export interface Mark {
  /** Scroll position, in px, where the message sits exactly on this stop. */
  at: number;
  /** How many px of scroll it rests there, on each side. */
  hold: number;
  /** Rest after the stop, when it differs from the rest before it. */
  after?: number;
}

export interface Span {
  start: number;
  end: number;
}

export interface Leg {
  from: number;
  to: number;
  /** Progress from one stop to the next. 0 while resting. */
  t: number;
}

/** Shortest flight between two stops, in px of scroll, unless the stops are closer than that. */
const MIN_FLIGHT = 260;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function toSpans(marks: Mark[], max: number): Span[] {
  const at = marks.map((m) => clamp(m.at, 0, max));
  const spans = marks.map((m, i) => ({ start: at[i]! - m.hold, end: at[i]! + (m.after ?? m.hold) }));

  for (let i = 0; i < spans.length - 1; i++) {
    const a = spans[i]!;
    const b = spans[i + 1]!;
    const room = Math.min(MIN_FLIGHT, (at[i + 1]! - at[i]!) / 2) / 2;
    if (b.start - a.end < room * 2) {
      const middle = clamp((a.end + b.start) / 2, at[i]! + room, at[i + 1]! - room);
      a.end = middle - room;
      b.start = middle + room;
    }
  }

  return spans;
}

export function locate(spans: Span[], y: number): Leg {
  const last = spans.length - 1;
  for (let i = 0; i < last; i++) {
    const a = spans[i]!;
    const b = spans[i + 1]!;
    if (y <= a.end) return { from: i, to: i, t: 0 };
    if (y < b.start) return { from: i, to: i + 1, t: (y - a.end) / (b.start - a.end) };
  }
  return { from: last, to: last, t: 0 };
}

/** Smootherstep: leaves and lands with no velocity. */
export const flight = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Frame-rate independent smoothing. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  target + (current - target) * Math.exp(-lambda * dt);

/** How far a letter is pushed by the message. dx and dy go from the message to the letter. */
export function wakeOffset(dx: number, dy: number, radius: number): { x: number; y: number; r: number } {
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return { x: 0, y: 0, r: 0 };
  const force = (1 - distance / radius) ** 2;
  const ux = distance > 0.001 ? dx / distance : 0;
  const uy = distance > 0.001 ? dy / distance : 1;
  return { x: ux * force, y: uy * force, r: ux * force };
}
