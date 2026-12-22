// Orchard. Heavy, glossy fruit that lands on whatever label is on screen. Circle physics on the CPU, each fruit a shaded solid in one pass.
import {
  Scene, OrthographicCamera, Mesh, PlaneGeometry, InstancedBufferGeometry, InstancedBufferAttribute, ShaderMaterial, Vector2, Vector4, DynamicDrawUsage,
} from 'three';
import { ss, clamp01, $, $$, type Art, type Frame, type Geo, type Site, type Tick } from './types.ts';

const N = 26;
/* ------------------------------------------------------------------ the fruit, drawn */
const HEAD = /* glsl */ `
precision highp float;
uniform vec4 uF[${N}];   // x, y, radius, kind
uniform float uAspect;
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
`;
const FRUIT_VERT = /* glsl */ `
attribute vec4 aF;       // x, y, radius, kind
attribute vec4 aR;       // angle, seed, depth, spare
uniform vec4 uView;      // eye x, eye y, scale, aspect
varying vec2 vP; varying vec4 vF; varying vec4 vR; varying vec2 vW;
void main(){
  vP = position.xy * 2. * 1.75;
  vF = aF; vR = aR;
  vec2 c = aF.xy;
  vW = c + vP * aF.z;
  vec2 s = (vW - uView.xy * aR.z * .5) * uView.z;
  gl_Position = vec4(s.x / uView.w, s.y, 0., 1.);
}
`;
const FRUIT_FRAG = /* glsl */ `
${HEAD}
varying vec2 vP; varying vec4 vF; varying vec4 vR; varying vec2 vW;
const vec3 L = vec3(-.48, .70, .53);
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - r; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float gM;   // 0 skin, 1 stem, 2 leaf
vec3 tip(vec3 p){ // each one leans its own way toward the viewer
  p.xy = rot(-vR.x) * p.xy;
  p.yz = rot(.42 + .5 * (fract(vR.y * 7.3) - .4)) * p.yz;
  p.xz = rot(vR.y * 6.28) * p.xz;
  return p;
}
float leaf(vec3 p, vec3 at, float a, float s){
  p -= at; p.xz = rot(a) * p.xz; p /= s;
  p.y -= .22 * sin(clamp(p.x, 0., 1.) * 2.6);
  float w = .30 * sin(3.1416 * pow(clamp(p.x, 0.001, 1.), .72));
  float d = max(abs(p.z) - w, max(-p.x, p.x - 1.));
  p.y += abs(p.z) * -.35;
  return max(d, abs(p.y) - .018) * s * .6;
}
float map(vec3 p){
  vec3 q = tip(p);
  float k = vF.w, d, st = 9., lf = 9.;
  if (k < .5) { // pear
    d = smin(length(q - vec3(0., -.22, 0.)) - .80, length((q - vec3(.03, .52, 0.)) * vec3(1., .86, 1.)) - .42, .55);
    d += .05 * exp(-pow(length(q.xz) / .12, 2.)) * smoothstep(.7, .95, q.y);
    st = min(cap(q, vec3(.03, .88, 0.), vec3(.07, 1.12, .02), .035), cap(q, vec3(.07, 1.12, .02), vec3(.17, 1.3, .05), .042));
    if (vR.y > .45) lf = leaf(q, vec3(.06, 1.05, 0.), 2.4, .72);
  } else if (k < 1.5) { // plum
    d = length(q * vec3(1., .95, 1.)) - .95;
    d += .085 * exp(-pow(q.x / .10, 2.)) * smoothstep(-.4, .7, q.z + q.y * .4);
    d += .16 * exp(-pow(length(q.xz) / .16, 2.)) * step(0., q.y);
    st = cap(q, vec3(0., .82, 0.), vec3(.06, 1.2, .03), .032);
    if (vR.y > .6) lf = leaf(q, vec3(.02, 1.0, 0.), 1.1, .8);
  } else if (k < 2.5) { // lemon
    vec3 e = q.yxz; float ax = abs(e.x);
    float r = .74 * sqrt(max(1. - pow(min(ax / .98, 1.), 2.4), 0.)) + .13 * exp(-pow((ax - .98) / .16, 2.));
    d = (length(e.yz) - r) * .62; d = max(d, ax - 1.16);
    if (vR.y > .55) { st = cap(q, vec3(0., 1.08, 0.), vec3(.03, 1.26, 0.), .04); lf = leaf(q, vec3(0., 1.15, 0.), .6, .95); }
  } else { // tomato
    float a = atan(q.z, q.x);
    float top = smoothstep(.1, .9, abs(q.y));
    float R = .98 + .035 * cos(a * 5.) * top + .02 * cos(a * 3. + 1.) * top;
    d = length(q * vec3(1., 1.22, 1.)) - R;
    d += .22 * exp(-pow(length(q.xz) / .24, 2.)) * step(0., q.y);
    d *= .8;
    // the star of the calyx lies along the shoulder
    float rr = length(q.xz), sec = abs(mod(a + 3.1416, 1.2566) - .6283);
    float wid = .13 * (1. - rr / .62) * smoothstep(0., .12, rr) + .03;
    float yy = q.y - (.70 - .30 * rr * rr + .06 * sin(rr * 9.));
    lf = max(max(rr * (.6283 - sec) * 0. + rr * sin(sec) - wid, rr - .60), abs(yy) - .022) * .55;
    st = cap(q, vec3(0., .62, 0.), vec3(.07, .98, .03), .042);
  }
  gM = 0.;
  if (st < d) { d = st; gM = 1.; }
  if (lf < d) { d = lf; gM = 2.; }
  return d;
}
void main(){
  float z = 1.6, d = 9., md = 9.;
  bool hit = false; vec3 p;
  for (int i = 0; i < 44; i++) {
    p = vec3(vP, z); d = map(p); md = min(md, d);
    if (d < .004) { hit = true; break; }
    z -= d; if (z < -1.5) break;
  }
  float px = fwidth(vP.x) * 1.2;
  if (!hit && md > px) discard;
  if (!hit) p = vec3(vP, 0.);
  float m = gM; map(p); m = hit ? gM : m;
  vec2 e = vec2(1., -1.) * .006;
  vec3 n = normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
  if (n.z < .02) n = normalize(vec3(n.xy, .02));
  vec3 q = tip(p); float k = vF.w, sd = vR.y;
  vec3 skin, deep; float wax = 1., rough = 0.;
  if (k < .5) {
    float bl = smoothstep(.1, .75, vn(q.xy * 1.3 + sd * 9.) * .6 + .4 * (q.x * .5 + .5));
    skin = mix(vec3(.72, .78, .30), vec3(.93, .74, .34), .5 + .5 * sin(q.y * 1.4 + sd * 5.)); skin = mix(skin, vec3(.88, .38, .22), bl * .55 * step(.35, sd));
    skin *= 1. - .22 * smoothstep(.80, .92, vn(q.xy * 34. + q.z * 20.)); deep = vec3(.95, .86, .45); wax = .7;
  } else if (k < 1.5) {
    skin = mix(vec3(.28, .07, .22), vec3(.52, .10, .24), vn(q.xy * 1.6 + sd * 20.)); deep = vec3(.75, .16, .22);
    float bloom = smoothstep(.25, .8, vn(q.xz * 2.4 + sd * 7.) * .7 + .3 * vn(q.xy * 9.)); skin = mix(skin, vec3(.56, .46, .66), bloom * .42); wax = .75; rough = bloom;
  } else if (k < 2.5) {
    skin = mix(vec3(1., .84, .20), vec3(.97, .90, .42), vn(q.xy * 2. + sd)); deep = vec3(1., .92, .45); wax = .8;
    float pit = vn(q.xy * 17. + q.z * 13.) + .5 * vn(q.yz * 31.); n = normalize(n + (vec3(vn(q.xy * 17. + q.z * 13. + 3.), vn(q.yz * 17. + 11.), pit * .5) - .55) * .13);
    skin = mix(skin, vec3(.62, .72, .24), .5 * smoothstep(.8, 1.1, abs(q.y)));
  } else {
    skin = mix(vec3(.94, .22, .14), vec3(.98, .36, .16), vn(q.xz * 1.7 + sd * 11.) * .7); deep = vec3(1., .34, .14);
    skin = mix(skin, vec3(.96, .56, .22), .35 * smoothstep(.45, .8, q.y));
  }
  if (m > .5 && m < 1.5) { skin = vec3(.36, .28, .14); deep = skin; wax = .1; }
  if (m > 1.5) { float v = abs(fract(q.x * 5. + q.z * 5.) - .5); skin = mix(vec3(.12, .48, .23), vec3(.26, .60, .26), v); deep = vec3(.45, .75, .25); wax = .45; }
  // what the neighbours keep out, and the color they send back
  vec3 wp = vec3(vW, p.z * vF.z); float occ = 1.; vec3 spill = vec3(0.); float shd = 1.;
  for (int i = 0; i < ${N}; i++) {
    vec3 c = vec3(uF[i].xy, 0.); float R = uF[i].z;
    vec3 to = c - wp; float dd = length(to);
    if (dd > .75 || length(uF[i].xy - vF.xy) < .001) continue;
    float cs = max(dot(n, to / dd), 0.);
    float f = clamp(R * R / (dd * dd), 0., 1.);
    occ *= 1. - .85 * f * (cs * .75 + .25) * smoothstep(1.5 * R, .95 * R, dd - R * .12);
    float ko = uF[i].w; vec3 kc = ko < .5 ? vec3(.85, .75, .35) : ko < 1.5 ? vec3(.45, .12, .25) : ko < 2.5 ? vec3(1., .85, .3) : vec3(.95, .25, .15);
    spill += kc * f * cs * .22;
    // its shadow
    float b = dot(to, L); if (b > 0.) { float h = length(to - L * b); shd *= mix(1., smoothstep(R * .62, R * 1.15, h), .72); }
  }
  float nl = dot(n, L);
  float wrap = clamp((nl + .42) / 1.42, 0., 1.);
  float dif = mix(wrap * wrap, max(nl, 0.), .35);
  vec3 col = skin * (dif * 1.05 * shd * vec3(1., .985, .95) + vec3(1., .86, .88) * (.34 + .16 * n.y) * occ);
  // light that has been inside the flesh comes out warm around the edge of the shadow
  float sss = smoothstep(.45, -.1, nl) * smoothstep(-.75, -.05, nl);
  col += deep * skin * sss * .42 * mix(.5, 1., shd) * (m > .5 ? .3 : 1.);
  col += skin * spill * occ;
  float fr = pow(1. - clamp(n.z, 0., 1.), 3.2);
  col += mix(vec3(1., .80, .84), skin, .25) * fr * .42 * occ;
  // a tall soft window, and a smaller one behind it
  vec3 r = reflect(vec3(0., 0., -1.), n);
  vec2 w = vec2(dot(r, normalize(vec3(.80, .35, .40))), dot(r, normalize(vec3(-.1, .75, -.62))));
  float win = smoothstep(.27, .15, abs(w.x + .02)) * smoothstep(.31, .17, abs(w.y - .30)) * step(0., dot(r, L));
  col += vec3(1., .99, .97) * win * wax * .72 * mix(.35, 1., shd) * (1. - .5 * rough);
  col += vec3(1.) * pow(max(dot(r, L), 0.), 14.) * .12 * wax * shd;
  col *= mix(.72, 1., occ);
  col = mix(col, 1. - exp(-(col - .75) / .25) * .25, step(.75, col));
  float a = hit ? 1. : 1. - smoothstep(0., px, md);
  gl_FragColor = vec4(col, a);
}
`;
const BACK_FRAG = /* glsl */ `
${HEAD}
uniform vec4 uView;
varying vec2 vUv;
void main(){
  vec2 p = (vUv * 2. - 1.) * vec2(uAspect, 1.) / uView.z;
  vec3 c = vec3(1., .722, .796);
  c *= 1.02 - .05 * length(p - vec2(-.5, .5)) + .015 * vn(p * 3.);
  // soft shadows on the painted wall just behind
  float s = 1., t = 1.;
  for (int i = 0; i < ${N}; i++) {
    float R = uF[i].z; vec2 o = p - uF[i].xy - vec2(.38, -.46) * R;
    s *= 1. - .50 * exp(-pow(length(o) / (R * 1.02), 4.));
    t *= 1. - .22 * exp(-dot(o, o) / (R * R * 2.6));
  }
  c = mix(vec3(.80, .30, .44), c, .35 + .65 * s * t);
  gl_FragColor = vec4(c, 1.);
}
`;

