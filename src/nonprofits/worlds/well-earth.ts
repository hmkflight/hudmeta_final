/** The slice itself: layered banks, fitted rock, the shaft and the cavern. One set of outline functions is shared by geometry and shaders. */
import { ExtrudeGeometry, Path, Shape, Vector4, type BufferGeometry } from 'three';
import { clamp, lerp, rnd, smooth, span } from '../core/kit';
import { Bench, cbox, cord, fbm, geo, noise, path, peg, sheet, stone } from './well-kit';

export const DEEP = 4.8, FOOT = -11, ROCK = -5.75, XL = -3.3, XR = 4.5, AX = -0.3;
export type Form = { L: (y: number) => number; R: (y: number) => number; dome: (x: number) => number; cav: [number, number, number, number]; rooms: Vector4[] };
const ys = (a: number[][]) => { const s = [...a].sort((p, q) => p[0] - q[0]), k = s.map(q => q[0]), v = s.map(q => q[1]); return (y: number) => path(y, k, v); };
export const forms: Form[] = [
  { L: y => XL + 0.05 * noise(y * 0.7, 3), R: y => XR + 0.08 * noise(y * 0.6, 8), dome: x => 0.10 * noise(x * 0.5, 2) - 0.02 * x * x * 0.3, cav: [0.45, -8.95, 3.05, 1.55], rooms: [new Vector4(-2.05, -0.92, 0.40, 0.27)] },
  { L: ys([[0, -2.75], [-1.9, -3.05], [-2.55, -3.3], [-2.95, -2.98], [-3.4, -3.5], [-3.86, -4.22], [-4.06, -4.1], [-4.18, -3.3], [-4.42, -3.52], [-4.6, -3.14], [-4.78, -3.48], [-5.04, -3.02], [-5.35, -3.36], [-5.62, -3.24], [-5.9, -2.5], [-6.2, -1.85], [-6.75, -1.72], [-7.25, -2.2], [-7.7, -3.05], [-8.5, -3.8], [-9.8, -4.0], [-11, -4.05]]), R: ys([[0, 3.7], [-1.6, 4.3], [-2.8, 4.62], [-4.0, 4.4], [-5.1, 3.55], [-6.0, 2.75], [-6.7, 2.62], [-7.25, 3.1], [-7.9, 4.1], [-9, 4.75], [-11, 4.9]]), dome: x => 3.0 * (Math.sqrt(Math.max(0, 1 - ((x - 0.55) / 4.02) ** 2)) - 1), cav: [0.4, -9.05, 2.95, 1.42], rooms: [new Vector4(-1.75, -2.1, 0.56, 0.45), new Vector4(2.05, -2.4, 0.80, 0.56), new Vector4(-1.75, -4.0, 0.62, 0.52), new Vector4(2.0, -4.3, 0.62, 0.50)] },
  { L: y => XL + 0.05 * noise(y * 0.7, 13), R: y => XR + 0.08 * noise(y * 0.6, 18), dome: x => 0.06 * noise(x * 0.5, 7), cav: [0.45, -8.95, 3.05, 1.55], rooms: [new Vector4(2.45, -2.45, 0.95, 0.52)] },
];
/** <0 inside the cavern mouth */
export const inCav = (c: number[], x: number, y: number) => { const a = (x - c[0]) / c[2], b = (y - c[1]) / c[3], t = Math.atan2(b, a); return Math.pow(Math.abs(a) ** 2.5 + Math.abs(b) ** 2.5, 0.4) - (1 + 0.045 * Math.sin(t * 3 + 1) + 0.035 * Math.sin(t * 5 + 2) + 0.02 * Math.sin(t * 9)); };
export const cavR = (c: number[], t: number) => { const a = Math.cos(t), b = Math.sin(t); /* t is the angle in unit space */ const k = 1 + 0.045 * Math.sin(t * 3 + 1) + 0.035 * Math.sin(t * 5 + 2) + 0.02 * Math.sin(t * 9), r = k / Math.pow(Math.abs(a) ** 2.5 + Math.abs(b) ** 2.5, 0.4); return [c[0] + a * r * c[2], c[1] + b * r * c[3]]; };
export const holeW = (y: number) => 0.52 + 0.02 * Math.sin(y * 7) + 0.014 * Math.sin(y * 13);
export const CAVE = `uniform vec4 uCav, uRm[4]; uniform float uBit;
float cave(vec2 p){ vec2 q=(p-uCav.xy)/uCav.zw; float t=atan(q.y,q.x); return pow(pow(abs(q.x),2.5)+pow(abs(q.y),2.5),.4)-(1.+.045*sin(t*3.+1.)+.035*sin(t*5.+2.)+.02*sin(t*9.)); }\n`;
export const CUT = `if (vW.z > -0.9) { if (cave(vW.xy) < 0.0) discard; if (vW.y > uBit && abs(vW.x) < 0.495 + 0.02 * sin(vW.y * 7.0) + 0.014 * sin(vW.y * 13.0)) discard;
 for (int i = 0; i < 4; i++) { vec2 q = abs(vW.xy - uRm[i].xy), h = uRm[i].zw; float r = min(h.x, h.y) * 0.98; if (vW.y < uRm[i].y) r *= 0.45; q = max(q - h + r, 0.0); if (h.x > 0.0 && length(q) < r) discard; } }\n`;

