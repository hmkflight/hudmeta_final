/** The Long Table's workshop: one palette-indexed material, one batch for every prop, and a bend that curls straight table space into a ring. */
import { BatchedMesh, BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Euler, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Matrix4, MeshDepthMaterial, MeshStandardMaterial, Quaternion, RGBADepthPacking, Shape, SplineCurve, TubeGeometry, Vector2, Vector3, Vector4, CatmullRomCurve3, type Material } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------- paint slots
/** 0-5 are the palette, A and B are chosen per copy, the rest are real-life colours */
export const S = { A: 6, B: 7, enamel: 8, steel: 9, crust: 10, crumb: 11, orange: 12, leaf: 13, soup: 14, tin: 15, paper: 16, carrot: 17, milk: 18, pine: 19, oak: 20, walnut: 21, ink: 22, red: 23, flame: 24, dark: 25, straw: 26, lettuce: 27, wax: 28, label: 29, linen: 30, brass: 31 } as const;
/** surface finishes: 0 plain, 1/2/3 wood with grain along x/y/z, 4 speckled enamel, 5 bread, 6 woven, 7 flame, 8 peel, 9 paper, 10 knit */
const REAL: Record<number, [string, number, number]> = {
  8: ['#fff7e8', 0.16, 0], 9: ['#d9d6d0', 0.22, 0.9], 10: ['#c47a33', 0.75, 0], 11: ['#f3dcae', 0.85, 0], 12: ['#f58a1f', 0.5, 0], 13: ['#3f7d34', 0.6, 0], 14: ['#b8360c', 0.42, 0], 15: ['#cfd2d2', 0.28, 0.85],
  16: ['#c99a62', 0.88, 0], 17: ['#ee7420', 0.6, 0], 18: ['#fffaf0', 0.5, 0], 19: ['#e0ac6a', 0.55, 0], 20: ['#c08347', 0.5, 0], 21: ['#7d4a28', 0.45, 0], 22: ['#2a211c', 0.5, 0], 23: ['#cf2a24', 0.28, 0], 24: ['#ffd25e', 0.6, 0],
  25: ['#4a3325', 0.8, 0], 26: ['#e3bf74', 0.8, 0], 27: ['#9cc653', 0.6, 0], 28: ['#fbeed2', 0.45, 0], 29: ['#fff3d8', 0.6, 0], 30: ['#fffaf0', 0.92, 0], 31: ['#d9a545', 0.28, 0.85],
};
export type Uni = { uPal: { value: Color[] }; uRM: { value: Vector2[] }; uBend: { value: Vector2 }; uFlick: { value: number } };
export function makeUni(): Uni { return { uPal: { value: Array.from({ length: 32 }, () => new Color('#fff')) }, uRM: { value: Array.from({ length: 32 }, () => new Vector2(0.4, 0)) }, uBend: { value: new Vector2(0, 0) }, uFlick: { value: 0 } }; }
export function dye(u: Uni, c: string[]) {
  for (let i = 0; i < 6; i++) { u.uPal.value[i].set(c[i]); u.uRM.value[i].set(0.34, 0); }
  for (const k in REAL) { const [h, r, m] = REAL[k]; u.uPal.value[+k].set(h); u.uRM.value[+k].set(r, m); }
}

// ---------------------------------------------------------------- the bend
/** straight table space (x along, z across) wrapped on a circle of curvature k around x = anchor */
export const BEND = /* glsl */`
uniform vec2 uBend;
vec3 bendAt(vec3 w, out float th){ float u = w.x - uBend.y; th = uBend.x * u; float s, c;
  if (abs(th) < 1e-4) { s = u; c = 0.5 * u * th; } else { s = sin(th) / uBend.x; c = (1. - cos(th)) / uBend.x; }
  return vec3(uBend.y + s + sin(th) * w.z, w.y, -c + cos(th) * w.z); }
`;
const PROJECT = /* glsl */`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
float bTh; mvPosition.xyz = bendAt( mvPosition.xyz, bTh );
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
const WORLD = /* glsl */`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
  vec4 worldPosition = vec4( transformed, 1.0 );
  #ifdef USE_BATCHING
    worldPosition = batchingMatrix * worldPosition;
  #endif
  float bTw; worldPosition.xyz = bendAt( worldPosition.xyz, bTw );
