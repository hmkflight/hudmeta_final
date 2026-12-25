/** Eight painted tin collection boxes. Each is one cut-out outline with a window, plus its own fittings and a small scene behind the glass. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, Path, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drawn, mesh, paint, rbox } from '../core/kit';
import type { Def } from '../core/types';

export type Box = { root: Group; body: Group; /** where the coin goes in, local */ slot: Vector3; /** centre of the window, local */ eye: Vector3; eyeR: number; move?: (t: number, near: number) => void; back: MeshStandardMaterial };
const D = 1.5;
const brass = paint('#D9A23A', 0.28, 0.9);
const steam = new MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.55, emissive: '#ffffff', emissiveIntensity: 0.25 });
const dark = paint('#1A1210', 0.8);
const m3 = (g: BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1) => { const o = new Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.updateMatrix(); return g.applyMatrix4(o.matrix); };
const merge = (a: BufferGeometry[]) => mergeGeometries(a.map(g => { const k = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(k.attributes)) if (n !== 'position' && n !== 'normal') k.deleteAttribute(n); return k; }))!;
const poly = (p: number[][]) => { const s = new Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
/** outline with every corner rounded */
function round(p: number[][], r: number | number[]) {
  const s = new Shape(), n = p.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = p[(i + n - 1) % n], [x, y] = p[i], [bx, by] = p[(i + 1) % n], k = Array.isArray(r) ? r[i] : r, la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx - x, by - y);
    const q = Math.min(k, la / 2, lb / 2), sx = x + (ax - x) / la * q, sy = y + (ay - y) / la * q;
    i ? s.lineTo(sx, sy) : s.moveTo(sx, sy); s.quadraticCurveTo(x, y, x + (bx - x) / lb * q, y + (by - y) / lb * q);
  }
  s.closePath(); return s;
}
const ring = (s: Shape | Path, r: number, z: number) => { const c = new CatmullRomCurve3(s.getSpacedPoints(90).slice(0, -1).map(v => new Vector3(v.x, v.y, z)), true, 'centripetal'); return new TubeGeometry(c, 110, r, 5, true); };
const slab = (s: Shape, d: number, b = 0.05) => { const g = new ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -(d - b * 2) / 2); return g; };
const circle = (x: number, y: number, r: number) => { const p = new Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
const arch = (x: number, y: number, w: number, h: number) => { const p = new Path(); p.moveTo(x - w / 2, y - h / 2); p.lineTo(x - w / 2, y + h / 2 - w / 2); p.absarc(x, y + h / 2 - w / 2, w / 2, Math.PI, 0, true); p.lineTo(x + w / 2, y - h / 2); p.closePath(); return p; };
const rrect = (x: number, y: number, w: number, h: number, r: number) => { const p = new Path(); p.moveTo(x - w / 2 + r, y - h / 2); p.absarc(x - w / 2 + r, y - h / 2 + r, r, Math.PI * 1.5, Math.PI, true); p.absarc(x - w / 2 + r, y + h / 2 - r, r, Math.PI, Math.PI / 2, true); p.absarc(x + w / 2 - r, y + h / 2 - r, r, Math.PI / 2, 0, true); p.absarc(x + w / 2 - r, y - h / 2 + r, r, 0, -Math.PI / 2, true); p.closePath(); return p; };

/** painted name along the foot of the box */
function sign(d: Def, w: number, h: number, bg: string, ink: string) {
  const t = drawn(1024, Math.round(1024 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = ink; g.lineWidth = 7; g.strokeRect(20, 20, W - 40, H - 40);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = H * 0.52; const word = d.title.replace(/^The /, '').toUpperCase();
    const font = () => { g.font = `400 ${s}px "Bowlby One", Impact, sans-serif`; }; font(); while (g.measureText(word).width > W - 130 && s > 20) { s -= 4; font(); } g.fillText(word, W / 2, H * 0.53);
  });
  const m = new Mesh(new BoxGeometry(w, h, 0.05), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new MeshStandardMaterial({ map: t, roughness: 0.42 }) : paint(bg, 0.42)));
  m.castShadow = true; m.userData.redraw = () => t.redraw(); return m;
}