export type Bank = { slot: string; bot: number; und: number; out: number; kind: 'crumb' | 'smooth' | 'grit' | 'lump' | 'turf'; rows: number; fade: number };
/** maps a point of the straight block to the real outline */
export const warpX = (f: Form, x: number, y: number) => x < -0.8 ? lerp(-0.8, f.L(y), (x + 0.8) / (XL + 0.8)) : x > 0.8 ? lerp(0.8, f.R(y), (x - 0.8) / (XR - 0.8)) : x;
const RC = 0.16;
/** column list around left side, front, right side: [x, z, nx, nz, s] */
function ring(dx: number) {
  const c: number[][] = []; let s = 0; const nl = Math.round(DEEP / dx / 2), nf = Math.round((XR - XL - RC * 2) / dx);
  for (let i = 0; i < nl; i++) { const z = lerp(-DEEP, -RC, i / nl); c.push([XL, z, -1, 0, s + i * (DEEP - RC) / nl]); } s += DEEP;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI / 2; c.push([XL + RC - Math.cos(a) * RC, -RC + Math.sin(a) * RC, -Math.cos(a), Math.sin(a), s + a * RC]); }
  for (let i = 0; i < nf; i++) c.push([lerp(XL + RC, XR - RC, i / nf), 0, 0, 1, s + 0.2 + i * dx]); s += XR - XL;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI / 2; c.push([XR - RC + Math.sin(a) * RC, -RC + Math.cos(a) * RC, Math.sin(a), Math.cos(a), s + 0.2 + a * RC]); }
  for (let i = 0; i <= nl; i++) c.push([XR, lerp(-RC, -DEEP, i / nl), 1, 0, s + 0.4 + i * (DEEP - RC) / nl]);
  return c;
}
export const edge = (f: Form, b: Bank | null, x: number, s: number) => b ? b.bot + f.dome(x) * b.fade + b.und * (noise(s * 0.55 + b.bot * 3, b.bot) * 0.75 + noise(s * 1.7, b.bot + 4) * 0.25) : f.dome(x);
export function banks(b: Bench, f: Form, list: Bank[], low: boolean, prev: Bank | null = null) {
  const cs = ring(low ? 0.21 : 0.125), nu = cs.length - 1;
  list.forEach((k, li) => {
    const up = li ? list[li - 1] : prev, nv = Math.max(3, Math.round(k.rows * (low ? 0.6 : 1)));
    const rel = (s: number, y: number) => k.kind === 'crumb' ? 0.10 * fbm(s * 2.4, y * 2.8, 1) + 0.05 * noise(s * 7, y * 7, 5) : k.kind === 'smooth' ? 0.045 * Math.sin((y + 0.16 * noise(s * 0.8, 3)) * 13) + 0.05 * noise(s * 0.7, y * 3.2, 7) : k.kind === 'grit' ? 0.06 * noise(s * 5, y * 5, 3) - 0.03 : k.kind === 'turf' ? 0.05 * noise(s * 4, y * 3, 2) : 0.13 * fbm(s * 1.5, y * 1.9, 9) + 0.03 * noise(s * 8, y * 8, 5);
    const g = sheet(nu, nv, (u, v) => {
      const c = cs[Math.round(u * nu)], y0 = edge(f, up, c[0], c[4]) + (up?.kind === 'turf' ? 0.08 : 0), y1 = k.kind === 'turf' ? y0 - 0.13 - 0.13 * smooth(clamp(0.5 + 0.9 * noise(c[4] * 2.3, 4))) - 0.05 * noise(c[4] * 6, 1) : edge(f, k, c[0], c[4]);
      const y = lerp(y0, y1, v), e = Math.min(v, 1 - v) * (y0 - y1), pillow = -0.12 * (1 - Math.sqrt(1 - (1 - clamp(e / 0.13)) ** 2)), corner = c[3] !== 0 && c[2] !== 0 ? 0.35 : clamp(Math.min(Math.abs(c[0] - XL), Math.abs(XR - c[0])) * 1.6 + (c[3] === 0 ? 0.55 : 0.3), 0, 1), d = k.out + pillow + rel(c[4], y) * corner;
      const x = warpX(f, c[0], y); return [x + c[2] * d, y, c[1] + c[3] * d];
    }, true);
    b.add(g, k.slot, { ao: 0, rough: k.kind === 'smooth' ? 0.62 : 0.94, tone: v => { const zf = v.z + 0.02; return v.z > -0.12 ? clamp(0.94 + zf * 1.6, 0.66, 1.12) : 0.95; } });
  });
}
/** grassy or paved top, one sheet that follows the outline */
export function crown(b: Bench, f: Form, slot: string, low: boolean, bump = 0.05) {
  const nx = low ? 26 : 44, nz = low ? 12 : 20;
  b.add(sheet(nx, nz, (u, v) => { const x0 = lerp(XL, XR, u), z = lerp(0.03, -DEEP, v), y = f.dome(x0), e = Math.min(u, 1 - u) * (XR - XL), ez = Math.min(v, 1 - v) * DEEP, x = warpX(f, x0, y); return [x + (u < 0.5 ? -1 : 1) * (e < 0.01 ? 0.05 : 0), y + ground(x0, z) * bump / 0.05 * smooth(clamp(e / 0.4)) * smooth(clamp(ez / 0.35)), z + (v < 0.01 ? 0.03 : 0)]; }), slot, { ao: 0, rough: 0.95, tone: v => 1 + 0.10 * noise(v.x * 1.6, v.z * 1.6) + 0.05 * noise(v.x * 6, v.z * 6) });
}
export const ground = (x: number, z: number) => 0.05 * (noise(x * 0.9, z * 0.9, 4) + 0.5 * noise(x * 2.3, z * 2.3, 6));

