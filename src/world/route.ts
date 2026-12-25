// The route: camera keys and scene-state tracks, all as functions of T.
// Beat i lives in T ∈ [i, i+1). Pinned reading zone: [i, i+0.7]. Hand-off: [i+0.7, i+1].

type V3 = [number, number, number];
type Ease = 'none' | 'inOut' | 'in' | 'out';

export interface CamKey {
  t: number;
  p: V3;            // position
  l: V3;            // look-at target
  fov: number;
  ease?: Ease;      // easing of the segment that ARRIVES at this key
  hold?: boolean;   // zero tangent: the camera comes to rest here
  shift?: [number, number];   // lens shift in NDC, to place the subject off-centre
  pp?: Partial<Pick<CamKey, 'p' | 'l' | 'fov' | 'shift'>>;  // portrait override
}

const ease = (e: Ease | undefined, u: number): number => {
  switch (e) {
    case 'inOut': return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    case 'in': return u * u;
    case 'out': return 1 - (1 - u) * (1 - u);
    default: return u;
  }
};

export const CAM: CamKey[] = [
  // 0 hero: slow push in over the chalk plan
  { t: 0.0, p: [-18, 20.5, 39.5], l: [1.5, 0, -7], fov: 33, shift: [0.54, 0.44], hold: true,
    pp: { p: [-10, 30, 34], l: [0, 0, -8], fov: 44, shift: [0, 0.34] } },
  { t: 0.55, p: [-16, 18, 35], l: [1.5, 0.4, -7], fov: 33, shift: [0.54, 0.44],
    pp: { p: [-9, 27, 31], l: [0, 0.4, -8], fov: 44, shift: [0, 0.34] } },
  // 1 studio: crane down as the page stands up; the wall takes the right of the frame, the words the left
  { t: 1.14, p: [-15.5, 1.7, 26], l: [0, 8.2, 0], fov: 40, ease: 'inOut', shift: [0.5, 0],
    pp: { p: [-9, 1.7, 40], l: [-1, 7.4, 0], fov: 52, shift: [0, 0.22] } },
  { t: 1.58, p: [-14.6, 1.8, 24.6], l: [0, 8.4, 0], fov: 40, shift: [0.5, 0],
    pp: { p: [-8.4, 1.8, 38.6], l: [-1, 7.6, 0], fov: 52, shift: [0, 0.22] } },
  // 2 process: lateral truck, far enough back to hold the whole wall above the words
  { t: 2.06, p: [-9.5, 3.2, 35], l: [-5.5, 7.6, 0], fov: 40, ease: 'inOut', shift: [0, 0.255],
    pp: { p: [-12, 2.4, 40], l: [-6, 7.6, 0], fov: 56, shift: [0, 0.4] } },
  { t: 2.66, p: [7, 3.2, 35], l: [2.4, 7.6, 0], fov: 40, shift: [0, 0.255],
    pp: { p: [6, 2.4, 40], l: [2, 7.6, 0], fov: 56, shift: [0, 0.4] } },
  // 3 week: square up, pass through the hero art, glide down the aisle
  { t: 2.86, p: [5, 8.6, 17], l: [5, 9.3, 0], fov: 42, ease: 'inOut' },
  { t: 3.02, p: [5, 9.0, 2.5], l: [5, 8.8, -20], fov: 50, ease: 'in' },
  { t: 3.16, p: [5, 5.4, -3.2], l: [5, 1.6, -24], fov: 52, ease: 'out', shift: [0, -0.16],
    pp: { p: [5, 8.5, -1.5], l: [5, 0, -19], fov: 70, shift: [0, 0.26] } },
  { t: 3.62, p: [5, 4.6, -11.5], l: [5, 1.8, -34], fov: 52, shift: [0, -0.16],
    pp: { p: [5, 8.0, -9.5], l: [5, 0, -27], fov: 70, shift: [0, 0.26] } },
  // 4 price: dolly zoom against the back wall
  { t: 4.1, p: [5, 5.6, -43.5], l: [5, 7.6, -56], fov: 62, ease: 'inOut', pp: { p: [6.5, 7.4, -44.5], l: [8.4, 10.5, -56], fov: 74, shift: [0, 0.34] } },
  { t: 4.62, p: [5, 5.6, -33], l: [5, 7.6, -56], fov: 33, pp: { p: [6.5, 7.4, -35], l: [8.4, 10.5, -56], fov: 46, shift: [0, 0.34] } },
  // 5 included: locked off on the model
  { t: 5.12, p: [2.1, 3.7, -41.2], l: [5, 3.1, -50], fov: 34, ease: 'inOut', hold: true, shift: [0.22, 0.02],
    pp: { p: [4.4, 3.4, -38.5], l: [5, 2.8, -50], fov: 46, shift: [0, 0.44] } },
  { t: 5.62, p: [2.1, 3.7, -41.2], l: [5, 3.1, -50], fov: 34, hold: true, shift: [0.22, 0.02],
    pp: { p: [4.4, 3.4, -38.5], l: [5, 2.8, -50], fov: 46, shift: [0, 0.44] } },
  // 6 care: rise out of the hall, then a low arc from the east round to the south
  { t: 5.86, p: [3, 23, -2], l: [5, 4, -46], fov: 40, ease: 'inOut' },
  { t: 6.12, p: [-70, 10, -4], l: [4, 5, -20], fov: 38, ease: 'in', shift: [-0.44, -0.3], pp: { p: [-100, 14, -6], fov: 54, shift: [0, 0.3] } },
  { t: 6.36, p: [-50, 8, 48], l: [2, 5, -18], fov: 38, ease: 'none', shift: [-0.44, -0.3], pp: { p: [-80, 12, 74], fov: 54, shift: [0, 0.3] } },
  { t: 6.62, p: [-20, 10, 74], l: [0, 5, -14], fov: 38, ease: 'out', shift: [-0.44, -0.3], pp: { p: [-36, 14, 106], fov: 54, shift: [0, 0.3] } },
  // 7 plot: pull back to show the district
  { t: 7.12, p: [92, 46, 112], l: [20, 0, -12], fov: 34, ease: 'inOut', shift: [-0.1, 0.2],
    pp: { p: [110, 110, 190], l: [26, 0, -8], fov: 44, shift: [0, 0.14] } },
  { t: 7.6, p: [96, 50, 120], l: [22, 0, -10], fov: 34, shift: [-0.1, 0.2],
    pp: { p: [116, 118, 200], l: [28, 0, -6], fov: 44, shift: [0, 0.14] } },
  // 8 start: come down over the empty plot. Sky above the horizon for the words, YOURS below it, the flag whole in frame.
  { t: 8.14, p: [48, 6.4, 21], l: [39, 5.2, -12], fov: 54, ease: 'inOut', hold: true, shift: [0, 0],
    pp: { p: [46.5, 13, 46], l: [46, 2, 0], fov: 61, shift: [0, 0.42] } },
  { t: 9.0, p: [47.7, 6.8, 20.2], l: [39, 5.5, -12], fov: 54, shift: [0, 0],
    pp: { p: [46.3, 13.4, 45], l: [46, 2.3, 0], fov: 61, shift: [0, 0.42] } },
];

