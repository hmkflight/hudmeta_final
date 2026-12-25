/** Everything that can stand on, under or beside the long table. Each prop is modelled two or three times: close, middle, far. */
import { Path, Shape, Vector3, type BufferGeometry } from 'three';
import { S, Build, ball, bar, cyl, lathe, leg, setLite, slab, tube, turned, warp, type Lods } from './table-kit';

const { A, B } = S, PI = Math.PI;
type Q = 0 | 1 | 2;
const make = (l: Q[], f: (q: Q, b: Build) => Build): Lods => l.map(q => { setLite(q === 0); const g = f(q, new Build()).done(); setLite(false); return g; });
const lod = (f: (q: Q, b: Build) => Build): Lods => make([2, 1, 0], f);
const two = (f: (q: Q, b: Build) => Build): Lods => make([2, 0], f);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const curl = (g: BufferGeometry, k: number) => warp(g, v => { const t = v.x * k, r = 1 / k - v.z; v.x = Math.sin(t) * r; v.z = 1 / k - Math.cos(t) * r; });
const rr = (w: number, h: number, r: number, s: Shape | Path = new Shape()) => { const x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s as Shape; };
/** a slab lying flat, y up */
const flat = (g: BufferGeometry) => g.rotateX(-PI / 2);

// ------------------------------------------------------------------ chairs: seat top at 0.46, back towards +z
const seatShape = (w = 0.42, d = 0.4) => { const s = new Shape(); s.moveTo(-w * 0.42, -d / 2); s.quadraticCurveTo(0, -d * 0.44, w * 0.42, -d / 2); s.quadraticCurveTo(w / 2 + 0.02, -d / 2, w / 2, -d * 0.2); s.lineTo(w * 0.42, d * 0.42); s.quadraticCurveTo(w * 0.4, d / 2, w * 0.3, d / 2); s.lineTo(-w * 0.3, d / 2); s.quadraticCurveTo(-w * 0.4, d / 2, -w * 0.42, d * 0.42); s.lineTo(-w / 2, -d * 0.2); s.quadraticCurveTo(-w / 2 - 0.02, -d / 2, -w * 0.42, -d / 2); return s; };
const splay = (b: Build, q: Q, slot: number, w: number, d: number, top: number, out: number, r = 0.017, fin = 0) => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(leg([x * w, top, z * d], [x * (w + out), 0, z * (d + out)], r * 1.15, r * 0.75, q ? 7 : 4), slot, { fin }); return b; };
const spindle = (q: Q, b: Build) => {
  splay(b, q, A, 0.14, 0.13, 0.44, 0.06, 0.018);
  b.add(flat(slab(seatShape(), 0.035, 0.01, 1, q ? 5 : 1)), A, { at: [0, 0.445, 0] });
  if (q) { b.add(leg([-0.18, 0.18, 0], [0.18, 0.18, 0], 0.01, 0.01, 6), A); for (const x of [-1, 1]) b.add(leg([x * 0.18, 0.18, -0.17], [x * 0.18, 0.18, 0.17], 0.01, 0.01, 6), A); }
  const n = q ? 6 : 3; for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1; b.add(leg([t * 0.13, 0.45, 0.165], [t * 0.17, 0.86, 0.235 - t * t * 0.028], q ? 0.0085 : 0.012, 0.0075, q ? 6 : 3), A); }
  return b.add(curl(bar(0.44, 0.085, 0.024, 0.01, q ? 6 : 2), 1.6), A, { at: [0, 0.89, 0.238], rot: [0.14, PI, 0] });
};
const ladder = (q: Q, b: Build) => {
  for (const x of [-1, 1]) {
    b.add(leg([x * 0.175, 0.47, -0.17], [x * 0.18, 0, -0.18], 0.019, 0.013, q ? 7 : 4), S.oak, { fin: 2 });
    b.add(leg([x * 0.175, 0.46, 0.17], [x * 0.18, 0, 0.19], 0.019, 0.013, q ? 7 : 4), S.oak, { fin: 2 }); b.add(leg([x * 0.175, 0.46, 0.17], [x * 0.18, 0.95, 0.24], 0.019, 0.014, q ? 7 : 4), S.oak, { fin: 2 });
    if (q) { b.add(ball(0.022, 1), S.oak, { at: [x * 0.18, 0.96, 0.241] }); b.add(leg([x * 0.18, 0.2, -0.17], [x * 0.18, 0.2, 0.18], 0.01, 0.01, 6), S.oak, { fin: 3 }); }
  }
  b.add(bar(0.37, 0.05, 0.36, 0.024, 1), S.straw, { at: [0, 0.445, 0], fin: 6 });
  for (let i = 0; i < 3; i++) b.add(curl(bar(0.35, i === 2 ? 0.085 : 0.06, 0.016, 0.007, q ? 5 : 1), 1.3), A, { at: [0, 0.57 + i * 0.13, 0.192 + i * 0.018], rot: [0.14, PI, 0] });
  if (q) b.add(leg([-0.18, 0.14, -0.175], [0.18, 0.14, -0.175], 0.01, 0.01, 6), S.oak, { fin: 1 });
  return b;
};
const bentwood = (q: Q, b: Build) => {
  splay(b, q, A, 0.13, 0.13, 0.45, 0.055, 0.016);
  b.add(lathe([[0, 0.43], [0.19, 0.43], [0.208, 0.445], [0.205, 0.462], [0.185, 0.468], ...(q ? [[0.16, 0.458] as [number, number]] : []), [0, 0.456]], q ? 22 : 9), A);
  if (q) b.add(tube([[0.15, 0.2, 0], [0, 0.2, 0.15], [-0.15, 0.2, 0], [0, 0.2, -0.15]], 0.009, 18, 5, true), A);
  const hoop = (w: number, h: number): [number, number, number][] => [[-w, 0.45, 0.15], [-w * 1.12, 0.62, 0.185], [-w * 0.95, h - 0.08, 0.23], [0, h, 0.255], [w * 0.95, h - 0.08, 0.23], [w * 1.12, 0.62, 0.185], [w, 0.45, 0.15]];
  b.add(tube(hoop(0.165, 0.94), 0.0155, q ? 24 : 9, q ? 7 : 4), A); if (q) b.add(tube(hoop(0.095, 0.83), 0.011, 16, 6), A);
  return b;
};
const school = (q: Q, b: Build) => {
  const r = q ? 6 : 3;
  for (const x of [-1, 1]) {
    b.add(tube([[x * 0.17, 0, -0.17], [x * 0.17, 0.3, -0.15], [x * 0.17, 0.425, -0.13], [x * 0.17, 0.435, 0.08], [x * 0.17, 0.47, 0.16], [x * 0.17, 0.85, 0.24]], 0.0125, q ? 14 : 6, r), S.steel);
    b.add(leg([x * 0.17, 0.42, 0.02], [x * 0.18, 0, 0.21], 0.0125, 0.0125, r), S.steel);
    if (q) { b.add(cyl(0.018, 0.02, 0.03, 7), S.ink, { at: [x * 0.17, 0.015, -0.17] }); b.add(cyl(0.018, 0.02, 0.03, 7), S.ink, { at: [x * 0.18, 0.015, 0.21] }); }
  }
  b.add(warp(flat(slab(seatShape(0.42, 0.4), 0.02, 0.007, 1, q ? 5 : 1)), v => { v.y += v.x * v.x * 0.35 - Math.max(0, -v.z - 0.12) * 0.25; }), A, { at: [0, 0.448, -0.005] });
  return b.add(curl(bar(0.4, 0.21, 0.017, 0.0075, q ? 7 : 2), 1.7), A, { at: [0, 0.77, 0.225], rot: [0.16, PI, 0] });
};
const stool = (q: Q, b: Build) => {
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + 0.5; b.add(leg([Math.cos(a) * 0.1, 0.45, Math.sin(a) * 0.1], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], 0.021, 0.014, q ? 8 : 4), S.pine, { fin: 2 }); }
  if (q) b.add(tube([[0.14, 0.2, 0], [0, 0.2, 0.14], [-0.14, 0.2, 0], [0, 0.2, -0.14]], 0.009, 18, 5, true), S.pine);
  return b.add(lathe([[0, 0.43], [0.17, 0.43], [0.19, 0.445], [0.188, 0.475], [0.165, 0.484], ...(q ? [[0.1, 0.474] as [number, number]] : []), [0, 0.47]], q ? 22 : 9), A);
};
/** the alpine one with a heart cut in its back */
const heart = (q: Q, b: Build) => {
  splay(b, q, S.pine, 0.13, 0.12, 0.44, 0.07, 0.019, 2); b.add(flat(slab(seatShape(0.42, 0.38), 0.04, 0.011, 1, q ? 5 : 1)), A, { at: [0, 0.445, 0] });
  const s = new Shape(); s.moveTo(-0.09, 0); s.lineTo(0.09, 0); s.bezierCurveTo(0.1, 0.14, 0.2, 0.16, 0.205, 0.3); s.bezierCurveTo(0.21, 0.4, 0.12, 0.42, 0.07, 0.44); s.bezierCurveTo(0.03, 0.46, 0.02, 0.49, 0, 0.49); s.bezierCurveTo(-0.02, 0.49, -0.03, 0.46, -0.07, 0.44); s.bezierCurveTo(-0.12, 0.42, -0.21, 0.4, -0.205, 0.3); s.bezierCurveTo(-0.2, 0.16, -0.1, 0.14, -0.09, 0);
  if (q) { const h = new Path(); h.moveTo(0, 0.21); h.bezierCurveTo(0.03, 0.245, 0.075, 0.27, 0.07, 0.31); h.bezierCurveTo(0.065, 0.35, 0.01, 0.35, 0, 0.31); h.bezierCurveTo(-0.01, 0.35, -0.065, 0.35, -0.07, 0.31); h.bezierCurveTo(-0.075, 0.27, -0.03, 0.245, 0, 0.21); s.holes.push(h); }
  return b.add(slab(s, 0.028, 0.008, 1, q ? 5 : 2), A, { at: [0, 0.455, 0.165], rot: [0.17, 0, 0] });
};
/** the good armchair somebody carried in from the front room */
const comfy = (q: Q, b: Build) => {
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(leg([x * 0.17, 0.2, z * 0.15], [x * 0.19, 0, z * 0.18], 0.022, 0.014, q ? 7 : 4), S.walnut);
  b.add(bar(0.46, 0.14, 0.42, 0.04), A, { at: [0, 0.25, 0] }); b.add(bar(0.36, 0.13, 0.38, 0.05), B, { at: [0, 0.4, -0.02] });
  for (const x of [-1, 1]) { b.add(bar(0.1, 0.33, 0.4, 0.045), A, { at: [x * 0.225, 0.42, -0.005] }); }
  b.add(curl(bar(0.5, 0.56, 0.11, 0.05, q ? 5 : 2), 1.0), A, { at: [0, 0.62, 0.21], rot: [0.12, PI, 0] });
  if (q) for (const [x, y] of [[-0.09, 0.72], [0.09, 0.72], [0, 0.6]]) b.add(ball(0.014, 1), B, { at: [x, y, 0.168 + (y - 0.6) * 0.1] });
  return b;
};
/** folding slat chair */
const slats = (q: Q, b: Build) => {
  for (const x of [-1, 1]) { b.add(leg([x * 0.18, 0.92, 0.25], [x * 0.18, 0, -0.18], 0.015, 0.015, q ? 6 : 4), S.pine, { fin: 2 }); b.add(leg([x * 0.155, 0.45, -0.17], [x * 0.155, 0, 0.23], 0.015, 0.015, q ? 6 : 4), S.pine, { fin: 2 }); if (q) b.add(cyl(0.011, 0.011, 0.06, 7), S.brass, { at: [x * 0.17, 0.26, -0.035], rot: [0, 0, PI / 2] }); }
  for (let i = 0; i < 5; i++) b.add(bar(0.36, 0.018, 0.062, 0.006), A, { at: [0, 0.455, -0.16 + i * 0.074] });
  for (let i = 0; i < 2; i++) b.add(curl(bar(0.4, 0.09, 0.016, 0.006, q ? 4 : 1), 0.8), A, { at: [0, 0.73 + i * 0.125, 0.175 + i * 0.058], rot: [0.42, PI, 0] });
  return b;
};

