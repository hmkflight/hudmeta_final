// Shared shapes for the six sites, and a small keyframe helper.
export type Uni = number | number[] | { stride: 3 | 4 | 2; data: number[] | Float32Array };

export interface Frame {
  p: number;          // scroll position, 0 to 1, damped
  arr: number;        // arrival: -1..0 while the frame is being entered, 0..1 as the site settles
  t: number;          // seconds, held in still mode
  aspect: number;
  ptr: number[];      // pointer, damped, -1..1
  still: boolean;
  extra: Record<string, number>;   // site-specific inputs: a dragged sun, a raised waterline
}
export interface Art {
  frag: string;
  /** relative price of a pixel; a dearer site is drawn at fewer of them */
  cost?: number;
  state(f: Frame): Record<string, Uni>;
  /** a site whose picture is made of real geometry brings its own scene instead of a full-screen shader */
  build?(): Geo;
}
export interface Geo {
  scene: import('three').Scene;
  camera: import('three').Camera;
  /** place everything for this frame */
  set(f: Frame, eye: [number, number, number], w: number, h: number): void;
  /** passes that have to run before the main one */
  before?(r: import('three').WebGLRenderer): void;
  dispose(): void;
}

const smooth = (u: number) => u * u * (3 - 2 * u);
type Row = [number, ...number[][]];
/** Eased keyframes over scroll. Each row is a position followed by any number of vectors. */
export function keys(rows: Row[]): (p: number) => number[][] {
  return (p) => {
    let i = 0;
    while (i < rows.length - 2 && p > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1];
    const u = smooth(Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0]))));
    return (a.slice(1) as number[][]).map((v, k) => v.map((x, c) => x + ((b[k + 1] as number[])[c] - x) * u));
  };
}
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ss = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** What a site's own script is told each frame. */
export interface Tick {
  p: number; y: number; max: number; vh: number; vw: number;
  arr: number; dt: number; t: number;
  ptr: number[];
  /** 1 inside the site, 0 seen through its frame */
  inside: number;
  still: boolean;
}
export interface Run {
  /** move the page's own parts; returns the inputs its shader needs beyond scroll and time */
  update(k: Tick): Record<string, number>;
}
export interface Site {
  key: string;
  name: string;
  html: string;
  /** seconds the site takes to arrive once the frame has been passed */
  arrive: number;
  /** how far the picture shifts under the pointer once inside */
  lean?: number;
  mount(el: HTMLElement, still: boolean): Run;
}
export const $ = <T extends HTMLElement = HTMLElement>(root: ParentNode, s: string) => root.querySelector<T>(s)!;
export const $$ = <T extends HTMLElement = HTMLElement>(root: ParentNode, s: string) => Array.from(root.querySelectorAll<T>(s));
/** how strongly the section resting at `at` is present, given the scroll position: 1 around its stop, 0 by the next one */
export const near = (p: number, at: number, hold: number, fade: number) => 1 - ss(hold, hold + fade, Math.abs(p - at));
