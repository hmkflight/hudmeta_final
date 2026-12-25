import type { Def } from './types';
import { clamp, lerp, smooth } from './kit';
/** The free part of the window at chapter position p. Landscape: the half without words. Portrait: the top. */
export function clearAt(d: Def, p: number, W: number, H: number, top = 64) {
  const at = (i: number) => {
    if (H > W * 0.95) { const h = [0.46, 0.46, 0.5, 0.36, 0.2][i] * H; return { x: 0, y: top, w: W, h: Math.max(120, h - 8) }; }
    const w = W * 0.52; return { x: d.sides[i] === 'left' ? W - w : 0, y: top, w, h: H - top - 16 };
  };
  const q = clamp(p, 0, 4), i = Math.min(3, Math.floor(q)), f = smooth(clamp((q - i - 0.15) / 0.7)), a = at(i), b = at(i + 1);
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) };
}
