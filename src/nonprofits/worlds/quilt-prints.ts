/** Twenty printed cottons and five appliqué motifs per cause, drawn on one 5 x 5 sheet. Every cell is 100 x 100 units. */
import { Color } from 'three';
import type { Palette } from '../core/types';
import { rnd } from '../core/kit';

type G = CanvasRenderingContext2D;
export const N = 5;
/** cells with a pale ground, cells with a deep ground, and the motif cells */
export const PALE = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18], DEEP = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], MOTIF = [20, 21, 22, 23, 24];

const dot = (g: G, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const star = (r: number, n = 5, k = .45, x = 0, y = 0, a = -Math.PI / 2) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n, s = i % 2 ? r * k : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * s, y + Math.sin(q) * s); } p.closePath(); return p; };
const leaf = (g: G, x: number, y: number, l: number, w: number, a: number) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, -w, l, 0); g.quadraticCurveTo(l / 2, w, 0, 0); g.fill(); g.restore(); };
const bloom = (g: G, x: number, y: number, r: number, n: number, c: string, eye: string, a = 0) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(a + i * Math.PI * 2 / n); g.beginPath(); g.ellipse(r * .62, 0, r * .46, r * .32, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = eye; dot(g, x, y, r * .3); };
/** draw at the 9 wrapped places so a print never stops at the seam */
const wrap = (g: G, f: () => void) => { for (const x of [-100, 0, 100]) for (const y of [-100, 0, 100]) { g.save(); g.translate(x, y); f(); g.restore(); } };

