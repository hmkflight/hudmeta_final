/** Workshop shared by The Flock and The Windows: many small parts are merged into one mesh, painted by role so a palette change only rewrites colours. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Matrix4, Euler, Quaternion, Path, Shape, TubeGeometry, Vector2, Vector3 } from 'three';

export type V3 = [number, number, number];
export type Shade = number | ((x: number, y: number, z: number, n: Vector3) => number);
export type Opt = { at?: V3; rot?: V3; s?: number | V3; shade?: Shade; bone?: V3 | ((x: number, y: number, z: number) => V3) };
export type Roles = Record<string, Color>;

const e = new Euler(), q = new Quaternion(), v = new Vector3(), n = new Vector3(), one = new Vector3(), at = new Vector3();
export const mat = (p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: number | V3 = 1) =>
  new Matrix4().compose(at.set(...p), q.setFromEuler(e.set(...r)), typeof s === 'number' ? one.setScalar(s) : one.set(...s));

export class Build {
  pos: number[] = []; nor: number[] = []; role: string[] = []; sh: number[] = []; bone: number[] = []; uv: number[] = [];
  private stack: Matrix4[] = [new Matrix4()];
  /** the move in force right now */
  here() { return this.stack[this.stack.length - 1]; }
  /** everything added inside `fn` is placed by this move */
  group(o: Opt, fn: () => void) { this.stack.push(this.stack[this.stack.length - 1].clone().multiply(mat(o.at, o.rot, o.s))); fn(); this.stack.pop(); return this; }
  add(g: BufferGeometry, role: string, o: Opt = {}) {
    const k = g.index ? g.toNonIndexed() : g, P = k.getAttribute('position'), m = this.stack[this.stack.length - 1].clone().multiply(mat(o.at, o.rot, o.s)), flip = m.determinant() < 0;
    if (!k.getAttribute('normal')) k.computeVertexNormals();
    const N = k.getAttribute('normal'), im = m.clone().invert().transpose();
    for (let i = 0; i < P.count; i++) {
      const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i;
      const lx = P.getX(j), ly = P.getY(j), lz = P.getZ(j);
      v.set(lx, ly, lz).applyMatrix4(m); n.set(N.getX(j), N.getY(j), N.getZ(j)).transformDirection(im);
      this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.role.push(role);
      this.sh.push(typeof o.shade === 'function' ? o.shade(lx, ly, lz, n) : o.shade ?? 1);
      const b = typeof o.bone === 'function' ? o.bone(v.x, v.y, v.z) : o.bone; b ? this.bone.push(b[0], b[1], b[2]) : this.bone.push(0, 0, 0);
    }
    if (k !== g) k.dispose(); g.dispose(); return this;
  }
  /** loose triangles: 9 numbers each */
  tris(p: number[], role: string, o: Opt = {}) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return this.add(g, role, o); }
  done(bones = false) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.pos.length), 3));
    if (bones) g.setAttribute('aB', new BufferAttribute(new Float32Array(this.bone), 3));
    g.userData = { role: this.role, sh: new Float32Array(this.sh) }; return g;
  }
}
const white = new Color(1, 1, 1), k = new Color();
/** paint a finished build. shade < 1 darkens, > 1 mixes to white */
export function tint(g: BufferGeometry, roles: Roles) {
  const c = g.getAttribute('color') as BufferAttribute, role = g.userData.role as string[], sh = g.userData.sh as Float32Array;
  for (let i = 0; i < role.length; i++) { const s = sh[i]; k.copy(roles[role[i]] ?? white); s <= 1 ? k.multiplyScalar(s) : k.lerp(white, Math.min(1, s - 1)); c.setXYZ(i, k.r, k.g, k.b); }
  c.needsUpdate = true;
}

