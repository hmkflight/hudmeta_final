/** Shared modelling bench of The Well and The Weather: hand-shaped parts, all merged into one painted mesh per zone. */
import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ExtrudeGeometry, Euler, IcosahedronGeometry, LatheGeometry, Matrix3, Matrix4, Mesh, MeshDepthMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, RepeatWrapping, RGBADepthPacking, ShaderMaterial, Shape, SRGBColorSpace, Vector2, Vector3, Vector4, type PerspectiveCamera } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, rnd, smooth } from '../core/kit';

/* ---------- noise ---------- */
const h3 = (x: number, y: number, z: number) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
/** smooth value noise, -1..1 */
export function noise(x: number, y: number, z = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const f = (a: number, b: number, c: number) => h3(i + a, j + b, k + c), l = lerp;
  return l(l(l(f(0, 0, 0), f(1, 0, 0), u), l(f(0, 1, 0), f(1, 1, 0), u), v), l(l(f(0, 0, 1), f(1, 0, 1), u), l(f(0, 1, 1), f(1, 1, 1), u), v), w) * 2 - 1;
}
export const fbm = (x: number, y: number, z = 0) => noise(x, y, z) * 0.57 + noise(x * 2.1 + 5, y * 2.1, z) * 0.28 + noise(x * 4.3, y * 4.3 + 9, z) * 0.15;

