// Draws one library site at a time into a texture smaller than the screen, and puts it on the screen cleanly.
// In the room the texture hangs in a frame; inside a site it fills the view; between two sites one is held while the next one opens in it.
import {
  WebGLRenderer, Scene, OrthographicCamera, Camera, Mesh, PlaneGeometry, ShaderMaterial, WebGLRenderTarget, LinearFilter, Vector2, Vector3, Vector4,
  type IUniform, type Texture,
} from 'three';
import { SITE_HEAD, SITE_VERT } from '../sites/glsl';
import type { Art, Frame, Geo, Uni } from '../sites/types';
import { Pace } from '../pace';

type U = Record<string, IUniform>;

/** Upscale: edges smoothed along their own direction first, then sampled with a bicubic so nothing looks like enlarged pixels. */
export const SHARP = /* glsl */ `
vec3 bicubic(sampler2D m, vec2 uv, vec2 res){
  vec2 p = uv * res - .5, f = fract(p); p -= f;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, o12 = w2 / w12;
  vec2 t0 = (p - .5) / res, t3 = (p + 2.5) / res, t12 = (p + .5 + o12) / res;
  vec3 c = texture2D(m, vec2(t12.x, t0.y)).rgb * w12.x * w0.y + texture2D(m, vec2(t0.x, t12.y)).rgb * w0.x * w12.y
    + texture2D(m, vec2(t12.x, t12.y)).rgb * w12.x * w12.y + texture2D(m, vec2(t3.x, t12.y)).rgb * w3.x * w12.y + texture2D(m, vec2(t12.x, t3.y)).rgb * w12.x * w3.y;
  float w = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return max(c / w, 0.);
}
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec3 clean(sampler2D m, vec2 uv, vec2 res){
  vec2 px = 1. / res;
  float nw = lum(texture2D(m, uv + vec2(-1., 1.) * px).rgb), ne = lum(texture2D(m, uv + px).rgb);
  float sw = lum(texture2D(m, uv - px).rgb), se = lum(texture2D(m, uv + vec2(1., -1.) * px).rgb);
  vec3 c = bicubic(m, uv, res);
  float mc = lum(c), lo = min(mc, min(min(nw, ne), min(sw, se))), hi = max(mc, max(max(nw, ne), max(sw, se)));
  if (hi - lo < .055) return c;
  vec2 d = vec2(sw + se - nw - ne, nw + sw - ne - se) * vec2(-1., 1.);
  float r = 1. / (min(abs(d.x), abs(d.y)) + (nw + ne + sw + se) * .03 + .008);
  d = clamp(d * r, -6., 6.) * px;
  vec3 a = .5 * (texture2D(m, uv + d * -.1667).rgb + texture2D(m, uv + d * .1667).rgb);
  vec3 b = a * .5 + .25 * (texture2D(m, uv - d * .5).rgb + texture2D(m, uv + d * .5).rgb);
  float lb = lum(b);
  return lb < lo || lb > hi ? a : b;
}
`;

const PRESENT = /* glsl */ `
precision highp float;
uniform sampler2D tA;
uniform sampler2D tB;
uniform vec2 uResA;
uniform vec2 uResB;
uniform float uHop;     // 0: only A. up to 1: B has opened to the full view
uniform float uGrow;    // size of B's opening, in screens
uniform float uPush;    // how far the camera has moved into A
uniform float uAspect;
uniform vec3 uRim;
varying vec2 vUv;
${SHARP}
void main(){
  vec3 col = vec3(0.);
  vec2 c = vUv - .5;
  vec2 h = vec2(uGrow * .5);
  vec2 d = (abs(c) - h) * vec2(uAspect, 1.);
  float o = max(d.x, d.y);
  if (uHop < .001 || o > 0.) col = clean(tA, .5 + c / (1. + uPush), uResA);
  if (uHop > .001) {
    if (o <= 0.) col = clean(tB, .5 + c / uGrow, uResB);
    else {
      // the frame: a dark lip with one chalk edge, thicker as it comes closer, and the shade it throws on what is behind it
      float w = .016 * (.35 + uGrow * 1.4);
      col *= 1. - .55 * exp(-max(o - w, 0.) * 9.) * smoothstep(0., .15, uHop);
      col = mix(col, vec3(.035, .06, .07), step(o, w));
      col = mix(col, uRim, step(abs(o - w * .5), .0011));
    }
  }
  gl_FragColor = vec4(col, 1.);
}
`;

const TIERS = [0.28e6, 0.55e6, 1.0e6, 1.75e6];   // pixels drawn per frame, before a site's own cost