/* ------------------------------------------------------------------ the fruit, falling */
interface Body { x: number; y: number; px: number; py: number; a: number; w: number; r: number; k: number; s: number; m: number }
export interface Seg { ax: number; ay: number; bx: number; by: number }
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

class Box {
  b: Body[] = [];
  segs: Seg[] = [];
  floor = true;
  A = 1.6;
  scale = 1;
  grab = -1; gx = 0; gy = 0;
  private r = rng(4242);
  constructor() {
    const kinds = [3, 0, 2, 1, 3, 2, 0, 1, 3, 1, 2, 0, 1, 3, 0, 2, 1, 3, 2, 1, 0, 3, 1, 2, 3, 0];
    const size = [0.172, 0.112, 0.135, 0.158];
    for (let i = 0; i < N; i++) { const k = kinds[i]; this.b.push({ x: 0, y: 9, px: 0, py: 9, a: 0, w: 0, r: size[k] * (0.9 + this.r() * 0.24), k, s: this.r(), m: 1 }); }
  }
  spawn(o: Body, spread = 1, high = 0): void {
    o.x = (this.r() * 2 - 1) * (this.A - o.r) * spread; o.y = 1.15 + o.r + high + this.r() * 1.7;
    o.px = o.x + (this.r() - 0.5) * 0.012; o.py = o.y + 0.02; o.a = this.r() * 6.28; o.w = (this.r() - 0.5) * 3;
  }
  reset(A: number): void { this.A = A; this.scale = A < 1.2 ? 0.6 : Math.min(1.1, 0.75 + A * 0.18); this.r = rng(4242); this.b.forEach((o, i) => { this.spawn(o, 0.9); if (A < 1.2 && i % 4 === 1) this.sink(o); }); }
  /** on a tall screen some of the fruit starts under the label, so the bottom of the page is not left bare */
  sink(o: Body): void { o.y = -0.62 + this.r() * 0.2; o.py = o.y; o.px = o.x; }
  /** out of a tipping crate at the top right */
  pour(): void { this.b.forEach((o, i) => { o.x = this.A * 0.62 + (this.r() - 0.5) * 0.35; o.y = 1.1 + i * 0.075; o.px = o.x + 0.022 + this.r() * 0.018; o.py = o.y + 0.008; o.w = this.r() * 8 - 2; }); }
  step(dt: number): void {
    const n = 3, h = dt / n, g = -3.4 * h * h, R = this.scale;
    for (let s = 0; s < n; s++) {
      for (const o of this.b) { const vx = (o.x - o.px) * 0.9992, vy = (o.y - o.py) * 0.9992; o.px = o.x; o.py = o.y; o.x += vx; o.y += vy + g; o.a += o.w * h; }
      if (this.grab >= 0) { const o = this.b[this.grab]; const kx = (this.gx - o.x) * 0.22, ky = (this.gy - o.y) * 0.22; o.x += kx; o.y += ky; }
      for (let it = 0; it < 3; it++) {
        for (let i = 0; i < N; i++) {
          const a = this.b[i], ra = a.r * R;
          for (let j = i + 1; j < N; j++) {
            const b = this.b[j], rb = b.r * R, dx = b.x - a.x, dy = b.y - a.y, min = (ra + rb) * 0.965, d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 < 1e-9) continue;
            const d = Math.sqrt(d2), push = (min - d) / d, ma = rb * rb / (ra * ra + rb * rb), mb = 1 - ma;
            const ox = dx * push, oy = dy * push;
            a.x -= ox * ma; a.y -= oy * ma; b.x += ox * mb; b.y += oy * mb;
            // the two skins rub: sliding turns into spin
            const tx = -dy / d, ty = dx / d, rel = ((a.x - a.px) - (b.x - b.px)) * tx + ((a.y - a.py) - (b.y - b.py)) * ty;
            const f = rel * 0.06; a.x -= f * tx; a.y -= f * ty; b.x += f * tx; b.y += f * ty;
            a.w += (rel / h / ra - a.w) * 0.02; b.w += (rel / h / rb - b.w) * 0.02;
          }
          const rest = (nx: number, ny: number, depth: number) => {
            a.x += nx * depth; a.y += ny * depth;
            const vx = a.x - a.px, vy = a.y - a.py, vn = vx * nx + vy * ny, tx = -ny, ty = nx, vt = vx * tx + vy * ty;
            // a little bounce, some grip, and rolling that matches the ground speed
            const bounce = vn < -0.004 ? -vn * 0.28 : 0;
            a.px = a.x - (tx * vt * 0.985 + nx * bounce); a.py = a.y - (ty * vt * 0.985 + ny * bounce);
            a.w += (-vt / h / ra * -1 - a.w) * 0.25;
          };
          for (const q of this.segs) {
            const ex = q.bx - q.ax, ey = q.by - q.ay, l2 = ex * ex + ey * ey;
            const u = clamp01(((a.x - q.ax) * ex + (a.y - q.ay) * ey) / l2), cx = q.ax + ex * u, cy = q.ay + ey * u;
            const dx = a.x - cx, dy = a.y - cy, d = Math.hypot(dx, dy) || 1e-6;
            // labels are one sided: fruit that is already under one keeps falling
            const nx = -ey / Math.sqrt(l2), ny = ex / Math.sqrt(l2), side = dx * nx + dy * ny;
            if (d < ra && side > -ra * 0.35) { if (side >= 0) rest(dx / d, dy / d, ra - d); else rest(nx, ny, ra - side); }
          }
          if (this.floor && a.y < -1 + ra) rest(0, 1, -1 + ra - a.y);
          if (a.x < -this.A + ra) { a.x = -this.A + ra; a.w *= 0.9; }
          if (a.x > this.A - ra) { a.x = this.A - ra; a.w *= 0.9; }
        }
      }
      for (const o of this.b) { const vx = o.x - o.px, vy = o.y - o.py, v = Math.hypot(vx, vy), m = 7 * h; if (v > m) { o.px = o.x - (vx / v) * m; o.py = o.y - (vy / v) * m; } o.w = Math.max(-14, Math.min(14, o.w)); }
    }
  }
  settle(steps = 420): void { for (let i = 0; i < steps; i++) this.step(1 / 60); this.b.forEach((o) => { o.px = o.x; o.py = o.y; o.w *= 0.2; }); }
}
const box = new Box();
const DATA = new Float32Array(N * 4), ROT = new Float32Array(N * 4);

