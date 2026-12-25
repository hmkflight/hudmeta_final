import type { PerspectiveCamera, Scene, Texture, WebGLRenderer } from 'three';

/** bg = page and backdrop, ink = text on bg, card/cardInk = solid panels, pop = buttons (popInk on it), c = colours for the 3D world */
export type Palette = { name: string; bg: string; ink: string; card: string; cardInk: string; pop: string; popInk: string; c: [string, string, string, string, string, string] };
export type Gift = { amount: number; does: string };
export type Turn = { head: string; body: string; button: string; done: (n: number) => string };
/** `over` replaces the shared chapter words where they do not suit this cause; `note: 'help'` adds a real helpline under the sample label */
export type Cause = { kind: string; org: string; head: string; lede: string; gifts: [Gift, Gift, Gift]; note?: 'help'; over?: { story?: { head: string; body: string }; turn?: Turn; proof?: { head: string; body: string }; give?: { head: string } } };
export type Side = 'left' | 'right';

export type Def = {
  slug: string; title: string; line: string; suits: string;
  /** wall colour behind the box on the shelf, ink on it, and the box's two paints */
  shelf: { wall: string; ink: string; tin: string; trim: string };
  font: { display: string; text: string; css: () => Promise<unknown> };
  sides: [Side, Side, Side, Side, Side];
  causes: [Cause, Cause, Cause];
  story: { head: string; body: string };
  turn: Turn;
  proof: { head: string; body: string };
  give: { head: string };
  reason: { id: string; why: string };
  bends: string;
  palettes: [Palette, Palette, Palette];
  load: () => Promise<{ make: (ctx: Ctx) => World }>;
};

export type Ctx = { renderer: WebGLRenderer; env: Texture; low: boolean; reduced: boolean; palette: Palette; cause: number };

/** Everything a frame may depend on. Same state in, same picture out. */
export type State = {
  /** chapter position: 0 opening, 1 story, 2 your turn, 3 proof, 4 give. Fractions are the moves between. */
  p: number;
  /** how many times the visitor has done the thing (0..). Eased by the world itself from `actAt`. */
  acts: number;
  /** seconds since the last act, large if none */
  since: number;
  /** seconds, runs only while the view is awake; 0 for reduced motion */
  t: number;
  /** pointer in -1..1, eased; 0,0 on touch */
  px: number; py: number;
};

export interface World {
  scene: Scene; camera: PerspectiveCamera;
  /** field of view that fits a centred square; the engine widens it when the clear area is narrow */
  fov: number;
  paint(p: Palette): void;
  cause(i: number): void;
  frame(s: State): void;
  /** true while something moves by itself at this p (the engine sleeps otherwise) */
  alive(s: State): boolean;
  /** pointer hits the canvas in chapter 2 (NDC). Return true if it counts as an act. `drag` = moved while down. */
  touch?(x: number, y: number, drag: boolean): boolean;
  /** the backdrop when a world changes it (a storm): the page turns its words light while `light` is true */
  sky?: { light: boolean };
  dispose(): void;
}