/* ---------- fitted rock ---------- */
type Poly = number[][];
const cutBy = (p: Poly, nx: number, ny: number, d: number) => { const o: Poly = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = a[0] * nx + a[1] * ny - d, db = b[0] * nx + b[1] * ny - d; if (da <= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } return o; };
export function cells(x0: number, x1: number, y0: number, y1: number, cw: number, ch: number, seed: number, jit = 0.75): { c: number[]; p: Poly }[] {
  const nr = Math.max(1, Math.round((y1 - y0) / ch)), nc = Math.max(1, Math.round((x1 - x0) / cw)), S: number[][] = [], a = cw / ch;
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) S.push([x0 + (i + 0.5 + (j % 2 ? 0.22 : -0.22) + (rnd(i + j * 17, seed) - 0.5) * jit) * (x1 - x0) / nc, (y0 + (j + 0.5 + (rnd(i + j * 17, seed + 1) - 0.5) * jit) * (y1 - y0) / nr) * a]);
  return S.map(s => { let p: Poly = [[x0, y0 * a], [x1, y0 * a], [x1, y1 * a], [x0, y1 * a]]; for (const q of S) { if (q === s) continue; const nx = q[0] - s[0], ny = q[1] - s[1]; if (Math.hypot(nx, ny) > cw * 3.4) continue; p = cutBy(p, nx, ny, (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) / 2); } return { c: [s[0], s[1] / a], p: p.map(v => [v[0], v[1] / a]) }; }).filter(q => q.p.length > 2);
}
const inset = (p: Poly, d: number) => { let q = p; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; q = cutBy(q, nx, ny, a[0] * nx + a[1] * ny - d); } return q; };
/** one rock: rounded polygon with a tilted, slightly dented face. local plane x,y, front is +z */
export function rockBlock(p: Poly, gap: number, bev: number, out: number, back: number, seed: number, closed = false, lite = false, flat = false): BufferGeometry | null {
  const A = inset(p, gap); if (A.length < 3) return null; const P: number[] = [], I: number[] = []; let cx = 0, cy = 0; for (const v of A) { cx += v[0]; cy += v[1]; } cx /= A.length; cy /= A.length;
  // soften the corners: split each corner in two
  const R: Poly = []; for (let i = 0; i < A.length; i++) { const a = A[(i + A.length - 1) % A.length], b = A[i], c = A[(i + 1) % A.length], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ta = Math.min(0.3, bev * 1.1 / la), tc = Math.min(0.3, bev * 1.1 / lc); if (la < 1e-3 || lc < 1e-3) continue; R.push([lerp(b[0], a[0], ta), lerp(b[1], a[1], ta)], [lerp(b[0], c[0], tc), lerp(b[1], c[1], tc)]); }
  const n = R.length, tx = (rnd(seed, 1) - 0.5) * 0.24, ty = (rnd(seed, 2) - 0.5) * 0.24, h = (x: number, y: number) => out + tx * (x - cx) + ty * (y - cy) + 0.03 * noise(x * 3, y * 3, seed), sc = (v: number[], d: number) => { const l = Math.hypot(v[0] - cx, v[1] - cy), k = Math.max(0.2, 1 - d / l); return [cx + (v[0] - cx) * k, cy + (v[1] - cy) * k]; };
  const lay = (d: number, z: (x: number, y: number) => number) => { for (const v of R) { const q = sc(v, d); P.push(q[0], q[1], z(q[0], q[1])); } };
  if (lite) { lay(0, (x, y) => h(x, y) - bev * 1.6); lay(bev * 0.9, h); P.push(cx, cy, h(cx, cy) + 0.03); for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, j, n + i, j, n + j, n + i, n + i, n + j, 2 * n); } return geo(P, null, I); }
  lay(0, () => -back); lay(0, (x, y) => h(x, y) - bev); lay(bev * 0.35, (x, y) => h(x, y) - bev * 0.3); lay(bev * 1.1, h); if (flat) { P.push(cx, cy, h(cx, cy) + 0.02); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r * n + i, b = r * n + j; I.push(a, b, a + n, b, b + n, a + n); } for (let i = 0; i < n; i++) I.push(3 * n + i, 3 * n + (i + 1) % n, 4 * n); return geo(P, null, I); }
  let mx = 0; for (const v of R) mx = Math.max(mx, Math.hypot(v[0] - cx, v[1] - cy)); lay(mx * 0.45, (x, y) => h(x, y) + 0.02 * (rnd(seed, 7) - 0.3)); P.push(cx, cy, h(cx, cy) + 0.02);
  for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r * n + i, b = r * n + j; I.push(a, b, a + n, b, b + n, a + n); } for (let i = 0; i < n; i++) I.push(4 * n + i, 4 * n + (i + 1) % n, 5 * n);
  if (closed) { P.push(cx, cy, -back * 1.1); for (let i = 0; i < n; i++) I.push(5 * n + 1, (i + 1) % n, i); }
  return geo(P, null, I);
}
export function rocks(b: Bench, f: Form, low: boolean, old: boolean) {
  const cw = old ? 0.72 : 1.0, ch = old ? 0.36 : 0.56, jit = old ? 0.28 : 0.78;
  const face = (x0: number, x1: number, seed: number, put: (x: number, y: number, d: number) => number[]) => {
    for (const [i, c] of cells(x0, x1, FOOT, ROCK + 0.12, cw * (low ? 1.25 : 1), ch * (low ? 1.2 : 1), seed, jit).entries()) {
      const id = i + seed * 100, g = rockBlock(c.p, 0.012 + 0.012 * rnd(id, 4), 0.06, (rnd(id, 3) - 0.45) * 0.10, 0.25, id, false, low || seed > 1, old); if (!g) continue;
      const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = put(p.getX(k), p.getY(k), p.getZ(k)); p.setXYZ(k, q[0], q[1], q[2]); } g.computeVertexNormals();
      const lvl = clamp((c.c[1] - FOOT) / (ROCK - FOOT)); b.add(g, rnd(id, 6) > 0.8 ? 'rock2' : rnd(id, 6) < 0.14 ? 'rock3' : 'rock', { vary: 0.22, ao: 0.1, rough: 0.8, sh: lerp(0.86, 1.04, lvl) }); } };
  face(XL, XR, 1, (x, y, d) => [warpX(f, x, y), y, d]);
  face(-DEEP, 0, 2, (z, y, d) => [f.L(y) - d, y, z]); face(0, DEEP, 3, (z, y, d) => [f.R(y) + d, y, -z]);
  // dark backing seen in the cracks
  const nv = 36, side = (e: (y: number) => number, d: number, y0: number, flip: boolean) => b.add(sheet(1, nv, (u, v) => { const y = lerp(y0 - 0.3, FOOT, v); return [e(y) + d, y, lerp(-0.18, -DEEP, u)]; }, flip), 'gap', { ao: 0 });
  side(f.L, 0.12, f.dome(XL), false); side(f.R, -0.12, f.dome(XR), true);
  for (const [p, q, n] of [[XL + 0.1, -0.66, 8], [0.66, XR - 0.1, 11]]) b.add(sheet(n, nv, (u, v) => { const x0 = lerp(p, q, u), y = lerp(f.dome(x0) - 0.25, FOOT, v); return [warpX(f, x0, y), y, -0.2]; }, true), 'gap', { ao: 0 });
}
/** rounded inside of the shaft, painted layer by layer */
export function shaft(b: Bench, f: Form, list: Bank[], low: boolean) {
  const seg = low ? 8 : 12; let y0 = -0.05; const cut = [...list.filter(k => k.kind !== 'turf').map(k => [k.bot + f.dome(0) * k.fade, k.slot] as [number, string]), [-7.62, 'rock'] as [number, string]];
  for (const [y1, slot] of cut) { const n = Math.max(2, Math.round((y0 - y1) / 0.16)); b.add(sheet(seg, n, (u, v) => { const y = lerp(y0, y1, v), th = lerp(Math.PI + 0.40, -0.40, u), r = 0.62 + 0.025 * noise(u * 9, y * 3) + 0.012 * Math.sin(y * 22 + u * 5); return [Math.cos(th) * r, y, AX - Math.sin(th) * r]; }, true), slot, { ao: 0, sh: 0.72, rough: 0.9, tone: v => 0.8 + 0.3 * clamp((v.z + 0.9) / 0.9) }); y0 = y1; }
}
/** hollow behind the cavern mouth, with a rocky lip */
export function cavern(b: Bench, f: Form, low: boolean, slot = 'cave', smoothWall = false) {
  const nu = low ? 40 : 64, nv = low ? 8 : 12, c = f.cav, floor = c[1] - c[3] * 0.80;
  b.add(sheet(nu, nv, (u, v) => { const t = u * Math.PI * 2, q = cavR(c, t), k = v < 0.12 ? 1.0 + v * 0.3 : Math.sqrt(Math.max(0, 1 - ((v - 0.12) / 0.88) ** 2.6)) * 1.04, z = 0.0 - v * 3.3, am = smoothWall ? 0.02 : 0.16 * Math.min(1, v * 6), nn = noise(Math.cos(t) * 2.2, Math.sin(t) * 2.2 + 5, v * 4) + 0.5 * noise(Math.cos(t) * 5, Math.sin(t) * 5, v * 9), r = k * (1 + am * nn * 0.8); const x = c[0] + (q[0] - c[0]) * r; let y = c[1] + (q[1] - c[1]) * r; const fl = floor + 0.05 * noise(x * 2, z * 2, 3); if (y < fl) y = lerp(y, fl, smooth(clamp(v * 9))); return [x, y, z]; }), slot, { ao: 0, rough: 0.9, tone: v => 0.72 + 0.36 * span(v.z, -3.2, 0) + 0.05 * noise(v.x * 4, v.y * 4, v.z * 4) });
  const n = low ? 40 : 72, pts = Array.from({ length: n }, (_, i) => cavR(c, i / n * Math.PI * 2)), sg = low ? 5 : 7;
  b.add(sheet(n, sg, (u, v) => { const i = Math.round(u * n) % n, p = pts[i], q = pts[(i + 1) % n], o = pts[(i + n - 1) % n], tx = q[0] - o[0], ty = q[1] - o[1], l = Math.hypot(tx, ty), nx = ty / l, ny = -tx / l, a = v * Math.PI * 2, gap = p[1] > c[1] ? smooth(span(Math.abs(p[0]), 0.42, 0.72)) : 1, r = gap * (smoothWall ? 0.12 : 0.17 + 0.09 * noise(p[0] * 3.1, p[1] * 3.1) + 0.055 * noise(p[0] * 7, p[1] * 7 + v * 5)); return [p[0] + nx * Math.cos(a) * r, p[1] + ny * Math.cos(a) * r, (smoothWall ? 0.02 : 0.05) + Math.sin(a) * r * 0.95]; }), smoothWall ? 'trim' : 'rock', { ao: 0, rough: 0.8, vary: 0 });
  return floor;
}
/** small hollow in the bank with a moulded frame */
export function room(b: Bench, r: Vector4, slot: string, frame: string | null, deep: number, low: boolean) {
  const [cx, cy, hw, hh] = [r.x, r.y, r.z, r.w], R = Math.min(hw, hh) * 0.98, n = low ? 20 : 36;
  const out = (t: number, g: number) => { const up = Math.sin(t) >= 0, q = up ? R : R * 0.45, a = Math.cos(t), s = Math.sin(t); const sx = Math.sign(a) || 1, sy = up ? 1 : -1; return [cx + sx * (hw - q) + a * (q + g), cy + sy * (hh - q) + s * (q + g)]; };
  b.add(sheet(n, 3, (u, v) => { const p = out(u * Math.PI * 2, 0.02); return [p[0], p[1], 0.03 - Math.min(1, v * 1.5) * deep + (v > 0.9 ? 0 : 0)].map((q, i) => v > 0.9 ? [cx + (p[0] - cx) * 0.02, cy + (p[1] - cy) * 0.02, -deep][i] : q); }), slot, { ao: 0, vary: 0, tone: v => 0.7 + 0.35 * span(v.z, -deep, 0) });
  if (frame) b.add(sheet(n, 5, (u, v) => { const a = v * Math.PI * 2, p = out(u * Math.PI * 2, 0.02 + Math.cos(a) * 0.05); return [p[0], p[1], 0.05 + Math.sin(a) * 0.075]; }), frame, { ao: 0, vary: 0, rough: 0.5 });
}
/** set-in stones of the gravel */
export function gravel(b: Bench, f: Form, top: number, bot: number, low: boolean) {
  const n = low ? 60 : 150; for (let i = 0; i < n; i++) { const big = i < n * 0.32, r = big ? 0.10 + rnd(i, 1) * 0.12 : 0.04 + rnd(i, 1) * 0.045, side = i % 4 === 3 && !f.rooms[2], y = lerp(top - r * 0.9, bot + r * 0.9, rnd(i, 2)), s = rnd(i, 3); const x0 = lerp(XL + 0.12, XR - 0.12, s), g = stone([r * (1 + rnd(i, 4) * 0.5), r * 0.82, r * 0.8], i, big ? 1 : 0); const y2 = y + f.dome(x0) * 0.3;
    if (!side && Math.abs(x0) < 0.62 + r) continue; b.add(g, ['peb1', 'peb2', 'peb3', 'peb1'][i % 4], side ? { x: f.L(y) - 0.0, y, z: -s * DEEP, rx: i, ry: i * 2, ao: 0.2, vary: 0.2, rough: 0.6 } : { x: warpX(f, x0, y2), y: y2, z: 0.0, rx: i * 1.7, ry: i, rz: rnd(i, 9) * 3, ao: 0.2, vary: 0.2, rough: 0.6 }); }
}
/** boards that line the shaft, with the depth ticks; they follow the drill down */
export function lining(b: Bench, low: boolean) {
  for (const s of [-1, 1]) { b.add(cbox(0.10, 7.5, 0.1, 0.02), 'wood', { x: s * 0.6, y: -3.75, z: 0.10, ao: 0, vary: 0 }); if (!low || s < 0) for (let i = 0; i < 8; i++) b.add(cbox(0.13, 0.05, 0.03, 0.008), 'iron', { x: s * 0.6, y: -0.5 - i * 0.98, z: 0.155, rough: 0.35 }); }
  b.add(cbox(0.16, 7.5, 0.05, 0.012), 'white', { x: -0.79, y: -3.75, z: 0.12, ao: 0, vary: 0, rough: 0.35 });
  for (let i = 0; i <= 74; i++) { const k = i % 10 === 0 ? 0.13 : i % 5 === 0 ? 0.09 : 0.05; b.add(cbox(k, i % 10 === 0 ? 0.026 : 0.014, 0.012, 0), i % 10 === 0 ? 'mark' : 'ink', { x: -0.72 - k / 2, y: -0.06 - i * 0.1, z: 0.15, ao: 0 }); }
}
export { cbox, cord, peg };

