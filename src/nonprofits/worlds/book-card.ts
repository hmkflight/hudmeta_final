/** Cut card from a 2D drawing. A piece is only a drawing; its outline is traced from the ink, given a white die-cut margin and a paper thickness, and printed into one shared sheet. */
import { BatchedMesh, BufferAttribute, BufferGeometry, CanvasTexture, Matrix4, ShapeUtils, SRGBColorSpace, Vector2, type Material } from 'three';

export type G = CanvasRenderingContext2D;
export type Ink = { red: string; cream: string; green: string; gold: string; sea: string; coral: string; dark: string; bg: string; sky: string };
/** units are book units, y up, x = 0 on the fold. `loose` pieces may go below y = 0. */
export type Art = { id: string; x0: number; x1: number; y0?: number; y1: number; draw: (g: G, k: Ink) => void; edge?: number; both?: boolean };
type Cell = { art: Art; X: number; Y: number; W: number; H: number };
const PAPER = '#fdf6e6', PAD = 5;

/** contours of a filled drawing by marching squares, as closed loops in grid units; ink on the left of each loop */
function trace(a: Uint8ClampedArray, w: number, h: number, x0: number, x1: number): Vector2[][] {
  const v = (x: number, y: number) => x < x0 || x >= x1 || y < 0 || y >= h ? 0 : a[(y * w + x) * 4 + 3], T = 127.5;
  const next = new Map<number, [number, number, number]>(), W2 = (w + 3) * 2, key = (x: number, y: number) => (y + 2) * 2 * W2 + (x + 2) * 2; // edge midpoints on a doubled grid
  const cut = (p: number, q: number) => (T - p) / (q - p);
  for (let y = -1; y < h; y++) for (let x = x0 - 1; x < x1; x++) {
    const A = v(x, y), B = v(x + 1, y), C = v(x + 1, y + 1), D = v(x, y + 1), m = (A > T ? 1 : 0) | (B > T ? 2 : 0) | (C > T ? 4 : 0) | (D > T ? 8 : 0); if (m === 0 || m === 15) continue;
    const e = [[key(x, y) + 1, x + cut(A, B), y], [key(x, y) + 2 + W2, x + 1, y + cut(B, C)], [key(x, y) + 1 + 2 * W2, x + cut(D, C), y + 1], [key(x, y) + W2, x, y + cut(A, D)]] as [number, number, number][];
    const go = (i: number, j: number) => next.set(e[i][0], [e[j][0], e[j][1], e[j][2]]);
    switch (m) { case 1: go(0, 3); break; case 2: go(1, 0); break; case 3: go(1, 3); break; case 4: go(2, 1); break; case 5: go(0, 1); go(2, 3); break; case 6: go(2, 0); break; case 7: go(2, 3); break; case 8: go(3, 2); break; case 9: go(0, 2); break; case 10: go(1, 2); go(3, 0); break; case 11: go(1, 2); break; case 12: go(3, 1); break; case 13: go(0, 1); break; case 14: go(3, 0); break; }
  }
  const loops: Vector2[][] = []; while (next.size) { const s = next.keys().next().value as number; let k = s; const l: Vector2[] = []; for (;;) { const n = next.get(k); if (!n) break; next.delete(k); l.push(new Vector2(n[1], n[2])); k = n[0]; if (k === s) break; } if (l.length > 6) loops.push(l); } return loops;
}
function slim(p: Vector2[], e: number): Vector2[] { // Douglas-Peucker on a closed loop
  let far = 0, fd = -1; for (let i = 1; i < p.length; i++) { const d = p[i].distanceToSquared(p[0]); if (d > fd) { fd = d; far = i; } }
  const run = (a: number, b: number, out: Vector2[]) => { const A = p[a], B = p[b % p.length], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1e-9; let m = -1, md = e; for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i].x - A.x) * dy - (p[i].y - A.y) * dx) / L; if (d > md) { md = d; m = i; } } if (m < 0) out.push(A); else { run(a, m, out); run(m, b, out); } };
  const o: Vector2[] = []; run(0, far, o); run(far, p.length, o); return o;
}

