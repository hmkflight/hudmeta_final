import { NeutralToneMapping, Color, PCFShadowMap, PMREMGenerator, PerspectiveCamera, SRGBColorSpace, WebGLRenderer, type Scene, type Texture } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type Rect = { x: number; y: number; w: number; h: number };
export interface View {
  scene: Scene; camera: PerspectiveCamera; fov: number;
  /** update and say whether another frame is needed */
  tick(now: number, dt: number): boolean;
  /** the part of the window words leave free; the subject is framed inside it */
  clear(): Rect;
}

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const nav = navigator as Navigator & { deviceMemory?: number };
export const low = matchMedia('(pointer: coarse)').matches || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;

export class Engine {
  renderer: WebGLRenderer; env: Texture;
  view: View | null = null;
  W = 1; H = 1;
  /** set by tests: frames are drawn by hand */
  manual = false;
  drawn = 0;
  lost = false;
  onlost: () => void = () => {};
  onback: () => void = () => {};
  /** the colour behind the picture has changed: the words stand on the same colour */
  onground: (hex: string) => void = () => {};
  private tone = new Color(); private ground = -1;
  private raf = 0; private last = 0; private want = true;
  private cap = low ? 1.5 : 2; private scale = 1; private slow = 0; private fast = 0; private tried = 0; private avg = 16;

  constructor(public canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: low || devicePixelRatio < 2.5,   // phones are drawn at 1.5 pixels a point however fine the screen, so their edges need it
      powerPreference: 'high-performance', alpha: false });
    const r = this.renderer;
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.info.autoReset = true;
    // sized first: changing the size once work is queued makes the page wait for the graphics card to finish it
    this.size();
    this.env = this.light();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; cancelAnimationFrame(this.raf); this.raf = 0; this.onlost(); });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.env = this.light(); this.onback(); this.wake(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(this.raf); this.raf = 0; } else { this.last = 0; this.wake(); } });
  }
  /** soft room light for reflections; made again if the graphics card is lost and comes back */
  private light() { const pm = new PMREMGenerator(this.renderer), room = new RoomEnvironment(), t = pm.fromScene(room, 0.04).texture; room.dispose(); pm.dispose(); return t; }
  /** a plain field of colour while a world is on its way */
  blank(c: string) { this.view = null; if (this.lost) return; this.renderer.setClearColor(new Color(c), 1); this.renderer.clear(); }
  size() {
    const b = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(b.width)), h = Math.max(1, Math.round(b.height)), k = Math.min(devicePixelRatio || 1, this.cap) * this.scale, r = this.renderer;
    if (w !== this.W || h !== this.H || k !== r.getPixelRatio()) { this.W = w; this.H = h; r.setPixelRatio(k); r.setSize(w, h, false); }
    this.wake();
  }
  wake() { this.want = true; if (!this.raf && !this.manual && !document.hidden && !this.lost && this.view) { this.last = 0; this.raf = requestAnimationFrame(this.loop); } }
  /** The clear area becomes the camera's own frame; the rest of the window is drawn as bleed around it. */
  aim(v: View) {
    const c = v.clear(), cam = v.camera, a = c.w / c.h, t = Math.tan(v.fov * Math.PI / 360);
    cam.fov = Math.atan(a < 1 ? t / a : t) * 360 / Math.PI;
    cam.aspect = a;
    cam.setViewOffset(c.w, c.h, -c.x, -c.y, this.W, this.H);
  }
  draw() {
    const v = this.view; if (!v || this.lost) return;
    this.aim(v); this.renderer.render(v.scene, v.camera); this.drawn++;
    const g = this.renderer.getClearColor(this.tone).getHex(); if (g !== this.ground) { this.ground = g; this.onground(`#${this.tone.getHexString()}`); }
  }
  private loop = (now: number) => {
    this.raf = 0;
    const v = this.view; if (!v || this.lost) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    if (this.last) this.watch(now - this.last);
    this.last = now; this.want = false;
    const more = v.tick(now / 1000, dt);
    this.draw();
    if (more || this.want) this.raf = requestAnimationFrame(this.loop); else this.last = 0;
  };
  /** fewer pixels when frames run late; put them back if that did not help */
  private watch(ms: number) {
    if (ms > 200) return;
    this.avg += (ms - this.avg) * 0.05;
    if (this.avg > 36 || (this.avg > 24 && this.avg < 31)) this.slow++; else this.slow = 0;   // a steady 30 a second is a phone in Low Power Mode, and fewer pixels do not help it
    if (this.slow > 90 && this.tried < 3) {
      const before = this.avg; this.tried++; this.slow = 0; this.scale *= 0.8; this.size();
      setTimeout(() => { if (this.avg > before * 0.92) { this.scale /= 0.8; this.tried = 3; this.size(); } }, 2500);
    }
  }
}
export const col = (s: string) => new Color(s);