type Plan = { out: Shape; hole: Path; eye: [number, number, number]; slot: [number, number]; sign: [number, number, number, number]; fit: (b: Group, tin: MeshStandardMaterial, trim: MeshStandardMaterial, d: Def) => ((t: number, near: number) => void) | void };
const plans: Record<string, () => Plan> = {
  // a bread bin with a roll top
  table: () => ({
    out: round([[-1.5, 0], [1.5, 0], [1.5, 1.7], [0.95, 2.45], [-0.95, 2.45], [-1.5, 1.7]], [0.12, 0.12, 0.7, 0.5, 0.5, 0.7]), hole: rrect(0, 1.42, 1.9, 1.12, 0.42), eye: [0, 1.42, 0.56], slot: [0, 2.45], sign: [0, 0.42, 2.3, 0.46],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c;
      const plate = new LatheGeometry([[0, 0.02], [0.3, 0.02], [0.36, 0.05], [0.56, 0.12], [0.58, 0.1], [0.38, 0], [0, 0]].map(v => new Vector2(v[0], v[1])), 40);
      b.add(mesh(m3(plate, 0, 0.92, 0.12, 0.35), paint('#FFFDF6', 0.25)));
      const rim = new TorusGeometry(0.57, 0.022, 8, 48); b.add(mesh(m3(rim, 0, 1.02, 0.155, Math.PI / 2 + 0.35), paint(c[0], 0.3)));
      const bowl = new LatheGeometry([[0, 0], [0.17, 0], [0.18, 0.05], [0.36, 0.2], [0.45, 0.42], [0.47, 0.43], [0.42, 0.42], [0.32, 0.2], [0, 0.14]].map(v => new Vector2(v[0], v[1])), 44);
      b.add(mesh(m3(bowl, 0, 0.99, 0.16, 0.12), paint(c[2], 0.28)), mesh(m3(new TorusGeometry(0.455, 0.018, 8, 48), 0, 1.415, 0.21, Math.PI / 2 + 0.12), paint('#FFF3DC', 0.3)), mesh(m3(new CylinderGeometry(0.405, 0.405, 0.02, 40), 0, 1.375, 0.205, 0.12), paint('#E8742C', 0.35)));
      b.add(mesh(merge([[-0.16, 0.05], [0.12, 0.14], [0.05, -0.1], [-0.05, 0.2]].map(([x, z]) => m3(new SphereGeometry(0.055, 12, 10), x, 1.392 - z * 0.12, 0.2 + z, 0, 0, 0, [1, 0.6, 1]))), paint('#5FA04A', 0.6)));
      const wisps = [-0.13, 0.02, 0.16].map((x, q) => { const k = mesh(new TubeGeometry(new CatmullRomCurve3([0, 1, 2, 3, 4].map(h => new Vector3(Math.sin(h * 1.7 + q) * 0.05, h * 0.09, 0))), 20, 0.024, 8), steam, x, 1.47, 0.2, false, false); b.add(k); return k; });
      // fork and knife crossed on the front
      const legs = merge([-1.15, 1.15].flatMap(x => [-0.5, 0.5].map(z => m3(new SphereGeometry(0.13, 16, 12), x, -0.02, z)))); b.add(mesh(legs, trim));
      const fin = (t: number, n: number) => wisps.forEach((w, q) => { const f = (t * 0.35 + q / 3) % 1; w.position.y = 1.44 + f * 0.16; w.scale.set(1, 0.5 + f * 0.6, 1); w.rotation.y = t + q; w.visible = n > 0.2; });
      const bands = merge([1.86, 2.02, 2.18].map(y => { const w = y < 1.9 ? 2.84 : y < 2.1 ? 2.66 : 2.42; return m3(rbox(w, 0.035, 0.03, 0.012, 1), 0, y, D / 2 + 0.01); })); b.add(mesh(bands, trim)); return fin;
    },
  }),
  // a little house with a patchwork roof
  quilt: () => ({
    out: round([[-1.25, 0], [1.25, 0], [1.25, 1.55], [0, 2.75], [-1.25, 1.55]], [0.08, 0.08, 0.1, 0.18, 0.1]), hole: circle(0, 1.38, 0.62), eye: [0, 1.38, 0.62], slot: [0, 2.72], sign: [0, 0.36, 2.0, 0.42],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c, L = 1.85, a = Math.atan2(1.2, 1.25);
      const tex = drawn(512, 512, (g, W) => { const n = 4, k = W / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (x * 3 + y * 5 + x * y) % 5; g.fillStyle = [c[1], c[2], c[3], c[4], c[5]][q]; g.fillRect(x * k, y * k, k, k); g.fillStyle = [c[2], c[1], c[1], c[5], c[0]][q]; if (q % 2) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x * k + (i % 3 + 0.5) * k / 3, y * k + (Math.floor(i / 3) + 0.5) * k / 3, k * 0.07, 0, 7); g.fill(); } else for (let i = 0; i < 4; i++) g.fillRect(x * k + i * k / 4, y * k, k / 9, k); g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(x * k + 7, y * k + 7, k - 14, k - 14); } });
      for (const s of [-1, 1]) { const r = new Mesh(new BoxGeometry(L, 0.13, D + 0.36), new MeshStandardMaterial({ map: tex, roughness: 0.75 })); r.position.set(s * 0.72, 2.18, 0); r.rotation.z = -s * a; r.castShadow = r.receiveShadow = true; b.add(r); }
      const h = new Shape(); h.moveTo(0, -0.34); h.bezierCurveTo(-0.62, 0.05, -0.34, 0.5, 0, 0.2); h.bezierCurveTo(0.34, 0.5, 0.62, 0.05, 0, -0.34);
      const H = new Group(), puff = new SphereGeometry(0.5, 28, 18); { const p = puff.attributes.position; for (let q = 0; q < p.count; q++) { const x = p.getX(q) / 0.5, y = p.getY(q) / 0.5, z = p.getZ(q) / 0.5, sq = (v: number) => Math.sign(v) * Math.abs(v) ** 0.42; p.setXYZ(q, sq(x) * 0.42, sq(y) * 0.42, z * 0.17); } puff.computeVertexNormals(); }
      const heart = new ExtrudeGeometry(h, { depth: 0.02, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 20 }); heart.scale(0.62, 0.62, 1);
      const pts = h.getSpacedPoints(26), st = merge(pts.slice(0, 26).map((q, k2) => { const a2 = pts[(k2 + 1) % 26], dx = a2.x - q.x, dy = a2.y - q.y; return m3(new CapsuleGeometry(0.011, 0.035, 3, 6), q.x * 0.79, q.y * 0.79 + 0.005, 0.172 - Math.hypot(q.x, q.y) * 0.05, 0, 0, Math.atan2(dy, dx) - Math.PI / 2); }));
      const hem = merge([0, 1, 2, 3].flatMap(k2 => [-2, -1, 0, 1, 2].map(q => { const u = q * 0.135, e = 0.375, [x, y, r] = [[u, e, Math.PI / 2], [u, -e, Math.PI / 2], [e, u, 0], [-e, u, 0]][k2]; return m3(new CapsuleGeometry(0.012, 0.06, 3, 6), x, y, 0.078, 0, 0, r); })));
      H.add(mesh(puff, paint(c[1], 0.85)), mesh(heart, paint(c[2], 0.75), 0, 0, 0.12), mesh(merge([st, hem]), paint(c[3], 0.8))); H.position.set(0, 1.38, 0.05); b.add(H);
      b.add(mesh(merge([[0.78, 2.62]].map(([x, y]) => m3(rbox(0.3, 0.7, 0.34, 0.04), x, y, -0.3))), trim));
      return (t, n) => { H.rotation.y = Math.sin(t * 1.4) * 0.35 * n; };
    },
  }),
  // a well head with a roof, a crank and a bucket
  well: () => ({
    out: round([[-1.2, 0], [1.2, 0], [1.08, 1.75], [-1.08, 1.75]], 0.12), hole: arch(0, 0.98, 1.16, 1.06), eye: [0, 0.98, 0.56], slot: [0, 1.75], sign: [0, 0.22, 1.7, 0.34],
    fit(b, tin, trim, d) {
      const c = d.palettes[0].c;
      b.add(mesh(merge([-0.95, 0.95].map(x => m3(rbox(0.15, 1.5, 0.15, 0.04), x, 2.4, 0))), trim));
      const roof = merge([-1, 1].map(s => m3(rbox(1.62, 0.12, D + 0.3, 0.05), s * 0.66, 3.28, 0, 0, 0, -s * 0.62))); const lid = new Group(); lid.add(mesh(roof, tin)); b.add(lid); b.userData.lid = lid;
      const crank = new Group(); crank.add(mesh(m3(new CylinderGeometry(0.1, 0.1, 2.3, 20), 0, 0, 0, 0, 0, Math.PI / 2), paint('#7A4A26', 0.7)));
      crank.add(mesh(merge([-0.12, 0, 0.12].map(x => m3(new TorusGeometry(0.12, 0.035, 8, 24), x, 0, 0, 0, Math.PI / 2))), paint('#F1DDB4', 0.9)));
      crank.add(mesh(merge([m3(new CylinderGeometry(0.035, 0.035, 0.42, 10), 1.17, -0.2, 0), m3(new CylinderGeometry(0.055, 0.055, 0.3, 12), 1.3, -0.4, 0, 0, 0, Math.PI / 2)]), brass)); crank.position.y = 2.62; lid.add(crank);
      const pail = new LatheGeometry([[0, 0], [0.24, 0], [0.33, 0.46], [0.355, 0.47], [0.34, 0.5], [0.3, 0.46], [0.22, 0.05]].map(v => new Vector2(v[0], v[1])), 40), K = new Group(); K.add(mesh(pail, paint('#FFF6E4', 0.3)), mesh(merge([0.12, 0.36].map(y => m3(new TorusGeometry(0.25 + y * 0.2, 0.018, 8, 40), 0, y, 0, Math.PI / 2))), paint(c[0], 0.35)), mesh(m3(new CylinderGeometry(0.305, 0.305, 0.02, 40), 0, 0.42, 0), paint(c[4], 0.08)), mesh(merge([m3(new TorusGeometry(0.33, 0.016, 8, 30, Math.PI), 0, 0.47, 0), m3(new CylinderGeometry(0.018, 0.018, 0.5, 8), 0, 1.02, 0)]), paint('#6B4A2E', 0.7))); K.position.set(0, 0.62, 0.08); b.add(K);
      b.add(mesh(merge([0.5, 0.34].map((r, i) => m3(new TorusGeometry(r, 0.03, 8, 40), 0, 0.5 + i * 0.01, 0.05, Math.PI / 2, 0, 0, [1, 0.8, 1]))), paint('#FFFFFF', 0.3)));
      return (t, n) => { crank.rotation.x = Math.sin(t * 0.9) * 0.8 * n; K.position.y = 0.62 + Math.sin(t * 0.9) * 0.06 * n; K.rotation.z = Math.sin(t * 1.3) * 0.05 * n; };
    },
  }),
  // a weather house: big dome, rain and sun inside
  weather: () => ({
    out: round([[-1.35, 0], [1.35, 0], [1.35, 1.35], [0.98, 2.35], [-0.98, 2.35], [-1.35, 1.35]], [0.1, 0.1, 0.9, 0.95, 0.95, 0.9]), hole: circle(0, 1.38, 0.74), eye: [0, 1.38, 0.74], slot: [0, 2.35], sign: [0, 0.34, 2.1, 0.4],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c, white = paint('#FFFFFF', 0.85);
      const cloud = mesh(merge([[-0.3, 0, 0.2], [0, 0.13, 0.28], [0.3, 0.02, 0.21], [0.05, -0.05, 0.22]].map(([x, y, r]) => m3(new SphereGeometry(r, 24, 18), x, y, 0))), white, 0, 1.62, 0.18); b.add(cloud);
      const sun = mesh(m3(new CylinderGeometry(0.25, 0.25, 0.08, 40), 0, 0, 0, Math.PI / 2), paint(c[0], 0.3), 0.34, 1.86, -0.12); b.add(sun);
      const rain = mesh(merge([[-0.34, 1.22], [-0.12, 1.1], [0.1, 1.24], [0.32, 1.08], [-0.24, 0.92], [0.0, 0.86]].map(([x, y]) => m3(new CapsuleGeometry(0.026, 0.13, 4, 8), x, y, 0.2, 0, 0, -0.35))), paint('#2E66C9', 0.3)); b.add(rain);
      // needle on top
      const vane = new Group(); vane.add(mesh(merge([m3(new CylinderGeometry(0.03, 0.03, 0.75, 10), 0, 0.3, 0), m3(new BoxGeometry(0.95, 0.045, 0.045), 0, 0.55, 0), m3(new ConeGeometry(0.12, 0.26, 4), 0.55, 0.55, 0, 0, 0, -Math.PI / 2), m3(new BoxGeometry(0.2, 0.24, 0.03), -0.45, 0.55, 0)]), trim)); vane.position.set(-0.72, 2.18, -0.2); b.add(vane);
      return (t, n) => { vane.rotation.y = 0.5 + Math.sin(t * 0.8) * 0.9 * n; cloud.position.x = Math.sin(t * 0.7) * 0.12 * n; };
    },
  }),
  // a bird box on a post
  flock: () => ({
    out: round([[-0.95, 0], [0.95, 0], [1.15, 2.3], [0, 3.0], [-1.15, 2.3]], [0.08, 0.08, 0.14, 0.12, 0.14]), hole: circle(0, 1.62, 0.6), eye: [0, 1.62, 0.6], slot: [0, 2.98], sign: [0, 0.42, 1.55, 0.42],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c, red = paint('#C23B1E', 0.4), a = Math.atan2(0.7, 1.15);
      for (const s of [-1, 1]) { const r = mesh(rbox(1.62, 0.14, D + 0.44, 0.05), red); r.position.set(s * 0.68, 2.72, 0); r.rotation.z = -s * a; b.add(r); }
      b.add(mesh(merge([m3(new CylinderGeometry(0.055, 0.055, 0.6, 14), 0, 0.86, D / 2 + 0.24, Math.PI / 2), m3(new SphereGeometry(0.09, 16, 12), 0, 0.86, D / 2 + 0.55)]), trim));
      const bird = new Group(), ink = paint(c[0], 0.5);
      bird.add(mesh(merge([m3(new SphereGeometry(0.26, 28, 20), 0, 0, 0, 0, 0, 0.35, [1.25, 0.95, 0.9]), m3(new SphereGeometry(0.17, 24, 18), 0.27, 0.22, 0), m3(new ConeGeometry(0.1, 0.42, 4), -0.42, -0.1, 0, 0, 0, Math.PI / 2 - 0.3, [1, 1, 0.4])]), ink));
      bird.add(mesh(m3(new ConeGeometry(0.055, 0.2, 12), 0.48, 0.21, 0, 0, 0, -Math.PI / 2), paint(c[2], 0.4)));
      bird.add(mesh(m3(new SphereGeometry(0.2, 20, 14), 0.06, -0.06, 0.1, 0, 0, 0.35, [1, 0.8, 0.8]), paint('#F4C7A0', 0.7)));
      bird.add(mesh(m3(new SphereGeometry(0.022, 10, 8), 0.33, 0.26, 0.15), paint('#fff', 0.2)));
      const wing = mesh(m3(new SphereGeometry(0.2, 20, 14), -0.08, -0.05, 0.2, 0, 0, 0.5, [1.2, 0.62, 0.3]), paint('#5B3A2A', 0.5)); bird.add(wing); bird.position.set(-0.02, 1.52, 0.14); b.add(bird);
      return (t, n) => { bird.rotation.z = Math.max(0, Math.sin(t * 2.3)) ** 6 * -0.4 * n; bird.position.y = 1.52 + Math.abs(Math.sin(t * 1.15)) ** 8 * 0.05 * n; };
    },
  }),
  // a metronome
  strings: () => ({
    out: round([[-1.2, 0], [1.2, 0], [0.55, 2.9], [-0.55, 2.9]], [0.1, 0.1, 0.18, 0.18]), hole: round([[-0.78, 0.78], [-0.42, 2.4], [0.42, 2.4], [0.78, 0.78]], 0.12) as unknown as Path, eye: [0, 1.5, 0.52], slot: [0, 2.9], sign: [0, 0.4, 1.9, 0.42],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c; const arm = new Group();
      arm.add(mesh(m3(new CylinderGeometry(0.03, 0.03, 1.75, 10), 0, 0.85, 0), brass), mesh(m3(round2(), 0, 1.05, -0.05), paint(c[2], 0.3))); arm.position.set(0, 0.82, 0.32); b.add(arm);
      b.add(mesh(merge([-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map(x => { const top = 2.36, bot = 0.82; return m3(new CylinderGeometry(0.011, 0.011, top - bot, 6), x * 0.8, (top + bot) / 2, -0.1, 0, 0, -x * 0.12); })), paint('#FFE9D6', 0.3, 0.4)));
      b.add(mesh(merge([-0.95, 0.95].flatMap(x => [-0.5, 0.5].map(z => m3(new SphereGeometry(0.14, 16, 12), x, -0.03, z)))), trim));
      return (t, n) => { arm.rotation.z = Math.sin(t * 2.6) * 0.3 * (0.25 + 0.75 * n); };
    },
  }),
  // a fat book standing up
  book: () => ({
    out: round([[-1.05, 0], [1.05, 0], [1.05, 2.8], [-1.05, 2.8]], 0.12), hole: arch(0.08, 1.62, 1.3, 1.6), eye: [0.08, 1.62, 0.64], slot: [0, 2.8], sign: [0.08, 0.42, 1.65, 0.42],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c;
      b.add(mesh(merge([m3(rbox(0.2, 2.86, D + 0.14, 0.08), -1.06, 1.4, 0), ...[0.5, 1.4, 2.3].map(y => m3(rbox(0.27, 0.12, D + 0.2, 0.05), -1.07, y, 0))]), trim));
      b.add(mesh(merge([0, 1, 2, 3, 4, 5].map(i => m3(new BoxGeometry(0.02, 2.5, D - 0.2), 1.075, 1.4, 0).translate(0, 0, 0)).slice(0, 1)), paint('#FFF6DC', 0.9)));
      const tree = (x: number, y: number, z: number, s: number, k: string) => { const t = poly([[-0.05, 0], [0.05, 0], [0.05, 0.15], [0.3, 0.15], [0.14, 0.4], [0.23, 0.4], [0.09, 0.64], [0.16, 0.64], [0, 0.95], [-0.16, 0.64], [-0.09, 0.64], [-0.23, 0.4], [-0.14, 0.4], [-0.3, 0.15], [-0.05, 0.15]]); return mesh(m3(new ExtrudeGeometry(t, { depth: 0.04, bevelEnabled: false }), 0, 0, 0, 0, 0, 0, s), paint(k, 0.8), x, y, z); };
      const T = [tree(-0.26, 0.86, 0.02, 1.15, c[2]), tree(0.42, 0.86, 0.14, 0.95, '#4F9E63'), tree(0.06, 0.84, 0.34, 0.8, c[0])]; b.add(...T);
      b.add(mesh(m3(new CylinderGeometry(0.18, 0.18, 0.05, 32), 0.36, 2.06, -0.12, Math.PI / 2), paint(c[3], 0.6)));
      const page = new Shape(); page.moveTo(-0.66, 0); page.quadraticCurveTo(-0.33, 0.13, 0.08, 0.02); page.quadraticCurveTo(0.49, 0.13, 0.82, 0); page.lineTo(0.82, -0.06); page.lineTo(-0.66, -0.06); b.add(mesh(new ExtrudeGeometry(page, { depth: 0.5, bevelEnabled: false }), paint('#FFF6DC', 0.9), 0, 0.84, 0));
      return (t, n) => T.forEach((m, i) => { m.rotation.x = Math.sin(t * 1.3 + i) * 0.1 * n; });
    },
  }),
  // a tall house of small windows
  windows: () => ({
    out: round([[-1.0, 0], [1.0, 0], [1.0, 2.75], [0.62, 3.2], [-0.62, 3.2], [-1.0, 2.75]], [0.05, 0.05, 0.06, 0.06, 0.06, 0.06]), hole: rrect(0, 1.42, 1.02, 1.12, 0.1), eye: [0, 1.42, 0.5], slot: [0.0, 3.2], sign: [0, 0.4, 1.66, 0.42],
    fit(b, _t, trim, d) {
      const c = d.palettes[0].c, lit = new MeshStandardMaterial({ color: '#FFE3A0', emissive: '#FFB938', emissiveIntensity: 0.9 });
      const wins = merge([-0.6, 0, 0.6].map(x => m3(rbox(0.34, 0.46, 0.04, 0.06), x, 2.4, D / 2 + 0.03))); b.add(mesh(wins, lit));
      b.add(mesh(merge([m3(rbox(2.16, 0.1, D + 0.18, 0.04), 0, 2.78, 0), m3(rbox(2.1, 0.07, D + 0.12, 0.03), 0, 2.06, 0), ...[-0.6, 0, 0.6].flatMap(x => [m3(new BoxGeometry(0.025, 0.46, 0.05), x, 2.4, D / 2 + 0.05), m3(new BoxGeometry(0.34, 0.025, 0.05), x, 2.4, D / 2 + 0.05)])]), trim));
      b.add(mesh(merge([m3(rbox(0.26, 0.6, 0.3, 0.03), 0.66, 3.2, -0.3), m3(rbox(0.26, 0.42, 0.3, 0.03), -0.66, 3.1, -0.3)]), paint(c[2], 0.6)));
      // the room: lamp, chair, floor
      const lamp = new Group(); lamp.add(mesh(merge([m3(new CylinderGeometry(0.02, 0.02, 0.62, 8), 0, 0.31, 0), m3(new CylinderGeometry(0.12, 0.14, 0.04, 20), 0, 0.02, 0)]), brass), mesh(m3(new CylinderGeometry(0.1, 0.2, 0.2, 24, 1, false), 0, 0.68, 0), lit)); lamp.position.set(0.27, 0.92, 0.02); b.add(lamp);
      b.add(mesh(merge([m3(rbox(0.46, 0.2, 0.4, 0.07), -0.16, 1.05, 0.1), m3(rbox(0.46, 0.5, 0.13, 0.06), -0.16, 1.25, -0.08), m3(rbox(0.11, 0.3, 0.4, 0.05), -0.4, 1.12, 0.1), m3(rbox(0.11, 0.3, 0.4, 0.05), 0.08, 1.12, 0.1)]), paint(c[2], 0.85)));
      return (t, n) => { lit.emissiveIntensity = 0.75 + 0.25 * n + Math.sin(t * 1.7) * 0.05 * n; };
    },
  }),
};
function round2() { return new ExtrudeGeometry(round([[-0.2, -0.13], [0.2, -0.13], [0.15, 0.15], [-0.15, 0.15]], 0.04), { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }); }

