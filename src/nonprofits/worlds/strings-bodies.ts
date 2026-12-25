/** The three instruments: a cello, a stage arch, and a shell on a drum. Each stands on y = 0 and says where its strings run. */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, LatheGeometry, Matrix4, MeshPhysicalMaterial, MeshStandardMaterial, Path, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, QuadraticBezierCurve3, type Material, type Texture } from 'three';
import type { Palette } from '../core/types';
import { clamp, drawn, lerp, rbox as soft, smooth } from '../core/kit';
import { Pile, at, carry, tone, type Key } from './quilt-parts';

/** ax ay az bx by bz cx cy cz radius: a string from a to b, pulled toward c in the middle */
export type Layout = (i: number, n: number, o: Float32Array, k: number) => void;
export type Body = { parts: { geo: BufferGeometry; mat: Material; cast?: boolean }[]; layout: Layout; paint(p: Palette): void; free(): void; tall: number };
export const FIELDS = 10;
/** at a hand's width on screen a rounded edge cannot be seen */
const plain: typeof soft = (w, h, d) => new BoxGeometry(w, h, d);
const V = (x: number, y: number, z: number) => new Vector3(x, y, z), lathe = (a: number[][], n: number) => new LatheGeometry(a.map(q => new Vector2(q[0], q[1])), n);
export const lum = (s: string) => { const k = new Color(s); return .3 * k.r + .59 * k.g + .11 * k.b; };
export const isDark = (p: Palette) => lum(p.bg) < .3;
/** wood, dark wood and brass for a palette, always readable against its backdrop */
export const woods = (p: Palette) => {
  const L = [...p.c].sort((a, b) => lum(b) - lum(a));
  return { L, red: p.c[2], wood: p.c[0], pale: L[0], ebony: '#' + new Color(L[5]).lerp(new Color('#120608'), .45).getHexString() };
};
export const lacquer = (env: Texture, o: Partial<{ map: Texture; rough: number; coat: number; metal: number }> = {}) => new MeshPhysicalMaterial({ vertexColors: !o.map, map: o.map ?? null, roughness: o.rough ?? .42, metalness: o.metal ?? 0, clearcoat: o.coat ?? 1, clearcoatRoughness: .1, envMap: env, envMapIntensity: .6, side: DoubleSide });
export const brass = (env: Texture) => new MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: 1, envMap: env, envMapIntensity: 1.5 });

