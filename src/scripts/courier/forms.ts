/** The shapes the message takes. Every value is a proportion of its box, so CSS decides the size. */
export interface Form {
  /** Depth and corner radius, relative to the shorter side. */
  depth: number;
  radius: number;
  /** 0 to 1: envelope flap, container ribs, speech tail. */
  flap: number;
  ribs: number;
  tail: number;
  /** Eye spacing, height and size, relative to width, height and shorter side. */
  eyeGap: number;
  eyeY: number;
  eyeSize: number;
}

export type FormName = 'envelope' | 'container' | 'packet' | 'caret' | 'bubble';

export const forms: Record<FormName, Form> = {
  envelope: { depth: 0.34, radius: 0.15, flap: 1, ribs: 0, tail: 0, eyeGap: 0.2, eyeY: 0.13, eyeSize: 0.085 },
  container: { depth: 1, radius: 0.045, flap: 0, ribs: 1, tail: 0, eyeGap: 0.24, eyeY: 0.1, eyeSize: 0.075 },
  packet: { depth: 0.8, radius: 0.3, flap: 0, ribs: 0, tail: 0, eyeGap: 0.3, eyeY: 0.06, eyeSize: 0.1 },
  caret: { depth: 0.7, radius: 0.22, flap: 0, ribs: 0, tail: 0, eyeGap: 0.42, eyeY: 0.3, eyeSize: 0.13 },
  bubble: { depth: 0.36, radius: 0.34, flap: 0, ribs: 0, tail: 1, eyeGap: 0.22, eyeY: 0.04, eyeSize: 0.1 },
};