export function makeBox(d: Def): Box {
  const pl = plans[d.slug](), root = new Group(), body = new Group(), tin = paint(d.shelf.tin, 0.3, 0.08), trim = paint(d.shelf.trim, 0.36);
  root.add(body); const face = pl.out.clone(); face.holes.push(pl.hole);
  // front and back shells around an open middle, so the window has depth
  const shell = slab(face, D); body.add(mesh(shell, tin));
  const back = paint(d.palettes[0].bg, 0.95); back.envMapIntensity = 0.3; const card = new Mesh(new ShapeGeometry(pl.hole instanceof Shape ? pl.hole : new Shape(pl.hole.getPoints(40)), 24), back); card.position.z = -D / 2 + 0.22; card.scale.setScalar(1.0); card.receiveShadow = true; body.add(card);
  body.add(mesh(merge([ring(pl.hole, 0.05, D / 2 + 0.01)]), brass));
  body.add(mesh(ring(pl.out, 0.028, D / 2 - 0.01), trim));
  const [sx, sy] = pl.slot; body.add(mesh(rbox(0.94, 0.12, 0.34, 0.05), brass, sx, sy + 0.05, 0)); body.add(mesh(new BoxGeometry(0.74, 0.02, 0.09), dark, sx, sy + 0.112, 0, false, false));
  const [px, py, w, h] = pl.sign, s = sign(d, w, h, d.shelf.trim, d.slug === 'windows' || d.slug === 'weather' || d.slug === 'flock' || d.slug === 'strings' ? d.shelf.tin : d.shelf.tin); s.position.set(px, py, D / 2 + 0.035); body.add(s); body.userData.sign = s;
  const move = pl.fit(body, tin, trim, d) || undefined;
  return { root, body, slot: new Vector3(sx, sy + 0.1, 0), eye: new Vector3(pl.eye[0], pl.eye[1], 0), eyeR: pl.eye[2], move, back };
}

