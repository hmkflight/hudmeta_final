// The sample site, "Pindle & Wren", painted with canvas 2D from the page's own seven colour tokens.
// One texture for the finished page, one for the board behind it (blueprint on the front, a print on the back).
import { RECT, BAND, ART, pageRects, pageRaised, type Rect } from './layout';

export interface Tokens { night: string; slate: string; dust: string; chalk: string; line: string; lamp: string; stake: string }

const TEXT = '"Archivo", sans-serif';

export function paintPage(t: Tokens, W: number): HTMLCanvasElement {
  const H = Math.round((W * 15) / 24);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const u = W / 24;                                   // pixels per world unit
  const X = (col: number) => (col / 12) * W;
  const Y = (y: number) => H - (y / 15) * H;
  const box = ([c0, c1, y0, y1]: Rect) => ({ x: X(c0), y: Y(y1), w: X(c1) - X(c0), h: Y(y0) - Y(y1) });
  const fill = (r: Rect, color: string) => { const b = box(r); g.fillStyle = color; g.fillRect(b.x, b.y, b.w, b.h); };
  const font = (weight: number, size: number, stretch = 'normal') => { g.font = `${weight} ${stretch} ${Math.round(size * u)}px ${TEXT}`; };
  const mix = (a: string, b: string, k: number) => {
    const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
  };
  /** text set on the rectangle's baseline, scaled down if it would overrun the rectangle */
  const text = (s: string, r: Rect, weight: number, size: number, color: string, opts: { stretch?: string; align?: CanvasTextAlign; track?: number; base?: number } = {}) => {
    const b = box(r);
    let px = size;
    font(weight, px, opts.stretch);
    (g as unknown as { letterSpacing: string }).letterSpacing = `${(opts.track ?? 0) * px * u}px`;
    const w = g.measureText(s).width;
    if (w > b.w) { px *= b.w / w; font(weight, px, opts.stretch); (g as unknown as { letterSpacing: string }).letterSpacing = `${(opts.track ?? 0) * px * u}px`; }
    g.fillStyle = color;
    g.textAlign = opts.align ?? 'left';
    g.textBaseline = 'alphabetic';
    const x = opts.align === 'center' ? b.x + b.w / 2 : opts.align === 'right' ? b.x + b.w : b.x;
    g.fillText(s, x, b.y + b.h * (opts.base ?? 0.8));
    (g as unknown as { letterSpacing: string }).letterSpacing = '0px';
  };

  const paper = t.chalk;
  const ink = t.night;
  const soft = mix(t.chalk, t.night, 0.07);

  // paper
  g.fillStyle = paper; g.fillRect(0, 0, W, H);

  // ---------- navigation
  fill([0, 12, BAND.nav[0], BAND.nav[0] + 0.035], mix(t.chalk, t.night, 0.2));
  text('Pindle & Wren', RECT.logo, 800, 0.5, ink, { stretch: 'expanded', track: -0.02 });
  // the page says what it is, in its own header: a tag in the stake colour
  fill(RECT.sample, t.stake);
  text('SAMPLE SITE', [RECT.sample[0] + 0.14, RECT.sample[1] - 0.14, RECT.sample[2], RECT.sample[3]], 800, 0.3, ink, { align: 'center', track: 0.06, base: 0.69 });
  (['Shop', 'Story', 'Visit', 'Notes'] as const).forEach((s, i) => text(s, [RECT.link1, RECT.link2, RECT.link3, RECT.link4][i], 500, 0.25, ink, { align: 'center', base: 0.82 }));
  fill(RECT.cta, t.stake);
  text('Open today', [RECT.cta[0] + 0.12, RECT.cta[1] - 0.12, RECT.cta[2], RECT.cta[3]], 700, 0.26, paper, { align: 'center', base: 0.64 });

  // ---------- headline
  const kb = box(RECT.kicker);
  g.fillStyle = t.line; g.fillRect(kb.x, kb.y + kb.h * 0.32, 0.22 * u, 0.22 * u);
  text('A GOOD PLACE, OPEN DAILY', [RECT.kicker[0] + 0.2, RECT.kicker[1], RECT.kicker[2], RECT.kicker[3]], 600, 0.21, t.line, { track: 0.12, base: 0.72 });
  text('Made', RECT.h1a, 900, 1.72, ink, { stretch: 'expanded', track: -0.035, base: 0.93 });
  text('slowly,', RECT.h1b, 900, 1.72, ink, { stretch: 'expanded', track: -0.035, base: 0.93 });
  text('nearby.', RECT.h1c, 900, 1.72, t.stake, { stretch: 'expanded', track: -0.035, base: 0.93 });
  const pr = RECT.para;
  text('Good things, made with care,', [pr[0], pr[1], (pr[2] + pr[3]) / 2, pr[3]], 400, 0.27, mix(t.night, t.chalk, 0.22), { base: 0.78 });
  text('a short walk from your door.', [pr[0], pr[1], pr[2], (pr[2] + pr[3]) / 2], 400, 0.27, mix(t.night, t.chalk, 0.22), { base: 0.78 });
  fill(RECT.btn, ink);
  text('See what’s on', [RECT.btn[0] + 0.14, RECT.btn[1] - 0.14, RECT.btn[2], RECT.btn[3]], 700, 0.25, paper, { align: 'center', base: 0.64 });
  text('Find us', [RECT.btn[1] + 0.25, RECT.btn[1] + 1.1, RECT.btn[2], RECT.btn[3]], 600, 0.25, ink, { base: 0.64 });
  { const b = box([RECT.btn[1] + 0.25, RECT.btn[1] + 0.86, RECT.btn[2] + 0.12, RECT.btn[2] + 0.15]); g.fillStyle = ink; g.fillRect(b.x, b.y, b.w, Math.max(2, b.h)); }

  // ---------- hero art, still version (the live one is a shader on its own plane; this is what the wet ground mirrors)
  {
    const b = box(ART);
    g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
    g.fillStyle = t.line; g.fillRect(b.x, b.y, b.w, b.h);
    // the shopfront, flat: this copy is only ever seen in the wet ground
    g.fillStyle = t.chalk; for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? t.chalk : t.stake; g.fillRect(b.x + (b.w * i) / 12, b.y + b.h * 0.12, b.w / 12 + 1, b.h * 0.34); }
    g.fillStyle = mix(t.line, t.night, 0.45); g.fillRect(b.x, b.y + b.h * 0.46, b.w, b.h * 0.1);
    g.fillStyle = t.lamp; g.fillRect(b.x + b.w * 0.1, b.y + b.h * 0.56, b.w * 0.44, b.h * 0.3); g.fillRect(b.x + b.w * 0.66, b.y + b.h * 0.54, b.w * 0.2, b.h * 0.46);
    g.restore();
  }
  text('No. 01 / Morning', RECT.caption, 500, 0.2, mix(t.night, t.chalk, 0.3), { track: 0.06, base: 0.74 });
  text('01 / 04', [10.2, 11.5, RECT.caption[2], RECT.caption[3]], 500, 0.2, mix(t.night, t.chalk, 0.3), { align: 'right', track: 0.06, base: 0.74 });

  // ---------- content rows
  fill([0, 12, BAND.rows[0], BAND.rows[1]], soft);
  {
    // image tile: a second picture made of the same three accents
    const b = box(RECT.tile);
    g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
    g.fillStyle = t.lamp; g.fillRect(b.x, b.y, b.w, b.h);
    g.fillStyle = t.line; g.beginPath(); g.arc(b.x, b.y + b.h, b.h * 0.86, 0, Math.PI * 2); g.fill();
    g.fillStyle = t.stake; g.beginPath(); g.arc(b.x + b.w, b.y, b.h * 0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = ink;
    for (let i = 0; i < 7; i++) g.fillRect(b.x + b.w * 0.56 + i * b.w * 0.062, b.y + b.h * 0.56, b.w * 0.028, b.h * 0.44);
    g.fillStyle = paper; g.beginPath(); g.arc(b.x + b.w * 0.3, b.y + b.h * 0.66, b.h * 0.11, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  const ch = RECT.colHead;
  text('Three things,', [ch[0], ch[1], (ch[2] + ch[3]) / 2, ch[3]], 800, 0.4, ink, { stretch: 'expanded', track: -0.02, base: 0.8 });
  text('done properly.', [ch[0], ch[1], ch[2], (ch[2] + ch[3]) / 2], 800, 0.4, ink, { stretch: 'expanded', track: -0.02, base: 0.8 });
  const cp = RECT.colPara, lh = (cp[3] - cp[2]) / 3;
  ['One room. One counter.', 'One long table by the window.', 'Come as you are.'].forEach((s, i) => text(s, [cp[0], cp[1], cp[3] - lh * (i + 1), cp[3] - lh * i], 400, 0.25, mix(t.night, t.chalk, 0.25), { base: 0.74 }));
  text('More about us', RECT.colLink, 700, 0.25, t.line, { base: 0.66 });
  { const b = box([RECT.colLink[0], RECT.colLink[0] + 0.98, RECT.colLink[2] + 0.06, RECT.colLink[2] + 0.09]); g.fillStyle = t.line; g.fillRect(b.x, b.y, b.w, Math.max(2, b.h)); }

  fill(RECT.tall, t.stake);
  text('7', [RECT.tall[0] + 0.14, RECT.tall[1] - 0.1, RECT.tall[2] + 1.0, RECT.tall[3] - 0.1], 900, 2.5, paper, { stretch: 'expanded', base: 0.9 });
  text('days a week', [RECT.tall[0] + 0.14, RECT.tall[1] - 0.1, RECT.tall[2] + 0.25, RECT.tall[2] + 0.75], 600, 0.26, paper, { base: 0.7 });

  const rows: [Rect, string, string, string, string][] = [
    [RECT.row1, t.lamp, ink, 'Mon to Fri', '7 to 6'],
    [RECT.row2, paper, ink, 'Saturday', '8 to 4'],
    [RECT.row3, ink, paper, 'Sunday', '8 to 2'],
  ];
  for (const [r, bg, fg, a, b] of rows) {
    fill(r, bg);
    text(a.toUpperCase(), [r[0] + 0.12, r[1] - 0.1, (r[2] + r[3]) / 2, r[3] - 0.1], 600, 0.17, fg, { track: 0.1, base: 0.7 });
    text(b, [r[0] + 0.12, r[1] - 0.1, r[2] + 0.1, (r[2] + r[3]) / 2 + 0.08], 800, 0.42, fg, { stretch: 'expanded', track: -0.02, base: 0.76 });
  }

  // ---------- footer
  fill([0, 12, BAND.foot[0], BAND.foot[1]], ink);
  text('Pindle & Wren', RECT.fWord, 800, 0.4, paper, { stretch: 'expanded', track: -0.02, base: 0.78 });
  text('Sample site      Visit      Hours      Hello', RECT.fLinks, 500, 0.2, mix(t.chalk, t.night, 0.25), { align: 'right', base: 0.72 });
  return c;
}

/** What the raised parts throw on the slab behind them: a tight dark line where they touch it and a soft shadow down and to the right. */
export function paintRelief(W: number): HTMLCanvasElement {
  const H = Math.round((W * 15) / 24), c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!, u = W / 24;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  // the rectangles are drawn far off the canvas and only their shadows land on it
  const off = W * 2;
  const drop = (r: Rect, blur: number, dx: number, dy: number, a: number) => {
    g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur * u; g.shadowOffsetX = off + dx * u; g.shadowOffsetY = dy * u; g.fillStyle = '#000';
    g.fillRect((r[0] / 12) * W - off, H - (r[3] / 15) * H, ((r[1] - r[0]) / 12) * W, ((r[3] - r[2]) / 15) * H);
  };
  for (const [r, d] of pageRaised()) { drop(r, d * 1.5, d * 0.42, d * 0.62, 0.42); drop(r, 0.09, 0, 0.02, 0.55); }
  return c;
}

/** Red: the blueprint of the layout (front of the board). Green: the print on the back of the board. */
export function paintBoard(W: number): HTMLCanvasElement {
  const H = Math.round((W * 15) / 24);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const u = W / 24;
  const X = (col: number) => (col / 12) * W;
  const Y = (y: number) => H - (y / 15) * H;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';

  // front: every rectangle of the page, the twelve columns, and the diagonals drafters use for a picture box
  g.strokeStyle = '#ff0000'; g.fillStyle = '#ff0000';
  g.lineWidth = Math.max(1.5, u * 0.022);
  g.globalAlpha = 0.3;
  for (let col = 0; col <= 12; col++) { g.beginPath(); g.moveTo(X(col), 0); g.lineTo(X(col), H); g.stroke(); }
  g.globalAlpha = 1;
  g.lineWidth = Math.max(2, u * 0.035);
  for (const [c0, c1, y0, y1] of [...pageRects(), ART]) g.strokeRect(X(c0), Y(y1), X(c1) - X(c0), Y(y0) - Y(y1));
  g.beginPath(); g.moveTo(X(ART[0]), Y(ART[2])); g.lineTo(X(ART[1]), Y(ART[3])); g.moveTo(X(ART[0]), Y(ART[3])); g.lineTo(X(ART[1]), Y(ART[2])); g.stroke();
  g.font = `600 ${Math.round(0.22 * u)}px ${TEXT}`;
  g.textBaseline = 'alphabetic';
  g.fillText('PINDLE & WREN / LAYOUT / 12 COLUMNS', X(5.6), Y(13.15));

  // back
  g.fillStyle = '#00ff00';
  g.textAlign = 'center';
  g.font = `800 expanded ${Math.round(1.7 * u)}px ${TEXT}`;
  g.fillText('Pindle & Wren', W / 2, H * 0.5);
  g.font = `500 ${Math.round(0.42 * u)}px ${TEXT}`;
  (g as unknown as { letterSpacing: string }).letterSpacing = `${0.06 * u}px`;
  g.fillText('SAMPLE SITE. BUILT BY HUDMETA.', W / 2, H * 0.62);
  g.fillRect(W * 0.3, H * 0.69, W * 0.4, Math.max(2, u * 0.03));
  g.font = `500 ${Math.round(0.3 * u)}px ${TEXT}`;
  g.fillText('NOT A CLIENT. ONE PAGE, SIX LAYERS.', W / 2, H * 0.76);
  return c;
}