interface Built { art: Art; mat: ShaderMaterial | null; state: 'cold' | 'warming' | 'ready'; uniforms: U; scene: Scene; camera: Camera; geo: Geo | null }

export class Stage {
  private built: Built[];
  private rts: WebGLRenderTarget[] = [];
  private cur = 0;
  private geo = new PlaneGeometry(2, 2);
  private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private out: ShaderMaterial;
  private outScene = new Scene();
  private w = 2;
  private h = 2;
  private outAspect = 1.6;
  private pace = new Pace();
  tier: number;
  /** which site the live texture holds, and which one the held texture holds */
  live = -1;
  held = -1;
  lock: number | null = null;
  private eye = new Vector3(0, 0, 1);

  constructor(private r: WebGLRenderer, arts: Art[], private phone: boolean, rim: Vector3) {
    this.tier = phone ? 1 : 2;
    this.built = arts.map((art) => ({ art, mat: null, state: 'cold', uniforms: {}, scene: new Scene(), camera: this.cam as Camera, geo: null }));
    this.out = new ShaderMaterial({
      vertexShader: SITE_VERT, fragmentShader: PRESENT, depthTest: false, depthWrite: false,
      uniforms: { tA: { value: null }, tB: { value: null }, uResA: { value: new Vector2(1, 1) }, uResB: { value: new Vector2(1, 1) }, uHop: { value: 0 }, uGrow: { value: 0 }, uPush: { value: 0 }, uAspect: { value: 1 }, uRim: { value: rim } },
    });
    const m = new Mesh(this.geo, this.out); m.frustumCulled = false; this.outScene.add(m);
  }

  get texture(): Texture | null { return this.live >= 0 && this.rts[this.cur] ? this.rts[this.cur].texture : null; }
  get size(): [number, number] { return [this.w, this.h]; }
  ready(i: number): boolean { return this.built[i]?.state === 'ready'; }