function build(): Geo {
  const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const own: { dispose(): void }[] = [];
  const uF = { value: DATA }, uView = { value: new Vector4(0, 0, 1, 1.6) }, uAspect = { value: 1.6 };
  const quad = new PlaneGeometry(1, 1);
  const bg = new ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }', fragmentShader: BACK_FRAG, uniforms: { uF, uView, uAspect }, depthTest: false, depthWrite: false });
  const back = new Mesh(quad, bg); back.frustumCulled = false; back.renderOrder = 0; scene.add(back);
  const g = new InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.getAttribute('position')); g.setAttribute('uv', quad.getAttribute('uv')); g.instanceCount = N;
  const aF = new InstancedBufferAttribute(new Float32Array(N * 4), 4), aR = new InstancedBufferAttribute(new Float32Array(N * 4), 4);
  aF.setUsage(DynamicDrawUsage); aR.setUsage(DynamicDrawUsage); g.setAttribute('aF', aF); g.setAttribute('aR', aR);
  const fm = new ShaderMaterial({ vertexShader: FRUIT_VERT, fragmentShader: FRUIT_FRAG, uniforms: { uF, uView, uAspect }, transparent: true, depthTest: false, depthWrite: false });
  const fruit = new Mesh(g, fm); fruit.frustumCulled = false; fruit.renderOrder = 1; scene.add(fruit);
  own.push(quad, bg, g, fm);
  return {
    scene, camera,
    set(f: Frame, eye) {
      uAspect.value = f.aspect;
      // stepping back from the window makes everything behind it a little smaller; that is all the depth a wall of fruit needs
      uView.value.set(eye[0], eye[1], 1 / (1 + (eye[2] - 1) * 0.16), f.aspect);
      (aF.array as Float32Array).set(DATA); (aR.array as Float32Array).set(ROT); aF.needsUpdate = true; aR.needsUpdate = true;
    },
    dispose() { own.forEach((o) => o.dispose()); },
  };
}
export const art: Art = { frag: '', state: () => ({}), cost: 1, build };
void Vector2;

