/** Models for The Flock: cranes, paper planes and leaflets at three sizes, and the marsh with its three landings. Forward is +z, up is +y; a crane's wings span about 6.6. */
import { Shape, TorusGeometry, type BufferGeometry } from 'three';
import { rnd } from '../core/kit';
import { Build, block, cyl, disc, lathe, loft, plate, poly, ring, tube, type Opt, type V3 } from './flock-build';

/** shoulder x, wing height, wrist x, wrist z: the shader turns wings about these */
export const PIVOT = { bird: [0.3, 0.2, 1.7, 0.5], plane: [0.05, 0.1, 1.2, 0], leaf: [0, 0, 1.15, 0] } as const;

/** faceted hull along a spine in the zy plane. rows: z, y, half width, height above, height below */
function hull(b: Build, rows: number[][], roles: (string | [string, string])[], o: Opt = {}) {
  const sec = rows.map((r, i): V3[] => {
    const a = rows[Math.max(0, i - 1)], c = rows[Math.min(rows.length - 1, i + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, uz = -(c[1] - a[1]) / L, uy = (c[0] - a[0]) / L;
    const at = (x: number, h: number): V3 => [x, r[1] + uy * h, r[0] + uz * h], [, , w, u, d] = r;
    return [at(0, u), at(w, u * 0.25), at(w * 0.78, -d * 0.45), at(0, -d), at(-w * 0.78, -d * 0.45), at(-w, u * 0.25)];
  });
  for (let i = 0; i + 1 < sec.length; i++) {
    const [top, low] = Array.isArray(roles[i]) ? roles[i] as [string, string] : [roles[i] as string, roles[i] as string];
    const all = loft([sec[i], sec[i + 1]]), face = (j: number) => all.slice(j * 18, j * 18 + 18);
    b.tris([...face(0), ...face(5)], top, o).tris([...face(1), ...face(4)], low, o).tris([...face(2), ...face(3)], low, { ...o, shade: 0.93 });
  }
}
type Band = [number, string];
/** one folded feather lying along -z from its root, ridge up. bands: colour up to that share of the length */
function feather(b: Build, len: number, w: number, bands: Band[], o: Opt, ridge = 0.05, curl = 0.05, blunt = 0.35) {
  const cuts = [...new Set([0, 0.12, 0.82, 1, ...bands.map(x => x[0])])].sort((a, c) => a - c);
  const half = (t: number) => w / 2 * (t < 0.12 ? 0.45 + t / 0.12 * 0.55 : t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18 * (1 - blunt));
  for (let i = 0; i + 1 < cuts.length; i++) {
    const s = cuts[i], e = cuts[i + 1], h = half(s), k = half(e), ys = -curl * s * s, ye = -curl * e * e, role = bands.find(x => x[0] >= e - 1e-6)![1];
    const slip = e === 1 ? w * 0.22 : 0;
    b.tris([-h, ys, -s * len, 0, ys + ridge, -s * len, 0, ye + ridge, -e * len, -h, ys, -s * len, 0, ye + ridge, -e * len, -k, ye, -e * len + slip], role, o);
    b.tris([0, ys + ridge, -s * len, h, ys, -s * len, k, ye, -e * len + slip, 0, ys + ridge, -s * len, k, ye, -e * len + slip, 0, ye + ridge, -e * len], role, { ...o, shade: 0.94 });
  }
}
function craneWing(b: Build, s: 1 | -1, fine: boolean) {
  const arm: V3 = [s, 1, 0], hand: V3 = [s, 1, 1];
  b.group({ s: [s, 1, 1] }, () => {
    const n2 = fine ? 11 : 4, n1 = fine ? 9 : 4, n3 = fine ? 10 : 0;
    for (let j = 0; j < n2; j++) { const t = j / (n2 - 1), wd = 1.62 / n2 * 1.45; feather(b, 1.5 - 0.12 * t + 0.1 * Math.sin(t * 9), wd, fine ? [[0.5, 'light'], [0.6, 'accent'], [1, 'dark']] : [[0.55, 'light'], [1, 'dark']], { at: [0.34 + t * 1.36, 0.15 + (j % 2) * 0.012, 0.3 + t * 0.08], rot: [0, -0.04 - t * 0.2, 0], bone: arm }, 0.04, 0.12, 0.6); }
    for (let j = 0; j < n1; j++) { const t = j / (n1 - 1), L = fine ? 1.35 + 0.72 * Math.sin(Math.PI * (0.28 + t * 0.55)) : 1.4 + 0.65 * Math.sin(Math.PI * (0.28 + t * 0.55)); feather(b, L, fine ? 0.25 : 0.42, fine ? [[0.3, 'light'], [0.37, 'accent'], [1, 'dark']] : [[0.34, 'light'], [1, 'dark']], { at: [1.62 + t * 0.26, 0.15 + j * 0.008, 0.36 + t * 0.12], rot: [0, -0.3 - t * 1.02, 0], bone: hand }, 0.045, 0.1 - t * 0.16, 0.22); }
    for (let j = 0; j < n3; j++) { const t = j / (n3 - 1); feather(b, 0.86, 0.24, [[0.78, 'light'], [1, 'pale']], { at: [0.36 + t * 1.3, 0.225 + (j % 2) * 0.01, 0.4 + t * 0.1], rot: [0.04, -0.04 - t * 0.2, 0], bone: arm }, 0.04, 0.1, 0.55); }
    if (fine) for (let j = 0; j < 7; j++) { const t = j / 6; feather(b, 0.62 + 0.24 * t, 0.2, [[0.75, 'light'], [1, 'pale']], { at: [1.66 + t * 0.24, 0.235 + j * 0.006, 0.44 + t * 0.09], rot: [0.03, -0.26 - t * 0.98, 0], bone: hand }, 0.04, 0.05, 0.4); }
    // leading edge: a folded spar, thick at the shoulder
    const spar = (xs: number[][], bone: V3) => { const rows = xs.map(([x, z, d, h]): V3[] => [[x, 0.2 + h * 0.2, z + 0.04], [x, 0.2 + h, z - d * 0.4], [x, 0.24, z - d], [x, 0.13, z - d * 0.9], [x, 0.17 - h * 0.5, z - d * 0.3]]); b.tris(loft(rows), 'light', { bone, shade: (_x, _y, _z, n) => n.y > 0 ? 1.06 : 0.92 }); };
    spar(fine ? [[0.16, 0.62, 0.72, 0.16], [0.6, 0.72, 0.62, 0.13], [1.1, 0.74, 0.5, 0.1], [1.72, 0.7, 0.4, 0.07]] : [[0.16, 0.62, 0.72, 0.15], [1.72, 0.7, 0.4, 0.07]], arm);
    spar(fine ? [[1.68, 0.7, 0.4, 0.07], [2.1, 0.62, 0.26, 0.05], [2.55, 0.5, 0.06, 0.015]] : [[1.68, 0.7, 0.4, 0.07], [2.5, 0.5, 0.06, 0.02]], hand);
  });
}
export function crane(fine: boolean): BufferGeometry {
  const b = new Build();
  hull(b, [[-1.45, 0.02, 0.06, 0.04, 0.04], [-0.95, 0.02, 0.24, 0.15, 0.16], [-0.25, 0, 0.4, 0.27, 0.34], [0.45, 0.02, 0.38, 0.28, 0.36], [0.95, 0.12, 0.23, 0.2, 0.25]], [['pale', 'light'], 'light', 'light', 'light']);
  hull(b, fine ? [[0.95, 0.12, 0.23, 0.2, 0.25], [1.3, 0.24, 0.13, 0.13, 0.13], [1.9, 0.36, 0.1, 0.1, 0.1], [2.4, 0.4, 0.09, 0.09, 0.09], [2.62, 0.43, 0.14, 0.14, 0.11], [2.86, 0.42, 0.13, 0.13, 0.1], [3.02, 0.4, 0.07, 0.07, 0.06]] : [[0.95, 0.12, 0.23, 0.2, 0.25], [1.5, 0.29, 0.11, 0.11, 0.11], [2.5, 0.42, 0.11, 0.11, 0.1], [2.95, 0.42, 0.09, 0.1, 0.08]],
    fine ? [['light', 'dark'], ['light', 'dark'], ['light', 'dark'], ['light', 'dark'], ['red', 'light'], ['red', 'dark']] : [['light', 'dark'], ['light', 'dark'], ['red', 'dark']]);
  hull(b, [[fine ? 3.0 : 2.95, 0.4, 0.065, 0.06, 0.05], [3.62, 0.33, 0.008, 0.01, 0.008]], ['accent']);
  if (fine) for (const s of [1, -1]) b.add(block(0.03, 0.05, 0.06, 0.01), 'dark', { at: [s * 0.118, 0.47, 2.78] });
  // tail fan
  const nt = fine ? 7 : 3; for (let j = 0; j < nt; j++) { const t = j / (nt - 1) - 0.5; feather(b, 1.0 - Math.abs(t) * 0.5, fine ? 0.24 : 0.36, [[0.55, 'light'], [1, 'dark']], { at: [t * 0.24, 0.05 - Math.abs(t) * 0.05, -0.95], rot: [0.05, -t * 1.0, 0] }, 0.05, 0.12, 0.5); }
  // legs trail behind; the shader lets them down for landing
  for (const s of [1, -1]) {
    const o: Opt = { bone: [s, -1, 0] };
    b.tris(loft([[[s * 0.14, -0.1, -0.5], [s * 0.2, -0.2, -0.5], [s * 0.1, -0.24, -0.5]], [[s * 0.12, -0.13, -1.7], [s * 0.155, -0.17, -1.7], [s * 0.1, -0.18, -1.7]], [[s * 0.11, -0.12, -2.95], [s * 0.14, -0.15, -2.95], [s * 0.1, -0.16, -2.95]]]), 'dark', o);
    if (fine) for (const a of [-0.35, 0, 0.35]) b.tris([s * 0.12, -0.14, -2.9, s * 0.12 + a * 0.5 - 0.02, -0.17, -3.35, s * 0.12 + a * 0.5 + 0.03, -0.14, -3.33], 'dark', o);
  }
  craneWing(b, 1, fine); craneWing(b, -1, fine); return b.done(true);
}
/** a crane at rest: feet at y=0 */
export function standing(): BufferGeometry {
  const b = new Build();
  hull(b, [[-0.95, 1.62, 0.06, 0.05, 0.05], [-0.5, 1.78, 0.26, 0.2, 0.2], [0.1, 1.95, 0.36, 0.28, 0.34], [0.55, 2.2, 0.26, 0.22, 0.26]], ['light', 'light', 'light']);
  hull(b, [[0.55, 2.2, 0.26, 0.22, 0.26], [0.78, 2.6, 0.12, 0.12, 0.13], [0.7, 3.0, 0.09, 0.09, 0.09], [0.76, 3.35, 0.09, 0.09, 0.09], [0.95, 3.5, 0.13, 0.12, 0.11], [1.14, 3.48, 0.08, 0.08, 0.07]], [['light', 'light'], ['light', 'dark'], ['light', 'dark'], ['light', 'dark'], ['red', 'dark']]);
  hull(b, [[1.13, 3.47, 0.06, 0.055, 0.05], [1.72, 3.34, 0.01, 0.01, 0.01]], ['accent']);
  for (const s of [1, -1]) {
    for (let j = 0; j < 4; j++) feather(b, 1.5 - j * 0.16, 0.36, [[0.62 - j * 0.02, 'light'], [0.7, 'accent'], [1, 'dark']], { at: [s * (0.3 + j * 0.015), 2.16 - j * 0.12, 0.42 - j * 0.02], rot: [-0.33 + j * 0.05, s * 0.12, s * -1.15] }, 0.05, 0.02, 0.4);
    b.add(cyl(0.05, 0.03, 0.95, 5), 'dark', { at: [s * 0.13, 1.24, -0.02], rot: [0.08, 0, 0] }).add(cyl(0.032, 0.028, 0.85, 5), 'dark', { at: [s * 0.13, 0.42, -0.02], rot: [-0.08, 0, 0] });
    for (const a of [-0.45, 0, 0.45]) b.add(block(0.04, 0.03, 0.34, 0.01), 'dark', { at: [s * 0.13 + a * 0.3, 0.02, 0.14], rot: [0, a, 0] });
  }
  for (let j = 0; j < 5; j++) feather(b, 0.85, 0.24, [[0.4, 'light'], [1, 'dark']], { at: [(j - 2) * 0.07, 1.86, -0.45], rot: [-0.75, (2 - j) * 0.16, 0] }, 0.06, 0.25, 0.4);
  return b.done(true);
}
/** the far bird: 13 triangles, read from its outline. aB.y marks wings, colour channel r = wing tip */
export function speck(kind: number): BufferGeometry {
  const b = new Build(), L: V3 = [1, 1, 0], R: V3 = [-1, 1, 0], l: V3 = [1, 1, 1], r: V3 = [-1, 1, 1];
  if (kind === 0) {
    b.tris([0, 0.2, 3.3, 0.36, 0.02, 0.4, 0, 0.28, 0.2, 0, 0.2, 3.3, 0, 0.28, 0.2, -0.36, 0.02, 0.4, 0, 0.28, 0.2, 0.36, 0.02, 0.4, 0, 0.02, -2.6, 0, 0.28, 0.2, 0, 0.02, -2.6, -0.36, 0.02, 0.4], 'light');
    for (const [s, A, B] of [[1, L, l], [-1, R, r]] as [number, V3, V3][]) {
      b.tris([s * 0.15, 0.2, 0.7, s * 1.7, 0.2, 0.75, s * 1.7, 0.2, -0.75, s * 0.15, 0.2, 0.7, s * 1.7, 0.2, -0.75, s * 0.2, 0.2, -1.0], 'light', { bone: A });
      b.tris([s * 1.68, 0.2, 0.75, s * 3.4, 0.2, 0.1, s * 1.68, 0.2, -0.2, s * 1.68, 0.2, 0.0, s * 3.1, 0.2, -0.75, s * 1.68, 0.2, -0.75], 'dark', { bone: B });
    }
  } else if (kind === 1) for (const s of [1, -1]) {
    b.tris([0, 0.1, 3, s * 2.4, 0.55, -2.2, s * 0.08, 0.1, -2.2], 'light', { bone: [s, 1, 0] }).tris([0, 0.1, 3, 0, -1, -2.0, s * 0.08, 0.1, -2.2], 'dark');
    b.tris([s * 1.2, 0.36, 0.4, s * 2.4, 0.57, -2.2, s * 1.5, 0.4, -2.2], 'dark', { bone: [s, 1, 0] });
  } else for (const s of [1, -1]) {
    b.tris([0, 0, 1.7, s * 1.15, 0.1, 1.7, s * 1.15, 0.1, -1.7, 0, 0, 1.7, s * 1.15, 0.1, -1.7, 0, 0, -1.7], s > 0 ? 'light' : 'dark', { bone: [s, 1, 0] });
    b.tris([s * 1.15, 0.1, 1.7, s * 2.3, 0.1, 1.7, s * 2.3, 0.1, -1.7, s * 1.15, 0.1, 1.7, s * 2.3, 0.1, -1.7, s * 1.15, 0.1, -1.7], s > 0 ? 'light' : 'dark', { bone: [s, 1, 1] });
  }
  return b.done(true);
}
/** a letter folded into a dart: airmail edge, lines of writing, a stamp */
export function dart(fine: boolean): BufferGeometry {
  const b = new Build();
  for (const s of [1, -1]) {
    const o: Opt = { bone: [s, 1, 0] };
    // point on the wing: u from keel to tip, d from nose to tail
    const W = (u: number, d: number, up = 0): V3 => [s * (0.07 + u * 2.33 * d), 0.1 + u * d * 0.5 + up, 3 - d * 5.2];
    const quad = (a: V3, c: V3, d: V3, e: V3, role: string, sh = 1) => b.tris([...a, ...c, ...d, ...a, ...d, ...e], role, { ...o, shade: sh });
    quad(W(0, 0), W(0.5, 1), W(0.5, 1), W(0, 1), 'light'); quad(W(0.5, 0.001), W(1, 1), W(1, 1), W(0.5, 1), 'light', 0.97);
    // second layer of the fold, lying a little proud of the wing
    quad(W(0.02, 0.02, 0.05), W(0.62, 0.62, 0.07), W(0.02, 0.8, 0.05), W(0.02, 0.8, 0.05), 'light', 1.0);
    quad(W(0.62, 0.62, 0.07), W(0.02, 0.8, 0.05), W(0.02, 0.8, 0.0), W(0.62, 0.62, 0.0), 'pale', 0.9);
    // keel, two leaves of paper
    b.tris([0, 0.1, 3, s * 0.07, 0.1, -2.2, s * 0.02, -1.05, -2.0], 'light', { shade: 0.9 }).tris([s * 0.03, -0.1, 1.9, s * 0.09, 0.0, -1.7, s * 0.04, -0.72, -1.55], 'pale', { shade: 0.95 });
    if (!fine) { quad(W(0.8, 0.5, 0.02), W(1, 0.5, 0.02), W(1, 1, 0.02), W(0.8, 1, 0.02), 'red'); continue; }
    for (const up of [0.022, -0.022]) {
      for (let j = 0; j < 17; j++) { const a = 0.14 + j * 0.05, c = a + 0.026; if (c < 1) quad(W(0.9, a, up), W(0.995, a, up), W(0.995, c, up), W(0.9, c, up), j % 2 ? 'red' : 'water'); }
      for (let j = 0; j < 7; j++) { const d = 0.66 + j * 0.045, len = 0.5 + 0.3 * rnd(j, s); if (d > 0.82 || up < 0) quad(W(0.1, d, up), W(0.1 + len * 0.86, d, up), W(0.1 + len * 0.86, d + 0.016, up), W(0.1, d + 0.016, up), 'dark'); }
    }
    if (s > 0) { quad(W(0.62, 0.7, 0.03), W(0.84, 0.7, 0.03), W(0.84, 0.8, 0.03), W(0.62, 0.8, 0.03), 'accent'); quad(W(0.67, 0.72, 0.04), W(0.79, 0.72, 0.04), W(0.79, 0.78, 0.04), W(0.67, 0.78, 0.04), 'red'); }
  }
  return b.done(true);
}
/** a printed leaflet, open at the fold, that beats like wings */
export function leaflet(fine: boolean): BufferGeometry {
  const b = new Build(), H = 1.75, n = fine ? 5 : 2;
  for (const s of [1, -1]) {
    const bone = (x: number): V3 => [s, 1, Math.min(1, Math.max(0, (Math.abs(x) - 0.5) / 1.5))];
    const P = (x: number, z: number, y = 0): V3 => [s * x, 0.06 + 0.1 * Math.sin(x * 1.3) + y, z];
    const q4 = (x0: number, x1: number, z0: number, z1: number, role: string, y = 0, sh = 1, sk = 0) => { const m = fine ? Math.max(1, Math.ceil((x1 - x0) / 0.6)) : 1; for (let i = 0; i < m; i++) { const a = x0 + (x1 - x0) * i / m, c = x0 + (x1 - x0) * (i + 1) / m; b.tris([...P(a, z0, y), ...P(c, z0 + sk * (c - a), y), ...P(c, z1 + sk * (c - a), y), ...P(a, z0, y), ...P(c, z1 + sk * (c - a), y), ...P(a, z1, y)], role, { bone: (x) => bone(x), shade: sh }); } };
    for (let i = 0; i < n; i++) { q4(i * 2.4 / n, (i + 1) * 2.4 / n, -H, H, 'light', 0.012, i % 2 ? 1 : 0.985); q4(i * 2.4 / n, (i + 1) * 2.4 / n, -H, H, s > 0 ? 'red' : 'accent', -0.012); }
    if (!fine) { q4(0.35, 2.0, 0.2, 1.3, s > 0 ? 'red' : 'accent', 0.04); continue; }
    if (s > 0) { // the picture side: a big mark on a sunburst panel
      q4(0.22, 2.18, -H + 0.2, H - 0.2, 'red', 0.03);
      b.tris([...P(0.86, 1.2, 0.05), ...P(1.54, 1.2, 0.05), ...P(1.36, -0.35, 0.05), ...P(0.86, 1.2, 0.05), ...P(1.36, -0.35, 0.05), ...P(1.04, -0.35, 0.05)], 'light', { bone: x => bone(x) }); q4(1.0, 1.4, -1.15, -0.7, 'accent', 0.05);
    } else { q4(0.25, 2.15, 0.75, 1.45, 'accent', 0.03); q4(0.25, 1.5, 0.42, 0.55, 'dark', 0.03); for (let j = 0; j < 6; j++) q4(0.25, 1.35 + 0.8 * rnd(j, 5), 0.12 - j * 0.24, 0.2 - j * 0.24, 'dark', 0.03); q4(1.2, 2.1, -1.5, -1.38, 'red', 0.03); }
    for (const y of [-0.03]) { b.tris([...P(0.86, 1.2, y), ...P(1.54, 1.2, y), ...P(1.36, -0.35, y), ...P(0.86, 1.2, y), ...P(1.36, -0.35, y), ...P(1.04, -0.35, y)], s > 0 ? 'light' : 'dark', { bone: x => bone(x) }); q4(1.0, 1.4, -1.15, -0.7, s > 0 ? 'light' : 'dark', y); }
  }
  return b.done(true);
}
/** landed: a dart resting on its keel, or a leaflet standing like a tent */
export function rested(kind: number): BufferGeometry {
  const b = new Build();
  if (kind === 1) for (const s of [1, -1]) {
    b.group({ at: [0, 0.95, 0], rot: [0.12, 0, 0.16], s: 0.8 }, () => { b.tris([0, 0.1, 3, s * 2.4, 0.6, -2.2, s * 0.07, 0.1, -2.2], 'light', { shade: s > 0 ? 1 : 0.93 }).tris([0, 0.1, 3, s * 0.07, 0.1, -2.2, 0, -1.1, -2], 'light', { shade: 0.82 }).tris([s * 0.05, 0.16, 2.6, s * 1.2, 0.42, -0.4, s * 0.05, 0.16, -1.2], 'pale'); for (let j = 0; j < 6; j++) { const d = 0.35 + j * 0.11, x = 2.33 * d, y = 0.13 + d * 0.5, z = 3 - d * 5.2; b.tris([s * x * 0.88, y - 0.03, z, s * x, y + 0.02, z, s * x * 1.05, y + 0.04, z - 0.3, s * x * 0.88, y - 0.03, z, s * x * 1.05, y + 0.04, z - 0.3, s * x * 0.93, y - 0.01, z - 0.3], j % 2 ? 'red' : 'water'); } });
  } else for (const s of [1, -1]) b.group({ at: [0, 2.2, 0], rot: [0, 0, s * -1.1] }, () => { b.add(block(2.3, 0.05, 3.2, 0.02), 'light', { at: [s * 1.15, 0, 0] }).add(block(1.9, 0.04, 2.8, 0.01), s > 0 ? 'red' : 'accent', { at: [s * 1.15, 0.03, 0] }).add(block(1.1, 0.03, 0.4, 0.01), 'light', { at: [s * 0.9, 0.06, 0], shade: 1 }).add(block(0.32, 0.03, 0.4, 0.01), 'light', { at: [s * 1.75, 0.06, 0] }); });
  return b.done(true);
}

// ---------------------------------------------------------------- the marsh
const blob = (r: number, seed: number, n = 40) => poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = r * (1 + 0.07 * Math.sin(a * 2 + seed) + 0.05 * Math.sin(a * 3 + seed * 2.3) + 0.025 * Math.sin(a * 5 + seed * 4)); return [Math.cos(a) * k, Math.sin(a) * k]; }));
const flat: V3 = [-Math.PI / 2, 0, 0];
const sway = (amt: number) => (_x: number, y: number): V3 => [0, 0, Math.max(0, y) * amt];
function blade(b: Build, x: number, z: number, h: number, lean: number, dir: number, w: number, role: string) {
  const rows: V3[][] = []; for (let i = 0; i <= 4; i++) { const t = i / 4, ww = w * (1 - t * t * 0.96), l = lean * t * t * h; rows.push([[-ww, t * h - Math.abs(l) * 0.25, l + ww * 0.5], [0, t * h - Math.abs(l) * 0.25, l], [ww, t * h - Math.abs(l) * 0.25, l + ww * 0.5]]); }
  b.group({ at: [x, 0, z], rot: [0, dir, 0] }, () => b.tris(loft(rows, false), role, { bone: sway(0.05), shade: (X, y) => (0.62 + 0.5 * y / h) * (X > 0 ? 1 : 0.9) }));
}
function cattail(b: Build, x: number, z: number, h: number, lean: number, dir: number) {
  b.group({ at: [x, 0, z], rot: [0, dir, 0] }, () => b.add(tube([[0, 0, 0], [0, h * 0.5, lean * h * 0.18], [0, h, lean * h * 0.6]], 0.045, 5, 4), 'reed', { bone: sway(0.05) }).group({ at: [0, h, lean * h * 0.6], rot: [lean * 0.9, 0, 0] }, () => b.add(lathe([[0, -0.1], [0.13, -0.02], [0.15, 0.1], [0.15, 0.68], [0.12, 0.8], [0.02, 0.86], [0.02, 1.2], [0, 1.24]], 7), 'dark', { bone: [0, 0, h * 0.05] })));
}
function clump(b: Build, x: number, z: number, r: number, n: number, h: number, seed: number, tails = 2) {
  for (let i = 0; i < n; i++) { const a = rnd(i, seed) * 6.28, d = Math.sqrt(rnd(i, seed + 1)) * r; blade(b, x + Math.cos(a) * d, z + Math.sin(a) * d, h * (0.5 + 0.55 * rnd(i, seed + 2)), 0.15 + 0.5 * rnd(i, seed + 3), rnd(i, seed + 4) * 6.28, 0.09 + 0.05 * rnd(i, seed + 5), rnd(i, seed + 6) > 0.7 ? 'reed2' : 'reed'); }
  for (let i = 0; i < tails; i++) { const a = rnd(i, seed + 7) * 6.28; cattail(b, x + Math.cos(a) * r * 0.6, z + Math.sin(a) * r * 0.6, h * (0.95 + 0.3 * rnd(i, seed + 8)), 0.1 + 0.18 * rnd(i, seed + 9), rnd(i, seed + 10) * 6.28); }
}
function pad(b: Build, x: number, z: number, r: number, a: number) { const s = new Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, 0.3, Math.PI * 2 - 0.3, false); s.closePath(); b.add(plate(s, 0.07, 0.02, 5), 'reed2', { at: [x, 0.02, z], rot: [-Math.PI / 2, 0, a] }); }
function post(b: Build, x: number, z: number, h: number, r = 0.3) {
  b.add(cyl(r * 0.92, r, h, 8), 'wood', { at: [x, h / 2, z], shade: (_x, y) => 0.7 + 0.35 * (y / h + 0.5) }).add(lathe([[0, 0.16], [r * 0.75, 0.13], [r * 1.02, 0], [r * 0.9, -0.04]], 8), 'light', { at: [x, h, z], shade: 0.95 });
  for (let i = 0; i < 3; i++) b.add(new TorusGeometry(r * 1.02, 0.055, 5, 12), 'pale', { at: [x, h * 0.62 + i * 0.1, z], rot: [Math.PI / 2 + 0.05 * (i - 1), 0, 0] });
}
function pond(b: Build, r: number, seed: number, top: string, kind: number) {
  b.add(plate(blob(r, seed), 0.5, 0.1), kind ? 'land0' : 'water0', { rot: flat, at: [0, -0.72, 0], shade: 0.9 }).add(plate(blob(r * 0.93, seed), 0.34, 0.06), top, { rot: flat, at: [0, -0.3, 0], shade: (_x, _y, _z, n) => n.y > 0.5 ? 1 : 0.8 });
}
function ripples(b: Build, x: number, z: number, rs: number[]) { for (const r of rs) b.add(plate(ring(r, 0.07 + r * 0.012), 0.035, 0, 14), 'foam', { rot: flat, at: [x, 0.035, z] }); }