export const HEART = 'M50 84C20 62 14 46 16 34C18 20 38 15 50 32C62 15 82 20 84 34C86 46 80 62 50 84Z';
/** each motif is a list of cloth pieces: path, colour slot (0 lightest … 5 darkest) */
const MOTIFS: [string, number][][][] = [
  [ // family support
    [['M20 50L50 20L80 50V83H20Z', 3], ['M12 52L50 13L88 52L81 59L50 28L19 59Z', 4], ['M42 83V63Q50 53 58 63V83Z', 2], ['M66 30V17H75V39Z', 4], ['M27 57H37V67H27Z', 0], ['M63 57H73V67H63Z', 0]],
    [[HEART, 3], ['M50 66C36 55 34 48 35 43C37 36 46 35 50 43C54 35 63 36 65 43C66 48 64 55 50 66Z', 2]],
    [['M36 88V66C26 60 18 50 14 43C11 37 19 33 24 39L33 49L29 20C29 13 38 12 40 19L44 43L46 13C47 6 56 6 57 13L57 43L64 17C66 10 75 12 74 20L69 48L78 40C84 35 90 41 86 47C80 58 72 66 68 70V88Z', 4], ['M52 79C40 70 39 64 40 60C42 55 49 54 52 60C55 54 62 55 64 60C65 64 64 70 52 79Z', 2]],
    [['M20 42H70V64Q70 82 45 82Q20 82 20 64Z', 4], ['M70 47H80Q88 47 88 57Q88 69 70 69V62Q80 62 80 56H70Z', 4], ['M14 84H76L70 90H20Z', 2], ['M32 34Q26 26 33 20Q38 15 34 9L39 9Q45 16 38 23Q34 28 38 34Z', 3], ['M52 34Q46 26 53 20Q58 15 54 9L59 9Q65 16 58 23Q54 28 58 34Z', 3]],
    [['M47 52H53V90H47Z', 4], ['M50 55C30 55 22 40 24 18L38 30L50 12L62 30L76 18C78 40 70 55 50 55Z', 3], ['M47 78Q28 80 22 64Q42 62 47 78Z', 4], ['M53 82Q72 84 78 68Q58 66 53 82Z', 4]],
  ],
  [ // hospice
    [['M50 10L61 38L91 40L68 59L76 88L50 71L24 88L32 59L9 40L39 38Z', 2], ['M50 34L55 46L68 47L58 56L61 69L50 61L39 69L42 56L32 47L45 46Z', 0]],
    [['M62 12A40 40 0 1 0 88 66A33 33 0 0 1 62 12Z', 2], ['M74 26L78 36L88 37L80 44L83 54L74 48L65 54L68 44L60 37L70 36Z', 3]],
    [['M68 14A25 25 0 1 0 84 48A20 20 0 0 1 68 14Z', 2], ['M22 82Q10 82 10 71Q10 61 21 61Q24 48 38 50Q46 40 58 48Q66 44 72 54Q90 54 90 69Q90 82 76 82Z', 1]],
    [['M34 12H66L80 48H20Z', 2], ['M46 48H54V78H46Z', 5], ['M30 78Q50 70 70 78V86H30Z', 4]],
    [['M12 58Q34 60 44 48Q40 24 60 14Q58 34 66 42Q80 36 90 44L80 52Q72 74 46 74Q30 74 12 58Z', 4], ['M48 52Q58 50 62 36Q74 52 56 64Q48 66 40 62Z', 1], ['M22 14L25 22L33 23L27 28L29 36L22 31L15 36L17 28L11 23L19 22Z', 2]],
  ],
  [ // community fund
    [['M8 34Q8 24 18 24H78Q90 24 91 36L94 72H8Z', 3], ['M15 32H31V48H15Z', 0], ['M36 32H52V48H36Z', 0], ['M57 32H73V48H57Z', 0], ['M78 32H85L87 52H78Z', 0], ['M8 56H93V62H8Z', 2], ['M27 62A11 11 0 1 1 26.9 62Z', 5], ['M74 62A11 11 0 1 1 73.9 62Z', 5]],
    [['M45 50H55V90H45Z', 4], ['M50 8C66 8 72 18 71 24C84 26 88 40 80 48C80 60 66 66 58 60C52 66 40 66 36 60C24 64 14 54 20 44C12 34 20 22 31 23C32 14 40 8 50 8Z', 4], ['M40 26A5 5 0 1 1 39.9 26Z', 3], ['M62 36A5 5 0 1 1 61.9 36Z', 3], ['M42 46A5 5 0 1 1 41.9 46Z', 3]],
    [['M16 36H84V88H16Z', 1], ['M10 36L18 14H82L90 36Z', 3], ['M26 14H36L33 36H22Z', 0], ['M46 14H54L56 36H44Z', 0], ['M64 14H74L78 36H67Z', 0], ['M24 48H50V72H24Z', 4], ['M58 48H76V88H58Z', 4]],
    [['M44 40H56V90Q50 95 44 90Z', 2], ['M22 14H66Q82 16 84 34Q74 27 66 30V40H34V30H22Z', 4]],
    [['M26 40H74V88H26Z', 3], ['M22 34H78V43H22Z', 0], ['M22 36C22 2 78 2 78 36L73 36C73 9 27 9 27 36Z', 5], ['M34 43V60Q38 67 42 60V54Q46 48 50 54V72Q54 79 58 72V43Z', 2]],
  ],
];

const order = (p: Palette) => { const k = new Color(), l = (s: string) => { k.set(s); return .3 * k.r + .59 * k.g + .11 * k.b; }; return [...p.c].sort((a, b) => l(b) - l(a)); };
const mix = (a: string, b: string, t: number) => '#' + new Color(a).lerp(new Color(b), t).getHexString();

