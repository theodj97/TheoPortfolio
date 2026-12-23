import {
  BoxGeometry,
  BufferAttribute,
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  Vector2,
} from 'three';
import type { Form } from './forms';

export interface Pose {
  /** Centre in viewport px, y pointing down as in the DOM. */
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  /** Squash and stretch: >1 is taller and thinner. */
  stretch: number;
  /** Distance from the page, in px. Moves and softens the shadow. */
  lift: number;
  form: Form;
  /** Where the eyes look, -1 to 1 on each axis. */
  lookX: number;
  lookY: number;
  /** 0 open, 1 closed. */
  blink: number;
}

const SEGMENTS = 13; // Odd, so no vertex sits on an axis and every one belongs to a corner.
const RIBS = 5;

const shadowShader = {
  vertexShader: /* glsl */ `
    varying vec2 vPos;
    void main() {
      vPos = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec2 uHalf;
    uniform vec2 uSize;
    uniform float uRadius;
    uniform float uBlur;
    uniform float uOpacity;
    uniform vec3 uColor;
    varying vec2 vPos;
    void main() {
      vec2 p = vPos * uSize;
      vec2 q = abs(p) - uHalf + uRadius;
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
      float a = 1.0 - smoothstep(-uBlur, uBlur, d);
      gl_FragColor = vec4(uColor, a * a * uOpacity);
    }`,
};

/** One toy-like message: a rounded box whose proportions, flap, ribs and tail can be blended. */
export class Body {
  readonly group = new Group();
  readonly shadow: Mesh<PlaneGeometry, ShaderMaterial>;

  private readonly core = new Group();
  private readonly box: Mesh<BoxGeometry, MeshPhysicalMaterial>;
  private readonly flap: Mesh;
  private readonly tail: Mesh;
  private readonly ribs = new Group();
  private readonly eyes: [Mesh, Mesh];
  private readonly corners: Float32Array;
  private readonly normals: Float32Array;
  private built = '';

  constructor(color: string, shade: string, ink: string, shadowColor: string) {
    const skin = new MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    const accent = new MeshPhysicalMaterial({ color: shade, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.45 });

    const geometry = new BoxGeometry(1, 1, 1, SEGMENTS, SEGMENTS, SEGMENTS);
    const position = geometry.attributes.position as BufferAttribute;
    const normal = geometry.attributes.normal as BufferAttribute;
    this.corners = new Float32Array(position.array.length);
    this.normals = normal.array as Float32Array;
    const half = 0.5 / SEGMENTS;
    for (let i = 0; i < position.count; i++) {
      const sx = Math.sign(position.getX(i));
      const sy = Math.sign(position.getY(i));
      const sz = Math.sign(position.getZ(i));
      const nx = position.getX(i) - sx * half;
      const ny = position.getY(i) - sy * half;
      const nz = position.getZ(i) - sz * half;
      const length = Math.hypot(nx, ny, nz) || 1;
      this.corners.set([sx, sy, sz], i * 3);
      this.normals.set([nx / length, ny / length, nz / length], i * 3);
    }
    normal.needsUpdate = true;
    this.box = new Mesh(geometry, skin);
    this.box.frustumCulled = false;

    // The flap hangs from the top edge, so its origin is the hinge.
    const v = new Shape();
    v.moveTo(-0.44, 0);
    v.lineTo(0.44, 0);
    v.quadraticCurveTo(0.53, 0, 0.46, -0.075);
    v.lineTo(0.1, -0.54);
    v.quadraticCurveTo(0, -0.66, -0.1, -0.54);
    v.lineTo(-0.46, -0.075);
    v.quadraticCurveTo(-0.53, 0, -0.44, 0);
    const flapGeometry = new ExtrudeGeometry(v, {
      depth: 0.5,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 0.018,
      bevelSegments: 4,
      curveSegments: 10,
    });
    this.flap = new Mesh(flapGeometry, accent);

    const point = new Shape();
    point.moveTo(-0.5, 0.35);
    point.lineTo(0.5, 0.35);
    point.quadraticCurveTo(0.1, -0.2, -0.46, -0.92);
    point.quadraticCurveTo(-0.58, -0.96, -0.58, -0.82);
    point.quadraticCurveTo(-0.42, -0.2, -0.5, 0.35);
    this.tail = new Mesh(
      new ExtrudeGeometry(point, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.05, bevelSegments: 3 }).translate(0, 0, -0.3),
      skin,
    );

    const ribGeometry = new BoxGeometry(1, 1, 1);
    for (let i = 0; i < RIBS * 2; i++) this.ribs.add(new Mesh(ribGeometry, accent));

    const eyeMaterial = new MeshBasicMaterial({ color: ink });
    const eyeGeometry = new SphereGeometry(1, 20, 14);
    this.eyes = [new Mesh(eyeGeometry, eyeMaterial), new Mesh(eyeGeometry, eyeMaterial)];

