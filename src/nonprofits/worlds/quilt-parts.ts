/** Small modelling helpers for the quilt and strings worlds: merged, palette-aware props and swept forms. */
import { BufferAttribute, BufferGeometry, Color, Euler, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from 'three';
import type { Palette } from '../core/types';

/** palette slot, or a fixed colour, or 'ebony' (the darkest slot, darker), or [slot, shade] where shade <1 darkens and >1 mixes to white */
export type Key = number | string | [number | string, number];
const WHITE = new Color('#fff'), NIGHT = new Color('#120608');
export function tone(p: Palette, k: Key, out = new Color()): Color {
  const [a, sh] = Array.isArray(k) ? k : [k, 1] as const;
  if (a === 'ebony') { let d = p.c[0], m = 9; for (const c of p.c) { const l = out.set(c).r * .3 + out.g * .59 + out.b * .11; if (l < m) { m = l; d = c; } } out.set(d).lerp(NIGHT, .45); }
  else out.set(typeof a === 'number' ? p.c[a] : a);
  if (sh < 1) out.multiplyScalar(sh); else if (sh > 1) out.lerp(WHITE, sh - 1);
  return out;
}
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1) =>
  new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), typeof s === 'number' ? new Vector3(s, s, s) : new Vector3(...s));

/** many shapes, one draw call, repaintable */
export class Pile {
  private parts: { g: BufferGeometry; k: Key }[] = [];
  private runs: { from: number; to: number; k: Key }[] = [];
  geo = new BufferGeometry();
  add(g: BufferGeometry, k: Key, m?: Matrix4) {
    const h = g.index ? g.toNonIndexed() : g.clone(); if (h.index) h.setIndex(null);
    if (!h.attributes.normal) h.computeVertexNormals();
    if (m) h.applyMatrix4(m); this.parts.push({ g: h, k }); return this;
  }
  done(p: Palette) {
    let n = 0; for (const a of this.parts) n += a.g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
    for (const { g, k } of this.parts) {
      pos.set(g.attributes.position.array as Float32Array, o * 3); nor.set(g.attributes.normal.array as Float32Array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array as Float32Array, o * 2);
      const c = g.attributes.position.count; this.runs.push({ from: o, to: o + c, k }); o += c; g.dispose();
    }
    this.parts = [];
    this.geo.setAttribute('position', new BufferAttribute(pos, 3)); this.geo.setAttribute('normal', new BufferAttribute(nor, 3)); this.geo.setAttribute('uv', new BufferAttribute(uv, 2));
    this.geo.setAttribute('color', new BufferAttribute(new Float32Array(n * 3), 3)); this.repaint(p); this.geo.computeBoundingSphere(); return this.geo;
  }
  repaint(p: Palette) {
    const a = this.geo.attributes.color as BufferAttribute, c = new Color();
    for (const r of this.runs) { tone(p, r.k, c); for (let i = r.from; i < r.to; i++) a.setXYZ(i, c.r, c.g, c.b); }
    a.needsUpdate = true;
  }
}

/** a closed superellipse cross-section carried along a path. `up` steadies the frame. `side` fixes the first axis instead, for paths that turn over. a = half size along side, b = half size along the other axis */
export function carry(path: (t: number, out: Vector3) => void, a: (t: number) => number, b: (t: number) => number, seg: number, ring: number, up: Vector3, pow = 1, caps = true, side?: Vector3): BufferGeometry {
  const P = new Vector3(), Q = new Vector3(), T = new Vector3(), S = new Vector3(), N = new Vector3();
  const pos: number[] = [], uv: number[] = [], ix: number[] = [], w = ring + 1;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; path(Math.max(0, t - 1e-3), P); path(Math.min(1, t + 1e-3), Q); T.subVectors(Q, P).normalize(); path(t, P);
    if (side) S.copy(side); else S.crossVectors(T, up).normalize(); N.crossVectors(S, T).normalize();
    const ha = a(t), hb = b(t);
    for (let j = 0; j <= ring; j++) {
      const u = j / ring * Math.PI * 2, c = Math.cos(u), s = Math.sin(u), x = Math.sign(c) * Math.abs(c) ** pow * ha, y = Math.sign(s) * Math.abs(s) ** pow * hb;
      pos.push(P.x + S.x * x + N.x * y, P.y + S.y * x + N.y * y, P.z + S.z * x + N.z * y); uv.push(j / ring, t);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const k = i * w + j; ix.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
  if (caps) for (const e of [0, seg]) {
    path(e / seg, P); const c = pos.length / 3, b0 = e * w; pos.push(P.x, P.y, P.z); uv.push(.5, e / seg);
    const f = pos.length / 3; for (let j = 0; j < ring; j++) { pos.push(pos[(b0 + j) * 3], pos[(b0 + j) * 3 + 1], pos[(b0 + j) * 3 + 2]); uv.push(.5, e / seg); }
    for (let j = 0; j < ring; j++) { const q = f + j, r = f + (j + 1) % ring; e ? ix.push(c, q, r) : ix.push(c, r, q); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  // weld the seam of the ring so no line shows
  const n = g.attributes.normal; for (let i = 0; i <= seg; i++) { const k = i * w, l = k + ring; N.set(n.getX(k) + n.getX(l), n.getY(k) + n.getY(l), n.getZ(k) + n.getZ(l)).normalize(); n.setXYZ(k, N.x, N.y, N.z); n.setXYZ(l, N.x, N.y, N.z); }
  return g;
}
/** smooth path through keys spaced evenly over 0..n-1, no allocation */
export function flow(keys: number[][], p: number, out: Vector3) {
  const n = keys.length - 1, q = Math.min(Math.max(p, 0), n), i = Math.min(n - 1, Math.floor(q)), f = q - i;
  const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(n, i + 2)], f2 = f * f, f3 = f2 * f;
  const h = (k: number) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f3);
  return out.set(h(0), h(1), h(2));
}