#endif`;
const TURN = /* glsl */`{ float a; vec4 q = vec4( transformedPre, 1. );
  #ifdef USE_BATCHING
    q = batchingMatrix * q;
  #endif
  bendAt( q.xyz, a ); float ca = cos(a), sa = sin(a); transformedNormal = vec3( transformedNormal.x * ca + transformedNormal.z * sa, transformedNormal.y, -transformedNormal.x * sa + transformedNormal.z * ca ); }
transformedNormal = normalMatrix * transformedNormal;`;
type Patch = { vertexShader: string; fragmentShader: string; uniforms: Record<string, unknown> };
/** adds the bend to any standard or depth material; `move` may edit `transformed` first */
export function bendable(s: Patch, u: Uni, pars = '', move = '') {
  s.uniforms.uBend = u.uBend;
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BEND}\n${pars}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n${move}`).replace('#include <project_vertex>', PROJECT).replace('#include <worldpos_vertex>', WORLD);
}
export function depthOf(u: Uni, pars = '', move = '', extra: Record<string, unknown> = {}) {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  m.onBeforeCompile = s => { bendable(s as Patch, u, pars, move); Object.assign(s.uniforms, extra); };
  m.customProgramCacheKey = () => 'table-depth' + move.length; return m;
}
export const TURNED = (chunk: string, pos = 'vec3(position)') => chunk.replace('transformedNormal = normalMatrix * transformedNormal;', TURN.replace('transformedPre', pos));

const NOISE = /* glsl */`
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
`;
export function toyMaterial(u: Uni) {
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 1 });
  m.onBeforeCompile = s => {
    bendable(s as Patch, u, 'attribute vec3 mat; uniform vec3 uPal[32]; uniform vec2 uRM[32]; varying vec3 vPaint; varying vec4 vSurf; varying vec3 vObj;');
    Object.assign(s.uniforms, { uPal: u.uPal, uRM: u.uRM, uFlick: u.uFlick });
    s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `
      vec4 inst = getBatchingColor( getIndirectIndex( gl_DrawID ) ); vColor = vec4(1.);
      int sl = int( mat.x + .5 ); if (sl == 6) sl = int( inst.x + .5 ); else if (sl == 7) sl = int( inst.y + .5 );
      vPaint = uPal[sl] * mat.y * inst.z; vSurf = vec4( uRM[sl], mat.z, inst.w ); vObj = position;`)
      .replace('#include <defaultnormal_vertex>', () => TURNED(DEFNORMAL));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPaint; varying vec4 vSurf; varying vec3 vObj; uniform float uFlick;${NOISE}`)
      .replace('#include <color_fragment>', `
      vec3 pc = vPaint; float rough = vSurf.x, metal = vSurf.y, glow = 0.; int fin = int( vSurf.z + .5 );
      if (fin >= 1 && fin <= 3) { vec3 q = fin == 1 ? vObj : fin == 2 ? vObj.yxz : vObj.zyx; float sd = vSurf.w * 37.;
        float w = vn( vec2( q.x * 2.2 + sd, (q.y + q.z) * 9. + sd ) ); float g = vn( vec2( q.x * 3. + sd, (q.y * 1.3 + q.z) * 62. + w * 7. ) ); float ring = .5 + .5 * sin( ( (q.y + q.z) * 34. + w * 9. + q.x * 1.5 ) * 1.6 + sd );
        pc *= mix( .80, 1.1, g * .55 + ring * .45 ); rough = clamp( rough + ( .5 - g ) * .16, .2, 1. ); }
      else if (fin == 4) { float sp = vn( vObj.xz * 150. + vObj.y * 210. + vSurf.w * 9. ); pc = mix( pc, pc * .35, smoothstep( .90, .95, sp ) * .8 ); }
      else if (fin == 5) { float b = vn( vObj.xz * 26. + vObj.y * 17. ) * .6 + vn( vObj.xz * 90. - vObj.y * 40. ) * .4; pc *= mix( .74, 1.18, b ); }
      else if (fin == 6) { vec2 k = vObj.xz * 95.; float w = sin( k.x + step( 0., sin( k.y * .5 ) ) * 3.1416 ) * .5 + .5; pc *= mix( .68, 1.08, w ); }
      else if (fin == 7) { glow = 1.; }
      else if (fin == 8) { float b = vn( vObj.xy * 150. ) * vn( vObj.zy * 150. + 7. ); pc *= mix( 1.04, .82, smoothstep( .3, .7, b ) ); }
      else if (fin == 9) { float b = vn( vObj.xy * 11. + vObj.z * 13. ); float c = vn( vObj.xy * 160. + vObj.zz * 120. ); pc *= mix( .86, 1.06, b ) * mix( .95, 1.03, c ); }
      else if (fin == 10) { float a = atan( vObj.z, vObj.x ) * 15.; float w = abs( fract( vObj.y * 34. + abs( fract( a ) - .5 ) ) - .5 ) * 2.; pc *= mix( .62, 1.1, w ); }
      diffuseColor.rgb = pc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += pc * glow * ( 1.6 + .25 * uFlick );');
  };
  m.customProgramCacheKey = () => 'table-toy'; return m;
}
const DEFNORMAL = /* glsl */`
vec3 transformedNormal = objectNormal;
#ifdef USE_BATCHING
  mat3 bm = mat3( batchingMatrix );
  transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
  transformedNormal = bm * transformedNormal;
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
  transformedNormal = - transformedNormal;
#endif`;

// ---------------------------------------------------------------- modelling
type V3 = [number, number, number];
export type Opt = { at?: V3; rot?: V3; s?: number | V3; fin?: number; sh?: number | ((x: number, y: number, z: number) => number) };
const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), SC = new Vector3();
/** collects painted parts and welds them to one geometry */
export class Build {
  parts: BufferGeometry[] = [];
  add(g: BufferGeometry, slot: number, o: Opt = {}) {
    if (o.at || o.rot || o.s) { const s = o.s ?? 1; g.applyMatrix4(M.compose(P.set(...(o.at ?? [0, 0, 0])), Q.setFromEuler(E.set(...(o.rot ?? [0, 0, 0]))), typeof s === 'number' ? SC.setScalar(s) : SC.set(...s))); }
    const p = g.getAttribute('position'), n = p.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = slot; a[i * 3 + 1] = typeof o.sh === 'function' ? o.sh(p.getX(i), p.getY(i), p.getZ(i)) : o.sh ?? 1; a[i * 3 + 2] = o.fin ?? 0; }
    g.setAttribute('mat', new BufferAttribute(a, 3)); g.deleteAttribute('uv');
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
    this.parts.push(g); return this;
  }
  done() { const g = mergeGeometries(this.parts)!; this.parts.forEach(p => p.dispose()); return g; }
}
/** while true, every maker below hands out its cheapest form: for copies seen from far away and for shadows */
let lite = false;
export const setLite = (v: boolean) => { lite = v; };
const plainBox = (w: number, h: number, d: number, n: number) => new BoxGeometry(w, h, d, n, 1, 1);
/** a rounded bar: chamfered loft along x that shades like a proper radius but costs 44 triangles; n = extra slices for warping */
export function bar(w: number, h: number, d: number, r = 0.02, n = 1): BufferGeometry {
  if (lite) return plainBox(w, h, d, Math.min(n, 2));
  const y = h / 2, z = d / 2, X = w / 2; r = Math.min(r, y * 0.99, z * 0.99, X * 0.99);
  const pos: number[] = [], nor: number[] = [], ix: number[] = [];
  const ring: [number, number, number, number][] = [[y, -z + r, 1, 0], [y, z - r, 1, 0], [y - r, z, 0, 1], [-y + r, z, 0, 1], [-y, z - r, -1, 0], [-y, -z + r, -1, 0], [-y + r, -z, 0, -1], [y - r, -z, 0, -1]];
  for (let i = 0; i <= n; i++) { const x = -X + r + (w - 2 * r) * i / n; for (const [a, b, c, e] of ring) { pos.push(x, a, b); nor.push(0, c, e); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a = i * 8 + k, b = i * 8 + (k + 1) % 8; ix.push(a, b, b + 8, a, b + 8, a + 8); }
  for (const e of [-1, 1]) {
    const o = pos.length / 3, q = e < 0 ? 0 : n * 8; for (const [a, b] of [[y - r, -z + r], [y - r, z - r], [-y + r, z - r], [-y + r, -z + r]]) { pos.push(X * e, a, b); nor.push(e, 0, 0); }
    const f = (a: number, b: number, c: number) => e > 0 ? ix.push(a, b, c) : ix.push(a, c, b);
    f(o, o + 1, o + 2); f(o, o + 2, o + 3);
    for (let k = 0; k < 4; k++) { const c = o + k, d2 = o + (k + 1) % 4, a = q + k * 2, b = q + k * 2 + 1, nx = q + (k * 2 + 2) % 8; f(a, b, d2); f(a, d2, c); f(b, nx, d2); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  g.setIndex(ix); fixWinding(g); return g;
}
/** turn every triangle to face the way its normals say */
function fixWinding(g: BufferGeometry) {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), ix = g.index!.array as Uint16Array; const a = new Vector3(), b = new Vector3(), c = new Vector3(), m = new Vector3();
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]).sub(a); c.fromBufferAttribute(p, ix[i + 2]).sub(a); b.cross(c);
    m.fromBufferAttribute(n, ix[i]); a.fromBufferAttribute(n, ix[i + 1]); m.add(a); a.fromBufferAttribute(n, ix[i + 2]); m.add(a);
    if (b.dot(m) < 0) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  }
}
/** push a shape through a function and turn its normals along */
export function warp(g: BufferGeometry, f: (v: Vector3) => void) {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), v = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3(), o = new Vector3(), e = 1e-3, m = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); m.fromBufferAttribute(n, i); o.copy(v); f(o); a.copy(v); a.x += e; f(a); a.sub(o); b.copy(v); b.y += e; f(b); b.sub(o); c.copy(v); c.z += e; f(c); c.sub(o);
    const bc = b.clone().cross(c), ca = c.clone().cross(a), ab = a.clone().cross(b);
    p.setXYZ(i, o.x, o.y, o.z); m.set(0, 0, 0).addScaledVector(bc, n.getX(i)).addScaledVector(ca, n.getY(i)).addScaledVector(ab, n.getZ(i)).normalize(); n.setXYZ(i, m.x, m.y, m.z);
  }
  return g;
}
/** turned shape from radius/height pairs */
export const lathe = (pts: [number, number][], seg = 16) => new LatheGeometry(pts.map(p => new Vector2(p[0], p[1])), lite ? Math.min(seg, 13) : seg);
/** the same, with the profile rounded through its points */
export const turned = (pts: [number, number][], seg = 16, n = 26) => new LatheGeometry(lite ? pts.map(p => new Vector2(p[0], p[1])) : new SplineCurve(pts.map(p => new Vector2(p[0], p[1]))).getPoints(n), lite ? Math.min(seg, 6) : seg);
export const cyl = (a: number, b: number, h: number, seg = 10, open = false) => new CylinderGeometry(a, b, h, lite ? Math.min(seg, 5) : seg, 1, open || lite);
export const ball = (r: number, det = 1) => { const d = lite ? Math.min(det, r > 0.09 ? 1 : 0) : det; return new IcosahedronGeometry(r, d).deleteAttribute('uv').setAttribute('normal', new IcosahedronGeometry(1, d).getAttribute('position').clone()) as BufferGeometry; };
export const tube = (pts: V3[], r: number, seg = 10, rad = 6, closed = false) => new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p)), closed), lite ? Math.min(seg, 9) : seg, r, lite ? 3 : rad, closed);
/** a leg from a to b */
export function leg(a: V3, b: V3, r0: number, r1: number, seg = 7) {
  const u = new Vector3(...a), v = new Vector3(...b), d = v.clone().sub(u), g = cyl(r1, r0, d.length(), lite ? 3 : seg, true); g.applyMatrix4(M.compose(u.add(v).multiplyScalar(0.5), Q.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()), SC.setScalar(1))); return g;
}
export function slab(s: Shape, d: number, bevel = 0.012, seg = 1, curve = 6) { if (lite) { bevel = 0; curve = Math.min(curve, 2); } const g = new ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, -(d - bevel * 2) / 2); return g; }