export function prints(g: G, W: number, p: Palette, cause: number) {
  const L = order(p), S = W / N, u = S / 100, [a, b, c, d, e, f] = L;
  const cell = (i: number, ground: string, fn: () => void) => { g.save(); g.translate((i % N) * S, Math.floor(i / N) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); g.scale(u, u); g.fillStyle = ground; g.fillRect(-1, -1, 102, 102); g.lineCap = g.lineJoin = 'round'; fn(); g.restore(); };
  const bars = (n: number, w: number, col: string, off = 0, v = true) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const q = (i + .5) * 100 / n - w / 2 + off; v ? g.fillRect(q, 0, w, 100) : g.fillRect(0, q, 100, w); } };
  // pale
  cell(0, a, () => { bars(6, 7, d); bars(6, 1.4, d, 5.6); bars(6, 1.4, d, -5.6); });
  cell(2, a, () => { g.globalAlpha = .5; bars(6, 8.33, e); bars(6, 8.33, e, 0, false); });
  cell(4, a, () => wrap(g, () => { for (let i = 0; i < 18; i++) { const x = (i % 3) * 33.3 + (Math.floor(i / 3) % 2 ? 16.6 : 0) + 8, y = Math.floor(i / 3) * 16.67 + 8; if (x > 108) continue; bloom(g, x, y, 5.6, 5, i % 2 ? d : c, i % 2 ? c : e, i); g.fillStyle = e; leaf(g, x + 6, y + 5, 7, 2.2, .7 + i); leaf(g, x - 5, y + 5, 6, 2, 2.3 + i); } }));
  cell(6, b, () => { g.fillStyle = a; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) dot(g, x * 10 + (y % 2 ? 5 : 0) + 2.5, y * 10 + 5, 2.5); });
  cell(8, a, () => { g.strokeStyle = e; g.lineWidth = 1.6; for (let i = 0; i < 6; i++) { g.strokeRect(i * 16.67, -5, 16.67, 110); g.strokeRect(-5, i * 16.67, 110, 16.67); } g.fillStyle = d; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) dot(g, i * 16.67 + 8.3, j * 16.67 + 8.3, 2.7); });
  cell(10, c, () => { g.fillStyle = a; wrap(g, () => { for (let i = 0; i < 16; i++) { const x = (i % 4) * 25 + (Math.floor(i / 4) % 2 ? 12.5 : 0) + 6, y = Math.floor(i / 4) * 25 + 12; g.fill(star(6.5, 5, .45, x, y, i * 1.3)); } }); });
  cell(12, a, () => { g.lineWidth = 5.4; g.lineCap = 'butt'; for (let k = -1; k < 9; k++) { g.strokeStyle = k % 2 ? d : c; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(i * 12.5, k * 12.5 + (i % 2 ? 11 : 0)); g.stroke(); } });
  cell(14, b, () => wrap(g, () => { g.strokeStyle = g.fillStyle = e; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const x = (i % 3) * 33.3 + 16 + (i > 5 ? 0 : 8) * (i % 2), y = Math.floor(i / 3) * 33.3 + 16, q = rnd(i) * 6; g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(0, 4, 13, 0); g.stroke(); for (let k = 0; k < 4; k++) { leaf(g, -9 + k * 6, 1.5, 8, 2.6, .9); leaf(g, -9 + k * 6, 1.5, 8, 2.6, -.9); } g.fillStyle = d; dot(g, 14, 0, 2.4); g.fillStyle = e; g.restore(); } }));
  cell(16, a, () => { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.fillStyle = (x + y) % 2 ? c : e; g.save(); g.translate(x * 20 + 10, y * 20 + 10); g.rotate(.785); g.fillRect(-5.4, -5.4, 10.8, 10.8); g.fillStyle = a; g.fillRect(-2, -2, 4, 4); g.restore(); } });
  cell(18, mix(a, c, .22), () => { g.fillStyle = mix(a, c, .5); for (let i = 0; i < 60; i++) { leaf(g, rnd(i, 7) * 100, rnd(i, 8) * 100, 6, 1.1, rnd(i, 9) * 6); } });
  // deep
  cell(1, d, () => { g.fillStyle = a; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) dot(g, x * 20 + (y % 2 ? 15 : 5), y * 20 + 10, 5.4); });
  cell(3, e, () => { bars(8, 1.3, a); bars(8, 1.3, a, 0, false); g.fillStyle = c; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) dot(g, i * 12.5 + 6.25, j * 12.5 + 6.25, 2); });
  cell(5, e, () => wrap(g, () => { for (let i = 0; i < 5; i++) { const x = [22, 72, 48, 97, 4][i], y = [24, 30, 70, 78, 74][i]; g.fillStyle = mix(e, a, .4); for (let k = 0; k < 4; k++) leaf(g, x, y, 21, 4.5, k * 1.57 + .5 + i); bloom(g, x, y, 13.5, 8, [a, c, a, b, c][i], d, i); } }));
  cell(7, d, () => { g.globalAlpha = .35; bars(3, 14, f); bars(3, 14, f, 0, false); g.globalAlpha = .9; bars(3, 1.4, a, 16); bars(3, 1.4, a, 16, false); g.globalAlpha = .7; bars(3, 1.2, c, 0); bars(3, 1.2, c, 0, false); });
  cell(9, f, () => { g.fillStyle = c; wrap(g, () => { for (let i = 0; i < 24; i++) { const x = rnd(i, 1) * 100, y = rnd(i, 2) * 100; g.fill(star(2.2 + rnd(i, 3) * 4, 5, .42, x, y, i)); } }); g.fillStyle = b; for (let i = 0; i < 26; i++) dot(g, 3 + rnd(i, 4) * 94, 3 + rnd(i, 5) * 94, .9); });
  cell(11, e, () => { const r = 12.5; for (let y = 9; y >= -1; y--) for (let x = -1; x < 6; x++) { const X = x * 25 + (y & 1 ? 12.5 : 0) + 6, Y = y * 12.5; for (const [q, k] of [[r, a], [r - 1.6, e], [r - 5, c], [r - 6.8, e]] as const) { g.fillStyle = k; dot(g, X, Y, q); } } });
  cell(13, c, () => { bars(9, 1.1, d, -1.6); bars(9, 1.1, d, 1.6); g.fillStyle = f; bars(3, 2.6, f, 5.6); });
  cell(15, f, () => { g.strokeStyle = b; g.lineWidth = 2.6; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const X = x * 16.67 + 8.3, Y = y * 16.67 + 8.3, r = 3.6; g.strokeStyle = (x + y) % 2 ? b : d; g.beginPath(); g.moveTo(X - r, Y); g.lineTo(X + r, Y); g.moveTo(X, Y - r); g.lineTo(X, Y + r); g.stroke(); } });
  cell(17, d, () => { g.fillStyle = mix(d, f, .28); for (let i = 0; i < 70; i++) leaf(g, rnd(i, 17) * 100, rnd(i, 18) * 100, 7, 1.2, rnd(i, 19) * 6); });
  cell(19, e, () => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 25, Y = y * 25; g.fillStyle = (x + y) % 2 ? a : c; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 25, Y); g.lineTo(X, Y + 25); g.fill(); } });
  // appliqué, each on its own quiet ground
  MOTIFS[cause].forEach((m, i) => cell(20 + i, [a, mix(b, a, .35), a, mix(c, a, .45), a][i], () => {
    g.fillStyle = mix([a, b, a, c, a][i], f, .16); for (let k = 0; k < 100; k++) dot(g, (k % 10) * 10 + 5, Math.floor(k / 10) * 10 + 5, .75);
    g.translate(12, 12); g.scale(.76, .76);
    m.forEach(([path, k]) => {
      const q = new Path2D(path); g.save(); g.shadowColor = 'rgba(20,6,16,.55)'; g.shadowBlur = 3.2 * u; g.shadowOffsetY = 1.2 * u; g.fillStyle = L[k]; g.fill(q); g.restore();
      // blanket stitch: short bars across the edge, and a running line inside it
      g.save(); g.clip(q); g.strokeStyle = mix(L[k], k < 3 ? f : a, .62); g.lineCap = 'butt'; g.lineWidth = 6.4; g.setLineDash([1.1, 3.1]); g.stroke(q); g.setLineDash([]); g.lineWidth = 1.7; g.stroke(q); g.restore();
    });
  }));
}
/** height sheet for the motif cells: white where a second cloth lies on top */
export function relief(g: G, W: number, cause: number) {
  const S = W / N, u = S / 100; g.fillStyle = '#000'; g.fillRect(0, 0, W, W);
  MOTIFS[cause].forEach((m, i) => { const k = 20 + i; g.save(); g.translate((k % N) * S, Math.floor(k / N) * S); g.beginPath(); g.rect(1, 1, S - 2, S - 2); g.clip(); g.scale(u, u); g.translate(12, 12); g.scale(.76, .76); m.forEach(([path], j) => { const q = new Path2D(path); g.fillStyle = `rgba(255,255,255,${j ? .4 : .6})`; g.fill(q); }); g.restore(); });
}