/** while on, parts are cut from fewer triangles: for things that are never seen from near */
let eco = false; export const economy = (v: boolean) => { eco = v; };
export const frugal = () => eco;
/** a block with cut corners: 44 triangles, reads as sawn wood or thick card. Thin ones stay plain, 12 */
export function block(w: number, h: number, d: number, c = 0.04): BufferGeometry {
  if (eco || c <= 0.012) return new BoxGeometry(w, h, d);
  const x = w / 2, y = h / 2, z = d / 2; c = Math.min(c, x * 0.9, y * 0.9, z * 0.9); const p: number[] = [];
  const quad = (a: V3, b: V3, cc: V3, dd: V3) => p.push(...a, ...b, ...cc, ...a, ...cc, ...dd);
  for (const s of [1, -1]) {
    const f = (a: V3, b: V3, cc: V3, dd: V3) => s > 0 ? quad(a, b, cc, dd) : quad(dd, cc, b, a);
    f([-x + c, -y + c, s * z], [x - c, -y + c, s * z], [x - c, y - c, s * z], [-x + c, y - c, s * z]);
    f([s * x, -y + c, z - c], [s * x, -y + c, -z + c], [s * x, y - c, -z + c], [s * x, y - c, z - c]);
    f([-x + c, s * y, z - c], [x - c, s * y, z - c], [x - c, s * y, -z + c], [-x + c, s * y, -z + c]);
  }
  for (const a of [1, -1]) for (const b of [1, -1]) {
    const f = (i: V3, j: V3, l: V3, m: V3) => a * b > 0 ? quad(i, j, l, m) : quad(m, l, j, i);
    f([a * x, b * (y - c), z - c], [a * x, b * (y - c), -z + c], [a * (x - c), b * y, -z + c], [a * (x - c), b * y, z - c]);
    f([-x + c, a * y, b * (z - c)], [-x + c, a * (y - c), b * z], [x - c, a * (y - c), b * z], [x - c, a * y, b * (z - c)]);
    f([a * (x - c), -y + c, b * z], [a * x, -y + c, b * (z - c)], [a * x, y - c, b * (z - c)], [a * (x - c), y - c, b * z]);
    for (const e2 of [1, -1]) { const A: V3 = [a * x, b * (y - c), e2 * (z - c)], B: V3 = [a * (x - c), b * y, e2 * (z - c)], C: V3 = [a * (x - c), b * (y - c), e2 * z]; a * b * e2 > 0 ? p.push(...A, ...B, ...C) : p.push(...A, ...C, ...B); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return g;
}
export const cyl = (r1: number, r2: number, h: number, seg = 8, open = false) => new CylinderGeometry(r1, r2, h, eco ? Math.max(3, Math.ceil(seg * 0.6)) : seg, 1, open);
export const lathe = (pts: number[][], seg = 16) => new LatheGeometry(pts.map(a => new Vector2(a[0], a[1])), eco && seg !== 8 && seg !== 4 ? Math.max(5, Math.ceil(seg * 0.6)) : seg);
export const tube = (pts: V3[], r: number, seg = 12, rad = 5) => new TubeGeometry(new CatmullRomCurve3(pts.map(a => new Vector3(...a))), eco ? Math.ceil(seg * 0.6) : seg, r, eco ? 3 : rad);
export function plate(s: Shape, depth: number, bevel = 0.02, curve = 6) {
  if (eco) { bevel = 0; curve = curve > 7 ? 8 : Math.min(curve, 3); }
  const g = new ExtrudeGeometry(s, { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: curve, bevelOffset: -bevel }); g.translate(0, 0, bevel); return g;
}
/** outline from corner points */
export const poly = (p: number[][]) => { const s = new Shape(); p.forEach((a, i) => i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1])); s.closePath(); return s; };
export const disc = (r: number) => { const s = new Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; };
export const ring = (r: number, w: number) => { const s = disc(r), h = new Path(); h.absarc(0, 0, r - w, 0, Math.PI * 2, true); s.holes.push(h); return s; };
/** skin over a row of cross-sections (each a closed loop of points) */
export function loft(rows: V3[][], close = true): number[] {
  const p: number[] = [], m = rows[0].length;
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < (close ? m : m - 1); j++) { const a = rows[i][j], b = rows[i][(j + 1) % m], c = rows[i + 1][(j + 1) % m], d = rows[i + 1][j]; p.push(...a, ...b, ...c, ...a, ...c, ...d); }
  return p;
}
export const lum = (c: Color) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