/* ---------------- cello ---------------- */
const HALF: [number, number][] = (() => {
  const s = new Path(); s.moveTo(0, 0);
  s.bezierCurveTo(1.2, -.02, 2.22, .5, 2.26, 1.72); s.bezierCurveTo(2.28, 2.45, 1.86, 2.72, 2.02, 3.14);
  s.bezierCurveTo(1.52, 3.2, 1.24, 3.6, 1.22, 4.1); s.bezierCurveTo(1.2, 4.58, 1.38, 4.86, 1.78, 5.0);
  s.bezierCurveTo(1.62, 5.3, 1.76, 5.62, 1.76, 6.05); s.bezierCurveTo(1.74, 6.95, 1.1, 7.36, .42, 7.44); s.lineTo(0, 7.46);
  const out: [number, number][] = []; s.curves.forEach((c, i) => { const n = i === 6 ? 1 : i % 5 ? 7 : 10; for (let k = i ? 1 : 0; k <= n; k++) { const q = c.getPoint(k / n); out.push([q.x, q.y]); } }); return out;
})();
function ringPts(): [number, number][] { const r = HALF.slice(0, -1), l = HALF.slice(1).reverse().map(([x, y]) => [-x, y] as [number, number]); return [...r, ...l]; }
const spine = (y: number) => clamp(y, 1.5, 6.2);
/** arched plate: flat lip, shallow channel, then the swell */
function plate(H: number, low: boolean) {
  const pts = ringPts(), n = pts.length, rs = low ? [0, .3, .55, .75, .88, .94, 1] : [0, .18, .36, .52, .66, .78, .87, .93, .97, 1], pos: number[] = [], uv: number[] = [], ix: number[] = [];
  const ht = (r: number) => H * (1 - smooth(clamp(r / .95))) + .05 * smooth(clamp((r - .92) / .06)) - .035 * Math.exp(-(((r - .91) / .05) ** 2));
  const ring = (r: number, z: number) => pts.forEach(([x, y]) => { const Y = lerp(spine(y), y, r); pos.push(x * r, Y, z); uv.push((x * r + 2.4) / 4.8, Y / 7.5); });
  rs.forEach(r => ring(r, ht(r))); ring(1.012, .0); ring(1.0, -.1); ring(.965, -.13);
  for (let k = 0; k < rs.length + 2; k++) for (let j = 0; j < n; j++) { const a = k * n + j, b = k * n + (j + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function ribs() {
  const pts = ringPts(), n = pts.length, pos: number[] = [], ix: number[] = [];
  for (const z of [-.62, .56]) pts.forEach(([x, y]) => pos.push(x * .945, lerp(spine(y), y, .945), z));
  for (let j = 0; j < n; j++) { const b = (j + 1) % n; ix.push(j, b, j + n, b, b + n, j + n); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const mixHex = (a: string, b: string, t: number) => '#' + new Color(a).lerp(new Color(b), t).getHexString();
/** the front: grain, a sunburst worn pale in the middle, inlaid edge line, sound holes with a lit inner edge */
function front(g: CanvasRenderingContext2D, W: number, H: number, p: Palette) {
  const w = woods(p), hot = mixHex(mixHex(w.wood, '#f08a24', .5), '#8a3208', .22), deep = mixHex(w.red, '#4a0f06', .72), sx = W / 4.8, sy = H / 7.5, X = (x: number) => (x + 2.4) * sx, Y = (y: number) => H - y * sy;
  g.fillStyle = hot; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = i / 260 * W + Math.sin(i * 12.9) * 2, k = .5 + .5 * Math.sin(i * 78.2); g.strokeStyle = `rgba(70,22,6,${.05 + .15 * k})`; g.lineWidth = W / 900 * (.6 + 1.6 * k); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5 * Math.sin(i), H * .35, x - 5 * Math.cos(i * .7), H * .7, x, H); g.stroke(); }
  const outline = (k: number) => { g.beginPath(); ringPts().forEach(([x, y], i) => { const px = X(x * k), py = Y(lerp(spine(y), y, k)); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); };
  // darker toward the edge: many thin outlines, each a little stronger
  for (let i = 0; i < 46; i++) { const k = 1.03 - i * .0125; outline(k); g.lineJoin = 'round'; g.strokeStyle = deep; g.globalAlpha = .4 * (1 - i / 46) ** 1.4; g.lineWidth = W * .02; g.stroke(); } g.globalAlpha = 1;
  outline(.925); g.strokeStyle = '#1c0a06'; g.lineWidth = W * .0085; g.stroke(); outline(.925); g.strokeStyle = mixHex(hot, '#fff0d0', .5); g.lineWidth = W * .0032; g.stroke();
  for (const s of [-1, 1]) {
    const f = () => { g.save(); g.translate(X(s * .98), Y(3.42)); g.scale(s * sx, -sy); g.rotate(.13);
      g.beginPath(); g.moveTo(-.33, .62); g.bezierCurveTo(-.36, .98, .02, .98, .04, .62); g.bezierCurveTo(.05, .3, -.02, .12, .06, -.06); g.bezierCurveTo(.12, -.3, .1, -.52, .16, -.66); g.bezierCurveTo(.2, -.98, .5, -.9, .47, -.62);
      g.bezierCurveTo(.44, -.86, .27, -.82, .24, -.58); g.bezierCurveTo(.2, -.36, .24, -.2, .18, 0); g.bezierCurveTo(.12, .2, .18, .4, .15, .64); g.bezierCurveTo(.1, 1.08, -.4, 1.05, -.33, .62); g.closePath(); g.restore(); };
    f(); g.save(); g.shadowColor = 'rgba(60,14,4,.9)'; g.shadowBlur = W * .012; g.strokeStyle = mixHex(hot, '#fff2cc', .45); g.lineWidth = W * .009; g.stroke(); g.restore(); g.fillStyle = '#180605'; g.fill();
    for (const [a, b, r] of [[-.2, .56, .125], [.36, -.56, .14]]) { const c = Math.cos(.13), q = Math.sin(.13); g.beginPath(); g.ellipse(X(s * (.98 + a * c - b * q)), Y(3.42 + a * q + b * c), r * sx, r * sy, 0, 0, 7); g.fillStyle = '#180605'; g.fill(); }
    g.fillStyle = '#180605'; g.fillRect(X(s * 1.09) - sx * .12, Y(3.4) - 2, sx * .24, H * .005);
  }
}
export function cello(env: Texture, low: boolean, p0: Palette): Body {
  let pal = p0; const Y0 = 1.05, tex = drawn(low ? 768 : 1280, low ? 1200 : 2000, (g, w, h) => front(g, w, h, pal));
  const top = plate(.6, low); top.translate(0, Y0, .66);
  const pw = new Pile(), pe = new Pile(), pb = new Pile(), m = (x = 0, y = 0, z = 0, a = 0, b = 0, c = 0, s: number | [number, number, number] = 1) => at(x, y + Y0, z, a, b, c, s);
  const back = plate(.42, true); back.rotateY(Math.PI); pw.add(back, [2, .42], m(0, 0, -.7)); pw.add(ribs(), [2, .46], m());
  // neck, pegbox and scroll in one sweep
  const cy = 12.32, cz = .16, scroll = (t: number, o: Vector3) => {
    if (t < .4) { const k = t / .4; o.set(0, lerp(6.9, 11.35, k), lerp(.36, .5, k) - .1 * smooth(clamp((k - .86) / .14))); return; }
    if (t < .55) { const k = (t - .4) / .15; o.set(0, lerp(11.35, cy - .3, k), lerp(.4, cz - .62, k)); return; }
    const k = (t - .55) / .45, a = Math.PI * 1.14 - k * Math.PI * 4.1, r = .69 * (1 - k) ** .85 + .085; o.set(0, cy + Math.sin(a) * r, cz + Math.cos(a) * r);
  };
  pw.add(carry(scroll, t => t < .4 ? .29 - .06 * t / .4 : t < .55 ? .24 : lerp(.22, .46, smooth((t - .55) / .45)), t => t < .4 ? .3 - .12 * smooth(clamp(t / .1)) : t < .55 ? .22 : lerp(.17, .1, (t - .55) / .45), low ? 40 : 60, low ? 7 : 10, V(0, 0, 1), .75, true, V(1, 0, 0)), [2, .5], m());
  const heel = soft(.62, .75, .95, .12, 2); pw.add(heel, [2, .46], m(0, 7.2, .12));
  // ebony: fingerboard, nut, tailpiece, pegs
  pe.add(carry((t, o) => o.set(0, lerp(4.3, 11.12, t), lerp(1.86, .84, t)), t => lerp(.36, .235, t), () => .105, low ? 6 : 12, low ? 8 : 14, V(0, 0, 1), .62), 'ebony', m());
  pe.add(soft(.5, .1, .16, .03, 1), 1, m(0, 11.14, .93));
  pe.add(carry((t, o) => o.set(0, lerp(.32, 2.35, t), lerp(.98, 1.75, t)), t => lerp(.15, .37, t ** .7), () => .08, low ? 5 : 9, 10, V(0, 0, 1), .7), 'ebony', m());
  const peg = lathe([[0, 0], [.055, 0], [.075, .8], [.1, .84], [.1, .9], [.06, .95], [.06, 1.05], [.2, 1.16], [.24, 1.32], [.17, 1.47], [0, 1.52]], low ? 7 : 12);
  [[11.45, 1], [11.72, -1], [11.98, 1], [11.62, -1]].forEach(([y, s], i) => pe.add(peg, 'ebony', m(-s * .42, y, .28 - (y - 11.35) * .75, 0, i * .5, -s * Math.PI / 2, [1, 1, .62])));
  // bridge: carved maple with a heart and two legs
  const b = new Shape(); b.moveTo(-.62, 0); b.lineTo(-.3, 0); b.quadraticCurveTo(-.3, .22, 0, .24); b.quadraticCurveTo(.3, .22, .3, 0); b.lineTo(.62, 0); b.quadraticCurveTo(.62, .16, .46, .24); b.quadraticCurveTo(.36, .34, .5, .5); b.quadraticCurveTo(.6, .62, .5, .74); b.quadraticCurveTo(0, 1.06, -.5, .74); b.quadraticCurveTo(-.6, .62, -.5, .5); b.quadraticCurveTo(-.36, .34, -.46, .24); b.quadraticCurveTo(-.62, .16, -.62, 0);
  const hole = new Path(); hole.moveTo(0, .4); hole.bezierCurveTo(-.2, .56, -.16, .72, 0, .62); hole.bezierCurveTo(.16, .72, .2, .56, 0, .4); b.holes.push(hole); for (const s of [-1, 1]) { const h2 = new Path(); h2.absellipse(s * .32, .56, .085, .11, 0, Math.PI * 2, false); b.holes.push(h2); }
  const bg = new ExtrudeGeometry(b, { depth: .07, bevelEnabled: true, bevelSize: .018, bevelThickness: .03, bevelSegments: 1, curveSegments: low ? 5 : 9 }); pw.add(bg, [1, 1.1], m(0, 3.42, 1.18, Math.PI / 2, 0, 0));
  // strings between tailpiece and bridge, over the bridge
  const sx = [-.4, -.14, .14, .4], sz = [2.06, 2.13, 2.13, 2.06];
  for (let i = 0; i < 4; i++) { pb.add(new TubeGeometry(new QuadraticBezierCurve3(V(sx[i] * .62, 2.3, 1.84), V(sx[i] * .8, 2.86, 1.99), V(sx[i], 3.4, sz[i])), 3, .022, 5), 1, m()); pb.add(new CylinderGeometry(.045, .045, .16, 8), 0, m(sx[i] * .62, 2.16, 1.87, .4)); }
  pb.add(lathe([[0, -1.05], [.03, -1.0], [.055, -.8], [.055, -.05], [.16, -.02], [.18, .1], [0, .12]], 12), 0, m(0, 0, 0)); pb.add(new TorusGeometry(.1, .03, 6, 12), 0, m(0, .3, 1.0, .5));
  const lay: Layout = (i, _n, o, k) => { const j = i % 4, on = i < 4; o.set([sx[j], 3.42 + Y0, sz[j], sx[j] * .42, 11.14 + Y0, .99 - Math.abs(j - 1.5) * .02, 0, 0, 0, on ? .034 - j * .004 : 0], k); };
  return pack([{ geo: top, mat: lacquer(env, { map: tex, rough: .38 }) }, { pile: pw, mat: lacquer(env, { rough: .4 }) }, { pile: pe, mat: lacquer(env, { rough: .32 }) }, { pile: pb, mat: brass(env) }], lay, 14.1, p0, p => { pal = p; tex.redraw(); }, () => tex.dispose());
}

/* ---------------- stage ---------------- */
export function stage(env: Texture, low: boolean, p0: Palette, mini = false): Body {
  const rbox = mini ? plain : soft;
  const pw = new Pile(), pb = new Pile(), pf = new Pile(), n = low ? 12 : 20;
  // platform: boards, apron, curved steps
  pw.add(rbox(16.2, 1.0, 6.4, .12, 2), 3, at(0, .5, -.4)); for (let i = 0; i < 19; i++) pw.add(low ? new BoxGeometry(.78, .12, 6.0) : rbox(.8, .12, 6.0, .03, 1), [0, [.95, .8, 1.06, .88][i * 7 % 4]], at(-7.38 + i * .82, 1.05, -.4));
  pb.add(rbox(16.4, .16, .2, .05, 1), 0, at(0, 1.0, 2.86)); pb.add(rbox(16.4, .1, .16, .04, 1), 0, at(0, .16, 2.86));
  for (let i = 0; i < 15; i++) pf.add(new BoxGeometry(.62, .5, .08), i % 2 ? 2 : 'ebony', at(-7 + i, .58, 2.84));
  for (const [r, y] of [[2.5, .18], [1.9, .5]]) { const s = new CylinderGeometry(r, r + .06, .34, low ? 24 : 40, 1, false, -Math.PI / 2, Math.PI); pw.add(s, [0, y > .3 ? 1.1 : .85], at(0, y, 2.86)); }
  // footlights: brass shells
  for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) { const s = new SphereGeometry(.36, 10, 6, 0, Math.PI, 0, Math.PI / 2); pb.add(s, 1, at(-6.4 + i * 1.6, 1.1, 2.45, -.25, 0, 0, [1, 1, .7])); pf.add(new SphereGeometry(.13, 8, 6), [1, 1.5], at(-6.4 + i * 1.6, 1.26, 2.3)); }
  // columns with flutes
  for (const s of [-1, 1]) {
    const X = s * 6.55; pw.add(rbox(1.9, 9.4, 1.0, .1, 2), 3, at(s * 6.95, 5.6, -.3)); pw.add(rbox(1.75, .7, 1.75, .1, 2), 0, at(X, 1.4, .8)); pw.add(rbox(1.45, .3, 1.45, .08, 2), 2, at(X, 1.86, .8));
    pw.add(lathe([[.62, 2.0], [.66, 2.1], [.62, 2.2], [.53, 2.35], [.5, 4.8], [.45, 8.6], [.52, 8.7], [.45, 8.8]], n), 1, at(X, 0, .8));
    for (let k = 0; k < 10; k++) { if (low && k > 4) break; const a = k / 10 * Math.PI * 2; pw.add(new CylinderGeometry(.05, .062, 6.1, 5), 2, at(X + Math.cos(a) * .475, 5.45, .8 + Math.sin(a) * .475)); }
    pb.add(new TorusGeometry(.6, .1, 8, n), 0, at(X, 2.28, .8, Math.PI / 2)); pb.add(new TorusGeometry(.52, .08, 8, n), 0, at(X, 8.62, .8, Math.PI / 2));
    for (const q of [-1, 1]) pb.add(carry((t, o) => { const a = -.4 + t * 8, r = .36 * (1 - t * .82); o.set(q * (.42 + Math.cos(a) * r * .9), Math.sin(a) * r, 0); }, t => .085 * (1 - t * .5), () => .28, low ? 16 : 26, 6, V(0, 0, 1), .8), 0, at(X, 9.0, .8));
    pw.add(rbox(1.7, .36, 1.6, .08, 2), 0, at(X, 9.55, .7)); pw.add(rbox(1.95, .2, 1.8, .06, 2), 2, at(X, 9.82, .7));
  }
  // arch: a broad painted band between two brass beads, bulbs along it
  const el = (rx: number, ry: number, z: number) => (t: number, o: Vector3) => { const a = Math.PI * (1 - t); o.set(Math.cos(a) * rx, 9.9 + Math.sin(a) * ry, z); };
  pw.add(carry(el(6.65, 3.3, .35), () => .75, () => .62, low ? 30 : 52, low ? 8 : 12, V(0, 0, 1), .45), 2); pb.add(carry(el(5.98, 2.68, .95), () => .13, () => .13, low ? 30 : 52, 7, V(0, 0, 1)), 0); pb.add(carry(el(7.32, 3.95, .95), () => .13, () => .13, low ? 30 : 52, 7, V(0, 0, 1)), 0);
  for (let i = 0; i < 25; i++) { const t = (i + .5) / 25, q = V(0, 0, 0); el(6.65, 3.32, 1.16)(t, q); pf.add(new SphereGeometry(.15, low ? 5 : 8, low ? 4 : 6), i % 2 ? [1, 1.6] : [1, 1.2], at(q.x, q.y, q.z)); if (!low) pb.add(new CylinderGeometry(.2, .2, .08, 10), 0, at(q.x, q.y, q.z - .1, Math.PI / 2)); }
  const st = (r: number, d: number) => { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .07, bevelThickness: .09, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; };
  pb.add(st(1.15, .3), 1, at(0, 13.45, .9)); for (const s of [-1, 1]) pb.add(lathe([[0, 0], [.4, 0], [.44, .12], [.2, .24], [.16, .45], [.34, .66], [.4, .9], [.3, 1.14], [0, 1.24]], n), 0, at(s * 7.0, 10.1, .5));
  // pelmet: a row of cloth scallops with a gold hem
  for (let i = 0; i < 9; i++) { const x = -5.2 + i * 1.3, y = 9.9 + 2.55 * Math.sqrt(Math.max(0, 1 - (x / 6.1) ** 2)), h = 1.5 + .5 * Math.abs(x / 5.2); pf.add(new SphereGeometry(.72, low ? 8 : 12, low ? 5 : 8, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? 2 : [2, .8], at(x, y - h * .35, .35, Math.PI, 0, 0, [1, h, .42])); pb.add(new SphereGeometry(.12, 8, 6), 0, at(x, y - h * 1.08, .38)); }
  pw.add(carry((t, o) => o.set(lerp(-6, 6, t), 9.95 + 2.6 * Math.sin(Math.PI * t), .1), () => .3, () => .35, low ? 16 : 28, 6, V(0, 0, 1), .6), [2, .55]);
  // things flown in on lines: stars and a moon
  const fly: [number, number, number, number][] = [[-1.9, 7.6, -1.2, .7], [.5, 6.2, -.8, 1.05], [2.3, 8.3, -1.6, .55], [-.9, 4.6, -1.8, .5]];
  for (const [x, y, z, r] of fly) { pb.add(st(r, .12), 1, at(x, y, z, 0, .2 * x, .1)); pw.add(new CylinderGeometry(.022, .022, 12.3 - y - r, 4), 1, at(x, (12.3 + y + r) / 2, z)); }
  for (const s of [-1, 1]) { pb.add(new TorusGeometry(.62, .1, 7, 14), 0, at(s * 4.95, 4.9, .1, Math.PI / 2, 0, 0, [1, .7, 1.6])); pb.add(lathe([[0, 0], [.26, 0], [.24, .5], [.1, .62], [.14, .78], [0, .86]], 10), 0, at(s * 4.45, 3.9, .75)); }
  const lay: Layout = (i, N, o, k) => {
    const s = i % 2 ? 1 : -1, u = Math.floor(i / 2) / (Math.floor(N / 2) - 1), z = .1 + .42 * Math.sin(u * 27), ax = s * (.25 + u * 5.5), ay = 9.9 + 2.6 * Math.sqrt(Math.max(0, 1 - (ax / 6.0) ** 2)) - .4, bx = s * (3.55 + u * 2.2), tx = s * (4.62 + u * .75);
    // three points in: top rail, the tie, the floor. The bend goes through the tie
    const by = 1.12, t = (ay - 4.9) / (ay - by), q = 4 * t * (1 - t), mx = lerp(ax, bx, t); o.set([ax, ay, z * .9, bx, by, z * 1.1, (tx - mx) / q, 0, -z * .35, .055], k);
  };
  return pack([{ pile: pw, mat: lacquer(env, { rough: .5, coat: .7 }) }, { pile: pb, mat: brass(env) }, { pile: pf, mat: new MeshStandardMaterial({ vertexColors: true, roughness: .8 }) }], lay, 14.6, p0);
}

/* ---------------- shell on a drum ---------------- */
export const DRUM = 7.6;
export function shell(env: Texture, low: boolean, p0: Palette, time: { value: number }, mini = false): Body {
  const rbox = mini ? plain : soft;
  const pw = new Pile(), pb = new Pile(), pf = new Pile(), turns = 2.35, th = turns * Math.PI * 2, b = Math.log(9.2) / th, CY = 7.55, rad = (a: number) => .62 * Math.exp(b * a), wide = (r: number) => .26 + .17 * r + .012 * r * r;
  // the mouth opens to the lower right, so the shell sits on its broad back
  const ang = (a: number) => a - th - .52, spot = (a: number, o: Vector3, k = 1, z = 0) => o.set(Math.cos(ang(a)) * rad(a) * k, CY + Math.sin(ang(a)) * rad(a) * k, z);
  const seg = low ? 80 : 150;
  pw.add(carry((t, o) => { spot(t * th, o); }, t => .07 + .042 * rad(t * th), t => wide(rad(t * th)), seg, low ? 8 : 12, V(0, 0, 1), .5), 0);
  for (const s of [-1, 1]) { pb.add(carry((t, o) => { const r = rad(t * th); spot(t * th, o, 1.0, s * wide(r) * .97); }, t => .035 + .017 * rad(t * th), t => .06 + .042 * rad(t * th), seg, 6, V(0, 0, 1)), 1); }
  // ribs of a second colour across the outer coil
  for (let i = 0; i < 26; i++) { const a = th * (.56 + .44 * i / 25), r = rad(a), q = new Vector3(); spot(a, q, 1 + (.075 + .042 * r) / r); pw.add(rbox(.09 + .03 * r, .12, wide(r) * 1.55, .04, 1), i % 2 ? 1 : 2, at(q.x, q.y, q.z, 0, 0, ang(a) - Math.PI / 2)); }
  pb.add(new SphereGeometry(.42, 16, 12), 1, at(0, CY, 0)); pb.add(new TorusGeometry(.46, .07, 7, 18), 0, at(0, CY, .15));
  const end = new Vector3(); spot(th, end); pb.add(new SphereGeometry(.42, 14, 10), 1, at(end.x, end.y, 0, 0, 0, 0, [1, 1, 2.6]));
  // stand
  pw.add(lathe([[0, 1.75], [1.7, 1.75], [1.75, 1.9], [1.3, 2.05], [.6, 2.25], [.5, 2.5], [.9, 2.75], [0, 2.8]], low ? 14 : 24), 2, at(-.6, -.05, 0)); 
  // drum: shell, hoops, lugs, feet
  const R = DRUM, n = low ? 36 : 60; pw.add(new CylinderGeometry(R, R, 1.25, n, 1, true), 3, at(0, .95, 0));
  for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * Math.PI * 2; pf.add(new BoxGeometry(.14, 1.0, .5), i % 2 ? 1 : 2, at(Math.sin(a) * (R + .0), .95, Math.cos(a) * (R + .0), 0, a, .5 * (i % 2 ? 1 : -1))); }
  for (const y of [.34, 1.58]) pb.add(new TorusGeometry(R + .08, .15, 7, n), 0, at(0, y, 0, Math.PI / 2)); 
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.sin(a) * (R + .3), z = Math.cos(a) * (R + .3); pb.add(new CylinderGeometry(.05, .05, 1.35, 6), 1, at(x, .95, z)); pb.add(rbox(.26, .3, .3, .05, 1), 0, at(x, 1.56, z, 0, a)); pb.add(rbox(.26, .3, .3, .05, 1), 0, at(x, .36, z, 0, a)); if (i % 4 === 1) pw.add(new SphereGeometry(.42, 12, 8), 'ebony', at(x * .9, .2, z * .9, 0, 0, 0, [1, .6, 1])); }
  // skin: rings that travel out from the shell
  const rings = low ? 26 : 48, sect = low ? 36 : 64, pos: number[] = [], ix: number[] = []; for (let r = 0; r <= rings; r++) for (let s = 0; s < sect; s++) { const q = r / rings * R, a = s / sect * Math.PI * 2; pos.push(Math.sin(a) * q, 1.62, Math.cos(a) * q); }
  for (let r = 0; r < rings; r++) for (let s = 0; s < sect; s++) { const a = r * sect + s, c = r * sect + (s + 1) % sect; ix.push(a, a + sect, c, c, a + sect, c + sect); }
  const skin = new BufferGeometry(); skin.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); skin.setIndex(ix); skin.computeVertexNormals();
  const sm = new MeshStandardMaterial({ roughness: .5, side: DoubleSide }), uInk = { value: new Color() };
  sm.onBeforeCompile = s => { s.uniforms.uTime = time; s.uniforms.uInk = uInk; const h = 'float hR(float r){ return .15*sin(r*3.1-uTime*3.2)*smoothstep(.3,2.2,r)*(1.-smoothstep(5.8,7.5,r))*(1.25-r*.1); }';
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vR;\n' + h).replace('#include <beginnormal_vertex>', 'float r_=length(position.xz); vR=r_; float d_=(hR(r_+.02)-hR(r_-.02))/.04; vec2 e_=r_>.001?position.xz/r_:vec2(0.); vec3 objectNormal=normalize(vec3(-d_*e_.x,1.,-d_*e_.y));').replace('#include <begin_vertex>', 'vec3 transformed=position+vec3(0.,hR(r_),0.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uInk; varying float vR;').replace('#include <map_fragment>', 'float w_=fwidth(vR); float l_=0.; for(int i=0;i<4;i++){ float c_=2.4+float(i)*1.35; l_=max(l_,1.-smoothstep(.05,.05+w_*1.2,abs(vR-c_))); } diffuseColor.rgb=mix(diffuseColor.rgb,uInk,l_*.85);'); };
  const A = new Vector3(), B = new Vector3();
  const lay: Layout = (i, N, o, k) => { const u = i / (N - 1), a = (turns - 1.03) * Math.PI * 2 * (1 - (1 - u) ** 1.25), c = a + Math.PI * 2; spot(a, A, 1); spot(c, B, 1); const z = i % 2 ? 1 : -1; o.set([A.x, A.y, z * wide(rad(a)) * .8, B.x, B.y, z * wide(rad(c)) * .8, 0, 0, 0, .022 + .018 * u], k); };
  return pack([{ pile: pw, mat: lacquer(env, { rough: .4 }) }, { pile: pb, mat: brass(env) }, { pile: pf, mat: new MeshStandardMaterial({ vertexColors: true, roughness: .55 }) }, { geo: skin, mat: sm }], lay, 13.6, p0, p => { const w = woods(p); sm.color.set(w.pale); uInk.value.set(w.red); });
}

/* ---------------- shared ---------------- */
type Part = { geo?: BufferGeometry; pile?: Pile; mat: Material };
/** 'ebony' and friends are named keys that depend on the palette */
function pack(parts: Part[], layout: Layout, tall: number, p: Palette, more: (p: Palette) => void = () => {}, free: () => void = () => {}): Body {
  const named = (q: Palette) => ({ ...q, c: q.c } as Palette), out = parts.map(a => ({ geo: a.pile ? a.pile.done(named(p)) : a.geo!, mat: a.mat }));
  const paint = (q: Palette) => { for (const a of parts) a.pile?.repaint(named(q)); more(q); }; paint(p);
  return { parts: out, layout, paint, tall, free: () => { for (const a of out) { a.geo.dispose(); a.mat.dispose(); } free(); } };
}
export { tone, type Key, Matrix4 };
