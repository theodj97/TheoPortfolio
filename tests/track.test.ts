import { describe, expect, it } from 'vitest';
import { damp, flight, locate, toSpans, wakeOffset } from '../src/scripts/courier/track';

describe('toSpans', () => {
  it('holds around each mark and leaves room to fly between them', () => {
    const spans = toSpans([{ at: 0, hold: 100 }, { at: 1000, hold: 100 }], 2000);
    expect(spans[0]!.end).toBe(100);
    expect(spans[1]!.start).toBe(900);
  });

  it('shares the gap when two holds overlap, so a flight always has length', () => {
    const [a, b] = toSpans([{ at: 100, hold: 300 }, { at: 300, hold: 300 }], 2000);
    expect(a!.end).toBeLessThan(b!.start);
    expect(b!.start - a!.end).toBeCloseTo(100);
  });

  it('takes the room for a flight around the gap, not halfway between far apart centres', () => {
    // A short stop right before a long one: the long one must not lose half of its rest.
    const [a, b] = toSpans([{ at: 100, hold: 100 }, { at: 1300, hold: 1000 }], 5000);
    expect(a!.end).toBeCloseTo(120, 0);
    expect(b!.start).toBeCloseTo(380, 0);
  });

  it('can rest longer after a stop than before it', () => {
    const spans = toSpans([{ at: 0, hold: 10, after: 600 }, { at: 1000, hold: 10 }], 2000);
    expect(spans[0]!.end).toBe(600);
    expect(locate(spans, 599).t).toBe(0);
    expect(locate(spans, 795).t).toBeCloseTo(0.5);
  });

  it('clamps marks to the scrollable range', () => {
    const spans = toSpans([{ at: -500, hold: 0 }, { at: 9000, hold: 0 }], 1000);
    expect(spans[0]!.end).toBe(0);
    expect(spans[1]!.start).toBe(1000);
  });

  it('survives marks that land on the same scroll position', () => {
    const spans = toSpans([{ at: 500, hold: 50 }, { at: 500, hold: 50 }], 1000);
    const p = locate(spans, 500);
    expect(Number.isFinite(p.t)).toBe(true);
  });
});

describe('locate', () => {
  const spans = toSpans([{ at: 0, hold: 100 }, { at: 1000, hold: 100 }, { at: 2000, hold: 100 }], 2000);

  it('rests on a stop during its hold', () => {
    expect(locate(spans, 50)).toEqual({ from: 0, to: 0, t: 0 });
    expect(locate(spans, 1050)).toEqual({ from: 1, to: 1, t: 0 });
  });

  it('reports progress between two stops', () => {
    expect(locate(spans, 500)).toEqual({ from: 0, to: 1, t: 0.5 });
  });

  it('rests on the last stop past the end, and on the first before the start', () => {
    expect(locate(spans, 99999)).toEqual({ from: 2, to: 2, t: 0 });
    expect(locate(spans, -40)).toEqual({ from: 0, to: 0, t: 0 });
  });

  it('is the same whichever way the reader scrolls', () => {
    const down = [100, 400, 900, 1500].map((y) => locate(spans, y));
    const up = [1500, 900, 400, 100].map((y) => locate(spans, y)).reverse();
    expect(up).toEqual(down);
  });
});

describe('motion helpers', () => {
  it('flight starts and ends still', () => {
    expect(flight(0)).toBe(0);
    expect(flight(1)).toBe(1);
    expect(flight(0.01)).toBeLessThan(0.001);
  });

  it('damp gives the same result in one step or two', () => {
    const once = damp(0, 100, 8, 0.032);
    const twice = damp(damp(0, 100, 8, 0.016), 100, 8, 0.016);
    expect(twice).toBeCloseTo(once, 6);
  });

  it('wake pushes away from the message and fades to nothing at the radius', () => {
    const near = wakeOffset(10, 0, 100);
    expect(near.x).toBeGreaterThan(0);
    expect(wakeOffset(-10, 0, 100).x).toBeLessThan(0);
    expect(wakeOffset(100, 0, 100)).toEqual({ x: 0, y: 0, r: 0 });
    expect(Number.isFinite(wakeOffset(0, 0, 100).x)).toBe(true);
  });
});
