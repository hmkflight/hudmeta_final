// The page that gets raised: the sample site "Pindle & Wren", a 12-column layout, 24 units wide and 15 tall.
// Columns are 2 units. Every rectangle below is [colStart, colEnd, yBottom, yTop]; the painter in sample.ts
// and the relief blocks here read the same numbers, so the chalk plan, the texture and the model always agree.

export const KIND = { STRUCT: 0, PANEL: 1, PAGE: 2, EMIT: 3, CHALK: 4, FLAG: 5, SHEET: 6, BOARD: 7 } as const;
export const LAYER = { BOARD: 0, FOOT: 1.2, ROWS: 2.2, ART: 3.2, HEAD: 4.2, NAV: 5.2 } as const;

export const PAGE_W = 24;
export const PAGE_H = 15;
export const APERTURE = { x0: -1, x1: 11, y0: 5.8, y1: 13 };

export type Rect = [number, number, number, number];
export const BAND: Record<'foot' | 'rows' | 'hero' | 'nav', [number, number]> = { foot: [0, 0.95], rows: [0.95, 5.3], hero: [5.3, 13.5], nav: [13.5, 15] };
export const ART: Rect = [5.5, 11.5, 5.8, 13];
export const RECT = {
  logo: [0.3, 2.75, 13.98, 14.52] as Rect,
  sample: [3.05, 5.15, 13.98, 14.52] as Rect,
  link1: [6.2, 6.95, 14.12, 14.4] as Rect,
  link2: [7.15, 7.9, 14.12, 14.4] as Rect,
  link3: [8.1, 8.85, 14.12, 14.4] as Rect,
  link4: [9.05, 9.8, 14.12, 14.4] as Rect,
  cta: [10.25, 11.7, 13.9, 14.6] as Rect,
  kicker: [0.3, 3.4, 12.55, 12.95] as Rect,
  h1a: [0.3, 3.55, 10.75, 12.35] as Rect,
  h1b: [0.3, 4.75, 9.1, 10.7] as Rect,
  h1c: [0.3, 5.0, 7.45, 9.05] as Rect,
  para: [0.3, 4.4, 6.45, 7.2] as Rect,
  btn: [0.3, 2.3, 5.55, 6.2] as Rect,
  caption: [5.5, 9.0, 5.38, 5.72] as Rect,
  tile: [0.3, 3.5, 1.3, 5.0] as Rect,
  colHead: [3.9, 6.85, 4.05, 5.0] as Rect,
  colPara: [3.9, 6.85, 2.45, 3.85] as Rect,
  colLink: [3.9, 5.45, 1.5, 2.0] as Rect,
  tall: [7.25, 9.45, 1.3, 5.0] as Rect,
  row1: [9.85, 11.7, 3.9, 5.0] as Rect,
  row2: [9.85, 11.7, 2.6, 3.7] as Rect,
  row3: [9.85, 11.7, 1.3, 2.4] as Rect,
  fWord: [0.3, 2.6, 0.26, 0.7] as Rect,
  fLinks: [8.2, 11.7, 0.32, 0.64] as Rect,
};

type Row = [Rect, number, number, number];   // rect, depth (negative: behind the page plane), kind, layer