/** the coin: milled edge, raised rim, an open hand on one side and a house on the other */
export function makeCoin() {
  const g = new Group(), R = 0.6, gold = Object.assign(paint('#F2B53A', 0.24, 0.9), { envMapIntensity: 2.4 }), field = Object.assign(paint('#E9A62B', 0.42, 0.62), { envMapIntensity: 1.7 }), high = Object.assign(paint('#FFD368', 0.22, 0.8), { envMapIntensity: 2.4 });
  const edge = new CylinderGeometry(R, R, 0.1, 96, 1, true); { const p = edge.attributes.position; for (let i = 0; i < p.count; i++) if (i % 2) { p.setX(i, p.getX(i) * 0.985); p.setZ(i, p.getZ(i) * 0.985); } edge.computeVertexNormals(); }
  g.add(mesh(m3(edge, 0, 0, 0, Math.PI / 2), gold), mesh(merge([-1, 1].map(s => m3(new TorusGeometry(R - 0.035, 0.03, 10, 90), 0, 0, s * 0.045))), gold));
  const h = new Shape(); h.moveTo(0, -0.27); h.bezierCurveTo(-0.5, 0.04, -0.28, 0.42, 0, 0.17); h.bezierCurveTo(0.28, 0.42, 0.5, 0.04, 0, -0.27); const slit = new Path(); slit.moveTo(-0.13, 0.0); slit.lineTo(-0.13, 0.05); slit.lineTo(0.13, 0.05); slit.lineTo(0.13, 0.0); slit.closePath(); h.holes.push(slit);
  const house = round([[-0.3, 0.02], [0, 0.31], [0.3, 0.02], [0.21, 0.02], [0.21, -0.26], [-0.21, -0.26], [-0.21, 0.02]], 0.02); { const d = new Path(); d.moveTo(-0.06, -0.26 + 0.02); d.lineTo(-0.06, -0.06); d.lineTo(0.06, -0.06); d.lineTo(0.06, -0.24); d.closePath(); house.holes.push(d); }
  const raise = (sh: Shape) => new ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.022, bevelSegments: 3, curveSegments: 20 });
  for (const s of [0, 1]) { const f = new Group(); f.add(mesh(new CircleGeometry(R - 0.03, 64), field, 0, 0, 0, false)); f.add(mesh(merge([raise(s ? house : h).translate(0, 0, 0.002), ...Array.from({ length: 28 }, (_, i) => m3(new SphereGeometry(0.016, 8, 6), Math.cos(i / 28 * Math.PI * 2) * 0.475, Math.sin(i / 28 * Math.PI * 2) * 0.475, 0.004))]), high, 0, 0, 0, false)); f.position.z = s ? -0.04 : 0.04; f.rotation.y = s ? Math.PI : 0; g.add(f); }
  return { root: g, R };
}
void Color;