    this.core.add(this.box, this.flap, this.tail, this.ribs, ...this.eyes);
    this.group.add(this.core);

    this.shadow = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        ...shadowShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uHalf: { value: new Vector2() },
          uSize: { value: new Vector2() },
          uRadius: { value: 0 },
          uBlur: { value: 1 },
          uOpacity: { value: 0.2 },
          uColor: { value: new Color(shadowColor) },
        },
      }),
    );
    this.shadow.renderOrder = -1;
    this.shadow.frustumCulled = false;
  }

  private build(w: number, h: number, d: number, r: number): void {
    const key = `${w.toFixed(1)}|${h.toFixed(1)}|${d.toFixed(1)}|${r.toFixed(2)}`;
    if (key === this.built) return;
    this.built = key;
    const position = this.box.geometry.attributes.position as BufferAttribute;
    const out = position.array as Float32Array;
    const inner = [w / 2 - r, h / 2 - r, d / 2 - r];
    for (let i = 0; i < out.length; i++) out[i] = this.corners[i]! * inner[i % 3]! + this.normals[i]! * r;
    position.needsUpdate = true;
  }

  apply(pose: Pose): void {
    const { form, w, h } = pose;
    const visible = pose.scale > 0.004;
    this.group.visible = visible;
    this.shadow.visible = visible;
    if (!visible) return;

    const side = Math.min(w, h);
    const d = side * form.depth;
    const r = Math.min(side * form.radius, w / 2, h / 2, d / 2);
    this.build(w, h, d, r);

    const front = d / 2;
    this.flap.visible = form.flap > 0.01;
    this.flap.scale.set(w - r * 1.1, h * (0.05 + form.flap * 0.95), Math.max(0.01, side * 0.05 * form.flap));
    this.flap.position.set(0, h / 2 - r * 0.72, front - side * 0.02);

    this.tail.visible = form.tail > 0.01;
    this.tail.scale.set(side * 0.3 * form.tail, side * 0.42 * form.tail, d * 0.8);
    this.tail.position.set(-w * 0.2, -h / 2 + r * 0.1, 0);

    this.ribs.visible = form.ribs > 0.01;
    if (this.ribs.visible) {
      const deep = side * 0.05 * form.ribs;
      this.ribs.children.forEach((rib, i) => {
        const k = ((i % RIBS) - (RIBS - 1) / 2) / RIBS;
        if (i < RIBS) {
          rib.position.set(k * w * 0.94, 0, front);
          rib.scale.set(w * 0.085, h * 0.8, deep);
        } else {
          rib.position.set(w / 2, 0, k * d * 0.94);
          rib.scale.set(deep, h * 0.8, d * 0.085);
        }
      });
    }

    const eye = side * form.eyeSize;
    const eyeZ = front + side * (0.045 * form.flap + 0.03 * form.ribs);
    this.eyes.forEach((mesh, i) => {
      const sign = i === 0 ? -1 : 1;
      mesh.position.set(
        sign * w * form.eyeGap * 0.5 + pose.lookX * eye * 0.9,
        h * form.eyeY - pose.lookY * eye * 0.8,
        eyeZ,
      );
      mesh.scale.set(eye * 0.72, eye * 1.12 * (1 - pose.blink * 0.9), eye * 0.5);
    });

    const wide = 1 / Math.sqrt(pose.stretch);
    this.core.scale.set(pose.scale * wide, pose.scale * pose.stretch, pose.scale * wide);
    this.group.rotation.set(pose.rx, pose.ry, pose.rz);
    this.group.position.set(pose.x, -pose.y, 0);

    // Project the turned box onto the page, then push the shadow away with height.
    const cy = Math.abs(Math.cos(pose.ry));
    const sy = Math.abs(Math.sin(pose.ry));
    const cx = Math.abs(Math.cos(pose.rx));
    const sx = Math.abs(Math.sin(pose.rx));
    const sw = (w * cy + d * sy) * pose.scale * wide;
    const sh = (h * cx + d * sx) * pose.scale * pose.stretch;
    const blur = 7 + pose.lift * 0.3;
    const u = this.shadow.material.uniforms;
    const spread = blur * 4;
    u.uHalf!.value.set(sw / 2, sh / 2);
    u.uSize!.value.set(sw + spread, sh + spread);
    u.uRadius!.value = Math.max(r, side * 0.06) * pose.scale;
    u.uBlur!.value = blur;
    u.uOpacity!.value = 0.3 / (1 + pose.lift * 0.006);
    this.shadow.scale.set(sw + spread, sh + spread, 1);
    this.shadow.rotation.z = pose.rz;
    this.shadow.position.set(pose.x + pose.lift * 0.42, -pose.y - pose.lift * 0.62, -900);
  }

  dispose(): void {
    this.group.traverse((o) => {
      if (o instanceof Mesh) {
        o.geometry.dispose();
        (o.material as MeshPhysicalMaterial).dispose();
      }
    });
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
  }
}