const HTML = /* html */ `
<div class="site__scroll" data-scroll>
  <section class="or-s or-1" data-stop="0"><div class="or-l or-arch" style="--t:-4deg"><svg viewBox="0 0 640 430" preserveAspectRatio="none" aria-hidden="true"><path fill="#1E7A3C" d="M0 430V122C0 46 58 0 140 0h360c82 0 140 46 140 122v308z"/><path fill="none" stroke="#FFE08A" stroke-width="5" d="M18 412V126C18 58 68 18 144 18h352c76 0 126 40 126 108v286z"/></svg><h3 class="or-h" tabindex="-1">Picked this <span>morning.</span> <span>Gone by four.</span></h3></div>
    <p class="or-l or-dot" style="--t:9deg"><svg viewBox="0 0 200 200" aria-hidden="true"><path fill="#F0402B" d="M100 0l17 14 21-8 11 19 23 1 4 22 22 9-4 22 18 14-12 19 8 21-19 12-1 23-22 4-9 22-22-4-14 18-19-12-21 8-12-19-23-1-4-22-22-9 4-22L0 118l12-19-8-21 19-12 1-23 22-4 9-22 22 4z"/></svg><span>Roll one my way</span></p></section>
  <section class="or-s or-2" data-stop=".3333"><div class="or-l or-oval" style="--t:5deg"><svg viewBox="0 0 700 400" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="350" cy="200" rx="350" ry="200" fill="#FFE08A"/><ellipse cx="350" cy="200" rx="330" ry="182" fill="none" stroke="#F0402B" stroke-width="6"/></svg><h4 class="or-t">Take the bruised one.</h4></div>
    <p class="or-l or-slip" style="--t:-6deg">That is where the sugar went. Anyone who grows them will tell you.</p></section>
  <section class="or-s or-3" data-stop=".6667"><div class="or-l or-rib" style="--t:-5deg"><svg viewBox="0 0 900 260" preserveAspectRatio="none" aria-hidden="true"><path fill="#A32416" d="M0 60h110v200H0l46-100zM900 60H790v200h110l-46-100z"/><path fill="#F0402B" d="M58 0h784v214H58z"/><path fill="none" stroke="#FFE08A" stroke-width="5" d="M76 16h748v182H76z"/></svg><h4 class="or-t">Bring a bag.</h4></div>
    <p class="or-l or-slip or-slip2" style="--t:4deg">Bring two if the plums are in.</p></section>
  <section class="or-s or-4" data-stop="1"><div class="or-l or-tick" style="--t:3deg"><svg viewBox="0 0 760 360" preserveAspectRatio="none" aria-hidden="true"><path fill="#2A1020" d="M0 0h760v130a50 50 0 000 100v130H0V230a50 50 0 000-100z"/><path fill="none" stroke="#FFB8CB" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round" d="M560 20v320"/></svg><h4 class="or-t">Come back Saturday.</h4><p class="or-stub">Same corner, new fruit.</p></div>
    <a class="or-l or-go" style="--t:-3deg" href="#library/orchard" data-go="0">Tip the crate again</a><p class="or-foot">Sample design by Hudmeta</p></section>
</div>
<svg class="or-crate" viewBox="0 0 440 320" aria-hidden="true"><defs>
  <linearGradient id="orW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0C68A"/><stop offset=".55" stop-color="#DDA65C"/><stop offset="1" stop-color="#B87B38"/></linearGradient>
  <linearGradient id="orP" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D89C50"/><stop offset=".5" stop-color="#C0843C"/><stop offset="1" stop-color="#8E5A26"/></linearGradient>
  <linearGradient id="orI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2010"/><stop offset="1" stop-color="#6A3F1D"/></linearGradient>
  <radialGradient id="orF" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#FF9A6E"/><stop offset=".35" stop-color="#F0402B"/><stop offset="1" stop-color="#A81F14"/></radialGradient></defs>
  <path fill="url(#orI)" d="M8 6h424v306H8z"/>
  <g fill="url(#orW)"><path d="M4 12h432v80H4z"/><path d="M4 114h432v84H4z"/><path d="M4 220h432v84H4z"/></g>
  <g fill="none" stroke="#9C642A" stroke-opacity=".5" stroke-width="1.6"><path d="M40 34c90-9 150 11 230 2s120-6 166 1M4 66c80 8 190-8 270 0s110 6 162-1M4 140c100-8 170 9 250 3s130-7 182 2M4 176c70 9 200-9 290 1s96 4 142-2M4 246c96-9 160 10 246 3s120-7 186 1M4 284c84 7 180-8 266 0s112 5 166-1"/></g>
  <g fill="#FFE3B4" fill-opacity=".55"><path d="M4 12h432v3H4zM4 114h432v3H4zM4 220h432v3H4z"/></g>
  <path fill="url(#orP)" d="M0 0h40v320H0zM400 0h40v320h-40z"/><path fill="#FFE3B4" fill-opacity=".4" d="M0 0h3v320H0zM400 0h3v320h-3z"/>
  <g fill="#4A2C12"><circle cx="20" cy="34" r="4"/><circle cx="20" cy="70" r="4"/><circle cx="20" cy="138" r="4"/><circle cx="20" cy="176" r="4"/><circle cx="20" cy="244" r="4"/><circle cx="20" cy="282" r="4"/><circle cx="420" cy="34" r="4"/><circle cx="420" cy="70" r="4"/><circle cx="420" cy="138" r="4"/><circle cx="420" cy="176" r="4"/><circle cx="420" cy="244" r="4"/><circle cx="420" cy="282" r="4"/></g>
  <path fill="#1E7A3C" d="M100 58h240v204H100z"/><path fill="none" stroke="#FFE08A" stroke-width="5" d="M112 70h216v180H112z"/>
  <path fill="url(#orF)" d="M220 116c44-14 80 14 80 58 0 38-32 62-80 62s-80-24-80-62c0-44 36-72 80-58z"/><path fill="#fff" fill-opacity=".55" d="M170 140c10-10 26-14 34-10-14 4-26 14-32 28-6-4-6-12-2-18z"/><path fill="#8FD06A" d="M220 118c-22 8-40 4-52-10 20-4 34-2 46 4-2-14 0-24 8-32 6 10 8 20 4 32 14-8 30-10 46-4-12 14-30 18-52 10z"/></svg>
<nav class="or-nav" aria-label="Orchard">
  <a class="or-word" style="--t:-4deg" href="#library/orchard" data-go="0">Orchard</a><a style="--t:3deg;--c:#FFE08A;--i:#2A1020" href="#library/orchard" data-go="1">Ripe</a><a style="--t:-3deg;--c:#F0402B;--i:#2A1020" href="#library/orchard" data-go="2">Bag</a><a style="--t:4deg;--c:#2A1020;--i:#FFE08A" href="#library/orchard" data-go="3">Saturday</a>
</nav>`;