export class Sheet {
  tex: CanvasTexture; cells = new Map<string, Cell>(); W: number; H = 0; geo = new Map<string, BufferGeometry>();
  private c = document.createElement('canvas'); private one = document.createElement('canvas'); private two = document.createElement('canvas');
  constructor(public ppu: number, arts: Art[], ink: Ink, private thick: number, private fine: number) {
    this.W = ppu > 150 ? 3072 : 2048; const list = [...arts].sort((a, b) => (b.y1 - (b.y0 ?? 0)) - (a.y1 - (a.y0 ?? 0))); let x = 12, y = 12, row = 0;
    for (const a of list) { const w = Math.ceil((a.x1 - a.x0) * ppu) + PAD * 2, h = Math.ceil((a.y1 - (a.y0 ?? 0)) * ppu) + PAD * 2; if (x + w > this.W) { x = 12; y += row; row = 0; } this.cells.set(a.id, { art: a, X: x, Y: y, W: w, H: h }); x += w; row = Math.max(row, h); }
    this.H = Math.ceil((y + row + 4) / 4) * 4; this.c.width = this.W; this.c.height = this.H; this.tex = new CanvasTexture(this.c); this.tex.colorSpace = SRGBColorSpace; this.tex.anisotropy = 8; this.print(ink, true);
  }
  /** draw every piece; `cut` also traces the outlines */
  print(ink: Ink, cut = false) {
    const g = this.c.getContext('2d')!; g.fillStyle = PAPER; g.fillRect(0, 0, this.W, this.H);
    for (const { art, X, Y, W, H } of this.cells.values()) {
      const p = this.ppu, a = this.one, b = this.two; a.width = b.width = W; a.height = b.height = H; const ga = a.getContext('2d')!, gb = b.getContext('2d', { willReadFrequently: true })!;
      ga.setTransform(p, 0, 0, -p, PAD - art.x0 * p, PAD + art.y1 * p); ga.lineJoin = ga.lineCap = 'round'; art.draw(ga, ink); ga.setTransform(1, 0, 0, 1, 0, 0);
      if (art.y0 === undefined) { ga.globalCompositeOperation = 'source-atop'; const d = Math.min(H * 0.7, 0.34 * p), f = ga.createLinearGradient(0, H - PAD - d, 0, H - PAD); f.addColorStop(0, 'rgba(24,10,40,0)'); f.addColorStop(1, 'rgba(24,10,40,.34)'); ga.fillStyle = f; ga.fillRect(0, H - PAD - d, W, d + PAD); ga.globalCompositeOperation = 'source-over'; } // shade where card meets page
      // die-cut margin: the silhouette grown by a hair in white
      const m = (art.edge ?? 0.02) * p; for (let i = 0; i < 20; i++) { const t = i / 20 * 6.2832; gb.drawImage(a, Math.cos(t) * m, Math.sin(t) * m); } gb.globalCompositeOperation = 'source-in'; gb.fillStyle = PAPER; gb.fillRect(0, 0, W, H); gb.globalCompositeOperation = 'source-over';
      if (art.y0 === undefined) gb.clearRect(0, H - PAD, W, PAD); if (cut) this.cut(art, gb.getImageData(0, 0, W, H).data, W, H);
      gb.drawImage(a, 0, 0); g.drawImage(b, X, Y);
    }
    // a little ink grain over the whole sheet
    const n = document.createElement('canvas'); n.width = n.height = 128; const gn = n.getContext('2d')!, d = gn.createImageData(128, 128); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 127 ? 255 : 40; d.data[i + 3] = Math.abs(v - 127) * 0.16; } gn.putImageData(d, 0, 0); g.fillStyle = g.createPattern(n, 'repeat')!; g.fillRect(0, 0, this.W, this.H);
    this.tex.needsUpdate = true;
  }
  private cut(art: Art, data: Uint8ClampedArray, W: number, H: number) {
    const mid = Math.round(PAD - art.x0 * this.ppu); const parts: [string, number, number][] = art.both ? [['L', 0, mid], ['R', mid, W]] : [['', 0, W]];
    for (const [s, a, b] of parts) this.geo.set(art.id + s, this.solid(trace(data, W, H, a, b), art));
  }
  private solid(loops: Vector2[][], art: Art) {
    const p = this.ppu, c = this.cells.get(art.id)!, t = this.thick / 2, pos: number[] = [], nor: number[] = [], uv: number[] = [], ix: number[] = [], y0 = art.y1;
    const U = (v: Vector2) => [(c.X + v.x + 0.5) / this.W, 1 - (c.Y + v.y + 0.5) / this.H], P = (v: Vector2) => [(v.x + 0.5 - PAD) / p + art.x0, y0 - (v.y + 0.5 - PAD) / p];
    const area = (l: Vector2[]) => ShapeUtils.area(l), sl = loops.map(l => slim(l, this.fine * p)).filter(l => l.length > 2 && Math.abs(area(l)) > 0.0006 * p * p); let big = 0; for (const l of sl) if (Math.abs(area(l)) > Math.abs(big)) big = area(l);
    const outer = sl.filter(l => area(l) * big > 0), holes = sl.filter(l => area(l) * big < 0), inside = (q: Vector2, l: Vector2[]) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i].y > q.y !== l[j].y > q.y && q.x < (l[j].x - l[i].x) * (q.y - l[i].y) / (l[j].y - l[i].y) + l[i].x) r = !r; return r; };
    for (const o of outer) {
      const hs = holes.filter(h => inside(h[0], o)), all = [o, ...hs].flat(), tri = ShapeUtils.triangulateShape(o, hs), base = pos.length / 3, n = all.length;
      for (const f of [1, -1]) for (const v of all) { const [x, y] = P(v), [a, b] = U(v); pos.push(x, y, t * f); nor.push(0, 0, f); uv.push(a, b); }
      for (const [a, b, d] of tri) { const A = all[a], B = all[b], D = all[d], ccw = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x) < 0; if (ccw) ix.push(base + a, base + b, base + d, base + n + a, base + n + d, base + n + b); else ix.push(base + a, base + d, base + b, base + n + a, base + n + b, base + n + d); }
      for (const l of [o, ...hs]) for (let i = 0; i < l.length; i++) { const [ax, ay] = P(l[i]), [bx, by] = P(l[(i + 1) % l.length]), L = Math.hypot(bx - ax, by - ay) || 1, s = big > 0 ? -1 : 1, nx = (by - ay) / L * s, ny = -(bx - ax) / L * s, k = pos.length / 3; pos.push(ax, ay, t, bx, by, t, bx, by, -t, ax, ay, -t); const fold = art.both && Math.abs(ax) < 0.012 && Math.abs(bx) < 0.012; for (let q = 0; q < 4; q++) { nor.push(nx, ny, 0); if (fold) { const [a, b] = U(q % 3 ? l[(i + 1) % l.length] : l[i]); uv.push(a, b); } else uv.push(2 / this.W, 1 - 2 / this.H); } if (s > 0) ix.push(k, k + 2, k + 1, k, k + 3, k + 2); else ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g;
  }
  dispose() { this.tex.dispose(); this.geo.forEach(g => g.dispose()); this.c.width = this.one.width = this.two.width = 1; }
}
/** all cut pieces in one draw */
export class Cards {
  mesh: BatchedMesh; id = new Map<string, number>();
  constructor(sheet: Sheet, uses: string[], mat: Material) {
    let v = 0, x = 0; const G = new Map<string, number>(), names = [...new Set(uses)]; for (const n of names) { const g = sheet.geo.get(n)!; v += g.getAttribute('position').count; x += g.index!.count; }
    const b = this.mesh = new BatchedMesh(uses.length, v, x, mat); b.sortObjects = false; b.perObjectFrustumCulled = false; b.frustumCulled = false; b.castShadow = b.receiveShadow = true;
    for (const n of names) G.set(n, b.addGeometry(sheet.geo.get(n)!)); uses.forEach(n => b.addInstance(G.get(n)!));
  }
  set(i: number, m: Matrix4) { this.mesh.setMatrixAt(i, m); }
  show(i: number, on: boolean) { this.mesh.setVisibleAt(i, on); }
}