const K = KIND, Y = LAYER, R = RECT;
const page: Row[] = [
  // the board the page is mounted on, in four pieces so the hero art stays open
  [[0, 5.5, 0, 15], -0.3, K.BOARD, Y.BOARD],
  [[11.5, 12, 0, 15], -0.3, K.BOARD, Y.BOARD],
  [[5.5, 11.5, 13, 15], -0.3, K.BOARD, Y.BOARD],
  [[5.5, 11.5, 0, 5.8], -0.3, K.BOARD, Y.BOARD],

  // one slab per section: each is a finished strip of the design when pulled out
  [[0, 12, BAND.nav[0], BAND.nav[1]], 0.2, K.PAGE, Y.NAV],
  [[0, 5.22, BAND.hero[0], BAND.hero[1]], 0.2, K.PAGE, Y.HEAD],
  [[0, 12, BAND.rows[0], BAND.rows[1]], 0.2, K.PAGE, Y.ROWS],
  [[0, 12, BAND.foot[0], BAND.foot[1]], 0.26, K.PAGE, Y.FOOT],

  // the frame of the hero art
  [[5.22, 5.5, 5.3, 13.5], 0.62, K.PAGE, Y.ART],
  [[11.5, 12, 5.3, 13.5], 0.62, K.PAGE, Y.ART],
  [[5.5, 11.5, 13, 13.5], 0.62, K.PAGE, Y.ART],
  [[5.5, 11.5, 5.3, 5.8], 0.62, K.PAGE, Y.ART],

  // navigation
  [R.sample, 0.56, K.PAGE, Y.NAV],
  [R.logo, 0.42, K.PAGE, Y.NAV], [R.link1, 0.3, K.PAGE, Y.NAV], [R.link2, 0.3, K.PAGE, Y.NAV], [R.link3, 0.3, K.PAGE, Y.NAV], [R.link4, 0.3, K.PAGE, Y.NAV],
  [R.cta, 0.7, K.PAGE, Y.NAV],
  // headline
  [R.kicker, 0.3, K.PAGE, Y.HEAD], [R.h1a, 0.36, K.PAGE, Y.HEAD], [R.h1b, 0.36, K.PAGE, Y.HEAD], [R.h1c, 0.36, K.PAGE, Y.HEAD],
  [R.para, 0.32, K.PAGE, Y.HEAD], [R.btn, 0.66, K.PAGE, Y.HEAD],
  // content rows
  [R.tile, 0.8, K.PAGE, Y.ROWS], [R.colHead, 0.4, K.PAGE, Y.ROWS], [R.colPara, 0.3, K.PAGE, Y.ROWS], [R.colLink, 0.44, K.PAGE, Y.ROWS],
  [R.tall, 0.95, K.PAGE, Y.ROWS], [R.row1, 0.52, K.PAGE, Y.ROWS], [R.row2, 0.42, K.PAGE, Y.ROWS], [R.row3, 0.34, K.PAGE, Y.ROWS],
  // footer
  [R.fWord, 0.42, K.PAGE, Y.FOOT], [R.fLinks, 0.38, K.PAGE, Y.FOOT],
];

export interface Block {
  x: number; y: number; z: number;      // min corner (z: back face)
  w: number; h: number; d: number;
  kind: number; order: number; rand: number; layer: number;
}