/** the top edge of each label as short straight pieces, in fractions of its own box */
const TOPS: Record<string, [number, number][]> = {
  'or-arch': [[0, 0.3], [0.015, 0.19], [0.05, 0.095], [0.115, 0.03], [0.215, 0], [0.785, 0], [0.885, 0.03], [0.95, 0.095], [0.985, 0.19], [1, 0.3]],
  'or-oval': [[0, 0.5], [0.03, 0.33], [0.12, 0.17], [0.26, 0.055], [0.42, 0.007], [0.58, 0.007], [0.74, 0.055], [0.88, 0.17], [0.97, 0.33], [1, 0.5]],
  'or-rib': [[0, 0.24], [0.064, 0.23], [0.066, 0], [0.934, 0], [0.936, 0.23], [1, 0.24]],
  'or-tick': [[0, 0], [1, 0]],
};

export const site: Site = {
  key: 'orchard', name: 'Orchard', html: HTML, arrive: 2.6, lean: 0.03,
  mount(el, still) {
    const scroll = $(el, '[data-scroll]'), crate = $(el, '.or-crate'), nav = $(el, '.or-nav'), links = $$(el, '.or-nav a');
    const labels = $$(el, '.or-s').map((s) => { const n = s.querySelector<HTMLElement>('.or-l')!; const key = Object.keys(TOPS).find((k) => n.classList.contains(k))!; return { n, pts: TOPS[key], sec: s as HTMLElement, t: (parseFloat(n.style.getPropertyValue('--t')) * Math.PI) / 180 }; });
    const words = $$(el, '.or-l');
    let sec = -1, open = 0, A = 0, wasArr = 1, down = false, seen = false;
    // label edges in window units, from layout boxes, so a scaled frame in the room does not matter
    const edges = (i: number, k: Tick): Seg[] => {
      const { n, pts, sec: s, t } = labels[i];
      const w = n.offsetWidth, h = n.offsetHeight, cx = n.offsetLeft + w / 2, cy = s.offsetTop + n.offsetTop + h / 2 - k.y;
      const c = Math.cos(t), sn = Math.sin(t);
      const P = pts.map(([u, v]) => { const x = (u - 0.5) * w, y = (v - 0.5) * h; return [((cx + x * c - y * sn) / k.vw * 2 - 1) * (k.vw / k.vh), 1 - (cy + x * sn + y * c) / k.vh * 2]; });
      return P.slice(1).map((b, j) => ({ ax: P[j][0], ay: P[j][1], bx: b[0], by: b[1] }));
    };
    const at = (e: PointerEvent) => [((e.clientX / el.clientWidth) * 2 - 1) * (el.clientWidth / el.clientHeight), 1 - (e.clientY / el.clientHeight) * 2];
    scroll.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('a,button')) return;
      const [x, y] = at(e); let best = -1, bd = 1e9;
      box.b.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y) / (o.r * box.scale); if (d < 1.35 && d < bd) { bd = d; best = i; } });
      box.grab = best; box.gx = x; box.gy = y; down = best >= 0;
    });
    scroll.addEventListener('pointermove', (e) => { const [x, y] = at(e); if (down) { box.gx = x; box.gy = y; } });
    const up = () => { down = false; box.grab = -1; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    const hold = still || new URLSearchParams(location.search).has('shot');
    return {
      update(k) {
        const a = k.vw / k.vh, i = Math.round(k.p * 3);
        const fresh = !seen || Math.abs(a - A) > 0.02;
        if (fresh) { seen = true; A = a; box.reset(a); sec = i; open = 0; box.floor = true; box.segs = edges(i, k); box.settle(); }
        if (i !== sec) {
          sec = i;
          if (hold) { box.reset(a); box.floor = true; box.segs = edges(i, k); box.settle(); } else open = 0.62;
        }
        // held pictures are worked out from the start each time, so the same moment always looks the same
        if (hold && k.arr !== wasArr) {
          box.reset(a); box.floor = true; box.segs = edges(i, k);
          if (k.arr > 0 && k.arr < 1) { box.pour(); for (let s = 0; s < k.arr * 156; s++) box.step(1 / 60); }
          else { box.settle(); if (k.arr < 0 && k.arr > -1) { box.floor = false; box.segs = []; for (let s = 0; s < (1 + k.arr) * 57; s++) box.step(1 / 60); } }
          wasArr = k.arr;
        }
        // arriving: the pile drops away while the frame is entered, then a crate tips a new one in
        if (k.arr < 0) { open = 0.2; }
        else if (!hold) { if (wasArr < 0 || (wasArr <= 0 && k.arr > 0)) { box.pour(); open = 0; } }
        wasArr = k.arr;
        const cr = k.arr > 0 && k.arr < 0.62 ? 1 : 0;
        crate.style.visibility = cr ? 'visible' : 'hidden';
        if (cr) { const q = ss(0, 0.16, k.arr), out = ss(0.42, 0.6, k.arr); const inn = 1 - ss(0, 0.07, k.arr); crate.style.transform = `translate(${(out * 60).toFixed(1)}%,${(-out * 130 - inn * 115).toFixed(1)}%) rotate(${(-128 * q + 60 * out).toFixed(1)}deg)`; }
        open = Math.max(0, open - k.dt);
        box.floor = open <= 0;
        // nothing can land on a label before the label is there
        box.segs = open > 0 || Math.abs(k.arr) < 0.02 || (k.arr > 0 && k.arr < 0.33) ? [] : edges(sec, k);
        if (!hold) {
          box.step(Math.min(k.dt, 1 / 40));
          if (k.arr >= 0) for (const o of box.b) if (o.y < -1.3 - o.r) box.spawn(o, 0.72);
        } else if (down) { for (let s = 0; s < 4; s++) box.step(1 / 60); }
        box.b.forEach((o, j) => { DATA.set([o.x, o.y, o.r * box.scale, o.k], j * 4); ROT.set([o.a, o.s, 0.5 + 0.5 * o.s, 0], j * 4); });
                // on the way in they come unstuck and fall with the fruit; then a new set is slapped on, solid from the first frame, with a small press past flat
        words.forEach((w, j) => {
          if (still || k.arr >= 1 || k.arr <= -1) { w.style.scale = ''; w.style.translate = ''; w.style.visibility = ''; return; }
          if (k.arr < 0) { const q = ss(0.04 + (j % 3) * 0.05, 0.8, 1 + k.arr); w.style.scale = ''; w.style.translate = `0 ${(q * q * 135).toFixed(1)}vh`; w.style.visibility = q > 0.99 ? 'hidden' : ''; return; }
          const q = clamp01((k.arr - 0.3 - (j % 2) * 0.1) / 0.13);
          w.style.translate = ''; w.style.visibility = q > 0 ? '' : 'hidden';
          w.style.scale = q >= 1 ? '' : (1 + 0.3 * (1 - q) * (1 - q) - 0.05 * Math.sin(Math.PI * q)).toFixed(3);
        });
        const m = still || k.arr >= 1 || k.arr <= -1 ? 1 : k.arr < 0 ? 1 - ss(0.05, 0.4, 1 + k.arr) : ss(0.6, 0.8, k.arr);
        nav.style.transform = m >= 1 ? '' : `translateY(${((1 - m) * 170).toFixed(0)}%)`;
        links.forEach((l, j) => { if (j === sec && j > 0) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
        return {};
      },
    };
  },
};