/* ---------- camera path: smooth through uneven keys ---------- */
export function path(p: number, ks: number[], vs: number[]) {
  const n = ks.length; if (p <= ks[0]) return vs[0]; if (p >= ks[n - 1]) return vs[n - 1];
  let i = 0; while (p > ks[i + 1]) i++;
  const h = ks[i + 1] - ks[i], t = (p - ks[i]) / h, d = (j: number) => (vs[j + 1] - vs[j]) / (ks[j + 1] - ks[j]);
  const m = (j: number) => { if (j === 0 || j === n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * vs[i] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * vs[i + 1] + (t3 - t2) * h * m(i + 1);
}

/* ---------- shapes ---------- */
/** box with a soft chamfer: 44 triangles, shades like a rounded block */
export function cbox(w: number, h: number, d: number, b = 0.03): BufferGeometry {
  b = Math.min(b, w * 0.45, h * 0.45, d * 0.45);
  if (b < 0.004) return pbox(w, h, d);
  const P: number[] = [], N: number[] = [], I: number[] = [], H = [w / 2, h / 2, d / 2], id = (ax: number, s: number[]) => ax * 8 + (s[0] > 0 ? 1 : 0) + (s[1] > 0 ? 2 : 0) + (s[2] > 0 ? 4 : 0);
  for (let ax = 0; ax < 3; ax++) for (let k = 0; k < 8; k++) { const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]; for (let a = 0; a < 3; a++) { P.push(s[a] * (H[a] - (a === ax ? 0 : b))); N.push(a === ax ? s[a] : 0); } }
  const tri = (a: number, c: number, e: number) => { const v = (i: number) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], A = v(a), C = v(c), E = v(e), u = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], q = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], n = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]]; n[0] * (A[0] + C[0] + E[0]) + n[1] * (A[1] + C[1] + E[1]) + n[2] * (A[2] + C[2] + E[2]) > 0 ? I.push(a, c, e) : I.push(a, e, c); };
  const quad = (a: number, c: number, e: number, f: number) => { tri(a, c, e); tri(a, e, f); };
  for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, v = (ax + 2) % 3; for (const s of [-1, 1]) {
    const f = (a: number, c: number) => { const q = [0, 0, 0]; q[ax] = s; q[u] = a; q[v] = c; return id(ax, q); }; quad(f(-1, -1), f(1, -1), f(1, 1), f(-1, 1));
    for (const s2 of [-1, 1]) { const g = (axis: number, c: number) => { const q = [0, 0, 0]; q[ax] = s; q[u] = s2; q[v] = c; return id(axis, q); }; quad(g(ax, -1), g(ax, 1), g(u, 1), g(u, -1)); } } }
  for (let k = 0; k < 8; k++) tri(k, 8 + k, 16 + k);
  return geo(P, N, I);
}
/** plain box without a chamfer, for small parts */
export function pbox(w: number, h: number, d: number): BufferGeometry {
  const P: number[] = [], N: number[] = [], I: number[] = [], H = [w / 2, h / 2, d / 2];
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, o = P.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0], n = [0, 0, 0]; q[ax] = s * H[ax]; q[u] = a * H[u]; q[v] = c * H[v]; n[ax] = s; P.push(...q); N.push(...n); } s > 0 ? I.push(o, o + 1, o + 2, o, o + 2, o + 3) : I.push(o, o + 2, o + 1, o, o + 3, o + 2); }
  return geo(P, N, I);
}
export function geo(P: number[], N: number[] | null, I: number[]) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); if (N) g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); else g.computeVertexNormals(); return g; }
/** round part turned on a lathe; pts = [radius, height] from bottom to top */
export const turn = (pts: number[][], seg = 14) => new LatheGeometry(pts.map(a => new Vector2(a[0], a[1])), seg);
/** round peg, standing on y=0, soft rims */
export const peg = (r0: number, r1: number, h: number, seg = 10, b = 0.02) => { const c = Math.min(b, h * 0.4, r0 * 0.6, Math.max(r1 * 0.6, 0.001)); return turn([[0, 0], [r0 - c, 0], [r0, c], [r1, h - c], [Math.max(0, r1 - c), h], [0, h]], seg); };
/** soft rope, root, pipe or branch */
export function cord(pts: number[][], r: number | ((t: number) => number), n = 12, seg = 5) {
  const c = new CatmullRomCurve3(pts.map(a => new Vector3(a[0], a[1], a[2])), false, 'centripetal'), fr = c.computeFrenetFrames(n), P: number[] = [], N: number[] = [], I: number[] = [], v = new Vector3(), R = typeof r === 'number' ? () => r : r;
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, v); for (let j = 0; j < seg; j++) { const a = j / seg * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), q = R(i / n), b = fr.normals[i], d = fr.binormals[i]; for (const k of ['x', 'y', 'z'] as const) { const m = b[k] * x + d[k] * y; N.push(m); P.push(v[k] + m * q); } } }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); }
  return geo(P, N, I);
}
const ico: Record<number, BufferGeometry> = {};
const sphere = (d: number) => { if (!ico[d]) { const g = new IcosahedronGeometry(1, d); g.deleteAttribute('normal'); g.deleteAttribute('uv'); ico[d] = mergeVertices(g, 1e-4); } return ico[d]; };
/** lumpy ball */
export function blob(r: number | number[], detail = 2, amp = 0.12, seed = 0, freq = 1.4): BufferGeometry {
  const g = sphere(detail).clone(), p = g.attributes.position as BufferAttribute, R = typeof r === 'number' ? [r, r, r] : r;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amp * noise(x * freq + seed * 7.3, y * freq + seed, z * freq + 3); p.setXYZ(i, x * k * R[0], y * k * R[1], z * k * R[2]); }
  g.computeVertexNormals(); return g;
}
/** a worn stone: a ball with a few flat cuts */
export function stone(r: number | number[], seed = 0, detail = 1, cuts = 6): BufferGeometry {
  const g = sphere(detail).clone(), p = g.attributes.position as BufferAttribute, R = typeof r === 'number' ? [r, r, r] : r, v = new Vector3(), c: [Vector3, number][] = [];
  for (let k = 0; k < cuts; k++) c.push([new Vector3(rnd(seed, k) - 0.5, rnd(seed, k + 20) - 0.5, rnd(seed, k + 40) - 0.5).normalize(), 0.62 + rnd(seed, k + 60) * 0.24]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of c) { const e = v.dot(n) - d; if (e > 0) v.addScaledVector(n, -e); } p.setXYZ(i, v.x * R[0], v.y * R[1], v.z * R[2]); }
  g.computeVertexNormals(); return g;
}
/** several balls melted into one sculpted form (clouds, tree crowns); balls = [x,y,z,r] */
export function puff(balls: number[][], detail = 5, k = 0.12, flat = -99): BufferGeometry {
  const g = sphere(detail).clone(), p = g.attributes.position as BufferAttribute, n = new Float32Array(p.count * 3);
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9; for (const [x, y, z, r] of balls) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r); }
  const C = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], R = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2];
  const f = (x: number, y: number, z: number) => { let s = 0; for (const b of balls) s += Math.exp(-(Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]) / k); const d = -k * Math.log(s + 1e-30); return Math.max(d, flat - y); };
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i), T = [C[0] + a * R[0] * 0.62, C[1] + b * R[1] * 0.15, C[2] + c * R[2] * 0.2], S = [C[0] + a * R[0] * 1.35, C[1] + b * R[1] * 1.35, C[2] + c * R[2] * 1.35], L = Math.hypot(S[0] - T[0], S[1] - T[1], S[2] - T[2]), D = [(T[0] - S[0]) / L, (T[1] - S[1]) / L, (T[2] - S[2]) / L];
    let t = 0; for (let q = 0; q < 28; q++) { const d = f(S[0] + D[0] * t, S[1] + D[1] * t, S[2] + D[2] * t); if (d < 0.003 || t > L) break; t += d * 0.9; }
    t = Math.min(t, L); const x = S[0] + D[0] * t, y = S[1] + D[1] * t, z = S[2] + D[2] * t, e = 0.02; p.setXYZ(i, x, y, z);
    const nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(nx, ny, nz) || 1; n[i * 3] = nx / l; n[i * 3 + 1] = ny / l; n[i * 3 + 2] = nz / l;
  }
  g.setAttribute('normal', new BufferAttribute(n, 3)); return g;
}
/** flat outline given thickness, centred on z */
export function plate(pts: number[][], d: number, bevel = 0): BufferGeometry { const s = new Shape(pts.map(a => new Vector2(a[0], a[1]))), g = new ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -(d - bevel * 2) / 2); return g; }
/** a surface from a function of u,v in 0..1 */
export function sheet(nu: number, nv: number, f: (u: number, v: number) => number[], flip = false): BufferGeometry {
  const P: number[] = [], I: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(q[0], q[1], q[2]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  return geo(P, null, I);
}

/* ---------- the material ---------- */
export const GN = 20, LN = 24;
export type Live = { uG: { value: Vector4[] }; uL: { value: number[] }; uWind: { value: number }; uGust: { value: number }; uT: { value: number } };
export const live = (): Live => ({ uG: { value: Array.from({ length: GN }, () => new Vector4(0, 0, 0, 1)) }, uL: { value: new Array(LN).fill(0) }, uWind: { value: 0 }, uGust: { value: 0 }, uT: { value: 0 } });
type Un = Record<string, { value: unknown }>;
/** extra shader text a world can add */
export type Hook = { vh?: string; v?: string; n?: string; fh?: string; cut?: string; col?: string; em?: string; out?: string };
const VH = `attribute vec4 aFx; attribute vec3 aPiv; uniform vec4 uG[${GN}]; uniform float uL[${LN}], uWind, uGust, uT; varying float vGlow, vRough; varying vec3 vW;\n`;
const V = `{ vec4 G = uG[int(aFx.w + 0.5)]; transformed = aPiv + (transformed - aPiv) * G.w + G.xyz; float b = aFx.x; float w = uWind + uGust * sin(uT * 3.1 + position.x * 1.3 + position.z * 0.9) + uGust * 0.5 * sin(uT * 7.3 + position.y * 3.0 + position.x * 2.0); transformed.x += w * b; transformed.y -= abs(w) * b * 0.25; transformed.z += w * b * 0.25; }\n`;
export function uber(u: Un, tex: CanvasTexture | null, k: Hook = {}, rough = 1): { mat: MeshStandardMaterial; depth: MeshDepthMaterial } {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0, map: tex, bumpMap: tex, bumpScale: 1.6 }), depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  const key = JSON.stringify(k);
  const vs = (s: string) => s.replace('#include <common>', '#include <common>\n' + VH + (k.vh ?? '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + V + (k.v ?? '') + 'vGlow = uL[int(aFx.y + 0.5)]; vRough = aFx.z; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = vs(s.vertexShader).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (k.n ?? ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow, vRough; varying vec3 vW;\n' + (k.fh ?? '')).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (k.cut ?? ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (k.col ?? '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vRough;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(diffuseColor.rgb, vec3(1.0, 0.62, 0.22), 0.72) * vGlow;\n' + (k.em ?? '')).replace('#include <opaque_fragment>', (k.out ?? '') + '\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey = () => 'uber' + key;
  depth.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = vs(s.vertexShader); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow, vRough; varying vec3 vW;\n' + (k.fh ?? '')).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (k.cut ?? '')); };
  depth.customProgramCacheKey = () => 'uberd' + key;
  return { mat, depth };
}
/** hand-worked surface: mottled paint with soft brush marks, repeats without a seam */
export function grain(n = 256, even = false): CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!, im = g.createImageData(n, n), wrap = (x: number, y: number, f: number, sx: number) => { const X = x / n * f, Y = y / n * f * sx, i = Math.floor(X), j = Math.floor(Y), u = smooth(X - i), v = smooth(Y - j), q = (a: number, b: number) => h3((i + a) % f, (j + b) % (f * sx), f); return lerp(lerp(q(0, 0), q(1, 0), u), lerp(q(0, 1), q(1, 1), u), v); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = wrap(x, y, 5, 1) * 0.3 + wrap(x, y, 13, 1) * 0.2 + wrap(x, y, 9, even ? 1 : 4) * 0.3 + wrap(x, y, 60, 1) * 0.2, k = (y * n + x) * 4, a = 255 * (0.84 + 0.16 * clamp((v - 0.25) * 2)); im.data[k] = im.data[k + 1] = im.data[k + 2] = a; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t;
}

/* ---------- the bench ---------- */
export type At = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number | number[]; sh?: number; vary?: number; ao?: number; bend?: number | ((v: Vector3, org: Vector3) => number); tone?: (v: Vector3) => number; glow?: number; rough?: number; /** too small to throw a shadow of its own */ nc?: boolean };
export type Table = Record<string, string | Color>;
type Lay = { m: Matrix4; grp: number; piv: Vector3 };
const E = new Euler(), Q = new Quaternion(), S3 = new Vector3(), T3 = new Vector3();
export class Bench {
  P: number[] = []; N: number[] = []; U: number[] = []; F: number[] = []; V: number[] = []; C: number[] = []; H: number[] = []; I: number[] = [];
  names: string[] = []; count = 0;
  warp: ((v: Vector3) => void) | null = null;
  uv = 0.42;
  /** companion mesh for parts that throw no shadow */
  fine: Bench | null = null;
  /** parts smaller than this go to the companion by themselves */
  least = 0.15;
  private st: Lay[] = [{ m: new Matrix4(), grp: 0, piv: new Vector3() }];
  private mat(a: At) { const s = a.s ?? 1; typeof s === 'number' ? S3.setScalar(s) : S3.set(s[0], s[1], s[2]); return new Matrix4().compose(T3.set(a.x ?? 0, a.y ?? 0, a.z ?? 0), Q.setFromEuler(E.set(a.rx ?? 0, a.ry ?? 0, a.rz ?? 0)), S3); }
  /** everything added inside `f` is placed at `a`; `grp` > 0 lets the world scale or move it as one */
  at(a: At & { grp?: number }, f: () => void) { const t = this.st[this.st.length - 1], m = t.m.clone().multiply(this.mat(a)); this.st.push({ m, grp: a.grp ?? t.grp, piv: a.grp !== undefined ? new Vector3().setFromMatrixPosition(m) : t.piv }); f(); this.st.pop(); return this; }
  add(g: BufferGeometry, slot: string, a: At = {}): this { const t = this.st[this.st.length - 1]; let nc = a.nc; const m = this.mat(a); if (this.fine && !nc) { g.computeBoundingBox(); const d = g.boundingBox!.getSize(new Vector3()), k = m.getMaxScaleOnAxis() * t.m.getMaxScaleOnAxis(), q = [d.x * k, d.y * k, d.z * k].sort((x, y) => y - x); nc = q[0] < this.least || q[1] < this.least * 0.3; } (nc && this.fine ? this.fine : this).put(g, slot, a, t, m, this.warp); return this; }
  private put(g: BufferGeometry, slot: string, a: At, t: Lay, loc: Matrix4, warp: Bench['warp']) {
    const M = t.m.clone().multiply(loc), n3 = new Matrix3().getNormalMatrix(M), p = g.attributes.position, n = g.attributes.normal, o = this.P.length / 3, v = new Vector3(), w = new Vector3(), org = new Vector3().setFromMatrixPosition(t.m);
    let c = this.names.indexOf(slot); if (c < 0) c = this.names.push(slot) - 1;
    const id = this.count++, sh = (a.sh ?? 1) * (1 + (rnd(id, 5) - 0.5) * (a.vary ?? 0.07)), ao = a.ao ?? 0.16; let y0 = 1e9, y1 = -1e9;
    const W: number[] = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); W.push(v.x, v.y, v.z); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    for (let i = 0; i < p.count; i++) {
      v.set(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]); w.fromBufferAttribute(n, i).applyMatrix3(n3).normalize();
      const b = a.bend === undefined ? 0 : typeof a.bend === 'number' ? Math.max(0, v.y - org.y) ** 2 * a.bend : a.bend(v, org), q = this.uv, tn = a.tone ? a.tone(v) : 1, ax = Math.abs(w.x), ay = Math.abs(w.y), az = Math.abs(w.z);
      this.H.push(tn * sh * (1 - ao * (1 - smooth(clamp((v.y - y0) / Math.max(0.05, (y1 - y0) * 0.7))))));
      ax > ay && ax > az ? this.U.push(v.z * q, v.y * q) : ay > az ? this.U.push(v.x * q, v.z * q) : this.U.push(v.x * q, v.y * q);
      warp?.(v); this.P.push(v.x, v.y, v.z); this.N.push(w.x, w.y, w.z); this.F.push(b, a.glow ?? 0, a.rough ?? 0.78, t.grp); this.V.push(t.piv.x, t.piv.y, t.piv.z); this.C.push(c);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.I.push(o + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(o + i);
  }
  get tris() { return this.I.length / 3; }
  build(m: { mat: MeshStandardMaterial; depth: MeshDepthMaterial }, extra: Record<string, [number[], number]> = {}): Mesh & { tint: (t: Table) => void } {
    const g = new BufferGeometry(), f = (a: number[], n: number) => new BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('uv', f(this.U, 2)); g.setAttribute('aFx', f(this.F, 4)); g.setAttribute('aPiv', f(this.V, 3)); for (const [k, [a, n]] of Object.entries(extra)) g.setAttribute(k, f(a, n));
    const n = this.P.length / 3, col = new BufferAttribute(new Float32Array(n * 3), 3), C = Uint8Array.from(this.C), H = Float32Array.from(this.H), names = this.names; g.setAttribute('color', col); g.setIndex(n > 65535 ? new BufferAttribute(new Uint32Array(this.I), 1) : new BufferAttribute(new Uint16Array(this.I), 1));
    const me = new Mesh(g, m.mat); me.customDepthMaterial = m.depth; me.castShadow = me.receiveShadow = true;
    const tint = (t: Table) => { const cs = names.map(k => { if (!(k in t)) { console.warn('no colour', k); return new Color('#f0f'); } return new Color(t[k]); }); for (let i = 0; i < n; i++) { const c = cs[C[i]], h = H[i]; col.setXYZ(i, c.r * h, c.g * h, c.b * h); } col.needsUpdate = true; };
    this.P = this.N = this.U = this.F = this.V = this.H = this.I = this.C = [];
    return Object.assign(me, { tint });
  }
}
export const mix = (a: string | Color, b: string | Color, t: number) => new Color(a).lerp(new Color(b), t);

/* ---------- things both towns need ---------- */
export type Win = [face: 'f' | 'b' | 'l' | 'r', x: number, y: number, w?: number, h?: number, style?: 'shut' | 'box' | 'arch' | 'plain'];
export type House = { w: number; d: number; h: number; pitch?: number; roof: 'tile' | 'tin' | 'hip' | 'flat' | 'gambrel' | 'none'; wall: string; trim?: string; top: string; door?: { x: number; slot: string; w?: number; h?: number; face?: 'f' | 'l' | 'r' }; win?: Win[]; chim?: [number, number]; glow?: number; over?: number; low?: boolean; quoin?: boolean; plinth?: string; shut?: string; band?: number; /** both roof slopes are seen */ round?: boolean };
export function facing(b: Bench, face: string, w: number, d: number, f: () => void) { const a = { f: [0, 0, d / 2, 0], b: [0, 0, -d / 2, Math.PI], l: [-w / 2, 0, 0, -Math.PI / 2], r: [w / 2, 0, 0, Math.PI / 2] }[face]!; b.at({ x: a[0], z: a[2], ry: a[3] }, f); }
export function pane(b: Bench, x: number, y: number, w: number, h: number, style: string, trim: string, shut: string, glow: number, low: boolean) {
  const f = Math.min(0.045, w * 0.16), nc = true;
  b.at({ x, y }, () => {
    if (style === 'arch') { const n = low ? 4 : 7, pts: number[][] = [[w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2]; }), [-w / 2, 0]]; b.add(plate(pts.map(q => [q[0] * 1.32, q[1] * 1.08 + (q[1] > 0.01 ? 0.01 : -0.03)]), 0.05), trim, { nc, z: 0.01 }); b.add(plate(pts, 0.03), 'pane', { nc, z: 0.032, glow, rough: 0.2, ao: 0, vary: 0 }); b.add(pbox(0.018, h, 0.02), trim, { nc, y: h / 2, z: 0.05 }); b.add(pbox(w, 0.018, 0.02), trim, { nc, y: h * 0.5, z: 0.05 }); return; }
    b.add(pbox(w, h, 0.02), 'pane', { nc, y: h / 2, z: 0.004, glow, rough: 0.2, ao: 0, vary: 0 });
    b.add(pbox(w + f * 2, f, 0.06), trim, { nc, y: h + f / 2, z: 0.02 }); b.add(cbox(w + f * 3.4, f * 1.1, 0.12, 0.008), trim, { nc, y: -f / 2, z: 0.03 }); for (const s of [-1, 1]) b.add(pbox(f, h, 0.05), trim, { nc, x: s * (w + f) / 2, y: h / 2, z: 0.02 });
    b.add(pbox(0.016, h, 0.03), trim, { nc, y: h / 2, z: 0.014 }); b.add(pbox(w, 0.016, 0.03), trim, { nc, y: h * 0.55, z: 0.014 });
    if (style === 'shut') for (const s of [-1, 1]) b.at({ x: s * (w / 2 + f + w * 0.24), y: h / 2, z: 0.025, ry: s * -0.12 }, () => { b.add(cbox(w * 0.46, h * 1.06, 0.03, 0.006), shut, { nc }); if (!low) for (let i = 0; i < 4; i++) b.add(pbox(w * 0.34, 0.014, 0.014), shut, { nc, y: (i - 1.5) * h * 0.22, z: 0.018, sh: 0.78 }); });
    if (style === 'box') { b.add(cbox(w + f * 2, 0.07, 0.1, 0.01), 'wood', { nc, y: -0.09, z: 0.07 }); for (let i = 0; i < 4; i++) b.add(blob(0.045, 1, 0.3, i + x * 9), i % 2 ? 'leaf' : 'bloom', { nc, x: (i - 1.5) * w * 0.3, y: -0.035, z: 0.08 }); }
  });
}
/** one roof slope with courses of separate tiles; hangs from the ridge at the origin, falls toward +z */
export function slope(b: Bench, w: number, len: number, ang: number, slot: string, low: boolean, kind: 'tile' | 'tin', seed = 0, unseen = false) {
  b.at({ rx: ang }, () => {
    if (unseen) { b.add(pbox(w, 0.055, len), slot, { y: 0.012, z: len / 2, sh: 0.9 }); return; }
    if (kind === 'tin') { const n = Math.round(w * (low ? 9 : 16)); b.add(sheet(n * 2, 1, (u, v) => [(u - 0.5) * w, 0.03 + 0.016 * Math.sin(u * n * Math.PI * 2 / 2), v * len], true), slot, { rough: 0.42, ao: 0 }); b.add(pbox(w, 0.02, len), slot, { y: 0.006, z: len / 2, sh: 0.7 }); b.add(pbox(w * 0.98, 0.03, 0.02), slot, { y: 0.045, z: len * 0.5, sh: 0.85 }); return; }
    b.add(pbox(w, 0.03, len), slot, { z: len / 2, sh: 0.6 }); const rows = Math.max(3, Math.round(len / (low ? 0.25 : 0.155))), cols = Math.max(3, Math.round(w / (low ? 0.34 : 0.18)));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const o = j % 2 ? 0.5 : 0, tw = w / cols, x = (i + o * 0.5 + 0.25 - cols / 2 + 0.12) * tw, r = rnd(i + j * 31, seed); b.add(pbox(tw * 0.94, 0.028, len / rows * 1.25), slot, { x, y: 0.03 + r * 0.01, z: (j + 0.55) * len / rows, rx: -0.13 - 0.05 * r, ry: (r - 0.5) * 0.06, vary: 0.3, ao: 0, nc: true }); }
  });
}
/** a small house standing on the origin, front to +z */
export function house(b: Bench, o: House, seed = 0) {
  const { w, d, h, roof } = o, low = !!o.low, trim = o.trim ?? 'white', over = o.over ?? 0.12, glow = o.glow ?? 0, pt = o.pitch ?? 0.75, rise = d / 2 * pt;
  b.add(cbox(w + 0.08, 0.12, d + 0.08, 0.02), o.plinth ?? 'stone', { y: 0.05 });
  if (roof === 'tile' || roof === 'tin') b.add(plate([[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + rise], [-d / 2, h]], w), o.wall, { ry: -Math.PI / 2, ao: 0.22 }); else b.add(cbox(w, h, d, 0.02), o.wall, { y: h / 2, ao: 0.22 });
  if (o.quoin && !low) for (const sx of [-1, 1]) for (let i = 0; i < Math.floor(h / 0.16); i++) b.add(pbox(i % 2 ? 0.14 : 0.1, 0.12, 0.05), trim, { x: sx * (w / 2 - (i % 2 ? 0.055 : 0.035)), y: 0.17 + i * 0.16, z: d / 2 - 0.004, vary: 0.12, nc: true });
  if (o.band) b.add(cbox(w + 0.05, 0.05, d + 0.05, 0.01), trim, { y: o.band });
  if (roof === 'tile' || roof === 'tin') { const a = Math.atan(pt), len = d / 2 / Math.cos(a) + over; for (const s of [0, 1]) b.at({ y: h + rise + 0.015, ry: s * Math.PI }, () => slope(b, w + over * 1.6, len, a, o.top, low, roof, seed + s, s === 1 && !o.round)); b.add(peg(0.045, 0.045, w + over * 1.6, 6, 0.01), o.top, { x: -(w + over * 1.6) / 2, y: h + rise + 0.035, rz: -Math.PI / 2, sh: 0.85, ao: 0 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(pbox(0.03, 0.07, len), trim, { x: s * (w / 2 + over * 0.78), y: h + rise - Math.sin(a) * len / 2 - 0.015, z: q * Math.cos(a) * len / 2, rx: q * a }); }
  if (roof === 'hip') { const rw = w / 2 + over, rd = d / 2 + over, tw = Math.max(0.02, (w - d) / 2 * 0.9 + 0.05), rows = low ? 4 : 7; for (let j = 0; j < rows; j++) { const f = (k: number) => [lerp(rw, tw, k), lerp(rd, 0.03, k)], A = f(j / rows), B = f((j + 1.15) / rows), y = h + j / rows * d / 2 * pt; b.add(frust(A[0], A[1], B[0], B[1], d / 2 * pt / rows * 1.15, 0.03), o.top, { y, vary: 0.24, ao: 0.3 }); } b.add(peg(0.035, 0.02, 0.12, 6), trim, { x: 0, y: h + d / 2 * pt }); }
  if (roof === 'gambrel') { const p1 = d * 0.36, r1 = d * 0.42, r2 = d * 0.24, prof = [[-d / 2, 0], [d / 2, 0], [p1, r1], [0, r1 + r2], [-p1, r1]]; b.add(plate(prof, w), o.wall, { y: h, ry: -Math.PI / 2 }); for (const s of [0, 1]) { const a1 = Math.atan2(r2, p1), l1 = Math.hypot(r2, p1) + 0.03, a2 = Math.atan2(r1, d / 2 - p1), l2 = Math.hypot(r1, d / 2 - p1) + over * 0.6; b.at({ y: h + r1 + r2 + 0.01, ry: s * Math.PI }, () => slope(b, w + over * 1.4, l1, a1, o.top, low, 'tile', seed, s === 1 && !o.round)); b.at({ y: h, ry: s * Math.PI }, () => b.at({ y: r1 + 0.01, z: p1 }, () => slope(b, w + over * 1.4, l2, a2, o.top, low, 'tile', seed + 4, s === 1 && !o.round))); } }
  if (roof === 'flat') { b.add(cbox(w + 0.1, 0.1, d + 0.1, 0.02), trim, { y: h + 0.02 }); b.add(cbox(w, 0.14, d, 0.02), o.wall, { y: h + 0.09 }); b.add(pbox(w - 0.12, 0.02, d - 0.12), o.top, { y: h + 0.165 }); }
  if (o.chim) { const [cx, cz] = o.chim, cy = h + rise * (1 - Math.abs(cz) / (d / 2)); b.add(cbox(0.15, 0.46, 0.15, 0.015), 'brick', { x: cx, y: cy + 0.1, z: cz }); b.add(cbox(0.2, 0.05, 0.2, 0.012), 'stone', { x: cx, y: cy + 0.33, z: cz }); b.add(peg(0.045, 0.035, 0.1, 7), 'clay', { x: cx, y: cy + 0.35, z: cz }); }
  if (o.door) { const D = o.door, dw = D.w ?? 0.24, dh = D.h ?? 0.48; facing(b, D.face ?? 'f', w, d, () => b.at({ x: D.x }, () => { b.add(pbox(dw + 0.1, dh + 0.05, 0.05), trim, { y: dh / 2 + 0.09 }); b.add(cbox(dw, dh, 0.05, 0.008), D.slot, { y: dh / 2 + 0.08, z: 0.02, rough: 0.4 }); if (!low) for (const q of [0.3, 0.72]) b.add(pbox(dw * 0.62, dh * 0.28, 0.012), D.slot, { y: dh * q + 0.08, z: 0.047, sh: 0.8 }); b.add(peg(0.014, 0.014, 0.02, 5, 0.004), 'brass', { x: dw * 0.36, y: dh * 0.5 + 0.08, z: 0.045, rx: Math.PI / 2, rough: 0.3 }); b.add(cbox(dw + 0.16, 0.06, 0.16, 0.012), o.plinth ?? 'stone', { y: 0.03, z: 0.1 }); })); }
  for (const q of o.win ?? []) facing(b, q[0], w, d, () => pane(b, q[1], q[2], q[3] ?? 0.2, q[4] ?? 0.26, q[5] ?? 'plain', trim, o.shut ?? 'shut', glow, low));
}
/** block that narrows upward, sharp faces, with a lip */
export function frust(x0: number, z0: number, x1: number, z1: number, h: number, lip = 0): BufferGeometry {
  const P: number[] = [], I: number[] = [], q = (a: number[], b: number[], c: number[], d: number[]) => { const o = P.length / 3; P.push(...a, ...b, ...c, ...d); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }, r = (x: number, z: number, y: number) => [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], A = r(x0, z0, 0), L = r(x0, z0, lip), B = r(x1, z1, h);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (lip) q(A[i], A[j], L[j], L[i]); q(L[i], L[j], B[j], B[i]); } q(B[0], B[1], B[2], B[3]); q(A[3], A[2], A[1], A[0]); return geo(P, null, I);
}
/** a sculpted tree on the origin. kind: round, tall (poplar), wide (umbrella), pine */
export function tree(b: Bench, h: number, kind: 'round' | 'tall' | 'wide' | 'pine', seed: number, low: boolean, leaf = 'leaf', flex = 0.05) {
  const r = (k: number) => rnd(seed, k), dt = low ? 2 : 4, tr = h * 0.045 + 0.015;
  if (kind === 'pine') { b.add(peg(tr, tr * 0.6, h * 0.3, 6), 'bark', { bend: flex }); const n = 4; for (let i = 0; i < n; i++) { const k = i / n, R = h * 0.27 * (1 - k * 0.78), y = h * (0.18 + k * 0.6), H = h * 0.36 * (1 - k * 0.25); b.add(turn([[0, 0.02], [R * 0.7, 0], [R, H * 0.1], [R * 0.86, H * 0.24], [R * 0.4, H * 0.66], [0, H]], low ? 7 : 10), leaf, { y, bend: flex, sh: 0.86 + k * 0.24, ry: r(i), rz: (r(i + 4) - 0.5) * 0.08, ao: 0.35 }); } return; }
  const th = kind === 'wide' ? h * 0.62 : kind === 'tall' ? h * 0.2 : h * 0.4, lean = (r(1) - 0.5) * h * 0.12;
  b.add(cord([[0, -0.03, 0], [lean * 0.3, th * 0.5, 0], [lean, th * 1.15, 0]], t => tr * (1.5 - t * 0.8), 4, low ? 5 : 6), 'bark', { bend: flex });
  if (kind !== 'tall') for (const s of [-1, 1]) b.add(cord([[lean * 0.6, th * 0.62, 0], [lean + s * h * 0.12, th * 0.95, h * 0.04 * s], [lean + s * h * 0.2, th * 1.2, h * 0.06 * s]], t => tr * (0.7 - t * 0.35), 3, 4), 'bark', { bend: flex });
  const B: number[][] = [];
  if (kind === 'round') { const R = h * 0.2; B.push([0, 0, 0, R * 1.25]); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + r(2), u = i % 2 ? 0.55 : -0.25; B.push([Math.cos(a) * R * 1.0, u * R + (r(i + 9) - 0.5) * R * 0.4, Math.sin(a) * R * 1.0, R * (0.62 + r(i + 3) * 0.3)]); } B.push([R * 0.1, R * 1.05, 0, R * 0.8]); }
  if (kind === 'tall') { const R = h * 0.11; for (let i = 0; i < 6; i++) B.push([(r(i) - 0.5) * R * 0.7, i * h * 0.125, (r(i + 9) - 0.5) * R * 0.7, R * (1.15 - Math.abs(i - 1.6) * 0.17)]); }
  if (kind === 'wide') { const R = h * 0.15; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + r(2), q = i === 0 ? 0 : 1; B.push([Math.cos(a) * R * 1.7 * q, (r(i + 5) - 0.4) * R * 0.5 + (q ? 0 : R * 0.45), Math.sin(a) * R * 1.35 * q, R * (0.72 + r(i + 7) * 0.3)]); } }
  const y = kind === 'round' ? h * 0.66 : kind === 'tall' ? h * 0.27 : h * 0.8, by = b; let lo = 9; for (const q of B) lo = Math.min(lo, q[1] - q[3]);
  by.at({ x: lean, y: 0 }, () => b.add(puff(B, dt, h * 0.022, kind === 'tall' ? -99 : lo * (kind === 'wide' ? 0.55 : 0.8)), leaf, { y, bend: flex, ao: 0.42, vary: 0.16, rough: 0.9 }));
}
/** washing on a line between two points; `grp` for wind comes from bend */
export function washing(b: Bench, x0: number, z0: number, x1: number, z1: number, h: number, slots: string[], low: boolean, flex = 0.5) {
  const n = slots.length, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), sag = (u: number) => h - Math.sin(u * Math.PI) * L * 0.05;
  for (const [x, z] of [[x0, z0], [x1, z1]]) { b.add(peg(0.025, 0.02, h + 0.06, 6), 'wood', { x, z }); b.add(pbox(0.18, 0.025, 0.03), 'wood', { x, z, y: h - 0.02, ry: ry + 1.57 }); }
  b.at({ x: x0, z: z0, ry }, () => { b.add(cord([0, 0.25, 0.5, 0.75, 1].map(u => [u * L, sag(u), 0]), 0.006, 8, 3), 'rope');
    slots.forEach((s, i) => { const u = (i + 0.5) / n, k = rnd(i, 3), w = L / n * (0.62 + k * 0.24), ht = h * (0.34 + rnd(i, 8) * 0.22), y = sag(u), nu = low ? 4 : 8, nv = low ? 2 : 4, kind = i % 3, top = b;
      const f = (a: number, v: number) => { let wx = w; if (kind === 1) wx = w * (v < 0.35 ? 1 : 0.62); return [(a - 0.5) * wx, -v * ht, Math.sin(a * 7 + i) * 0.018 * (0.4 + v) + v * 0.02]; };
      const q = { x: u * L, y, bend: (p: Vector3, o: Vector3) => Math.max(0, o.y + y - p.y) * flex, vary: 0.05, ao: 0.1, rough: 0.95 }; top.add(sheet(nu, nv, f, true), s, q); top.add(sheet(nu, nv, (a, v) => { const e = f(a, v); e[2] -= 0.008; return e; }), s, { ...q, sh: 0.86 });
      for (const e of [-1, 1]) top.add(pbox(0.014, 0.04, 0.02), 'wood', { x: u * L + e * w * 0.38, y: y + 0.005 }); }); });
}

/** On tall screens the words stand under the picture: the set melts into the page colour before it reaches them. */
export class Veil {
  mesh: Mesh; private m: ShaderMaterial;
  constructor() { this.m = new ShaderMaterial({ uniforms: { c: { value: new Color() }, a: { value: 0 }, b: { value: 0 } }, vertexShader: 'varying float y; void main(){ y = position.y; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform vec3 c; uniform float a, b; varying float y; void main(){ float k = smoothstep(a, b, y); if (k <= 0.0) discard; gl_FragColor = vec4(c, k);\n#include <colorspace_fragment>\n}', transparent: true, depthTest: false, depthWrite: false }); this.mesh = new Mesh(new PlaneGeometry(2, 2), this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 99; }
  frame(cam: PerspectiveCamera, bg: Color, soft = 0.2) { const v = cam.view; this.mesh.visible = !!v && v.height > v.width * 0.95; if (!v || !this.mesh.visible) return; const end = -v.offsetY + v.fullHeight, n = (px: number) => 1 - 2 * px / v.height; this.m.uniforms.c.value.copy(bg); this.m.uniforms.a.value = n(end - v.fullHeight * soft); this.m.uniforms.b.value = n(end + 4); }
}