// ------------------------------------------------------------------ table
const TOP = 0.76;
const leafG = (q: Q, b: Build) => { for (const x of [-1, 1]) b.add(bar(0.198, 0.05, 1.3, 0.011, q ? 2 : 1), x < 0 ? S.oak : S.pine, { at: [x * 0.1, -0.025, 0], fin: 3, sh: x < 0 ? 1.06 : 0.93 }); return b; };
const capG = (q: Q, b: Build) => { const s = new Shape(); s.moveTo(0, -0.65); s.lineTo(0.08, -0.65); s.quadraticCurveTo(0.3, -0.65, 0.3, -0.42); s.lineTo(0.3, 0.42); s.quadraticCurveTo(0.3, 0.65, 0.08, 0.65); s.lineTo(0, 0.65); return b.add(flat(slab(s, 0.05, 0.011, q ? 2 : 1, q ? 8 : 3)), S.oak, { at: [0, -0.025, 0], fin: 3 }); };
const trestle = (q: Q, b: Build) => {
  for (const z of [-1, 1]) { b.add(turned([[0.018, 0], [0.03, 0.02], [0.034, 0.045], [0.022, 0.085], [0.027, 0.15], [0.036, 0.26], [0.04, 0.36], [0.034, 0.44], [0.022, 0.485], [0.037, 0.51], [0.037, 0.53], [0.026, 0.55]], q ? 18 : 5, 30), S.walnut, { at: [0, 0, z * 0.49], fin: 2 }); b.add(bar(0.066, 0.16, 0.066, 0.01), S.walnut, { at: [0, 0.625, z * 0.49], fin: 2 }); }
  b.add(bar(0.035, 0.09, 0.95, 0.008), S.walnut, { at: [0, 0.662, 0], fin: 3 }); return b;
};

