/** The big shapes the flock gathers into. Each part is drawn on a canvas in its own flat colour; the canvas is then read back as places, headings and paints. */
import { rnd } from '../core/kit';
export type Target = { xy: Float32Array; dir: Float32Array; role: string[]; w: number; h: number; mid: number; size: number; lead: [number, number, number] };
type Part = { role: string; dir: number; draw: (g: CanvasRenderingContext2D) => void };
const D = Math.PI / 180, W = 960, H = 720, S = 460; // S pixels per unit; x -1..1, y up

const poly = (p: number[][]) => (g: CanvasRenderingContext2D) => { g.beginPath(); p.forEach((a, i) => i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])); g.closePath(); g.fill(); };
/** round-ended blade from a to a+len at angle, wider at w0, narrower at w1 */
const blade = (x: number, y: number, ang: number, len: number, w0: number, w1: number) => (g: CanvasRenderingContext2D) => {
  const c = Math.cos(ang), s = Math.sin(ang), ex = x + c * len, ey = y + s * len; g.beginPath(); g.moveTo(x - s * w0 / 2, y + c * w0 / 2); g.lineTo(ex - s * w1 / 2, ey + c * w1 / 2); g.arc(ex, ey, w1 / 2, ang + Math.PI / 2, ang - Math.PI / 2, true); g.lineTo(x + s * w0 / 2, y - c * w0 / 2); g.arc(x, y, w0 / 2, ang - Math.PI / 2, ang - Math.PI * 1.5, true); g.fill();
};
const line = (p: number[][], w: number) => (g: CanvasRenderingContext2D) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i + 1 < p.length; i += 2) g.quadraticCurveTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); g.stroke(); };
const arc = (x: number, y: number, r: number, a0: number, a1: number, w: number) => (g: CanvasRenderingContext2D) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };

function bird(): Part[] {
  const P: Part[] = [];
  for (const s of [1, -1]) {
    const f = (a: number) => s > 0 ? a : Math.PI - a, up = (a: number) => f(a);
    for (let i = 0; i < 6; i++) { const t = i / 5; P.push({ role: 'dark', dir: up((74 - t * 14) * D), draw: blade(s * (0.14 + t * 0.34), 0.06 + t * 0.09, f((-84 + t * 16) * D), 0.24 + 0.03 * t, 0.062, 0.05) }); }
    for (let i = 0; i < 8; i++) { const t = i / 7, a = -62 + t * 78; P.push({ role: 'dark', dir: up((62 - t * 22) * D), draw: blade(s * (0.50 + t * 0.06), 0.17 + t * 0.075, f(a * D), 0.30 + 0.16 * Math.sin(Math.PI * (0.2 + t * 0.6)), 0.05, 0.034) }); }
    P.push({ role: 'accent', dir: up(50 * D), draw: poly([[s * 0.07, 0.0], [s * 0.3, 0.05], [s * 0.52, 0.12], [s * 0.66, 0.22], [s * 0.60, 0.28], [s * 0.5, 0.2], [s * 0.28, 0.12], [s * 0.07, 0.07]]) });
    P.push({ role: 'light', dir: up(38 * D), draw: poly([[s * 0.05, 0.06], [s * 0.28, 0.11], [s * 0.5, 0.185], [s * 0.62, 0.275], [s * 0.50, 0.315], [s * 0.36, 0.285], [s * 0.2, 0.205], [s * 0.05, 0.17]]) });
  }
  for (let i = 0; i < 5; i++) P.push({ role: 'dark', dir: 90 * D, draw: blade((i - 2) * 0.022, -0.16, (-90 + (i - 2) * 13) * D, 0.17, 0.05, 0.04) });
  P.push({ role: 'light', dir: 90 * D, draw: poly([[0, 0.24], [0.075, 0.13], [0.085, 0.0], [0.05, -0.16], [0, -0.21], [-0.05, -0.16], [-0.085, 0.0], [-0.075, 0.13]]) });
  P.push({ role: 'dark', dir: 100 * D, draw: line([[0, 0.2], [0.035, 0.3], [0.0, 0.40], [-0.02, 0.475], [-0.075, 0.485]], 0.052) });
  P.push({ role: 'red', dir: 170 * D, draw: g => { g.beginPath(); g.ellipse(-0.085, 0.487, 0.05, 0.036, 0.1, 0, 7); g.fill(); } });
  P.push({ role: 'accent', dir: 185 * D, draw: poly([[-0.125, 0.505], [-0.125, 0.462], [-0.285, 0.455]]) });
  return P;
}
function hand(): Part[] {
  const P: Part[] = [], F: [number, number, number, number, number][] = [[-0.135, 0.12, 107, 0.31, 0.092], [-0.047, 0.16, 95, 0.385, 0.096], [0.045, 0.155, 84, 0.36, 0.094], [0.13, 0.11, 72, 0.27, 0.084]];
  // two long tails of darts come in from the sides, like sleeves of wind
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) P.push({ role: i === 1 ? 'accent' : 'dark', dir: s > 0 ? (150 - i * 6) * D : (30 + i * 6) * D, draw: line([[s * (0.98 - i * 0.06), 0.02 + i * 0.17], [s * 0.62, -0.42 + i * 0.09], [s * (0.24 + i * 0.012), -0.40 + i * 0.07]], 0.034 - i * 0.004) });
  P.push({ role: 'light', dir: 90 * D, draw: poly([[-0.12, -0.27], [0.12, -0.27], [0.125, -0.42], [-0.125, -0.42]]) });
  P.push({ role: 'light', dir: 90 * D, draw: g => { g.beginPath(); g.moveTo(-0.185, 0.13); g.quadraticCurveTo(-0.2, -0.1, -0.12, -0.28); g.lineTo(0.12, -0.28); g.quadraticCurveTo(0.2, -0.1, 0.175, 0.12); g.closePath(); g.fill(); } });
  for (const [x, y, a, l, w] of F) P.push({ role: 'light', dir: a * D, draw: blade(x, y, a * D, l, w, w * 0.86) });
  P.push({ role: 'light', dir: 148 * D, draw: blade(-0.10, -0.12, 143 * D, 0.31, 0.12, 0.084) });
  // the airmail cuff
  for (let i = 0; i < 3; i++) P.push({ role: ['red', 'accent', 'dark'][i], dir: 90 * D, draw: poly([[-0.16, -0.36 - i * 0.055], [0.16, -0.36 - i * 0.055], [0.16, -0.405 - i * 0.055], [-0.16, -0.405 - i * 0.055]]) });
  return P;
}
function horn(): Part[] {
  const P: Part[] = [], c = Math.cos(12 * D), s = Math.sin(12 * D), r = (p: number[][]) => p.map(([x, y]) => [x * c + y * s, -x * s + y * c]), at = (x: number, y: number) => r([[x, y]])[0];
  P.push({ role: 'dark', dir: 168 * D, draw: poly(r([[0.62, 0.115], [0.80, 0.10], [0.80, -0.10], [0.62, -0.115]])) });
  P.push({ role: 'dark', dir: 168 * D, draw: line([at(0.50, -0.12), at(0.52, -0.38), at(0.40, -0.40), at(0.33, -0.36), at(0.34, -0.16)], 0.062) });
  P.push({ role: 'accent', dir: 168 * D, draw: poly(r([[0.42, 0.155], [0.64, 0.12], [0.64, -0.12], [0.42, -0.155]])) });
  P.push({ role: 'red', dir: 168 * D, draw: poly(r([[0.44, 0.15], [0.12, 0.215], [-0.16, 0.36], [-0.16, -0.36], [0.12, -0.215], [0.44, -0.15]])) });
  P.push({ role: 'light', dir: 168 * D, draw: g => { const [x, y] = at(-0.17, 0); g.beginPath(); g.ellipse(x, y, 0.075, 0.40, -12 * D, 0, 7); g.fill(); } });
  P.push({ role: 'dark', dir: 168 * D, draw: g => { const [x, y] = at(-0.185, 0); g.beginPath(); g.ellipse(x, y, 0.036, 0.29, -12 * D, 0, 7); g.fill(); } });
  const [ox, oy] = at(0.02, 0); for (let i = 0; i < 3; i++) P.push({ role: ['dark', 'light', 'dark'][i], dir: 168 * D, draw: arc(ox, oy, 0.46 + i * 0.185, (168 - 24 - i * 1.5) * D, (168 + 24 + i * 1.5) * D, 0.058) });
  return P;
}
const cache = new Map<string, Target>();
export function target(kind: number, n: number): Target {
  const id = kind + '/' + n, old = cache.get(id); if (old) return old;
  const parts = [bird, hand, horn][kind](), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true })!; g.setTransform(S, 0, 0, -S, W / 2, H / 2);
  parts.forEach((p, i) => { g.fillStyle = g.strokeStyle = `rgb(${(i + 1) * 5},0,0)`; p.draw(g); });
  const px = g.getImageData(0, 0, W, H).data, id2 = (x: number, y: number) => { const o = (Math.round(H / 2 - y * S) * W + Math.round(W / 2 + x * S)) * 4; return px[o + 3] > 250 && px[o] % 5 === 0 ? px[o] / 5 - 1 : -1; };
  let area = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) area++; area /= S * S;
  // even rows, shifted by half, a little loose: close enough to read as an edge, never a grid
  let pitch = Math.sqrt(area / n / 0.866), pts: number[][] = [];
  for (let tryN = 0; tryN < 7; tryN++) {
    pts = []; let row = 0;
    for (let y = -0.75; y < 0.75; y += pitch * 0.866, row++) for (let x = -1.03 + (row % 2) * pitch / 2, k = 0; x < 1.03; x += pitch, k++) { const j = 0.34 * pitch, X = x + (rnd(k, row) - 0.5) * 2 * j, Y = y + (rnd(row, k + 50) - 0.5) * 2 * j, i = Math.abs(X) < 1.03 ? id2(X, Y) : -1; if (i >= 0 && parts[i]) pts.push([X, Y, i]); }
    if (Math.abs(pts.length - n) < n * 0.015) break; pitch *= Math.sqrt(pts.length / n);
  }
  while (pts.length > n) pts.splice(Math.floor(rnd(pts.length, 3) * pts.length), 1);
  for (let i = 0; pts.length < n; i++) { const a = pts[Math.floor(rnd(i, 4) * pts.length)]; pts.push([a[0] + (rnd(i, 5) - 0.5) * pitch, a[1] + (rnd(i, 6) - 0.5) * pitch, a[2]]); }
  pts.sort((a, b) => a[0] - b[0]);
  let w = 0, lo = 9, hi = -9; for (const a of pts) { w = Math.max(w, Math.abs(a[0])); lo = Math.min(lo, a[1]); hi = Math.max(hi, a[1]); }
  const t: Target = { xy: new Float32Array(n * 2), dir: new Float32Array(n), role: [], w, h: hi - lo, mid: (hi + lo) / 2, size: pitch / 5.0 * 1.68, lead: ([[-0.56, 0.52, 2.85], [-0.02, 0.66, 1.62], [-0.47, 0.47, 2.8]] as [number, number, number][])[kind] };
  pts.forEach((a, i) => { t.xy[i * 2] = a[0]; t.xy[i * 2 + 1] = a[1]; t.dir[i] = parts[a[2]].dir + (rnd(i, 9) - 0.5) * 0.35; t.role.push(parts[a[2]].role); });
  cache.set(id, t); return t;
}