// ---------------------------------------------------------------- the batch
export type Lods = BufferGeometry[]; // best first
type Item = { ids: number[]; r: number };
const COL = new Vector4(), SPH = new Vector3();
/** every prop on the set in one BatchedMesh: `begin`, any number of `add`, `end`. Close copies get the fine model, shadows get the coarse one. */
export class Props {
  mesh!: BatchedMesh; items = new Map<string, Item>(); n = 0; private last = 0; private lo: Int16Array; private hi: Int16Array; private cast: Uint8Array;
  eye = new Vector3(); k = 0; anchor = 0; px = 400; fine = 1;
  constructor(defs: Record<string, Lods>, public max: number, mat: Material, depth: Material) {
    let v = 0, x = 0; for (const l of Object.values(defs)) for (const g of l) { v += g.getAttribute('position').count; x += g.index!.count; }
    const b = this.mesh = new BatchedMesh(max, v, x, mat); b.sortObjects = false; b.frustumCulled = false; b.castShadow = b.receiveShadow = true; b.customDepthMaterial = depth;
    for (const [n, l] of Object.entries(defs)) { l[0].computeBoundingSphere(); const s = l[0].boundingSphere!; this.items.set(n, { ids: l.map(g => b.addGeometry(g)), r: s.radius }); l.forEach(g => g.dispose()); }
    for (let i = 0; i < max; i++) { b.addInstance(0); b.setVisibleAt(i, false); b.setColorAt(i, COL.set(0, 0, 1, 0) as unknown as Color); }
    this.lo = new Int16Array(max); this.hi = new Int16Array(max); this.cast = new Uint8Array(max);
    const before = b.onBeforeShadow, after = b.onAfterShadow;
    b.onBeforeShadow = (...a) => { for (let i = 0; i < this.n; i++) { b.setGeometryIdAt(i, this.lo[i]); if (!this.cast[i]) b.setVisibleAt(i, false); } before.apply(b, a); };
    b.onAfterShadow = (...a) => { after.apply(b, a); for (let i = 0; i < this.n; i++) { b.setGeometryIdAt(i, this.hi[i]); b.setVisibleAt(i, true); } };
  }
  begin(eye: Vector3, k: number, anchor: number, px: number) { this.n = 0; this.eye.copy(eye); this.k = k; this.anchor = anchor; this.px = px; this.mesh.perObjectFrustumCulled = Math.abs(k) < 1e-5; }
  addM(name: string, m: Matrix4, a = 0, b = 1, shade = 1, seed = 0, cast = true) {
    const t = this.items.get(name)!, i = this.n; if (i >= this.max) return; this.n++;
    this.mesh.setMatrixAt(i, m); this.mesh.setColorAt(i, COL.set(a, b, shade, seed) as unknown as Color);
    const e = m.elements; bend(SPH.set(e[12], e[13], e[14]), this.k, this.anchor); const s = Math.hypot(e[4], e[5], e[6]), size = t.r * s / Math.max(0.2, SPH.distanceTo(this.eye)) * this.px;
    if (size < 2.2) { this.n--; return; }
    const L = t.ids.length, w = Math.max(1, t.r / 0.2) ** 0.68 * 26 * this.fine * (name === 'comfy' ? 0.5 : 1), // soft edges show further off
      l = size > w ? 0 : size > w * 0.42 && L > 2 ? 1 : L - 1; this.hi[i] = t.ids[l]; this.lo[i] = t.ids[size > w * 1.7 ? 0 : size > w ? Math.min(1, L - 1) : L - 1]; this.cast[i] = cast && size > 7.5 ? 1 : 0;
    this.mesh.setGeometryIdAt(i, this.hi[i]); this.mesh.setVisibleAt(i, true);
  }
  add(name: string, x: number, y: number, z: number, ry = 0, s: number | V3 = 1, a = 0, b = 1, seed = 0, rx = 0, rz = 0, cast = true) {
    if (typeof s === 'number' ? s < 0.002 : s[1] < 0.002) return;
    this.addM(name, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? SC.setScalar(s) : SC.set(s[0], s[1], s[2])), a, b, 0.94 + 0.1 * ((seed * 7.31) % 1), seed, cast);
  }
  end() { for (let i = this.n; i < this.last; i++) this.mesh.setVisibleAt(i, false); this.last = this.n; }
}
export function bend(v: Vector3, k: number, anchor: number) {
  const u = v.x - anchor, th = k * u, z = v.z; if (Math.abs(th) < 1e-5) return v;
  v.x = anchor + Math.sin(th) / k + Math.sin(th) * z; v.z = -(1 - Math.cos(th)) / k + Math.cos(th) * z; return v;
}
