/** Everything that needs three.js. Loaded after the words are on screen. */
import type { Mesh, MeshStandardMaterial } from 'three';
import { Engine, low, reduced, type Rect, type View } from './core/engine';
import { heroWall, Shelf } from './shelf/shelf';
import { defs } from './worlds/defs';
import type { Def, State, World } from './core/types';
import type { Choice } from './ui/world';
export { heroWall };
export class Stage {
  e: Engine; shelf: Shelf; world: World | null = null; def: Def | null = null;
  s: State = { p: 0, acts: 0, since: 99, t: 0, px: 0, py: 0 };
  tx = 0; ty = 0; goal = 0; clearShelf: () => Rect = () => ({ x: 0, y: 0, w: 1, h: 1 }); clearWorld: (p: number) => Rect = () => ({ x: 0, y: 0, w: 1, h: 1 });
  private run = 0; private dusk = false; onsky: (light: boolean) => void = () => {};
  /** new reflections after the graphics card came back */
  relight() { this.shelf.scene.environment = this.e.env; if (this.world) this.world.scene.environment = this.e.env; }
  private constructor(canvas: HTMLCanvasElement) { this.e = new Engine(canvas); this.shelf = new Shelf(this.e, () => this.clearShelf()); this.shelf.still = reduced.matches; }
  /** Built in small steps with a frame between them: in Hudmeta's library this page shares its thread with a doorway that is opening. */
  static async make(canvas: HTMLCanvasElement, clear: () => Rect) {
    const breath = () => new Promise<void>(r => { const t = setTimeout(r, 60); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); });
    const s = new Stage(canvas), r = s.e.renderer; s.clearShelf = clear; await breath();
    for (const d of defs) { s.shelf.add(d).root.traverse(o => { const m = (o as Mesh).material; for (const k of Array.isArray(m) ? m : m ? [m] : []) { const t = (k as MeshStandardMaterial).map; if (t) r.initTexture(t); } }); await breath(); }
    s.e.aim(s.shelf); s.shelf.pose(0, 0, -1);
    try { await Promise.race([r.compileAsync(s.shelf.scene, s.shelf.camera), new Promise(f => setTimeout(f, 4000))]); } catch { /* drawn on demand instead */ }
    s.e.view = s.shelf; return s;
  }
  home() { this.run++; this.world?.dispose(); this.world = null; this.def = null; this.dusk = false; this.onsky(false); this.shelf.cancel(); this.e.view = this.shelf; this.e.wake(); }
  /** build a world; the old picture stays up until it is ready */
  async open(d: Def, c: Choice) {
    const my = ++this.run; this.world?.dispose(); this.world = null; this.e.renderer.shadowMap.autoUpdate = true; this.e.blank(d.palettes[c.pal].bg);
    const m = await d.load(); if (my !== this.run) return false;
    const w = m.make({ renderer: this.e.renderer, env: this.e.env, low, reduced: reduced.matches, palette: d.palettes[c.pal], cause: c.cause });
    this.world = w; this.def = d; this.dusk = false; this.onsky(false); Object.assign(this.s, { p: 0, acts: 0, since: 99, t: 0 }); this.goal = 0;
    const s = this.s, view: View = { scene: w.scene, camera: w.camera, fov: w.fov, clear: () => this.clearWorld(s.p), tick: (_n, dt) => {
      const still = reduced.matches; if (still) { s.p = Math.round(this.goal); s.t = 0; s.since = 99; s.px = s.py = 0; }
      else { const k = 1 - Math.exp(-dt * 9); s.p += (this.goal - s.p) * k; if (Math.abs(this.goal - s.p) < 0.0006) s.p = this.goal; s.t += dt; s.since += dt; s.px += (this.tx - s.px) * k; s.py += (this.ty - s.py) * k; }
      this.e.aim(view); w.frame(s); if (!!w.sky?.light !== this.dusk) { this.dusk = !!w.sky?.light; this.onsky(this.dusk); }
      return !still && (s.p !== this.goal || s.since < 4 || Math.abs(this.tx - s.px) + Math.abs(this.ty - s.py) > 0.004 || (!this.asleep && w.alive(s)));
    } };
    this.e.view = view;
    // compile off to the side so the first scroll does not stall
    this.e.aim(view); w.frame(s); try { await this.e.renderer.compileAsync(w.scene, w.camera); } catch { /* drawn on demand instead */ }
    if (my !== this.run) return false; this.e.wake(); return true;
  }
  /** nothing moves by itself: paused by the reader, or covered by the page */
  asleep = false;
  act() { this.s.acts++; this.s.since = 0; this.e.wake(); }
  touch(x: number, y: number, drag: boolean) { this.e.aim(this.e.view!); if (!this.world?.touch?.(x, y, drag)) return false; this.act(); return true; }
}
