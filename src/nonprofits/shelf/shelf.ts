/** The home page scene: eight boxes in a row and one coin that rolls along with the scroll. */
import { Color, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, Vector3 } from 'three';
import type { Engine, Rect, View } from '../core/engine';
import { low } from '../core/engine';
import { clamp, lerp, lights, smooth, span } from '../core/kit';
import type { Def } from '../core/types';
import { makeBox, makeCoin, type Box } from './boxes';

const NEAR = 3.5, HERO = '#BFE8D4';
export const heroWall = HERO;
export class Shelf implements View {
  scene = new Scene(); camera = new PerspectiveCamera(); fov = 30;
  boxes: Box[] = []; coin = makeCoin(); wall = new Color(HERO);
  /** 0 hero, 1..8 at a box */
  p = 0; still = false; px = 0; py = 0; clearRect: () => Rect;
  hung = false; private sx = 0; private sy = 0; private amp = 0; private lastP = -1; private beat = 0;
  private sun; private floor: Mesh; private walls = [new Color(HERO)]; private t = 0; private look = new Vector3(); private eye = new Vector3();
  private fall: { i: number; t: number; done: () => void } | null = null;
  constructor(private e: Engine, clear: () => Rect) {
    this.clearRect = clear; const s = this.scene;
    this.sun = lights(s, e.env, low, 7, '#ffffff', '#d9b8a0', 2.7).sun; this.sun.shadow.camera.far = 60;
    this.floor = new Mesh(new PlaneGeometry(130, 40), new ShadowMaterial({ opacity: 0.26, color: '#1a0c08' })); this.floor.rotation.x = -Math.PI / 2; this.floor.position.set(35, -0.14, 0); this.floor.receiveShadow = true; s.add(this.floor);
    s.add(this.coin.root);
  }
  add(d: Def) { const b = makeBox(d); this.scene.add(b.root); this.boxes.push(b); this.e.renderer.shadowMap.needsUpdate = true; this.walls.push(new Color(d.shelf.wall)); return b; }
  clear() { return this.clearRect(); }
  redrawSigns() { for (const b of this.boxes) (b.body.userData.sign as Mesh).userData.redraw(); this.e.wake(); }
  /** the wall colour at p, for the page to share */
  tint(p = this.p) { const i = clamp(Math.floor(p), 0, 7), f = smooth(span(p - i, 0.3, 0.7)); return this.wall.copy(this.walls[i]).lerp(this.walls[i + 1], f); }
  /** drop the coin into box i, then dive through its window */
  pay(i: number, done: () => void) { this.fall = { i, t: 0, done }; this.fast = 1; this.e.wake(); }
  /** a second press while the coin is on its way: no need to watch it to the end */
  private fast = 1; rush() { this.fast = 4; }
  get busy() { return !!this.fall; }
  /** the hello: the coin jumps and spins, and the boxes hop one after another. 1 = settled. */
  hello = 1; hop(on: boolean) { this.hello = on ? 0 : 1; if (on) this.e.wake(); }
  cancel() { this.fall = null; this.e.renderer.shadowMap.needsUpdate = true; }
  tick(_now: number, dt: number) {
    if (!this.still) this.t += dt;
    let more = !this.still && this.p < 8.2;
    // the camera leans after the pointer, never at once; hanging in the library, everything comes to rest where its still picture has it
    const k = 1 - Math.exp(-dt * 14), idle = this.hung ? 0 : 1, gx = this.hung ? 0 : this.px, gy = this.hung ? 0 : this.py;
    this.sx += (gx - this.sx) * k; this.sy += (gy - this.sy) * k; this.amp += (idle - this.amp) * k;
    if (Math.abs(gx - this.sx) + Math.abs(gy - this.sy) + Math.abs(idle - this.amp) > 0.003) more = true; else { this.sx = gx; this.sy = gy; this.amp = idle; }
    if (this.fall) { this.fall.t += dt * this.fast; more = true; }
    if (this.hello < 1) { this.hello = Math.min(1, this.hello + dt / 1.5); more = true; }
    // the shadows are nearly half the drawing here: while nothing but a little steam moves, every third frame is enough
    const sm = this.e.renderer.shadowMap; sm.autoUpdate = false;
    if (this.fall || this.hello < 1 || Math.abs(this.p - this.lastP) > 0.0005 || this.beat++ % 3 === 0) sm.needsUpdate = true;
    this.lastP = this.p;
    this.pose(this.p, this.t, this.fall ? this.fall.t : -1);
    if (this.fall && this.fall.t > 1.75) { const f = this.fall.done; this.fall = null; f(); }
    return more;
  }
  pose(p: number, t: number, ft: number) {
    const R = this.coin.R, tall = this.e.H > this.e.W * 0.95, cam = this.camera, c = this.coin.root;
    this.e.renderer.setClearColor(this.tint(p), 1);
    // where the coin is along the row; it pauses at each box and turns to show its face
    const i = clamp(Math.floor(p), 0, 7), f = clamp(p - i), go = smooth(span(f, 0.12, 0.88)), rest = 1 - Math.sin(Math.PI * clamp(go)) ** 0.5;
    // the boxes stand close together at first, then make room for the words
    const GAP = tall ? 6.4 : 10, gap = lerp(NEAR, GAP, smooth(clamp(p)));
    const at = (k: number) => k <= 0 ? (tall ? -2.7 : this.e.H < 660 ? -2.45 : -3.0) : (k - 1) * GAP + (tall ? 1.9 : 2.08);
    const x = lerp(at(i), at(i + 1), go);
    c.position.set(x, R - 0.14, 1.45); c.rotation.set(0, 0, 0); c.scale.setScalar(1);
    c.rotation.order = 'YXZ'; c.rotation.y = -0.42 * rest + Math.sin(t * 0.9) * 0.12 * rest * this.amp; const N = tall ? 2 : 3; c.rotation.z = -Math.PI * 2 * (i === 0 ? go : 1 + (i - 1 + go) * N); // whole turns, so it always stops the right way up
    const hi = this.hello, wave = (a: number, b: number) => { const u = span(hi, a, b); return hi >= 1 || u >= 1 ? 0 : Math.sin(u * Math.PI); };
    if (hi < 1 && p < 1) { c.position.y += wave(0, 0.55) * 1.7; c.rotation.y += smooth(span(hi, 0, 0.62)) * Math.PI * 4; }
    // boxes: the near one is awake
    for (let k = 0; k < 8; k++) { const b = this.boxes[k], near = p < 1 ? 1 - p * 0.4 : clamp(1.3 - Math.abs(p - 1 - k)); b.root.position.x = k * gap; b.root.position.y = p < 1 ? wave(0.3 + k * 0.055, 0.56 + k * 0.055) * 0.34 : 0; b.root.visible = p < 0.98 || Math.abs(p - 1 - k) < (tall ? 1.6 : 0.98); b.move?.(t + k * 1.7, near); b.root.rotation.y = (this.clearRect().w / this.clearRect().h < 1.6 && p < 1 ? -0.62 : -0.34) * (1 - smooth(clamp(p * 1.4))); b.body.scale.set(1, 1, 1); b.body.rotation.z = 0; }
    // camera: the opening looks along the row where there is little width for it
    const fr = this.clearRect(), slim = p < 1 && fr.w / fr.h < 1.6, back = slim ? 1 : clamp(2.62 / (fr.w / fr.h), 1, 1.5);
    const h = smooth(clamp(p)), k = clamp(p - 1, 0, 7), kx = Math.floor(k) * GAP + smooth(span(k - Math.floor(k), 0.06, 0.94)) * GAP, side = Math.sin(k * Math.PI) , lean = Math.cos(k * Math.PI);
    const eye = this.eye.set(lerp(slim ? -8.2 : 3.75 - 8.75 * back, kx + lean * 1.9, h), lerp(slim ? 5.0 : 1.05 + 1.45 * back, 2.35 + Math.abs(side) * 0.5, h), lerp(slim ? 9.2 : 8.7 * back, 10.4 + Math.abs(side) * 2.2, h));
    const look = this.look.set(lerp(slim ? 2.6 : 3.75 + 0.9 * smooth(span(back, 1.25, 1.5)), kx + (tall ? 0.25 : 0.66), h), lerp(slim ? 0.6 : 1.05, 1.42, h), lerp(slim ? -1 : 0, 0, h));
    eye.x += this.sx * 0.5; eye.y += -this.sy * 0.25;
    for (const b of this.boxes) { const l = b.body.userData.lid as Group | undefined; if (l) { const k = ft >= 0 ? smooth(span(ft, 0.05, 0.45)) * (1 - smooth(span(ft, 0.82, 1.05))) : 0; l.position.y = k * 1.7; l.rotation.z = -k * 0.12; } }
    if (ft >= 0) {
      const b = this.boxes[this.fall?.i ?? i], bx = b.root.position.x, sl = b.slot;
      // up, over, edge-on, and in
      const a = smooth(span(ft, 0, 0.5)), d = span(ft, 0.56, 0.8), top = sl.y + 1.0;
      c.position.set(lerp(c.position.x, bx + sl.x, a), lerp(c.position.y, top, a) + Math.sin(a * Math.PI) * 0.35, lerp(1.45, 0, a)); if (d > 0) c.position.y = lerp(top, sl.y - 0.75, d * d);
      c.rotation.y = a * Math.PI * 2; c.rotation.z *= 1 - a; c.visible = d < 1; 
      const kick = span(ft, 0.72, 1.12), w = Math.sin(kick * Math.PI * 3) * (1 - kick) * 0.09; b.body.scale.set(1 + w, 1 - w, 1 + w);
      // the dive ends with the window's back card filling everything
      const q = smooth(span(ft, 0.95, 1.7)), qq = q * q; eye.lerp(new3.set(bx + b.eye.x, b.eye.y, -0.36), qq * 0.4 + q * 0.6); look.lerp(new3.set(bx + b.eye.x, b.eye.y, -3), q);
    } else c.visible = true;
    cam.position.copy(eye); cam.near = 0.02; cam.far = 80; cam.lookAt(look);
    this.sun.position.set(look.x - 5, 10.5, 7.5); this.sun.target.position.set(look.x + 0.4, 0, 0);
    const wide = lerp(16, 8, h); const sc = this.sun.shadow.camera; if (sc.right !== wide) { sc.left = -wide; sc.right = wide; sc.top = 8; sc.bottom = -8; sc.updateProjectionMatrix(); }
  }
}
const new3 = new Vector3();