// ------------------------------------------------------------------ a place
const plate = (q: Q, b: Build) => {
  const n = q === 2 ? 44 : q ? 22 : 13;
  b.add(lathe(q === 2 ? [[0, 0], [0.105, 0], [0.12, 0.006], [0.182, 0.026]] : [[0.1, 0], [0.185, 0.026]], n), S.enamel, { sh: 0.86 });
  b.add(lathe(q === 2 ? [[0.182, 0.026], [0.197, 0.0325], [0.2, 0.036], [0.1965, 0.039], [0.184, 0.0365]] : q ? [[0.185, 0.026], [0.2, 0.035], [0.184, 0.0365]] : [[0.2, 0.034], [0.18, 0.036]], n), A);
  return b.add(lathe(q === 2 ? [[0.184, 0.0365], [0.142, 0.022], [0.128, 0.013], [0.115, 0.0095], [0, 0.0085]] : q ? [[0.184, 0.0365], [0.13, 0.013], [0, 0.0085]] : [[0.18, 0.036], [0, 0.0085]], n), S.enamel, { fin: q === 2 ? 4 : 0, sh: (x, _, z) => { const r = Math.hypot(x, z); return r > 0.11 && r < 0.135 ? 0.93 : 1; } });
};
const bowl = (q: Q, b: Build) => {
  const n = q === 2 ? 36 : q ? 18 : 10;
  b.add(lathe(q ? [[0, 0], [0.06, 0], [0.062, 0.012], [0.1, 0.03], [0.13, 0.07], [0.138, 0.094]] : [[0.06, 0], [0.138, 0.094]], n), A);
  b.add(lathe(q ? [[0.138, 0.094], [0.1435, 0.099], [0.1435, 0.103], [0.139, 0.106], [0.134, 0.102]] : [[0.138, 0.094], [0.143, 0.104], [0.132, 0.1]], n), S.enamel);
  b.add(lathe(q ? [[0.134, 0.102], [0.126, 0.078]] : [[0.132, 0.1], [0.122, 0.08]], n), S.enamel, { sh: 0.9 }); b.add(lathe(q === 2 ? [[0.129, 0.0815], [0.12, 0.0795], [0.06, 0.0805], [0, 0.0815]] : [[0.129, 0.08], [0, 0.081]], n), B);
  if (q === 2) { for (let i = 0; i < 6; i++) { const a = i * 2.4 + 0.4, r = 0.03 + (i % 3) * 0.028; b.add(bar(0.03, 0.018, 0.027, 0.006), S.crust, { at: [Math.cos(a) * r, 0.085, Math.sin(a) * r], rot: [0.3 * i, a, 0.2], fin: 5, sh: 1.15 }); } for (let i = 0; i < 9; i++) { const a = i * 1.9, r = 0.02 + (i % 4) * 0.024; b.add(bar(0.018, 0.003, 0.008, 0.0014), S.lettuce, { at: [Math.cos(a) * r, 0.0835, Math.sin(a) * r], rot: [0, a * 2, 0.1] }); } }
  else if (q) for (let i = 0; i < 3; i++) b.add(bar(0.034, 0.02, 0.03, 0.006), S.crust, { at: [Math.cos(i * 2.2) * 0.045, 0.085, Math.sin(i * 2.2) * 0.045], rot: [0, i, 0] });
  return b;
};
const tined = () => { const s = new Shape(); s.moveTo(-0.004, 0); s.lineTo(-0.0045, 0.035); s.quadraticCurveTo(-0.0155, 0.042, -0.0155, 0.06); s.lineTo(-0.0155, 0.1); s.lineTo(-0.0105, 0.1); s.lineTo(-0.0085, 0.066); s.lineTo(-0.0055, 0.066); s.lineTo(-0.0028, 0.102); s.lineTo(0.0028, 0.102); s.lineTo(0.0055, 0.066); s.lineTo(0.0085, 0.066); s.lineTo(0.0105, 0.1); s.lineTo(0.0155, 0.1); s.lineTo(0.0155, 0.06); s.quadraticCurveTo(0.0155, 0.042, 0.0045, 0.035); s.lineTo(0.004, 0); return s; };
const handle = (b: Build, q: Q, x: number, slot: number = A) => { b.add(bar(0.016, 0.0135, 0.1, 0.0055), slot, { at: [x, 0.007, 0.055] }); if (q) for (const z of [0.028, 0.08]) b.add(cyl(0.0034, 0.0034, 0.0145, 7), S.brass, { at: [x, 0.0072, z] }); };
const lift = (v: Vector3) => { v.y += Math.sin(Math.min(1, Math.max(0, -v.z / 0.1)) * PI) * 0.0045; };
const fork = (q: Q, b: Build) => { handle(b, q, 0); return q ? b.add(warp(flat(slab(tined(), 0.0044, 0.001, 1, 4)), lift), S.steel, { at: [0, 0.007, 0.008] }) : b.add(bar(0.026, 0.004, 0.1, 0.0015), S.steel, { at: [0, 0.007, -0.045] }); };
const knives = (q: Q, b: Build) => {
  handle(b, q, 0); handle(b, q, 0.044);
  const k = new Shape(); k.moveTo(-0.005, 0); k.lineTo(0.006, 0); k.lineTo(0.0075, 0.09); k.quadraticCurveTo(0.006, 0.112, -0.003, 0.118); k.quadraticCurveTo(-0.0115, 0.105, -0.0115, 0.08); k.lineTo(-0.009, 0.014);
  b.add(flat(slab(k, 0.0036, q ? 0.001 : 0, 1, q ? 4 : 1)), S.steel, { at: [0, 0.007, 0.008] });
  b.add(leg([0.044, 0.007, 0.01], [0.044, 0.007, -0.05], 0.0036, 0.0036, q ? 5 : 3), S.steel);
  return b.add(ball(0.02, q ? 1 : 0), S.steel, { at: [0.044, 0.008, -0.074], s: [0.9, 0.28, 1.4] });
};
const napkin = (q: Q, b: Build) => {
  const f = (w: number, h: number) => { const g = bar(w, 0.007, h, 0.0033, q ? 6 : 1); return q ? warp(g, v => { v.y += Math.sin(v.x * 34) * 0.0014 + Math.max(0, v.x - w * 0.32) * 0.1; }) : g; };
  b.add(f(0.115, 0.2), A, { at: [0, 0.004, 0], fin: 6 }); b.add(f(0.11, 0.196), A, { at: [0.001, 0.0112, 0.001], fin: 6, sh: 1.05 });
  if (q) { b.add(f(0.112, 0.011), S.linen, { at: [0.001, 0.0117, -0.078], sh: 0.98 }); b.add(f(0.112, 0.004), S.linen, { at: [0.001, 0.0117, -0.066] }); b.add(f(0.105, 0.19), A, { at: [0.0025, 0.0178, 0.003], fin: 6, sh: 1.1 }); b.add(f(0.106, 0.012), S.linen, { at: [0.0025, 0.0183, -0.072] }); }
  return b;
};
const mug = (q: Q, b: Build) => {
  const n = q === 2 ? 30 : q ? 14 : 7;
  b.add(lathe([[0, 0], [0.044, 0], [0.05, 0.006], [0.052, 0.095]], n), A, { fin: q === 2 ? 4 : 0 }); b.add(lathe([[0.052, 0.095], [0.0545, 0.098], [0.0515, 0.101], [0.0485, 0.097]], n), S.ink);
  if (q) b.add(lathe([[0.049, 0.099], [0.047, 0.066]], n), S.enamel, { sh: 0.85 }); b.add(lathe([[0.049, q ? 0.07 : 0.094], [0, q ? 0.07 : 0.094]], n), B);
  return q ? b.add(tube([[0.05, 0.08, 0], [0.078, 0.082, 0], [0.087, 0.055, 0], [0.076, 0.027, 0], [0.05, 0.026, 0]], 0.0062, q === 2 ? 16 : 7, q === 2 ? 8 : 5), A) : b;
};
/** compartment tray: sandwich, apple, peas */
const tray = (q: Q, b: Build) => {
  const o = rr(0.44, 0.31, 0.035); b.add(flat(slab(o, 0.014, 0.005, 1, q ? 5 : 1)), A, { at: [0, 0.009, 0] });
  const rim = rr(0.44, 0.31, 0.035); for (const [x, y, w, h] of [[-0.095, 0.0, 0.22, 0.27], [0.115, 0.072, 0.17, 0.12], [0.115, -0.068, 0.17, 0.13]]) { const p = new Path(), t = rr(w, h, 0.028); t.getPoints(q ? 5 : 1).reverse().forEach((v, i) => i ? p.lineTo(v.x + x, v.y + y) : p.moveTo(v.x + x, v.y + y)); rim.holes.push(p); }
  b.add(flat(slab(rim, 0.02, q ? 0.005 : 0, 1, q ? 5 : 1)), A, { at: [0, 0.022, 0], sh: 1.05 });
  for (const s of [0, 1]) { b.add(bar(0.125, 0.026, 0.115, 0.011), S.crust, { at: [-0.095, 0.034 + s * 0.043, s * 0.004], rot: [0, 0.35, 0], fin: 5, sh: 1.12 }); }
  b.add(bar(0.137, 0.007, 0.127, 0.003, q ? 4 : 1), S.lettuce, { at: [-0.095, 0.052, 0], rot: [0, 0.4, 0] }); b.add(bar(0.127, 0.009, 0.117, 0.003), S.flame, { at: [-0.095, 0.058, 0], rot: [0, 0.3, 0] });
  b.add(ball(0.047, q ? 2 : 0), S.red, { at: [0.115, 0.062, -0.07], s: [1, 0.92, 1] }); if (q) { b.add(leg([0.115, 0.1, -0.07], [0.124, 0.124, -0.066], 0.003, 0.004, 5), S.walnut); b.add(bar(0.034, 0.003, 0.016, 0.0014), S.leaf, { at: [0.138, 0.116, -0.066], rot: [0, 0.4, 0.3] }); }
  const n = q === 2 ? 13 : q ? 7 : 3; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 0.0135 * Math.sqrt(i) * (q === 2 ? 1 : 1.4); b.add(ball(q === 2 ? 0.0125 : 0.018, q === 2 ? 1 : 0), S.lettuce, { at: [0.115 + Math.cos(a) * r * 1.3, 0.027 + (i < 4 ? 0.01 : 0), 0.07 + Math.sin(a) * r], sh: 0.85 + 0.2 * (i % 3) / 2 }); }
  return b;
};
const milk = (q: Q, b: Build) => {
  b.add(bar(0.074, 0.1, 0.074, 0.004), S.milk, { at: [0, 0.05, 0] }); b.add(bar(0.0755, 0.036, 0.0755, 0.004), A, { at: [0, 0.03, 0] });
  if (q) for (const r of [0, PI / 2]) for (const s of [-1, 1]) b.add(ball(0.0125, 1), A, { at: [r ? s * 0.037 : 0, 0.076, r ? 0 : s * 0.037], s: r ? [0.15, 1.25, 1] : [1, 1.25, 0.15] });
  b.add(warp(bar(0.074, 0.04, 0.072, 0.002), v => { v.z *= 1 - Math.max(0, (v.y + 0.02) / 0.04) * 0.94; }), S.milk, { at: [0, 0.12, 0], sh: 0.97 }); b.add(bar(0.074, 0.022, 0.0055, 0.002), A, { at: [0, 0.148, 0] });
  return q ? b.add(leg([0.018, 0.12, 0.012], [0.03, 0.2, 0.022], 0.0042, 0.0042, 6), S.red) : b;
};