/** small stones pressed into dark soil */
export function flecks(b: Bench, f: Form, y0: number, y1: number, n: number, seed: number) { for (let i = 0; i < n; i++) { const x0 = lerp(XL + 0.2, XR - 0.2, rnd(i, seed)), y = lerp(y0, y1, rnd(i, seed + 1)) + f.dome(x0) * 0.7, r = 0.025 + 0.045 * rnd(i, seed + 2) ** 2, side = i % 5 === 4 && !f.rooms[2]; if (!side && Math.abs(x0) < 0.7) continue; b.add(stone([r * 1.3, r, r], i, 0), ['peb2', 'peb1', 'peb3'][i % 3], side ? { x: f.L(y) - 0.02, y, z: -rnd(i, 9) * 4.6, ao: 0, vary: 0.2 } : { x: warpX(f, x0, y), y, z: 0.0, rz: i, ao: 0, vary: 0.2 }); } }
/** plain body that throws the slice's shadow, so the detailed faces need not */
export function body(f: Form): BufferGeometry {
  const q = 0.16, L: number[][] = [], R: number[][] = []; for (let i = 0; i <= 36; i++) { const y = lerp(-0.25, FOOT, i / 36); L.push([f.L(y) + q, y]); R.push([f.R(y) - q, y]); }
  const top: number[][] = []; for (let i = 0; i <= 12; i++) { const x0 = lerp(XL, XR, i / 12); top.push([clamp(warpX(f, x0, 0), f.L(-0.25) + q, f.R(-0.25) - q), f.dome(x0) - 0.2]); }
  const y1 = f.dome(XL), y2 = f.dome(XR), s = new Shape(); [...top, ...R.filter(v => v[1] < y2 - 0.3), ...L.filter(v => v[1] < y1 - 0.3).reverse()].forEach((v, i) => i ? s.lineTo(v[0], v[1]) : s.moveTo(v[0], v[1]));
  const hole = new Path(), c = f.cav, n = 40, P: number[][] = []; for (let i = 0; i <= n; i++) { const p = cavR(c, Math.PI * 0.5 + 0.24 + i / n * (Math.PI * 2 - 0.48)); P.push(p); } P.push([0.55, -0.45], [-0.55, -0.45]); P.forEach((v, i) => i ? hole.lineTo(v[0], v[1]) : hole.moveTo(v[0], v[1])); s.holes.push(hole);
  for (const r of f.rooms) { const h = new Path(); h.moveTo(r.x - r.z, r.y - r.w); h.lineTo(r.x + r.z, r.y - r.w); h.lineTo(r.x + r.z, r.y + r.w); h.lineTo(r.x - r.z, r.y + r.w); s.holes.push(h); }
  const g = new ExtrudeGeometry(s, { depth: DEEP - 0.4, bevelEnabled: false }); g.translate(0, 0, -DEEP + 0.15); return g;
}