export const LAND = [{ x: 0, z: 0, r: 3.4 }, { x: -10.6, z: -6.5, r: 5.6 }, { x: 6.2, z: -14.5, r: 8.8 }];
export function landing(kind: number, k: number): BufferGeometry {
  const b = new Build(), r = LAND[k].r; pond(b, r, k * 1.7 + 0.6, kind === 0 ? 'water' : 'land', kind);
  if (kind === 0) {
    if (k === 0) { ripples(b, 0.1, 0.5, [0.55, 1.05, 1.6]); clump(b, -1.9, -1.1, 0.9, 16, 3.3, 3, 3); clump(b, 2.1, -1.5, 0.75, 13, 2.7, 9, 2); clump(b, 2.5, 0.9, 0.4, 6, 1.3, 14, 0); post(b, -1.0, -0.2, 1.5, 0.27); pad(b, 1.2, 1.9, 0.42, 1); pad(b, 0.5, 2.35, 0.28, 3); pad(b, -2.2, 1.2, 0.36, 5); }
    if (k === 1) { // the crew's punt, loaded with cut reed, and a rake
      ripples(b, 0.6, 0.6, [3.0, 3.5]); clump(b, -3.6, -2.2, 1.3, 20, 3.4, 21, 3); clump(b, 3.6, -2.6, 0.9, 12, 2.8, 27, 2); clump(b, -4.2, 1.6, 0.5, 7, 1.6, 31, 0); post(b, 3.4, 1.4, 2.2); pad(b, -2.4, 3.6, 0.6, 1); pad(b, -1.2, 4.2, 0.4, 2.2);
      b.group({ at: [0.2, 0.1, 0.4], rot: [0, 0.5, 0] }, () => {
        const sec = (x: number, w: number, y: number): V3[] => [[x, y + 0.75, -w], [x, y, -w * 0.72], [x, y, w * 0.72], [x, y + 0.75, w], [x, y + 0.75, w - 0.12], [x, y + 0.14, w * 0.62], [x, y + 0.14, -w * 0.62], [x, y + 0.75, -w + 0.12]];
        b.tris(loft([sec(-2.9, 0.55, 0.28), sec(-2.1, 0.86, 0), sec(1.9, 0.9, 0), sec(2.8, 0.6, 0.3)]), 'red', { shade: (_x, y) => y > 0.6 ? 1.12 : 0.95 }).add(block(0.12, 0.6, 1.1), 'red', { at: [-2.85, 0.72, 0] }).add(block(0.12, 0.55, 1.2), 'red', { at: [2.75, 0.75, 0] });
        for (const x of [-1.5, 1.9]) b.add(block(0.5, 0.1, 1.62, 0.03), 'wood', { at: [x, 0.62, 0] });
        for (let i = 0; i < 11; i++) b.add(cyl(0.16, 0.12, 2.5 + rnd(i, 2) * 0.7, 5), i % 3 ? 'reed2' : 'accent', { at: [0.2 + rnd(i, 1) * 0.2, 0.42 + Math.floor(i / 5) * 0.28, -0.5 + (i % 5) * 0.25 + Math.floor(i / 5) * 0.1], rot: [0, (rnd(i, 3) - 0.5) * 0.15, Math.PI / 2] });
        b.add(block(0.14, 1.0, 1.35, 0.04), 'light', { at: [0.7, 0.75, 0] }).add(cyl(0.05, 0.05, 4.4, 5), 'wood', { at: [-1.3, 1.6, 0.4], rot: [0.12, 0, 0.75] }).group({ at: [-2.8, 3.2, 0.6], rot: [0.12, 0, 0.75] }, () => { b.add(block(1.1, 0.1, 0.1, 0.02), 'dark'); for (let i = 0; i < 6; i++) b.add(block(0.05, 0.3, 0.05, 0.01), 'dark', { at: [-0.45 + i * 0.18, 0.18, 0] }); });
      });
    }
    if (k === 2) { // a raft of logs with one nest
      ripples(b, 0, 0.6, [4.7, 5.4, 6.2]); clump(b, -6.2, -2.8, 1.5, 24, 4.2, 41, 4); clump(b, 5.6, -4.4, 1.5, 22, 3.8, 47, 3); clump(b, 6.9, 1.6, 0.7, 9, 2.2, 53, 1); clump(b, -6.4, 3.0, 0.6, 8, 1.8, 57, 0); post(b, 4.5, 3.6, 2.6, 0.36); post(b, -4.4, 4.2, 2.0, 0.34); for (let i = 0; i < 5; i++) pad(b, -2.5 + i * 1.5, 6.3 + Math.sin(i * 2) * 0.7, 0.42 + rnd(i, 4) * 0.35, i * 1.3);
      b.group({ at: [0, 0.35, 0.2], rot: [0, -0.2, 0] }, () => {
        for (let i = 0; i < 9; i++) b.add(cyl(0.42, 0.42, 6.6 + rnd(i, 6) * 0.6, 8), 'wood', { at: [(rnd(i, 7) - 0.5) * 0.3, 0, -3.2 + i * 0.8], rot: [0, 0, Math.PI / 2], shade: 0.86 + 0.26 * rnd(i, 8) });
        for (const x of [-2.4, 2.4]) b.add(block(0.5, 0.26, 7.4, 0.07), 'red', { at: [x, 0.5, 0] });
        for (let j = 0; j < 3; j++) for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + j * 0.2, R = 1.75 + (j === 1 ? 0.18 : 0) - (j === 2 ? 0.05 : 0); b.add(cyl(0.12, 0.09, 1.5, 5), i % 4 === 0 ? 'reed2' : i % 3 ? 'accent' : 'pale', { at: [Math.cos(a) * R, 0.55 + j * 0.24, Math.sin(a) * R], rot: [Math.PI / 2 + (rnd(i, j) - 0.5) * 0.4, 0, a + 0.25 + (rnd(i, j + 3) - 0.5) * 0.3] }); }
        b.add(lathe([[0, 0.42], [1.2, 0.5], [1.7, 0.9]], 14), 'dark'); for (const [x, z, a] of [[-0.45, 0.15, 0.4], [0.4, 0.35, -0.5], [0.05, -0.45, 1.2]]) b.add(lathe([[0, -0.5], [0.3, -0.36], [0.4, -0.05], [0.33, 0.28], [0.17, 0.5], [0, 0.56]], 10), 'light', { at: [x, 0.88, z], rot: [1.1, a, 0.3] });
      });
    }
  } else if (kind === 1) {
    const grass = (n: number, seed: number, r0: number, r1: number) => { for (let i = 0; i < n; i++) { const a = rnd(i, seed) * 6.28, d = r0 + (r1 - r0) * rnd(i, seed + 1); for (let j = 0; j < 3; j++) blade(b, Math.cos(a) * d + j * 0.08, Math.sin(a) * d, 0.45 + 0.4 * rnd(i, seed + 2 + j), 0.4, rnd(i * 3 + j, seed) * 6.28, 0.07, 'reed'); } };
    if (k === 0) { // a letterbox on a post, and one checked form
      grass(12, 61, 1.6, 3.0); post(b, -0.2, -0.7, 1.6, 0.24);
      b.group({ at: [-0.2, 2.2, -0.4], rot: [0, 0.45, 0] }, () => { const s = new Shape(); s.moveTo(-0.62, -0.55); s.lineTo(0.62, -0.55); s.lineTo(0.62, 0.15); s.absarc(0, 0.15, 0.62, 0, Math.PI, false); s.closePath(); b.add(plate(s, 2.0, 0.06, 8), 'red', { at: [0, 0, -1.1] }).add(plate(s, 0.1, 0.03, 8), 'light', { at: [0, 0, 0.88], s: [0.86, 0.86, 1] }).add(block(0.7, 0.12, 0.06, 0.02), 'dark', { at: [0, 0.18, 1.0] }).add(block(0.08, 0.95, 0.08, 0.02), 'accent', { at: [0.7, 0.55, 0.2] }).add(block(0.06, 0.34, 0.55, 0.02), 'accent', { at: [0.71, 0.92, -0.05] }); });
      b.group({ at: [1.7, 0.75, 0.9], rot: [-0.35, -0.35, 0] }, () => { b.add(block(1.3, 1.8, 0.1, 0.04), 'wood').add(block(1.1, 1.5, 0.05, 0.02), 'light', { at: [0, -0.06, 0.07] }).add(block(0.5, 0.18, 0.12, 0.04), 'dark', { at: [0, 0.82, 0.08] }).add(block(0.16, 0.42, 0.05, 0.02), 'water', { at: [-0.17, -0.16, 0.12], rot: [0, 0, 0.75] }).add(block(0.16, 0.85, 0.05, 0.02), 'water', { at: [0.15, 0.0, 0.12], rot: [0, 0, -0.55] }); });
    }
    if (k === 1) { // the training evening: a ring of stools and a chart
      grass(16, 71, 3.8, 5.0);
      b.group({ at: [-0.2, 0, -2.6], rot: [0, 0.15, 0], s: 1.25 }, () => { for (const [x, z, rx, rz] of [[-0.9, 0.1, -0.12, -0.1], [0.9, 0.1, -0.12, 0.1], [0, -0.7, 0.25, 0]]) b.add(block(0.12, 3.6, 0.12, 0.03), 'wood', { at: [x, 1.8, z], rot: [rx, 0, rz] }); b.add(block(2.5, 1.9, 0.1, 0.04), 'light', { at: [0, 2.5, 0.12], rot: [-0.12, 0, 0] }).add(block(2.5, 0.16, 0.2, 0.05), 'red', { at: [0, 3.5, 0.02], rot: [-0.12, 0, 0] }); b.group({ at: [0, 2.45, 0.2], rot: [-0.12, 0, 0] }, () => { b.add(plate(disc(0.42), 0.04, 0, 10), 'accent', { at: [-0.6, 0.1, 0] }).add(plate(ring(0.44, 0.1), 0.05, 0, 10), 'water', { at: [0.05, 0.1, 0] }).add(plate(disc(0.42), 0.03, 0, 10), 'red', { at: [0.7, 0.1, 0] }).add(block(1.9, 0.07, 0.03, 0.01), 'dark', { at: [0, -0.62, 0.02] }); }); });
      for (let i = 0; i < 6; i++) { const a = 0.25 + i / 5 * 2.65, x = Math.cos(a) * 3.1, z = Math.sin(a) * 2.7 - 0.2; b.group({ at: [x, 0, z], rot: [0, -a + Math.PI / 2, 0] }, () => { b.add(cyl(0.56, 0.5, 0.2, 10), ['red', 'accent', 'water'][i % 3], { at: [0, 1.0, 0] }); for (let j = 0; j < 3; j++) { const q = j * 2.094; b.add(cyl(0.06, 0.05, 1.05, 5), 'wood', { at: [Math.cos(q) * 0.36, 0.5, Math.sin(q) * 0.36], rot: [-Math.sin(q) * 0.16, 0, Math.cos(q) * 0.16] }); } }); }
    }
    if (k === 2) { // the van, doors open
      grass(26, 81, 6.6, 8.2); b.add(plate(blob(5.8, 4), 0.1, 0.03), 'light', { rot: flat, at: [0, 0.0, 0.6] });
      b.group({ at: [0.2, 0.1, -0.3], rot: [0, 0.55, 0], s: 1.12 }, () => {
        const s = poly([[-4.3, 0.75], [3.9, 0.75], [4.2, 1.1], [4.15, 2.0], [3.75, 2.35], [2.95, 2.55], [2.2, 4.05], [1.75, 4.35], [-4.0, 4.35], [-4.3, 4.0]]);
        b.add(plate(s, 3.4, 0.14), 'red', { at: [0, 0, -1.7] }).add(block(8.5, 0.42, 3.46, 0.1), 'light', { at: [-0.05, 1.5, 0] }).add(block(8.7, 0.32, 3.6, 0.1), 'dark', { at: [0, 0.78, 0] });
        for (const z of [1, -1]) {
          b.add(plate(poly([[1.05, 2.45], [2.7, 2.45], [2.05, 3.8], [1.05, 3.8]]), 0.06, 0.02), 'glass', { at: [0, 0, z * 1.7 - 0.02] }).add(plate(disc(0.95), 0.06, 0, 12), 'light', { at: [-1.9, 2.95, z * 1.7 - 0.02] });
          b.add(plate(poly([[-0.55, -0.1], [0.62, 0.32], [0.18, -0.5], [0.05, -0.12]]), 0.05, 0), 'water', { at: [-1.9, 2.9, z * 1.76 - 0.02], s: 1.1 });
          for (const x of [-2.7, 2.6]) b.add(cyl(0.86, 0.86, 0.5, 16), 'dark', { at: [x, 0.8, z * 1.58], rot: [Math.PI / 2, 0, 0] }).add(cyl(0.48, 0.48, 0.56, 10), 'light', { at: [x, 0.8, z * 1.58], rot: [Math.PI / 2, 0, 0] }).add(cyl(0.18, 0.18, 0.62, 8), 'accent', { at: [x, 0.8, z * 1.58], rot: [Math.PI / 2, 0, 0] });
        }
        b.group({ at: [2.93, 2.62, 0], rot: [0, 0, 0.4636] }, () => b.add(plate(poly([[-1.42, 0], [1.42, 0], [1.3, 1.5], [-1.3, 1.5]]), 0.08, 0.02), 'glass', { rot: [0, Math.PI / 2, 0] }));
        for (const z of [1.1, -1.1]) b.add(cyl(0.27, 0.3, 0.14, 10), 'accent', { at: [4.18, 1.72, z], rot: [0, 0, Math.PI / 2] });
      });
      for (const [x, y, z, w, a, c] of [[-4.2, 0.65, 3.1, 1.3, 0.3, 'wood'], [-2.8, 0.55, 4.0, 1.1, -0.2, 'accent'], [-3.6, 1.72, 3.5, 0.9, 0.7, 'light']] as [number, number, number, number, number, string][]) b.add(block(w, w * 0.86, w, 0.05), c, { at: [x, y, z], rot: [0, a, 0] }).add(block(w * 0.2, w * 0.88, w * 1.02, 0.02), 'pale', { at: [x, y, z], rot: [0, a, 0] });
    }
  } else {
    const horn = (o: Opt) => b.group(o, () => b.add(lathe([[0.02, -1.5], [0.42, -1.5], [0.5, -1.35], [0.5, -0.75], [0.42, -0.7], [0.45, -0.2], [0.75, 0.7], [1.25, 1.45], [1.5, 1.62], [1.56, 1.56], [1.32, 1.3], [0.8, 0.55], [0.3, -0.2], [0, -0.25]], 16), 'red', { shade: (x, y) => y < -0.68 ? 0.45 : Math.hypot(x, 0) > 1.45 ? 1.2 : 1 }).add(lathe([[1.5, 1.66], [1.64, 1.6], [1.6, 1.45], [1.42, 1.44]], 16), 'light').add(block(0.22, 0.95, 0.34, 0.07), 'dark', { at: [0, -0.85, 0.75], rot: [1.3, 0, 0] }));
    if (k === 0) { // a horn on a stand and a stack of letters
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b.add(cyl(0.08, 0.07, 2.2, 6), 'wood', { at: [-0.3 + Math.cos(a) * 0.45, 1.0, -0.7 + Math.sin(a) * 0.45], rot: [-Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42] }); }
      b.add(cyl(0.2, 0.26, 0.3, 8), 'dark', { at: [-0.3, 2.05, -0.7] }); horn({ at: [-0.3, 2.55, -0.55], rot: [0.95, 0.35, 0, ], s: 0.82 });
      for (let i = 0; i < 9; i++) b.add(block(1.5, 0.1, 1.05, 0.02), i % 4 === 2 ? 'accent' : 'light', { at: [1.8 + (rnd(i, 3) - 0.5) * 0.12, 0.1 + i * 0.105, 1.0], rot: [0, -0.3 + (rnd(i, 4) - 0.5) * 0.25, 0], shade: 0.92 + (i % 2) * 0.08 }); b.group({ at: [1.8, 1.06, 1.0], rot: [0, -0.35, 0] }, () => b.add(plate(poly([[-0.7, 0.48], [0.7, 0.48], [0, -0.12]]), 0.03, 0), 'pale', { rot: flat }).add(plate(disc(0.15), 0.06, 0, 8), 'red', { rot: flat, at: [0, 0.02, 0.06] }));
      for (const [x, z, a] of [[-2.1, 1.3, 0.5], [0.3, 2.3, -0.4]]) b.add(block(1.0, 0.05, 0.7, 0.02), 'light', { at: [x, 0.05, z], rot: [0, a, 0] }).add(block(0.6, 0.03, 0.08, 0.01), 'red', { at: [x, 0.09, z], rot: [0, a, 0] });
    }
    if (k === 1) { // a hall: lectern, rows of chairs, flags overhead
      b.add(block(5.4, 0.35, 2.2, 0.06), 'wood', { at: [0, 0.15, -3.0] }).group({ at: [0, 0.3, -2.8] }, () => b.add(plate(poly([[-0.6, 0], [0.6, 0], [0.8, 1.9], [-0.8, 1.9]]), 0.7, 0.05), 'red', { at: [0, 0, -0.3] }).add(block(1.9, 0.14, 1.1, 0.04), 'light', { at: [0, 1.98, 0.05], rot: [0.3, 0, 0] }).add(plate(disc(0.36), 0.06, 0, 10), 'accent', { at: [0, 1.1, 0.41] }).add(tube([[0.3, 2.0, -0.2], [0.35, 2.5, -0.15], [0.1, 2.8, 0.15]], 0.035, 6, 4), 'dark').add(cyl(0.1, 0.07, 0.26, 7), 'dark', { at: [0.05, 2.85, 0.24], rot: [1, 0, 0.3] }));
      for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.6, z = 0.4 + r2 * 1.9, c = (i + r2) % 3 === 0 ? 'accent' : (i + r2) % 3 === 1 ? 'light' : 'water'; b.group({ at: [x, 0, z] }, () => { b.add(block(1.05, 0.12, 0.95, 0.04), c, { at: [0, 0.95, 0] }).add(block(1.05, 0.75, 0.1, 0.04), c, { at: [0, 1.75, 0.5], rot: [0.12, 0, 0] }); for (const [lx, lz] of [[-0.44, -0.36], [0.44, -0.36]]) b.add(block(0.08, 0.95, 0.08, 0.02), 'dark', { at: [lx, 0.45, lz] }); for (const lx of [-0.44, 0.44]) b.add(block(0.08, 1.9, 0.08, 0.02), 'dark', { at: [lx, 0.95, 0.42], rot: [0.06, 0, 0] }); }); }
      for (const x of [-3.9, 3.9]) b.add(cyl(0.09, 0.12, 5, 6), 'wood', { at: [x, 2.5, -2.6] }).add(lathe([[0, -0.2], [0.2, 0], [0, 0.2]], 8), 'accent', { at: [x, 5.1, -2.6] });
      for (let i = 0; i < 11; i++) { const t = (i + 0.5) / 11, x = -3.9 + t * 7.8, y = 4.8 - 0.9 * Math.sin(Math.PI * t); b.add(plate(poly([[-0.33, 0], [0.33, 0], [0, -0.8]]), 0.03, 0), ['red', 'light', 'accent', 'water'][i % 4], { at: [x, y, -2.6] }); }
    }
    if (k === 2) { // a day of legal advice: law books and a balance
      const books: [number, number, number, string][] = [[6.6, 1.15, 4.6, 'red'], [6.0, 0.95, 4.2, 'water'], [5.2, 1.05, 3.8, 'accent']]; let y = 0.02;
      books.forEach(([w, h, d, c], i) => { b.group({ at: [(i - 1) * 0.15, y + h / 2, -0.4], rot: [0, 0.28 - i * 0.22, 0] }, () => { b.add(block(w - 0.35, h - 0.3, d - 0.3, 0.05), 'light', { at: [0.12, 0, 0], shade: (_x, yy) => 0.86 + 0.12 * Math.sin(yy * 60) }); for (const s of [1, -1]) b.add(block(w, 0.16, d, 0.05), c, { at: [0, s * (h / 2 - 0.08), 0] }); b.add(block(0.3, h, d, 0.12), c, { at: [-w / 2 + 0.1, 0, 0] }); for (const z of [-0.3, 0.3]) b.add(block(0.34, h + 0.02, 0.14, 0.04), 'light', { at: [-w / 2 + 0.09, 0, z * d] }); }); y += h; });
      b.group({ at: [0.1, y, -0.4], rot: [0, 0.15, 0], s: 1.18 }, () => { b.add(lathe([[0, 0.5], [0.3, 0.45], [0.95, 0.2], [1.05, 0], [0, 0]], 14), 'dark').add(cyl(0.13, 0.17, 3.6, 8), 'dark', { at: [0, 2.1, 0] }).add(lathe([[0, -0.26], [0.26, 0], [0, 0.32]], 8), 'accent', { at: [0, 4.05, 0] });
        b.group({ at: [0, 3.65, 0], rot: [0, 0, 0.09] }, () => b.add(plate(poly([[-2.4, -0.05], [0, 0.22], [2.4, -0.05], [2.4, -0.17], [0, 0.02], [-2.4, -0.17]]), 0.16, 0.03), 'dark', { at: [0, 0, -0.08] }));
        for (const s of [1, -1]) { const py = 1.75 + s * 0.22, ty = 3.52 + s * 0.22; for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.5; b.add(tube([[s * 2.36, ty, 0], [s * 2.36 + Math.cos(a) * 0.45, (ty + py) / 2, Math.sin(a) * 0.45], [s * 2.36 + Math.cos(a) * 0.9, py, Math.sin(a) * 0.9]], 0.025, 2, 3), 'dark'); } b.add(lathe([[0, -0.3], [0.6, -0.2], [1.0, 0.06], [1.04, 0.02], [0.62, -0.28], [0, -0.38]], 14), 'accent', { at: [s * 2.36, py, 0] }); if (s < 0) b.add(block(1.0, 0.7, 0.5, 0.1), 'light', { at: [-2.36, py + 0.2, 0], rot: [0, 0.4, 0] }); else for (let j = 0; j < 4; j++) b.add(block(0.9, 0.09, 0.6, 0.02), j % 2 ? 'pale' : 'light', { at: [2.36, py - 0.08 + j * 0.1, 0], rot: [0, j * 0.3, 0] }); } });
      for (const [x, z, a] of [[5.6, 3.2, 0.6], [4.4, 4.6, -0.3], [-5.4, 3.4, 0.2]]) b.add(block(1.4, 0.06, 1.0, 0.02), 'light', { at: [x, 0.06, z], rot: [0, a, 0] }).add(block(0.9, 0.03, 0.1, 0.01), 'red', { at: [x, 0.1, z], rot: [0, a, 0] });
    }
  }
  return b.done(true);
}