// ------------------------------------------------------------------ food for the middle of the table
const board = (b: Build, q: Q, w: number, d: number) => b.add(flat(slab(rr(w, d, 0.03), 0.018, 0.005, 1, q ? 4 : 1)), S.walnut, { at: [0, 0.009, 0], fin: 1 });
const loaf = (q: Q, b: Build) => {
  board(b, q, 0.36, 0.22);
  b.add(warp(ball(0.115, q === 2 ? 5 : q ? 2 : 1), v => { v.x *= 1.22; v.y = v.y < 0 ? v.y * 0.42 : v.y * 0.82; const k = Math.sin((v.x + v.z * 0.45) * 46); if (v.y > 0.03) v.y -= Math.max(0, k - 0.55) * 0.022; }), S.crust, { at: [0, 0.064, 0], fin: 5, sh: (x, y, z) => { const k = Math.sin((x + z * 0.45) * 46); return y > 0.09 && k > 0.35 ? 1.55 : 0.78 + (y - 0.02) * 3.2; } });
  return b;
};
const baguettes = (q: Q, b: Build) => { for (let i = 0; i < 3; i++) b.add(warp(lathe([[0, -0.24], [0.022, -0.225], [0.036, -0.17], [0.039, 0], [0.036, 0.17], [0.022, 0.225], [0, 0.24]].map((p, k, a) => k ? p : p) as [number, number][], q ? 10 : 5).rotateZ(PI / 2), v => { v.y *= 0.8; }), S.crust, { at: [i * 0.02, i === 2 ? 0.088 : 0.034, i === 2 ? 0.005 : (i - 0.5) * 0.085], rot: [0, i * 0.12 - 0.12, 0], fin: 5, sh: (x, y) => y > 0.02 && Math.sin(x * 78) > 0.4 ? 1.5 : 1 }); return b; };
const bun = (q: Q, b: Build) => b.add(warp(ball(0.062, q ? 3 : 1), v => { v.y = v.y < 0 ? v.y * 0.4 : v.y * 0.85; if (q && v.y > 0.015) v.y -= Math.max(0, 0.012 - Math.min(Math.abs(v.x), Math.abs(v.z))) * 0.9; }), S.crust, { at: [0, 0.026, 0], fin: 5, sh: (x, y, z) => q && y > 0.045 && Math.min(Math.abs(x), Math.abs(z)) < 0.012 ? 1.5 : 0.85 + y * 5 });
const apple = (q: Q, b: Build) => { b.add(warp(ball(0.052, q ? 3 : 1), v => { const r = Math.hypot(v.x, v.z); v.y -= Math.max(0, 0.022 - r) * 0.7 * Math.sign(v.y); v.x *= 1 + v.y * 1.6; v.z *= 1 + v.y * 1.6; }), S.red, { at: [0, 0.047, 0], sh: (x, y) => 0.82 + y * 3 }); if (q) { b.add(leg([0, 0.08, 0], [0.008, 0.115, 0.004], 0.003, 0.004, 5), S.walnut); b.add(bar(0.036, 0.003, 0.017, 0.0014), S.leaf, { at: [0.024, 0.106, 0.004], rot: [0, 0.4, 0.3] }); } return b; };
const pot = (q: Q, b: Build) => {
  const n = q === 2 ? 40 : q ? 18 : 9;
  b.add(lathe([[0, 0], [0.128, 0], [0.142, 0.012], [0.146, 0.05], [0.146, 0.19]], n), A, { fin: q === 2 ? 4 : 0 }); b.add(lathe([[0.146, 0.19], [0.153, 0.195], [0.153, 0.202], [0.146, 0.206], [0.139, 0.2]], n), S.enamel); b.add(lathe([[0.139, 0.2], [0.137, 0.165]], n), S.enamel, { sh: 0.85 });
  b.add(lathe(q === 2 ? [[0.138, 0.17], [0.09, 0.1685], [0.05, 0.17], [0, 0.1705]] : [[0.138, 0.17], [0, 0.17]], n), B);
  for (const x of [-1, 1]) if (q) b.add(tube([[x * 0.144, 0.15, -0.045], [x * 0.182, 0.158, -0.04], [x * 0.19, 0.16, 0], [x * 0.182, 0.158, 0.04], [x * 0.144, 0.15, 0.045]], 0.0085, q === 2 ? 14 : 7, 6), S.ink); else b.add(bar(0.05, 0.016, 0.08, 0.006), S.ink, { at: [x * 0.166, 0.155, 0] });
  if (q) { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.035 + (i % 3) * 0.03; b.add(i % 2 ? cyl(0.017, 0.017, 0.012, 9) : ball(0.015, 1), i % 2 ? S.carrot : S.lettuce, { at: [Math.cos(a) * r, 0.172, Math.sin(a) * r], rot: [0.3, 0, 0.2] }); } }
  b.add(tube([[0.03, 0.15, 0.02], [0.07, 0.22, 0.03], [0.125, 0.32, 0.045], [0.142, 0.336, 0.05], [0.148, 0.318, 0.052]], 0.0062, q ? 12 : 4, q ? 6 : 3), S.steel);
  return b;
};
const fruit = (q: Q, b: Build) => { // big bowl, round things in B
  const n = q ? 26 : 9; b.add(lathe([[0, 0], [0.07, 0], [0.074, 0.014], [0.13, 0.046], [0.165, 0.092]], n), A); b.add(lathe([[0.165, 0.092], [0.17, 0.097], [0.164, 0.1], [0.12, 0.05], [0, 0.03]], n), S.enamel);
  const P: [number, number, number][] = [[0.09, 0.09, 0], [0.028, 0.09, 0.086], [-0.073, 0.09, 0.053], [-0.073, 0.09, -0.053], [0.028, 0.09, -0.086], [0, 0.085, 0], [0.038, 0.155, 0.03], [-0.045, 0.155, 0.014], [0.012, 0.155, -0.046]];
  P.forEach((p, i) => { b.add(ball(0.05, q === 2 ? 3 : q ? 2 : 1), B, { at: p, fin: 8, sh: 0.92 + (i % 3) * 0.07 }); if (q && i > 5) { b.add(bar(0.042, 0.003, 0.019, 0.0014, 2), S.leaf, { at: [p[0] + 0.018, p[1] + 0.05, p[2]], rot: [0, i * 1.7, 0.25] }); b.add(cyl(0.004, 0.005, 0.012, 5), S.leaf, { at: [p[0], p[1] + 0.051, p[2]] }); } }); return b;
};
const jug = (q: Q, b: Build) => {
  const n = q === 2 ? 34 : q ? 16 : 8, sp = (v: Vector3) => { const t = Math.max(0, (v.y - 0.2) / 0.06); if (v.x < 0 && t > 0) { const k = Math.max(0, 1 - Math.abs(v.z) / 0.04); v.x -= k * t * 0.032; v.y += k * t * 0.012; } };
  b.add(warp(lathe([[0, 0], [0.074, 0], [0.083, 0.008], [0.088, 0.05], [0.08, 0.12], [0.061, 0.19], [0.06, 0.215], [0.068, 0.255]], n), sp), A, { fin: q === 2 ? 4 : 0 }); b.add(warp(lathe([[0.068, 0.255], [0.0715, 0.258], [0.069, 0.262], [0.062, 0.25], [0.055, 0.2], [0, 0.198]], n), sp), S.enamel);
  b.add(lathe([[0.0885, 0.05], [0.0855, 0.085]], n), S.enamel, { s: 1.012 });
  return b.add(tube([[0.062, 0.225, 0], [0.108, 0.235, 0], [0.13, 0.18, 0], [0.12, 0.11, 0], [0.084, 0.085, 0]], 0.0085, q ? 14 : 5, q ? 7 : 4), A);
};
const tin = (q: Q, b: Build) => {
  const n = q === 2 ? 26 : q ? 14 : 8; b.add(lathe(q ? [[0, 0], [0.043, 0], [0.045, 0.004], [0.0435, 0.012]] : [[0.044, 0], [0.044, 0.012]], n), S.tin); b.add(lathe([[0.0435, 0.012], [0.0435, 0.1]], n), A);
  b.add(lathe([[0.0441, 0.034], [0.0441, 0.078]], n), S.label); if (q) b.add(ball(0.019, 1), B, { at: [0, 0.056, 0.042], s: [1, 1, 0.2] });
  return b.add(lathe(q ? [[0.0435, 0.1], [0.045, 0.108], [0.043, 0.112], [0.039, 0.108], [0.036, 0.107], [0, 0.107]] : [[0.0435, 0.1], [0.044, 0.11], [0, 0.108]], n), S.tin);
};
const jar = (q: Q, b: Build) => { const n = q ? 20 : 8; b.add(lathe([[0, 0], [0.042, 0], [0.047, 0.008], [0.047, 0.08], [0.036, 0.096], [0.036, 0.1]], n), B, { sh: 1.05 }); b.add(lathe([[0.036, 0.098], [0.041, 0.099], [0.041, 0.12], [0.037, 0.123], [0, 0.123]], n), A); return b.add(bar(0.05, 0.036, 0.01, 0.003, q ? 3 : 1), S.label, { at: [0, 0.045, 0.043] }); };
const bagSides = (v: Vector3) => { const t = v.y; v.x *= 1 + 0.07 * Math.sin(t * 22 + v.z * 20) * Math.min(1, t * 6); v.z *= 1 - 0.09 * Math.max(0, Math.sin(t * 15)) * Math.min(1, t * 6); };
const bag = (q: Q, b: Build) => { // paper bag with leek, baguette, carrots
  const W = 0.105, D = 0.072, H = 0.27; const wall = (w: number, x: number, z: number, ry: number) => b.add(warp(warp(bar(w, H, 0.006, 0.0028, q ? 5 : 1), v => { const zig = q ? Math.sin(v.x * 120) * 0.0035 : 0; if (v.y > H / 2 - 0.01) v.y += zig * 2; }), v => v).rotateY(ry).translate(x, H / 2, z), S.paper, { fin: 9 });
  wall(W * 2, 0, D, 0); wall(W * 2, 0, -D, 0); wall(D * 2, W, 0, PI / 2); wall(D * 2, -W, 0, PI / 2); b.parts.forEach(p => q && warp(p, bagSides)); b.add(bar(W * 1.9, 0.01, D * 1.9, 0.004), S.paper, { at: [0, 0.2, 0], sh: 0.4 });
  if (q) b.add(ball(0.032, 1), A, { at: [0, 0.13, D + 0.004], s: [1.3, 1.3, 0.12] });
  b.add(warp(lathe([[0, -0.2], [0.03, -0.18], [0.033, 0], [0.03, 0.16], [0, 0.2]], q ? 9 : 5), v => v), S.crust, { at: [0.045, 0.27, -0.02], rot: [0.1, 0.4, -0.2], fin: 5, sh: (_, y) => Math.sin(y * 90) > 0.45 ? 1.45 : 1 });
  b.add(leg([-0.04, 0.2, -0.02], [-0.065, 0.36, -0.03], 0.018, 0.021, q ? 8 : 4), S.milk); for (let i = 0; i < (q ? 5 : 2); i++) { const a = i / (q ? 4 : 1) - 0.5; b.add(warp(bar(0.03, 0.15, 0.006, 0.0025, 1), v => { v.x += (v.y + 0.07) * (v.y + 0.07) * a * 7; v.z += (v.y + 0.07) * 0.3 * Math.sin(i * 3); }), i % 2 ? S.leaf : S.lettuce, { at: [-0.066 + a * 0.02, 0.425, -0.03] }); }
  for (let i = 0; i < 2; i++) { b.add(ball(0.038, q ? 2 : 0), i ? S.red : S.orange, { at: [-0.02 + i * 0.045, 0.27, 0.035 - i * 0.02] }); } return b;
};
const crate = (q: Q, b: Build) => { // slatted box of veg
  const W = 0.4, D = 0.27; for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { b.add(bar(W, 0.05, 0.012, 0.004), S.pine, { at: [0, 0.035 + r * 0.062, s * D / 2], fin: 1, sh: 0.94 + r * 0.05 }); b.add(bar(0.012, 0.05, D, 0.004), S.pine, { at: [s * W / 2, 0.035 + r * 0.062, 0], fin: 3, sh: 0.9 + r * 0.05 }); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(bar(0.024, 0.2, 0.024, 0.005), S.oak, { at: [x * (W / 2 - 0.02), 0.1, z * (D / 2 - 0.02)], fin: 2 }); b.add(bar(W - 0.02, 0.02, D - 0.02, 0.004), S.dark, { at: [0, 0.12, 0] });
  const V: [number, number, number, number, number][] = [[-0.12, 0.2, 0.05, 0.085, S.lettuce], [-0.03, 0.19, -0.06, 0.055, S.red], [0.05, 0.19, -0.075, 0.055, S.red], [0.0, 0.185, 0.07, 0.05, S.orange], [0.08, 0.2, 0.01, 0.055, S.red], [-0.12, 0.18, -0.085, 0.05, S.orange]];
  V.forEach(([x, y, z, r, c]) => { b.add(warp(ball(r, q === 2 ? 3 : q ? 2 : 1), v => { if (c === S.lettuce) { const k = 1 + Math.sin(Math.atan2(v.z, v.x) * 7 + v.y * 40) * 0.07; v.x *= k; v.z *= k; } }), c, { at: [x, y, z], sh: (_, yy) => 0.8 + (yy - y + r) * 3 }); });
  for (let i = 0; i < 4; i++) { b.add(cyl(0.021, 0.005, 0.2, q ? 8 : 4), S.carrot, { at: [0.135 + (i % 2) * 0.026, 0.21 + (i > 1 ? 0.028 : 0), 0.0 + i * 0.022], rot: [-1.15, 0, 0.12 * i], sh: (_, y) => Math.sin(y * 260) > 0.8 ? 0.85 : 1 }); if (q) for (let k = 0; k < 3; k++) b.add(leg([0.137 + (i % 2) * 0.026, 0.25, -0.085 + i * 0.02], [0.12 + k * 0.03, 0.31 + (k % 2) * 0.02, -0.15 + i * 0.02], 0.004, 0.006, 4), S.leaf); } return b;
};
const candle = (q: Q, b: Build) => { const n = q ? 18 : 7; b.add(lathe([[0, 0], [0.058, 0], [0.063, 0.008], [0.045, 0.012], [0.016, 0.02], [0.012, 0.05], [0.022, 0.062], [0.024, 0.075], [0, 0.075]], n), S.brass); b.add(lathe([[0.0155, 0.07], [0.0145, 0.205], [0.011, 0.21], [0, 0.206]], q ? 12 : 6), A); if (q) { b.add(leg([0, 0.2, 0], [0.001, 0.222, 0], 0.0015, 0.0015, 4), S.ink); b.add(tube([[0.015, 0.19, 0.003], [0.018, 0.17, 0.004], [0.017, 0.155, 0.004]], 0.004, 5, 5), A); } return b.add(lathe([[0, 0.214], [0.009, 0.227], [0.0085, 0.24], [0.003, 0.262], [0, 0.27]], q ? 10 : 5), S.flame, { fin: 7, sh: (_, y) => 0.8 + (0.27 - y) * 9 }); };
const bowlStack = (q: Q, b: Build) => { const n = q ? 26 : 9; for (let i = 0; i < 6; i++) { const y = i * 0.034; b.add(lathe([[0.06, y], [0.1, y + 0.03], [0.13, y + 0.07], [0.138, y + 0.094]], n), i % 2 ? A : B); b.add(lathe([[0.138, y + 0.094], [0.1435, y + 0.1], [0.137, y + 0.104], [0.13, y + 0.09]], n), S.enamel); } return b.add(lathe([[0.134, 0.27], [0.1, 0.2], [0, 0.185]], n), S.enamel, { sh: 0.94 }); };
const books = (q: Q, b: Build) => { [[0.2, 0.04, 0.15, A, 0.1], [0.18, 0.03, 0.14, S.leaf, -0.15], [0.17, 0.045, 0.125, B, 0.22]].reduce((y, [w, h, d, c, r]) => { b.add(bar(w, 0.006, d, 0.0025), c, { at: [0, y + 0.003, 0], rot: [0, r, 0] }); b.add(bar(w, 0.006, d, 0.0025), c, { at: [0, y + h - 0.003, 0], rot: [0, r, 0] }); b.add(bar(w, h - 0.004, 0.007, 0.003), c, { at: [Math.sin(r) * d / 2, y + h / 2, Math.cos(r) * d / 2], rot: [0, r, 0] }); b.add(bar(w - 0.012, h - 0.011, d - 0.01, 0.001), S.milk, { at: [0, y + h / 2, 0], rot: [0, r, 0] }); return y + h; }, 0); return b; };

// ------------------------------------------------------------------ who sits here (things, not people)
const backpack = (q: Q, b: Build) => {
  const f = (v: Vector3) => { const t = Math.max(0, v.y - 0.06); v.x *= 1 - t * 1.6; v.z *= 1 - t * 1.3; }; b.add(warp(bar(0.29, 0.34, 0.17, 0.065, q ? 3 : 1), f), A, { at: [0, 0.18, 0] }); b.add(warp(bar(0.21, 0.15, 0.07, 0.03, q ? 3 : 1), v => v), B, { at: [0, 0.115, -0.09] });
  if (q) { b.add(bar(0.17, 0.008, 0.012, 0.0035), S.brass, { at: [0, 0.165, -0.126] }); b.add(tube([[-0.1, 0.25, -0.073], [-0.09, 0.315, -0.06], [0, 0.338, -0.05], [0.09, 0.315, -0.06], [0.1, 0.25, -0.073]], 0.005, 14, 5), S.brass); b.add(ball(0.013, 1), S.red, { at: [0.075, 0.15, -0.132] }); for (const x of [-1, 1]) b.add(tube([[x * 0.08, 0.32, 0.06], [x * 0.1, 0.27, 0.13], [x * 0.1, 0.12, 0.13], [x * 0.12, 0.04, 0.07]], 0.012, 8, 4), B); }
  return b.add(tube([[-0.035, 0.335, 0], [-0.03, 0.375, 0], [0.03, 0.375, 0], [0.035, 0.335, 0]], 0.0085, q ? 10 : 4, q ? 6 : 3), B);
};
const football = (q: Q, b: Build) => { b.add(ball(0.13, q ? 5 : 2), S.milk, { at: [0, 0.13, 0], sh: (x, y, z) => { let m = 0; const l = Math.hypot(x, y - 0.13, z), t = 1.618; for (const [a, c] of [[1, t], [-1, t], [1, -t], [-1, -t]]) for (const v of [[0, a, c], [a, c, 0], [c, 0, a]]) m = Math.max(m, (x * v[0] + (y - 0.13) * v[1] + z * v[2]) / l / 1.902); return m > 0.93 ? 0.16 : 1; } }); return b; };
/** knitted bobble hat on a folded coat */
const hat = (q: Q, b: Build) => { for (let i = 0; i < 3; i++) b.add(warp(bar(0.34 - i * 0.02, 0.045, 0.27 - i * 0.015, 0.02, q ? 4 : 1), v => { v.y += Math.sin(v.x * 17 + i) * 0.005; }), i === 1 ? S.walnut : B, { at: [0, 0.024 + i * 0.043, 0], rot: [0, i * 0.05, 0], fin: 9 }); if (q) for (let i = 0; i < 3; i++) b.add(cyl(0.012, 0.012, 0.007, 9), S.brass, { at: [-0.08 + i * 0.08, 0.134, -0.09] });
  b.add(lathe([[0.1, 0.13], [0.116, 0.137], [0.117, 0.178], [0.108, 0.186]], q ? 22 : 9), S.linen, { fin: q ? 10 : 0 }); b.add(lathe([[0.108, 0.18], [0.112, 0.21], [0.098, 0.255], [0.06, 0.292], [0, 0.305]], q ? 22 : 9), A, { fin: q ? 10 : 0 }); return b.add(warp(ball(0.044, q ? 3 : 1), v => { const k = q ? 1 + 0.13 * Math.sin(v.x * 260) * Math.sin(v.y * 240) * Math.sin(v.z * 250 + 1) : 1; v.multiplyScalar(k); }), S.linen, { at: [0, 0.325, 0] }); };
const plant = (q: Q, b: Build) => { b.add(lathe([[0, 0], [0.066, 0], [0.09, 0.12], [0.1, 0.122], [0.1, 0.15], [0.085, 0.15], [0.08, 0.13], [0, 0.128]], q ? 20 : 8), S.carrot, { sh: 0.85, fin: 9 }); const n = q ? 11 : 6; for (let i = 0; i < n; i++) { const a = i * 2.4, t = 0.35 + (i % 4) * 0.22; b.add(warp(bar(0.28 + 0.03 * (i % 3), 0.006, 0.085, 0.0026, q ? 5 : 2), v => { const u = v.x + 0.14; v.z *= Math.sin(clamp01(u / 0.29) * PI) + 0.1; v.y += Math.sin(u * 5) * 0.1 - v.z * v.z * 7; }).rotateY(-PI / 2), i % 2 ? S.leaf : S.lettuce, { at: [Math.sin(a) * 0.09 * t, 0.2 + 0.07 * (1 - t), Math.cos(a) * 0.09 * t], rot: [-1.35 + t, a, 0] }); } return b; };

// ------------------------------------------------------------------ the biggest gifts
const shelf = (q: Q, b: Build) => {
  const W = 0.56, D = 0.19, H = 0.72; for (const x of [-1, 1]) b.add(bar(0.026, H, D, 0.008), A, { at: [x * W / 2, H / 2, 0] });
  for (let i = 0; i < 4; i++) b.add(bar(W, 0.022, D - 0.006, 0.006), S.pine, { at: [0, 0.03 + i * 0.216, 0], fin: 1 }); b.add(bar(W, H - 0.05, 0.01, 0.003), S.walnut, { at: [0, H / 2, -D / 2 + 0.01], fin: 1, sh: 0.8 });
  const c = new Shape(); c.moveTo(-W / 2 - 0.02, 0); c.lineTo(W / 2 + 0.02, 0); c.lineTo(W / 2 + 0.02, 0.03); c.quadraticCurveTo(W * 0.3, 0.035, W * 0.2, 0.075); c.quadraticCurveTo(0, 0.125, -W * 0.2, 0.075); c.quadraticCurveTo(-W * 0.3, 0.035, -W / 2 - 0.02, 0.03); return b.add(slab(c, 0.03, 0.007, 1, q ? 6 : 2), A, { at: [0, H - 0.004, D / 2 - 0.018] });
};
const lunchbox = (q: Q, b: Build) => { b.add(bar(0.26, 0.085, 0.16, 0.026), A, { at: [0, 0.043, 0] }); b.add(bar(0.262, 0.034, 0.162, 0.016), B, { at: [0, 0.092, 0] }); if (q) { for (const x of [-1, 1]) b.add(bar(0.024, 0.034, 0.012, 0.004), S.brass, { at: [x * 0.075, 0.078, 0.082] }); } return b.add(tube([[-0.055, 0.104, 0], [-0.045, 0.132, 0], [0.045, 0.132, 0], [0.055, 0.104, 0]], 0.0075, q ? 10 : 4, q ? 6 : 4), S.ink); };
const tier = (q: Q, b: Build) => { const n = q ? 34 : 12; const lip = (y: number, r: number) => { b.add(lathe([[0, y], [r, y], [r + 0.012, y + 0.02], [r + 0.004, y + 0.022], [r - 0.004, y + 0.01], [0, y + 0.01]], n), A); }; lip(0.04, 0.3); lip(0.27, 0.225); lip(0.48, 0.15); b.add(lathe([[0, 0], [0.12, 0], [0.12, 0.012], [0.03, 0.04], [0.014, 0.05], [0.012, 0.26], [0.022, 0.27], [0.012, 0.28], [0.012, 0.47], [0.02, 0.48], [0.01, 0.5], [0.009, 0.64], [0, 0.64]], q ? 12 : 6), S.brass); return b.add(tube([[0.032, 0.67, 0], [0, 0.702, 0], [-0.032, 0.67, 0], [0, 0.638, 0]], 0.006, q ? 18 : 8, 6, true), S.brass); };

export const CHAIRS = ['spindle', 'ladder', 'bentwood', 'school', 'heart', 'slats', 'stool', 'comfy'];
export const props = (): Record<string, Lods> => ({
  spindle: two(spindle), ladder: two(ladder), bentwood: two(bentwood), school: two(school), heart: two(heart), slats: two(slats), stool: two(stool), comfy: two(comfy),
  leaf: two(leafG), cap: two(capG), trestle: two(trestle), plate: lod(plate), bowl: lod(bowl), fork: two(fork), knives: two(knives), napkin: two(napkin), mug: lod(mug), tray: lod(tray), milk: two(milk),
  loaf: lod(loaf), bun: two(bun), apple: two(apple), baguettes: two(baguettes), pot: lod(pot), fruit: lod(fruit), jug: lod(jug), tin: lod(tin), jar: two(jar), bag: two(bag), crate: lod(crate), candle: two(candle), bowlStack: two(bowlStack), books: two(books),
  backpack: two(backpack), football: two(football), hat: two(hat), plant: two(plant), shelf: two(shelf), lunchbox: two(lunchbox), tier: two(tier),
});
export { TOP };