  /** Internal size for the current tier. The picture is never drawn above the screen's own resolution. */
  resize(cssW: number, cssH: number, force = false): void {
    this.outAspect = cssW / cssH;
    const cost = this.live >= 0 ? this.built[this.live].art.cost ?? 1 : 1;
    const dpr = Math.min(window.devicePixelRatio || 1, this.phone ? 1.5 : 2);
    const k = Math.min(dpr, Math.sqrt(TIERS[this.tier] / cost / (cssW * cssH)));
    const w = Math.max(8, Math.round(cssW * k)), h = Math.max(8, Math.round(cssH * k));
    if (!force && w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    // the picture being held on the way to another site keeps its own size: resizing it would wipe it
    this.rts.forEach((t, k) => { if (this.held < 0 || k === this.cur) t.setSize(w, h); });
  }

  private target(k: number): WebGLRenderTarget {
    while (this.rts.length <= k) {
      const rt = new WebGLRenderTarget(this.w, this.h, { depthBuffer: true });
      rt.texture.minFilter = LinearFilter; rt.texture.magFilter = LinearFilter; rt.texture.generateMipmaps = false;
      this.rts.push(rt);
    }
    const t = this.rts[k];
    if ((this.held < 0 || k === this.cur) && (t.width !== this.w || t.height !== this.h)) t.setSize(this.w, this.h);
    return t;
  }

  private async compile(scene: Scene, camera: Camera): Promise<void> {
    if (!this.r.extensions.has('KHR_parallel_shader_compile')) { this.r.compile(scene, camera); return; }
    try { await this.r.compileAsync(scene, camera); } catch { /* compiled on first draw instead */ }
  }

  /** Compile ahead of use. Called when a frame takes focus in the room, so walking in never waits for a shader. */
  async warm(i: number): Promise<void> {
    const b = this.built[i];
    if (!b || b.state !== 'cold') return;
    b.state = 'warming';
    if (b.art.build) {
      const g = b.geo = b.art.build();
      b.scene = g.scene; b.camera = g.camera;
      g.set({ p: 0, arr: 1, t: 0, aspect: 1.6, ptr: [0, 0], still: true, extra: {} }, [0, 0, 1], 64, 40);
      await this.compile(g.scene, g.camera);
      if ((b.state as string) === 'warming') b.state = 'ready';
      return;
    }
    b.uniforms = {
      uRes: { value: new Vector2(1, 1) }, uAspect: { value: 1.6 }, uT: { value: 0 }, uArr: { value: 1 }, uEye: { value: this.eye }, uSteps: { value: 1 },
      uCam: { value: new Vector3() }, uTgt: { value: new Vector3(0, 0, -1) }, uLens: { value: new Vector3(2, 10, 0) }, uShift: { value: new Vector2() },
    };
    this.apply(b, b.art.state({ p: 0, arr: 1, t: 0, aspect: 1.6, ptr: [0, 0], still: true, extra: {} }));
    b.mat = new ShaderMaterial({ vertexShader: SITE_VERT, fragmentShader: SITE_HEAD + b.art.frag, uniforms: b.uniforms, depthTest: false, depthWrite: false });
    const q = new Mesh(this.geo, b.mat); q.frustumCulled = false; b.scene.add(q);
    await this.compile(b.scene, b.camera);
    if ((b.state as string) === 'warming') b.state = 'ready';
  }

  private apply(b: Built, vals: Record<string, Uni>): void {
    for (const [k, v] of Object.entries(vals)) {
      const u = b.uniforms[k];
      if (typeof v === 'number') { if (u) u.value = v; else b.uniforms[k] = { value: v }; }
      else if ('stride' in v) { if (u) (u.value as Float32Array).set(v.data); else b.uniforms[k] = { value: new Float32Array(v.data) }; }
      else if (u) (u.value as Vector3).fromArray(v);
      else b.uniforms[k] = { value: v.length === 2 ? new Vector2(...(v as [number, number])) : v.length === 3 ? new Vector3(...(v as [number, number, number])) : new Vector4(...(v as [number, number, number, number])) };
    }
  }

  /** One frame of one site into the live texture. */
  draw(i: number, f: Frame, eye: [number, number, number], rawMs: number): boolean {
    const b = this.built[i];
    if (!b || b.state !== 'ready') return false;
    if (this.live !== i) { this.live = i; this.resize(innerWidth, this.cssH(), true); }
    const t = this.lock ?? this.pace.step(rawMs, this.tier, this.phone ? 2 : 3);
    if (t !== this.tier) { this.tier = t; this.resize(innerWidth, this.cssH()); }
    if (b.geo) {
      b.geo.set(f, eye, this.w, this.h);
      b.geo.before?.(this.r);
      this.r.setRenderTarget(this.target(this.cur));
      this.r.clear();
      this.r.render(b.scene, b.camera);
      this.r.setRenderTarget(null);
      return true;
    }
    this.eye.set(...eye);
    this.apply(b, b.art.state(f));
    const u = b.uniforms;
    (u.uRes.value as Vector2).set(this.w, this.h);
    u.uAspect.value = f.aspect; u.uT.value = f.t; u.uArr.value = f.arr;
    u.uSteps.value = [0.5, 0.7, 0.85, 1][this.tier];
    this.r.setRenderTarget(this.target(this.cur));
    this.r.render(b.scene, b.camera);
    this.r.setRenderTarget(null);
    return true;
  }
  private cssH(): number { return innerWidth / this.outAspect; }

  /** Keep what is on screen as a held picture and start drawing the next site into the other texture. */
  hold(): void { this.held = this.live; this.cur = 1 - this.cur; this.live = -1; }
  release(): void { this.held = -1; }

  /** Straight to the canvas. hop: how far the next site has opened inside the held one. */
  present(hop: number, grow: number, push: number, nextTex: Texture | null, nextRes: [number, number]): void {
    const u = this.out.uniforms;
    const held = hop > 0 && this.held >= 0;
    const a = held ? this.target(1 - this.cur) : this.target(this.cur);
    u.tA.value = a.texture; (u.uResA.value as Vector2).set(a.width, a.height);
    u.tB.value = held ? (this.texture ?? nextTex) : null;
    (u.uResB.value as Vector2).set(...(this.texture ? this.size : nextRes));
    u.uHop.value = held ? hop : 0; u.uGrow.value = grow; u.uPush.value = push;
    u.uAspect.value = this.outAspect;
    this.r.setRenderTarget(null);
    this.r.render(this.outScene, this.cam);
  }

  /** Leaving the library: the textures go, the compiled programs stay for next time. */
  park(): void { this.rts.forEach((t) => t.dispose()); this.rts.length = 0; this.live = -1; this.held = -1; this.cur = 0; }
  /** after a context restore every program and texture is made again on demand */
  reset(): void { this.park(); this.built.forEach((b) => { b.mat?.dispose(); b.mat = null; b.state = 'cold'; b.geo?.dispose(); if (b.geo) { b.geo = null; b.scene = new Scene(); b.camera = this.cam; } else b.scene.clear(); }); }
  dispose(): void { this.reset(); this.out.dispose(); this.geo.dispose(); }
}
