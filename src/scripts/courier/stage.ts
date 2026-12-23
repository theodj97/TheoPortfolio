import { DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { Body } from './body';

/** Fixed WebGL layer over the page, measured in CSS px so bodies can sit on DOM boxes. */
export class Stage {
  readonly main = new Body('#ffc700', '#ffb300', '#0c1d5b', '#0c1d5b');
  readonly twins = [
    new Body('#ffc700', '#ffb300', '#0c1d5b', '#04103a'),
    new Body('#ffc700', '#ffb300', '#0c1d5b', '#04103a'),
  ] as const;
  readonly reviewer = new Body('#e23a24', '#c62d19', '#ffffff', '#04103a');

  width = 0;
  height = 0;

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(0, 1, 0, -1, 1, 4000);

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.camera.position.z = 2000;

    const sky = new HemisphereLight('#ffffff', '#ffe9b0', 2.1);
    const key = new DirectionalLight('#ffffff', 1.9);
    key.position.set(-0.6, 1, 1.4);
    const rim = new DirectionalLight('#cfd8ff', 0.5);
    rim.position.set(1, -0.4, 0.6);
    this.scene.add(sky, key, rim);
    for (const body of [this.main, ...this.twins, this.reviewer]) this.scene.add(body.group, body.shadow);
    this.resize();
  }

  resize(): void {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 800 ? 1.75 : 2));
    this.renderer.setSize(w, h, false);
    this.camera.right = w;
    this.camera.bottom = -h;
    this.camera.updateProjectionMatrix();
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