export interface CamState { p: V3; l: V3; fov: number; shift: [number, number] }

const pick = (k: CamKey, portrait: number): { p: V3; l: V3; fov: number; shift: [number, number] } => {
  const base = { p: k.p, l: k.l, fov: k.fov, shift: k.shift ?? ([0, 0] as [number, number]) };
  if (portrait <= 0 || !k.pp) {
    if (portrait > 0) {
      // generic portrait rule: wider lens, subject lifted into the upper half
      return { p: base.p, l: base.l, fov: base.fov + 14 * portrait, shift: [base.shift[0] * (1 - portrait), base.shift[1] + 0.22 * portrait] };
    }
    return base;
  }
  const o = k.pp;
  const mix = (a: number, b: number) => a + (b - a) * portrait;
  const mv = (a: V3, b: V3 | undefined): V3 => (b ? [mix(a[0], b[0]), mix(a[1], b[1]), mix(a[2], b[2])] : a);
  const sh = o.shift ?? base.shift;
  return { p: mv(base.p, o.p), l: mv(base.l, o.l), fov: mix(base.fov, o.fov ?? base.fov + 14), shift: [mix(base.shift[0], sh[0]), mix(base.shift[1], sh[1])] };
};

const hermite = (p0: number, p1: number, m0: number, m1: number, u: number): number => {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
};

export function sampleCam(T: number, portrait: number, out: CamState): CamState {
  const n = CAM.length;
  const t = Math.min(Math.max(T, CAM[0].t), CAM[n - 1].t);
  let i = 0;
  while (i < n - 2 && t > CAM[i + 1].t) i++;
  const k0 = CAM[i], k1 = CAM[i + 1];
  const km = CAM[Math.max(i - 1, 0)], kn = CAM[Math.min(i + 2, n - 1)];
  const a = pick(k0, portrait), b = pick(k1, portrait), am = pick(km, portrait), bn = pick(kn, portrait);
  const dt = k1.t - k0.t;
  const u = ease(k1.ease, (t - k0.t) / dt);
  const eased = k1.ease && k1.ease !== 'none';
  for (let c = 0; c < 3; c++) {
    for (const f of ['p', 'l'] as const) {
      // time-aware tangents so unevenly spaced keys do not overshoot
      let m0 = k0.hold || i === 0 ? 0 : ((b[f][c] - am[f][c]) / (k1.t - km.t)) * dt;
      let m1 = k1.hold || i === n - 2 ? 0 : ((bn[f][c] - a[f][c]) / (kn.t - k0.t)) * dt;
      if (eased) { m0 *= 0.5; m1 *= 0.5; }
      out[f][c] = hermite(a[f][c], b[f][c], m0, m1, u);
    }
  }
  out.fov = a.fov + (b.fov - a.fov) * u;
  out.shift[0] = a.shift[0] + (b.shift[0] - a.shift[0]) * u;
  out.shift[1] = a.shift[1] + (b.shift[1] - a.shift[1]) * u;
  return out;
}

