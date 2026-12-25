/** The Pop-up Book. A hardback with five hinged leaves; every pop-up is a rigid card whose place follows from the angle between its two pages, as in a real one. */
import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, DynamicDrawUsage, Group, Matrix4, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SRGBColorSpace, Vector3 } from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, lerp, lights, mesh, outBack, rbox, smooth, span, sweep } from '../core/kit';
import { Cards, Sheet } from './book-card';
import { PD, PW, artFor, coverArt, inks, mix, spreadArt } from './book-art';

const DEG = Math.PI / 180, BW = 2.09, BD = 2.74, BT = 0.05, T = 0.36, LEAVES = 5, NS = 18, PT = 0.014;
/** al = angle of the glue line to the fold; dir -1 = the V points at the reader and folds towards them, +1 = opens towards the reader and folds away.
 *  side 0 = a V across the fold, -1 / 1 = one flat card held from the left / right page, d along the page from the fold, z in depth. arm = length of the strip it swings on, dn and k0 = turn and size while asleep */
type Piece = { art: string; s: number; z: number; al: number; dir: 1 | -1; side: -1 | 0 | 1; d?: number; x?: number; y?: number; n?: number; arm?: number; act?: number; k?: number; dn?: number; k0?: number; kind?: 'beamL' | 'beamR' | 'ship' | 'tab' };
const PIECES: Piece[] = [
  { art: 'orb', s: 0, z: -0.06, al: 63, dir: -1, side: 1, x: 0.5, y: 1.66, n: -0.05, arm: 1.26 }, { art: 'pines', s: 0, z: -0.06, al: 63, dir: -1, side: 0 }, { art: 'grove', s: 0, z: 0.28, al: 64, dir: -1, side: 0 }, { art: 'hero', s: 0, z: 0.36, al: 68, dir: -1, side: 1, d: 0.64 }, { art: 'dino', s: 0, z: 0.36, al: 80, dir: 1, side: 0, k: 0.92 }, { art: 'undergrowth', s: 0, z: 0.86, al: 68, dir: -1, side: 0 },
  { art: 'moon', s: 1, z: -0.76, al: 76, dir: -1, side: -1, x: -0.4, y: 1.52, n: -0.05, arm: 0.85, act: 3, dn: 1.35, k0: 0.8 }, { art: 'gulls', s: 1, z: -0.76, al: 76, dir: -1, side: 1, x: 1.42, y: 1.42, n: -0.05, arm: 0.96, act: 4, dn: 1.45, k0: 0.5 }, { art: 'horizon', s: 1, z: -0.76, al: 76, dir: -1, side: 0 },
  { art: 'beam', s: 1, z: -0.36, al: 75, dir: -1, side: -1, d: 1.3, y: 1.11, n: -0.03, act: 5, kind: 'beamR' }, { art: 'beam', s: 1, z: -0.36, al: 75, dir: -1, side: -1, d: 1.3, y: 1.11, n: -0.05, act: 5, kind: 'beamL' }, { art: 'lighthouse', s: 1, z: -0.36, al: 75, dir: -1, side: -1, d: 1.3 },
  { art: 'wave0', s: 1, z: -0.62, al: 74, dir: 1, side: 0 }, { art: 'wave1', s: 1, z: -0.25, al: 74, dir: 1, side: 0 }, { art: 'ship', s: 1, z: 0.03, al: 75, dir: 1, side: 1, d: 0.98, k: 0.94, act: 2, kind: 'ship' }, { art: 'wave2', s: 1, z: 0.27, al: 74, dir: 1, side: 0 },
  { art: 'tail', s: 1, z: 0.44, al: 75, dir: 1, side: -1, d: 1.36, act: 1, dn: -1.25, k0: 0.3 }, { art: 'fish', s: 1, z: 0.43, al: 75, dir: 1, side: -1, d: 0.6, y: 0.74, arm: 0.72, act: 6, dn: 1.25, k0: 0.3 }, { art: 'wave3', s: 1, z: 0.62, al: 74, dir: 1, side: 0 }, { art: 'tab', s: 1, z: 1.3, al: 90, dir: 1, side: 1, d: 0.62, kind: 'tab' },
  { art: 'burst', s: 2, z: -0.55, al: 74, dir: -1, side: 0 }, { art: 'bush', s: 2, z: -0.12, al: 76, dir: -1, side: 0 }, { art: 'gift1', s: 2, z: 0.06, al: 76, dir: 1, side: -1, d: 1.5 }, { art: 'gift2', s: 2, z: 0.1, al: 76, dir: 1, side: -1, d: 0.72 }, { art: 'gift3', s: 2, z: 0.06, al: 76, dir: 1, side: 1, d: 0.98 },
  { art: 'orb', s: 3, z: -0.5, al: 67, dir: -1, side: 1, x: 0.86, y: 1.76, n: -0.05, arm: 1.26 }, { art: 'puffA', s: 3, z: -0.5, al: 67, dir: -1, side: -1, x: -1.12, y: 1.6, n: -0.05, arm: 0.95 }, { art: 'back', s: 3, z: -0.5, al: 67, dir: -1, side: 0 }, { art: 'puffB', s: 3, z: -0.04, al: 69, dir: -1, side: 1, x: 1.5, y: 1.2, n: -0.05, arm: 0.95 }, { art: 'mid', s: 3, z: -0.04, al: 69, dir: -1, side: 0 }, { art: 'extra', s: 3, z: 0.2, al: 76, dir: 1, side: -1, d: 1.2 }, { art: 'front', s: 3, z: 0.76, al: 76, dir: -1, side: 0 },
];
/** Catmull-Rom through keys half a chapter apart */
const rail = (p: number, k: number[]) => { const u = clamp(p * 2, 0, k.length - 1), i = Math.min(k.length - 2, Math.floor(u)), t = u - i, a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };

export function make(c: Ctx): World {
  const low = c.low, scene = new Scene(), camera = new PerspectiveCamera(), book = new Group(); scene.add(book);
  const { sun, hemi } = lights(scene, c.env, low, 4, '#ffffff', '#cfa', 2.7); sun.position.set(-4.1, 5.4, 4.5); sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; { const s = sun.shadow.camera; s.left = -3.6; s.right = 3.6; s.top = 3.4; s.bottom = -3; s.near = 1; s.far = 16; s.updateProjectionMatrix(); }
  let pal = c.palette, cause = c.cause; const bg = new Color();
  const shade = new ShadowMaterial({ opacity: 0.26 }), floor = new Mesh(new PlaneGeometry(60, 60).rotateX(-Math.PI / 2), shade); floor.receiveShadow = true; floor.position.y = -0.002; scene.add(floor);

  // ---------------------------------------------------------------- covers: one texture (front | cloth), gold foil through the metal map
  const cv = document.createElement('canvas'), mv = document.createElement('canvas'); cv.width = mv.width = low ? 1024 : 2048; cv.height = mv.height = low ? 660 : 1320; const px = cv.height / BD, coverT = new CanvasTexture(cv), foilT = new CanvasTexture(mv); coverT.colorSpace = SRGBColorSpace; coverT.anisotropy = foilT.anisotropy = 8;
  const clothM = new MeshStandardMaterial({ map: coverT, metalnessMap: foilT, roughnessMap: foilT, metalness: 1, roughness: 1 });
  const board = (w: number, front: boolean) => { // lies along +x from its hinge, centred in y
    const g = rbox(w, BD, BT, 0.035, 2).rotateX(-Math.PI / 2).translate(w / 2, 0, 0), p = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv'); const fw = BW * px / cv.width;
    for (let i = 0; i < p.count; i++) { const art = front && n.getY(i) > 0.3; uv.setXY(i, art ? p.getX(i) / w * fw : fw + 0.02 + Math.abs(p.getX(i) + p.getY(i)) * 0.1, (BD / 2 - p.getZ(i)) / BD); } return g; };
  const back = mesh(board(BW, false), clothM), spineM = mesh(board(T + 0.02, false), clothM), front = mesh(board(BW, true), clothM); back.position.set(0.02, BT / 2, 0); book.add(back, spineM, front);
  const paintCover = () => {
    const k = inks(pal), g = cv.getContext('2d')!, m = mv.getContext('2d')!, r = mix(k.red, k.dark, 0.06); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = r; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 0.07; for (let y = 0; y < cv.height; y += 4) { g.fillStyle = y % 8 ? '#000' : '#fff'; g.fillRect(0, y, cv.width, 2); } for (let x = 0; x < cv.width; x += 4) { g.fillStyle = x % 8 ? '#000' : '#fff'; g.fillRect(x, 0, 2, cv.height); } g.globalAlpha = 1;
    const map = (q: CanvasRenderingContext2D) => { q.setTransform(px, 0, 0, -px, 0, cv.height); q.lineCap = q.lineJoin = 'round'; }; g.save(); map(g); coverArt(g, k, BW, BD, cause, false); g.restore();
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mv.width, mv.height); m.save(); map(m); coverArt(m, k, BW, BD, cause, true); m.restore(); m.setTransform(1, 0, 0, 1, 0, 0); // green = roughness, blue = metal
    m.globalCompositeOperation = 'source-in'; m.fillStyle = 'rgb(0,72,235)'; m.fillRect(0, 0, mv.width, mv.height); m.globalCompositeOperation = 'destination-over'; m.fillStyle = 'rgb(0,205,0)'; m.fillRect(0, 0, mv.width, mv.height); m.globalCompositeOperation = 'source-over'; coverT.needsUpdate = foilT.needsUpdate = true;
  };

  // ribbon marker, from the fold over the front edge to the table
  const ribM = new MeshStandardMaterial({ roughness: 0.5, side: DoubleSide }), ribG = new PlaneGeometry(1, 1, 1, 26); { const q = ribG.getAttribute('position'), path = new CatmullRomCurve3([[0, 1, 0.9], [0, 1, 1.3], [0.01, 0.92, 1.42], [0.03, 0.3, 1.5], [0.06, 0.04, 1.62], [0.13, 0.05, 1.8], [0.21, 0.09, 1.9], [0.25, 0.04, 2.02]].map(v => new Vector3(...(v as [number, number, number])))), v = new Vector3(); for (let i = 0; i < q.count; i++) { const r = Math.floor(i / 2), side = i % 2 ? 1 : -1, t = r / 26; path.getPoint(t, v); q.setXYZ(i, v.x + side * 0.042, v.y, v.z + (r === 26 ? 0.05 : 0)); } ribG.computeVertexNormals(); }
  const ribbon = mesh(ribG, ribM); book.add(ribbon);

  // ---------------------------------------------------------------- pages
  const pv = document.createElement('canvas'); pv.width = low ? 1024 : 2048; pv.height = pv.width * 0.65; const pageT = new CanvasTexture(pv); pageT.colorSpace = SRGBColorSpace; pageT.anisotropy = 8;
  const paintPages = () => { const k = inks(pal), g = pv.getContext('2d')!, w = pv.width / 2, h = pv.height / 2, s = w / (PW * 2); for (let n = 0; n < 4; n++) { g.save(); g.setTransform(s, 0, 0, -s, w * (n % 2 + 0.5), h * ((n >> 1) + 0.5)); g.beginPath(); g.rect(-PW, -PD, PW * 2, PD * 2); g.clip(); g.lineCap = g.lineJoin = 'round'; spreadArt(g, k, n, cause); g.restore(); } pageT.needsUpdate = true; };
  const leafG = new BufferGeometry(), ROW = NS + 1, VL = ROW * 8 + 4, pos = new Float32Array(LEAVES * VL * 3), nor = new Float32Array(LEAVES * VL * 3), uvs = new Float32Array(LEAVES * VL * 2), ix: number[] = [], S = new Float32Array(ROW), ZH = new Float32Array(ROW), CR = 0.1;
  for (let i = 0; i < ROW; i++) { const t = i / NS; S[i] = t < 0.75 ? t / 0.75 * (PW - CR) : PW - CR + CR * Math.sin((t - 0.75) / 0.25 * Math.PI / 2); const o = Math.max(0, S[i] - (PW - CR)); ZH[i] = PD - CR + Math.sqrt(Math.max(0, CR * CR - o * o)); }
  for (let l = 0; l < LEAVES; l++) { const o = l * VL; for (let i = 0; i < NS; i++) { const q = (a: number, f: boolean) => { const A = o + a * ROW + i, B = A + ROW; f ? ix.push(A, B, A + 1, A + 1, B, B + 1) : ix.push(A, A + 1, B, A + 1, B + 1, B); }; q(0, true); q(2, false); q(4, false); q(6, true); } const e = o + ROW * 8; ix.push(e, e + 1, e + 2, e + 1, e + 3, e + 2);
    for (let f = 0; f < 2; f++) { const n = f ? l : l - 1, ok = n >= 0 && n < 4; for (let z = 0; z < 2; z++) for (let i = 0; i < ROW; i++) { const v = (o + (f * 2 + z) * ROW + i) * 2, x = ok ? (f ? -S[i] : S[i]) : PW - 0.03, y = ok ? (z ? -ZH[i] : ZH[i]) : PD - 0.03, m = ok ? n : 0; uvs[v] = (m % 2 + (x + PW) / (PW * 2)) / 2; uvs[v + 1] = 1 - ((m >> 1) + (PD - y) / (PD * 2)) / 2; } } for (let v = o + ROW * 4; v < o + VL; v++) { uvs[v * 2] = 0.004; uvs[v * 2 + 1] = 0.996; } }
  leafG.setAttribute('position', new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage)); leafG.setAttribute('normal', new BufferAttribute(nor, 3).setUsage(DynamicDrawUsage)); leafG.setAttribute('uv', new BufferAttribute(uvs, 2)); leafG.setIndex(ix);
  const leaves = mesh(leafG, new MeshStandardMaterial({ map: pageT, roughness: 0.92 })); leaves.frustumCulled = false; book.add(leaves);
  const PX = new Float32Array(ROW), PY = new Float32Array(ROW);
  /** leaf l from the fold at angle a, its free edge trailing by `lag` */
  const setLeaf = (l: number, gx: number, gy: number, a: number, lag: number) => {
    let x = gx, y = gy; for (let i = 0; i < ROW; i++) { if (i) { const m = (S[i] + S[i - 1]) / 2 / PW, an = a - lag * m ** 1.6, d = S[i] - S[i - 1]; x += Math.cos(an) * d; y += Math.sin(an) * d; } PX[i] = x; PY[i] = y; }
    const o = l * VL, put = (v: number, X: number, Y: number, Z: number, a1: number, b1: number, c1: number) => { v *= 3; pos[v] = X; pos[v + 1] = Y; pos[v + 2] = Z; nor[v] = a1; nor[v + 1] = b1; nor[v + 2] = c1; };
    for (let i = 0; i < ROW; i++) { const an = a - lag * (S[i] / PW) ** 1.6, nx = -Math.sin(an) , ny = Math.cos(an), h = PT / 2, ax = PX[i] + nx * h, ay = PY[i] + ny * h, bx = PX[i] - nx * h, by = PY[i] - ny * h, z = ZH[i];
      put(o + i, ax, ay, -z, nx, ny, 0); put(o + ROW + i, ax, ay, z, nx, ny, 0); put(o + ROW * 2 + i, bx, by, -z, -nx, -ny, 0); put(o + ROW * 3 + i, bx, by, z, -nx, -ny, 0);
      put(o + ROW * 4 + i, ax, ay, -z, 0, 0, -1); put(o + ROW * 5 + i, bx, by, -z, 0, 0, -1); put(o + ROW * 6 + i, ax, ay, z, 0, 0, 1); put(o + ROW * 7 + i, bx, by, z, 0, 0, 1);
      if (i === NS) { const e = o + ROW * 8, dx = Math.cos(an), dy = Math.sin(an); put(e, ax, ay, -z, dx, dy, 0); put(e + 1, ax, ay, z, dx, dy, 0); put(e + 2, bx, by, -z, dx, dy, 0); put(e + 3, bx, by, z, dx, dy, 0); } }
  };

  // ---------------------------------------------------------------- cut card
  let sheet!: Sheet, cards!: Cards; const cardM = new MeshStandardMaterial({ roughness: 0.88 }), slots: { p: Piece; h: -1 | 0 | 1; i: number }[] = [];
  const build = () => {
    if (cards) { book.remove(cards.mesh); cards.mesh.dispose(); sheet.dispose(); } sheet = new Sheet(low ? 128 : 232, artFor(cause), inks(pal), 0.018, low ? 0.008 : 0.005);
    slots.length = 0; const uses: string[] = []; for (const p of PIECES) { if (!sheet.cells.has(p.art)) continue; if (p.side) { slots.push({ p, h: 0, i: uses.length }); uses.push(p.art); } else for (const h of [-1, 1] as const) { slots.push({ p, h, i: uses.length }); uses.push(p.art + (h < 0 ? 'L' : 'R')); } }
    cards = new Cards(sheet, uses, cardM); cardM.map = sheet.tex; cardM.needsUpdate = true; book.add(cards.mesh);
  };
  const paintAll = (p: Palette, cut = false) => { pal = p; bg.set(p.bg); const k = inks(p), dark = bg.getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace).l < 0.4; shade.color.set(p.bg).lerp(new Color('#120818'), 0.82); shade.opacity = dark ? 0.45 : 0.27; hemi.groundColor.set(p.bg).lerp(new Color('#fff'), 0.4); ribM.color.set(k.gold); paintCover(); paintPages(); if (cut || !cards) build(); else sheet.print(k); };

  // ---------------------------------------------------------------- the fold
  const A = new Float32Array(LEAVES), LG = new Float32Array(LEAVES), L = new Vector3(), C = new Vector3(), X = new Vector3(), N = new Vector3(), O = new Vector3(), m = new Matrix4(), m2 = new Matrix4(), aim = new Vector3(), eye = new Vector3(); const wake = new Float32Array(8), stir = new Float32Array(8);
  const AZ = [-24, -12, 9, 24, 7, -18, -13, 6, 15], EL = [43, 31, 18, 34, 27, 38, 18, 33, 21], DI = [6.4, 7.6, 7.8, 8.8, 8.5, 8.8, 6.9, 8.8, 9], TX = [0.05, 0, 0, 0, 0, 0, 0, 0, 0], TY = [0.15, 0.55, 0.78, 0.75, 0.62, 0.6, 0.7, 0.8, 0.88], TZ = [0, 0, 0, 0, 0.12, 0.1, 0.1, 0, 0];
  const swing = (p: Piece, open: number) => (1 - outBack(smooth(span(open, 0.58, 0.985)), 1.1)) * 1.45 * (p.side || 1) * -1;

  const world: World = {
    scene, camera, fov: 32, paint: p => paintAll(p), cause(i) { cause = i; paintAll(pal, true); },
    alive: s => Math.abs(s.p - 2) < 0.95 && s.acts > 0,
    frame(s: State) {
      const p = s.p; scene.background = null; c.renderer.setClearColor(bg, 1);
      const o = span(p, 0.04, 0.66), cov = lerp(23, 180, smooth(o)) * DEG, fall = smooth(span(cov, 0.7, Math.PI)), sg = (90 + 90 * fall) * DEG;
      // boards
      const hx = T * Math.cos(sg), hy = BT / 2 + T * Math.sin(sg), gx = hx / 2 + 0.05 * Math.sin(sg), gy = BT / 2 + (hy - BT / 2) / 2 - 0.05 * Math.cos(sg) + 0.012;
      spineM.position.set(0, BT / 2, 0); spineM.rotation.z = sg; front.position.set(hx + 0.02 * Math.cos(cov), hy + 0.02 * Math.sin(cov), 0); front.rotation.z = cov; book.position.x = lerp(-1.0, T / 2, smooth(o));
      ribbon.position.set(gx, 0.006, 0); ribbon.scale.set(1, gy - 0.03, 1);
      // leaves: angles at the fold
      const ex = hx + (PW + 0.02) * Math.cos(cov) + 0.05 * Math.sin(cov), ey = hy + (PW + 0.02) * Math.sin(cov) - 0.05 * Math.cos(cov); A[0] = Math.atan2(ey - gy, ex - gx); if (A[0] < 0 && cov > 2) A[0] += Math.PI * 2; A[4] = Math.atan2(BT + 0.016 - gy, PW); LG[0] = LG[4] = 0;
      for (let l = 1; l < 4; l++) { const t = smooth(span(p, l + 0.08, l + 0.84)), rR = A[4] + (4 - l) * 1.15 * DEG, rL = A[0] - l * 1.15 * DEG; A[l] = lerp(rR, Math.max(rR, rL), t); LG[l] = 0.85 * Math.sin(Math.PI * t) * (1 - 0.25 * t); }
      for (let l = 0; l < LEAVES; l++) setLeaf(l, gx, gy, A[l], LG[l]); leafG.getAttribute('position').needsUpdate = leafG.getAttribute('normal').needsUpdate = true;
      // what the reader has woken
      for (let i = 1; i <= 6; i++) { const cur = s.acts > 0 && (s.acts - 1) % 6 + 1 === i, first = cur && s.acts <= 6; wake[i] = s.acts >= i ? first ? clamp(s.since / 1.1) : 1 : 0; stir[i] = cur ? Math.exp(-Math.max(0, s.since - (first ? 0.7 : 0)) * 1.15) * clamp(s.since * 6) : 0; }
      // cards
      for (const { p: q, h, i } of slots) {
        const lam = A[q.s] - LG[q.s] * 0.12, rho = A[q.s + 1] - LG[q.s + 1] * 0.12, th = lam - rho, on = th > 0.05; cards.show(i, on); if (!on) continue; const mid = (lam + rho) / 2, open = th / Math.PI, sd = q.side || h, al = q.al * DEG;
        // crease direction from the page angle, held at 90 degrees to both glue lines
        const u = Math.sin(al) * Math.cos(th / 2), v = Math.cos(al), len = Math.hypot(u, v); C.set(Math.cos(mid) * v / len, Math.sin(mid) * v / len, -u / len * q.dir);
        const pa = sd < 0 ? lam : rho, sa = Math.sin(al), ca = Math.cos(al) * q.dir; L.set(Math.cos(pa), Math.sin(pa), 0); X.set(L.x * sa, L.y * sa, ca).multiplyScalar(sd < 0 ? -1 : 1); N.crossVectors(X, C);
        O.set(gx + Math.cos(mid) * PT * 0.6, gy + Math.sin(mid) * PT * 0.6, q.z).addScaledVector(L, q.d ?? 0); let x = q.x ?? 0, y = q.y ?? 0, r = 0, k = q.k ?? 1; const arm = q.arm ?? 0;
        if (q.kind === 'tab') { const pull = s.acts > 0 ? Math.sin(clamp(s.since / 0.9) * Math.PI) ** 0.8 : 0, out = 0.24 * smooth(span(open, 0.8, 1)) + 0.3 * pull; X.copy(L); C.set(0, 0, -1); N.crossVectors(X, C); O.addScaledVector(N, PT * 0.9); O.z = PD + out; m.makeBasis(X, C, N).setPosition(O); cards.set(i, m); continue; }
        if (arm && !q.act) r = swing(q, open);
        if (q.act) { const w = wake[q.act], e = outBack(smooth(w), 1.5), st = stir[q.act], idle = w * Math.sin(s.t * 1.3 + q.act * 1.7);
          if (q.kind === 'ship') { r = lerp(0.07, 0, e) + st * Math.sin(s.since * 5.2) * 0.17 + idle * 0.028; y = lerp(-0.1, 0, e) + st * Math.sin(s.since * 5.2 + 1) * 0.03; k *= lerp(0.94, 1, e); }
          else if (q.kind === 'beamL' || q.kind === 'beamR') { const f = q.kind === 'beamR'; r = f ? -Math.PI / 2 * (1 - e) : -Math.PI / 2 - Math.PI / 2 * e; r += st * Math.sin(s.since * 4.6) * 0.3 * (f ? 1 : -1) + idle * 0.05 + (f ? 0.12 : -0.12) * e; k = lerp(0.6, 0.92, e); }
          else { k *= lerp(q.k0 ?? 1, 1, e); r = (1 - e) * (q.dn ?? 0) + st * Math.sin(s.since * 5) * 0.18 + idle * 0.032; } }
        // in the card's own plane: slide to the pivot, turn, then up the arm
        const cs = Math.cos(r) * k, sn = Math.sin(r) * k, tx = x - sn * arm, ty = y - arm + cs * arm; m.makeBasis(X, C, N).setPosition(O); m2.set(cs, -sn, 0, tx, sn, cs, 0, ty, 0, 0, 1, q.n ?? 0, 0, 0, 0, 1); cards.set(i, m.multiply(m2));
      }
      // camera
      const a = camera.aspect || 1, need = Math.max(4.9 / Math.max(1, a), 3.3) / 0.573; DI[8] = Math.max(need, a > 1.5 ? 0 : 7.7); const az = (rail(p, AZ) + s.px * 3.2) * DEG, el = (rail(p, EL) + s.py * 2) * DEG, wide = camera.view && camera.view.width > camera.view.height ? smooth(clamp(1 - Math.abs(p - 3))) : 0, d = rail(p, DI) * (1 + 0.24 * wide);
      aim.set(rail(p, TX) + 0.24 * wide, rail(p, TY), rail(p, TZ)); if (camera.view && camera.view.height > camera.view.width) aim.y -= 0.2 * smooth(clamp(1 - p)) + 0.12 * smooth(clamp(p - 3)); eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(aim); camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(aim); camera.updateMatrixWorld();
    },
    touch: (_x, _y, drag) => !drag,
    dispose() { sweep(scene); cards.mesh.dispose(); sheet.dispose(); coverT.dispose(); foilT.dispose(); pageT.dispose(); },
  };
  paintAll(c.palette); return world;
}