let seed = 7;
export function rnd(): number {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

const toBlock = ([[c0, c1, y0, y1], depth, kind, layer]: Row): Block => {
  const x0 = (c0 - 6) * 2, x1 = (c1 - 6) * 2;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return {
    x: x0, y: y0, z: depth < 0 ? depth : 0, w: x1 - x0, h: y1 - y0, d: Math.abs(depth), kind,
    order: Math.min(1, ((cx + 12) / 24) * 0.55 + (1 - cy / 15) * 0.4 + rnd() * 0.05),
    rand: rnd(), layer,
  };
};

export function pageBlocks(): Block[] { return page.map(toBlock); }

// only on the model: the board is whole behind the hero art. Its blueprint is what shows when the layers come apart.
export function modelExtras(): Block[] {
  return [toBlock([[5.5, 11.5, 5.8, 13], -0.3, K.BOARD, Y.BOARD])];
}

/** the parts that stand proud of their slab, and by how much: they throw a shadow on it */
export function pageRaised(): [Rect, number][] { return page.filter((r) => r[2] === K.PAGE && r[1] > 0.27).map((r) => [r[0], r[1]]); }

/** every rectangle of the layout, for the blueprint drawing */
export function pageRects(): Rect[] { return page.filter((r) => r[2] === K.PAGE).map((r) => r[0]); }

export interface Seg { a: [number, number]; b: [number, number]; order: number; group: number }

// group 0: the plot (solid), 1: construction lines (dashed), 2: dimension ticks, 3: the district of empty plots
export function plotLines(): Seg[] {
  const s: Seg[] = [];
  const rect = (x0: number, z0: number, x1: number, z1: number, order: number, group: number) => {
    s.push({ a: [x0, z0], b: [x1, z0], order, group });
    s.push({ a: [x1, z0], b: [x1, z1], order: order + 0.05, group });
    s.push({ a: [x1, z1], b: [x0, z1], order: order + 0.1, group });
    s.push({ a: [x0, z1], b: [x0, z0], order: order + 0.15, group });
  };
  rect(-17, 6, 17, -21, 0.0, 0);
  // construction lines running off the page edges
  s.push({ a: [-12, -64], b: [-12, 46], order: 0.2, group: 1 });
  s.push({ a: [12, -64], b: [12, 46], order: 0.25, group: 1 });
  s.push({ a: [-80, 0], b: [80, 0], order: 0.3, group: 1 });
  s.push({ a: [-80, -15], b: [80, -15], order: 0.35, group: 1 });
  // column ruler along the front edge: 12 columns, 13 ticks
  s.push({ a: [-12, 2.2], b: [12, 2.2], order: 0.5, group: 2 });
  for (let i = 0; i <= 12; i++) {
    const x = -12 + i * 2;
    const long = i % 6 === 0;
    s.push({ a: [x, 2.2 - (long ? 0.7 : 0.35)], b: [x, 2.2 + (long ? 0.7 : 0.35)], order: 0.5 + i * 0.03, group: 2 });
  }
  // height ruler on the left
  s.push({ a: [-14.2, 0], b: [-14.2, -15], order: 0.6, group: 2 });
  for (let i = 0; i <= 5; i++) s.push({ a: [-14.6, -i * 3], b: [-13.8, -i * 3], order: 0.62 + i * 0.03, group: 2 });
  return s;
}

export const YOUR_PLOT = { x0: 30, x1: 62, z0: -10, z1: 14 };

export function districtLines(count: number): Seg[] {
  const s: Seg[] = [];
  const rect = (x0: number, z0: number, x1: number, z1: number) => {
    s.push({ a: [x0, z0], b: [x1, z0], order: 0, group: 3 });
    s.push({ a: [x1, z0], b: [x1, z1], order: 0, group: 3 });
    s.push({ a: [x1, z1], b: [x0, z1], order: 0, group: 3 });
    s.push({ a: [x0, z1], b: [x0, z1 > z0 ? z0 : z0], order: 0, group: 3 });
  };
  const keepOut = (x0: number, x1: number, z0: number, z1: number) =>
    // our own plot and hall
    (x1 > -22 && x0 < 22 && z1 > -66 && z0 < 12);
  const yp = YOUR_PLOT;
  rect(yp.x0, yp.z0, yp.x1, yp.z1);
  let made = 0;
  const rows = [-150, -112, -74, -36, 24, 62, 100, 138];
  for (const zr of rows) {
    let x = -230 + rnd() * 20;
    while (x < 230 && made < count) {
      const w = 24 + rnd() * 22;
      const dp = 22 + rnd() * 9;
      const x0 = x, x1 = x + w, z0 = zr, z1 = zr + dp;
      x += w + 6 + (rnd() < 0.18 ? 16 : 0);
      if (keepOut(x0, x1, z0, z1)) continue;
      if (x1 > yp.x0 - 4 && x0 < yp.x1 + 4 && z1 > yp.z0 - 4 && z0 < yp.z1 + 4) continue;
      rect(x0, z0, x1, z1);
      // a sketch of a layout inside some plots: every business gets a different page
      if (rnd() < 0.55) {
        const m = 3;
        const hx = x0 + m, hw = w - m * 2;
        s.push({ a: [hx, z1 - m], b: [hx + hw, z1 - m], order: 0, group: 3 });
        const split = hx + hw * (0.35 + rnd() * 0.3);
        s.push({ a: [split, z0 + m], b: [split, z1 - m - 2], order: 0, group: 3 });
        if (rnd() < 0.6) s.push({ a: [hx, z0 + dp * 0.45], b: [split, z0 + dp * 0.45], order: 0, group: 3 });
      }
      made++;
    }
  }
  return s;
}