type TK = [number, number, Ease?];
const track = (keys: TK[]) => (T: number): number => {
  if (T <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  if (T >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (T > keys[i + 1][0]) i++;
  const [t0, v0] = keys[i];
  const [t1, v1, e] = keys[i + 1];
  return v0 + (v1 - v0) * ease(e ?? 'inOut', (T - t0) / (t1 - t0));
};

export const STATE = {
  raise: track([[0.5, 0], [1.12, 1]]),
  build: track([[0.42, 0], [1.2, 1]]),
  front: track([[1.66, -15.5, 'none'], [1.78, -12.6, 'none'], [2.06, -8, 'none'], [2.62, 13.5, 'none']]),
  hall: track([[1.95, 0], [2.7, 1, 'out']]),
  live: track([[2.46, 0], [2.68, 1]]),
  warm: track([[5.62, 0], [6.16, 1]]),
  self: track([[1.74, 0.1], [2.1, 0.45], [2.62, 0.62], [5.6, 0.62], [6.2, 0.82]]),
  open: track([[2.6, 0], [2.84, 1], [5.7, 1], [5.86, 0]]),
  explode: track([[4.9, 0], [5.3, 0.62, 'out']]),
  fog: track([[0, 0.006], [0.5, 0.006], [1.1, 0.014], [5.7, 0.014], [6.2, 0.0042], [7.1, 0.0022], [7.7, 0.0022], [8.2, 0.005]]),
  district: track([[6.4, 0], [7.2, 1, 'none']]),
  yours: track([[6.72, 0], [7.14, 1, 'none']]),
  stakes: track([[5.7, 1], [5.95, 0]]),
  /** the week lights up as the camera walks over it */
  day: (T: number, i: number): number => sstep(3.02 + i * 0.17, 3.12 + i * 0.17, T),
  flag: track([[6.72, 0], [7.08, 1]]),
  ghost: track([[0.5, 0], [1.0, 1]]),
  paint: track([[1.6, 0], [2.0, 1]]),
  chroma: track([[2.8, 0], [3.03, 1, 'in'], [3.2, 0, 'out']]),
};

// reading-zone grade per beat: left, right, bottom, top. The scene darkens toward the base colour where type sits.
const SCRIM: [number, number, number, number][] = [
  [0.86, 0, 0.5, 0], [0.82, 0, 0, 0], [0, 0, 0.9, 0], [0.5, 0, 0, 0.85], [0.25, 0, 0.1, 0],
  [0.66, 0, 0, 0], [0, 0.5, 0, 0.5], [0.5, 0, 0.5, 0], [0.5, 0, 0, 0.5],
];
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function pulse(T: number): number {
  const i = Math.min(8, Math.max(0, Math.floor(T)));
  const f = T - i;
  return (i === 0 ? 1 : sstep(0.0, 0.14, f)) * (i === 8 ? 1 : 1 - sstep(0.6, 0.74, f));
}
export function scrim(T: number, out: [number, number, number, number]): void {
  const i = Math.min(8, Math.max(0, Math.floor(T)));
  const k = pulse(T);
  for (let c = 0; c < 4; c++) out[c] = SCRIM[i][c] * k;
}

// portrait screens always read in the lower part of the frame; between beats the grade lifts so the scene fills the screen
export const PORTRAIT_SCRIM = (T: number): number => (T > 8.1 ? 0.55 : 0.8) * (0.25 + 0.75 * pulse(T));

// Wide, short windows (a laptop with toolbars, a phone on its side) keep their words in a side column.
// The subject moves over by this much lens shift, per beat, blended across the hand-off.
const SHORT_SHIFT: [number, number][] = [[0, 0], [0.25, 0], [0.5, 0], [0.4, 0], [0.45, 0], [0.2, 0], [-0.16, 0.1], [0.25, 0], [0, -0.45]];
export function shortShift(T: number, out: [number, number]): void {
  const i = Math.min(8, Math.max(0, Math.floor(T)));
  const j = Math.min(8, i + 1);
  const u = sstep(0.7, 1, T - i);
  out[0] = SHORT_SHIFT[i][0] + (SHORT_SHIFT[j][0] - SHORT_SHIFT[i][0]) * u;
  out[1] = SHORT_SHIFT[i][1] + (SHORT_SHIFT[j][1] - SHORT_SHIFT[i][1]) * u;
}
// and the grade falls on the side the column is on
const SHORT_GRADE: [number, number, number, number][] = [
  [0.86, 0, 0.3, 0], [0.86, 0, 0, 0], [0.9, 0, 0, 0], [0.86, 0, 0, 0], [0.7, 0, 0, 0],
  [0.8, 0, 0, 0], [0, 0.8, 0, 0], [0.8, 0, 0.3, 0], [0.5, 0, 0, 0.6],
];
export function SHORT_SCRIM(T: number, out: [number, number, number, number]): void {
  const i = Math.min(8, Math.max(0, Math.floor(T)));
  const k = pulse(T);
  for (let c = 0; c < 4; c++) out[c] = SHORT_GRADE[i][c] * k;
}
