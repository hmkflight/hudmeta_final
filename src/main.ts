import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { buildRoll, initMenu, initCopy, initPointer } from './ui';
import { makeTimeline, playIntro } from './beats';
import { initLibrary } from './library';
import type { World } from './world/World';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const capture = params.has('shot');
const phone = window.matchMedia('(max-width: 899px), (pointer: coarse)').matches;

/* ------------------------------------------------------------ mode */

const hasGL = (() => {
  if (params.has('nogl')) return false;
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch { return false; }
})();
if (!hasGL) { root.classList.remove('motion'); root.classList.add('still', 'no-gl'); }
const still = root.classList.contains('still');

/* ------------------------------------------------------------ beats and the scroll-to-T map */

// pinned length of each beat, in viewport heights
const PIN = [1.1, 1.4, 2.4, 1.3, 1.95, 2.85, 1.5, 1.4, 1.3];
const REST = [0, 0.45, 0.76, 0.48, 0.5, 0.66, 0.5, 0.5, 0.62];

interface Beat { el: HTMLElement; view: HTMLElement; start: number; end: number; st?: ScrollTrigger }
const beats: Beat[] = Array.from(document.querySelectorAll<HTMLElement>('.beat')).map((el) => ({ el, view: el.querySelector<HTMLElement>('.view')!, start: 0, end: 0 }));
const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

let measured = false;
const yToT = (y: number): number => {
  // before the pins exist every beat starts at 0; the route starts at its beginning, not its end
  if (!measured) return 0;
  const n = beats.length;
  for (let i = 0; i < n; i++) {
    const b = beats[i];
    const next = i < n - 1 ? beats[i + 1].start : maxScroll();
    if (y < next || i === n - 1) {
      if (y <= b.end) return i + 0.7 * Math.max(0, (y - b.start) / Math.max(1, b.end - b.start));
      return i + 0.7 + 0.3 * Math.min(1, (y - b.end) / Math.max(1, next - b.end));
    }
  }
  return 0;
};
const tToY = (T: number): number => {
  const i = Math.min(beats.length - 1, Math.max(0, Math.floor(T)));
  const f = T - i;
  const b = beats[i];
  const next = i < beats.length - 1 ? beats[i + 1].start : maxScroll();
  return f <= 0.7 ? b.start + (f / 0.7) * (b.end - b.start) : b.end + ((f - 0.7) / 0.3) * (next - b.end);
};
const restY = (i: number): number => (still ? beats[i].el.offsetTop : beats[i].start + REST[i] * (beats[i].end - beats[i].start));

/* ------------------------------------------------------------ interface */

let lenis: Lenis | null = null;
let covered = false;
let coverTimer = 0;
const closeMenu = initMenu((open) => {
  if (open) lenis?.stop(); else lenis?.start();
  // nothing is drawn under the phone menu once it has slid in
  window.clearTimeout(coverTimer);
  if (open) coverTimer = window.setTimeout(() => { covered = true; }, 560); else covered = false;
});
initCopy();
const tickPointer = initPointer();
document.querySelectorAll<HTMLElement>('.roll').forEach((el) => buildRoll(el));

// where a travelling anchor scroll is headed, so it can be finished or cancelled cleanly
let pendingY: number | null = null;
const jumpTo = (y: number) => {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
  ScrollTrigger.update();
  snap = true;
};
const goTo = (i: number, instant = false) => {
  const y = restY(i);
  if (lenis && !instant) {
    const dist = Math.abs(window.scrollY - y) / window.innerHeight;
    pendingY = y;
    lenis.scrollTo(y, { duration: Math.min(2.6, 0.9 + dist * 0.16), easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), force: true, lock: false, onComplete: () => { pendingY = null; } });
  } else {
    pendingY = null;
    jumpTo(y);
  }
};
// a finger put down on the screen stops a travelling jump, the way it stops a fling
window.addEventListener('touchstart', () => {
  if (pendingY === null || !lenis) return;
  pendingY = null;
  lenis.scrollTo(lenis.scroll, { immediate: true, force: true });
}, { passive: true });

// The scrolling keys go through the same smoothing as the wheel. Left to the browser they are often lost, because focus
// rests on a heading inside a pinned section, and a fixed box is not something the page can be scrolled from.
window.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (!lenis || lenis.isStopped || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || t.matches?.('input, textarea, select') || (e.key === ' ' && t.matches?.('a, button'))) return;
  const h = window.innerHeight, y = lenis.targetScroll, end = maxScroll();
  const to = ({ PageDown: y + h * 0.875, PageUp: y - h * 0.875, ' ': y + (e.shiftKey ? -h : h) * 0.875, ArrowDown: y + 40, ArrowUp: y - 40, Home: 0, End: end } as Record<string, number>)[e.key];
  if (to === undefined) return;
  e.preventDefault();
  pendingY = null;
  lenis.scrollTo(Math.max(0, Math.min(end, to)), { force: true, lerp: 0.14 });
});

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
  if (!a) return;
  const id = a.getAttribute('href')!.slice(1);
  const i = beats.findIndex((b) => b.el.id === id);
  if (i < 0 || a.closest('.lib')) return;
  e.preventDefault();
  closeMenu();
  // a sandboxed frame can refuse history writes; the scroll still happens
  try { history.replaceState(null, '', '#' + id); } catch { /* ignore */ }
  goTo(i);
  // move focus with the visitor so the keyboard continues from the new section
  const h = beats[i].el.querySelector<HTMLElement>('h1, h2');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
});

// tabbing into a beat that is off screen brings the page there
document.addEventListener('focusin', (e) => {
  if (still) return;
  const t = e.target as HTMLElement;
  if (!t.matches?.(':focus-visible')) return;
  const el = t.closest?.('.beat');
  if (!el) return;
  const i = beats.findIndex((b) => b.el === el);
  const b = beats[i];
  const y = window.scrollY;
  if (y < b.start + 0.3 * (b.end - b.start) || y > b.end) goTo(i);
});

const rail = Array.from(document.querySelectorAll<HTMLElement>('.rail i'));
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav a'));
const NAV_FOR = ['', 'studio', 'process', 'process', 'price', 'price', 'care', '', ''];
let shownBeat = -1;
const markBeat = (T: number) => {
  const i = Math.min(8, Math.max(0, Math.floor(T + 0.2)));
  if (i === shownBeat) return;
  shownBeat = i;
  rail.forEach((r, k) => r.classList.toggle('on', k === i));
  navLinks.forEach((a) => { if (a.getAttribute('href') === '#' + NAV_FOR[i]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};

/* ------------------------------------------------------------ scroll */

let ctx: gsap.Context | null = null;
/** the closing words can outgrow a low window (large text, a carried concept): then that section is as tall as they are, and scrolls */
let b8tall = false;
const fitB8 = () => {
  const c = document.querySelector<HTMLElement>('.b8__copy'), v = c?.parentElement;
  if (!c || !v) return false;
  const p = getComputedStyle(v), tall = c.offsetHeight + parseFloat(p.paddingTop) + 12 > window.innerHeight;
  if (tall === b8tall) return false;
  b8tall = tall; root.classList.toggle('b8-tall', tall); return true;
};
// taking the pins down and up, here or on any refresh, moves each section in the document, and whatever had focus in it loses it
let had: Element | null = null;
const holdFocus = () => { if (document.activeElement && document.activeElement !== document.body) had = document.activeElement; };
const giveFocus = () => { if (had instanceof HTMLElement && document.activeElement === document.body) had.focus({ preventScroll: true }); had = null; };
ScrollTrigger.addEventListener('refreshInit', holdFocus);
ScrollTrigger.addEventListener('refresh', giveFocus);
const setHeights = () => { beats.forEach((b, i) => { b.el.style.height = `${b.view.offsetHeight + Math.round(window.innerHeight * PIN[i])}px`; }); };
const buildScroll = () => {
  holdFocus();
  ctx?.revert();
  fitB8();
  ctx = gsap.context(() => {
    beats.forEach((b, i) => {
      const tl = makeTimeline(i, b.view);
      // each section is a tall block with a view that sticks to the top of the window (main.css). The browser holds it in place itself: held by
      // script instead, it slid away and snapped back whenever a phone scrolled faster than the page could answer.
      if (i === 0) setHeights();
      b.st = ScrollTrigger.create({
        trigger: b.el, start: 'top top', end: () => '+=' + Math.round(window.innerHeight * PIN[i]),
        scrub: capture ? true : 0.25, animation: tl, invalidateOnRefresh: true,
        onRefresh: (self) => { b.start = self.start; b.end = self.end; },
      });
    });
  });
  ScrollTrigger.refresh();
  beats.forEach((b) => { if (b.st) { b.start = b.st.start; b.end = b.st.end; } });
  giveFocus();
  lenis?.resize();
  measured = true;
};

if (!still) {
  lenis = new Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  // resizes are handled below, once per burst, with the route position carried across
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
}

/* ------------------------------------------------------------ world */

let world: World | null = null;
let T = 0;
let Tsmooth = 0;
let snap = true;
let hidden = false;
let lastW = window.innerWidth;
const canvas = document.querySelector<HTMLCanvasElement>('#world')!;

const stillT = (): number => {
  // one held frame per section: whichever section owns the middle of the screen
  const mid = window.innerHeight * 0.5;
  let best = 0;
  beats.forEach((b, i) => { const r = b.el.getBoundingClientRect(); if (r.top <= mid) best = i; });
  return best + [0.3, 0.36, 0.5, 0.4, 0.5, 0.4, 0.3, 0.4, 0.4][best];
};

const sizeWorld = () => {
  const r = canvas.getBoundingClientRect();
  world?.resize(Math.max(1, r.width), Math.max(1, r.height));
};

async function bootWorld(): Promise<void> {
  if (!hasGL) return;
  const { World } = await import('./world/World');
  try {
    await Promise.race([document.fonts.load('900 64px "Big Shoulders Display"'), new Promise((r) => setTimeout(r, 2500))]);
    const q = params.get('q');
    const w3 = new World({ canvas, phone, lockQuality: q !== null ? Number(q) : undefined });
    w3.build('Big Shoulders Display');
    world = w3;
    sizeWorld();
    w3.freeze = capture;
    w3.room.still = still;
    w3.room.frozen = capture;
    // a lost context falls back to the drawn plan and the plain library; a restored one picks the scene up again
    w3.onLost = () => { root.classList.remove('gl'); root.classList.add('no-gl'); library.setDoor(library.isOpen() ? 1 : 0); };
    w3.onRestored = () => { root.classList.remove('no-gl'); root.classList.add('gl'); library.setDoor(library.isOpen() ? 1 : 0); snap = true; };
    // textures, programs and one hidden draw, spread over frames, all before the canvas is shown
    await w3.warm();
    if (still || capture) w3.skipIntro(); else w3.startIntro();
    snap = true;
    library.worldReady();
    if (!w3.lost) root.classList.add('gl');
    window.setTimeout(() => world?.warmRoom(), capture ? 0 : 2500);
  } catch (err) {
    // any failure here falls back to the drawn plan; the page stays readable
    world = null;
    root.classList.remove('motion', 'gl');
    root.classList.add('still', 'no-gl');
    // the sections go back to their own height, one under the other
    ctx?.revert(); ctx = null;
    beats.forEach((b) => { b.el.style.height = ''; });
    beats.forEach((b) => { b.st = undefined; b.start = b.end = b.el.offsetTop; });
    lenis?.resize();
  }
}

/* ------------------------------------------------------------ library */

const library = initLibrary({
  world: () => (world && world.ready && !world.lost ? world : null),
  still,
  capture,
  stopScroll: () => {
    // a jump that was still travelling is finished at once, so the page is never left between two beats
    if (pendingY !== null) { jumpTo(pendingY); pendingY = null; }
    lenis?.stop();
    root.style.overflow = 'hidden';
  },
  startScroll: () => { root.style.overflow = ''; lenis?.start(); },
  goToStart: () => { goTo(8, true); snap = true; },
  closeMenu: () => closeMenu(),
  land: (hash) => {
    const i = beats.findIndex((b) => b.el.id === hash.slice(1));
    if (i < 0) return null;
    // after the browser's own jump to the section's edge
    window.setTimeout(() => { goTo(i, true); }, 0);
    const h = beats[i].el.querySelector<HTMLElement>('h1, h2');
    h?.setAttribute('tabindex', '-1');
    if (!library.isOpen()) h?.focus({ preventScroll: true });
    // the browser moves focus by itself for a while after an address with a section in it has been typed: hold it at the heading until that is over
    if (h) {
      const until = performance.now() + 6000;
      const hold = () => window.setTimeout(() => { const a = document.activeElement; if (performance.now() > until) h.removeEventListener('blur', hold); else if (!a || a === document.body || a.tagName === 'IFRAME') h.focus({ preventScroll: true }); }, 120);
      h.addEventListener('blur', hold);
    }
    return h;
  },
});

/* ------------------------------------------------------------ one loop */

let lastTime = 0;
let frames = 0;
let wanted = 0;
const footer = document.querySelector<HTMLElement>('.ftr');
const b8copy = document.querySelector<HTMLElement>('.b8__copy');
let onPaper = false;
let showTag = false;
let b8fade = 1;
// set while a resize is being absorbed: the route position is held until the pins have been rebuilt
let holdT: number | null = null;
gsap.ticker.add((time) => {
  const raw = Math.max(0.001, time - lastTime);
  const dt = Math.min(0.1, raw);
  lastTime = time;
  // nothing of this page shows while the nonprofit row fills the window
  if (hidden || library.covers()) return;
  lenis?.raf(time * 1000);
  const y = window.scrollY;
  T = still ? stillT() : holdT ?? yToT(y);
  const prev = Tsmooth;
  if (snap || still) { Tsmooth = T; snap = false; } else Tsmooth += (T - Tsmooth) * (1 - Math.exp(-dt / 0.16));
  markBeat(Tsmooth);
  if (footer) { const paper = footer.getBoundingClientRect().top < 48; if (paper !== onPaper) { onPaper = paper; root.classList.toggle('on-paper', paper); } }
  // the sample carries its own chip; the fixed line steps in only while the sample is big on screen and that chip cannot be read
  const tag = !!world?.ready && Tsmooth > 1.9 && world.sampleShare > 0.24 && world.chipPx < (showTag ? 92 : 82) && !(innerWidth < innerHeight && Math.abs(Tsmooth - 4.36) < 0.3);   // two limits, so a swaying model never makes it blink
  if (tag !== showTag) { showTag = tag; root.classList.toggle('show-tag', tag); }
  // the closing copy clears before it would pass under the header on the way to the footer
  if (b8copy && measured && !still) {
    // in a window too short to hold it (a page enlarged four times) the copy scrolls away like any other text
    const f = b8tall ? 1 : 1 - Math.min(1, Math.max(0, (y - beats[8].end) / (0.07 * window.innerHeight)));
    if (f !== b8fade) { b8fade = f; b8copy.style.opacity = f === 1 ? '' : f.toFixed(3); b8copy.style.pointerEvents = f < 0.2 ? 'none' : ''; }
  }
  tickPointer(dt);
  // captures draw only the frames somebody is waiting for
  if (capture && world?.ready && wanted <= 0) return;
  library.tick(dt, time);
  if (world && world.ready && !covered && !library.covers()) {
    world.update(Tsmooth, dt, Math.abs(Tsmooth - prev) / dt, raw);
    library.hang();
    world.render();
    frames++;
    if (wanted > 0) wanted--;
  }
});

window.addEventListener('pagehide', (e) => { if (!e.persisted) { world?.dispose(); world = null; ctx?.revert(); lenis?.destroy(); } });
document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!hidden) lastTime = gsap.ticker.time; });

window.addEventListener('pointermove', (e) => {
  world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
}, { passive: true });
window.addEventListener('touchmove', (e) => {
  const t = e.touches[0];
  if (t) world?.setPointer((t.clientX / window.innerWidth) * 2 - 1, -((t.clientY / window.innerHeight) * 2 - 1));
}, { passive: true });

// the model: drag to spin with a throw, slider to take it apart
const stage = document.querySelector<HTMLElement>('.stage');
const scrub = document.querySelector<HTMLInputElement>('#scrub');
if (stage) {
  let down = false, lx = 0, ly = 0;
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('.stage__ui')) return;
    down = true; lx = e.clientX; ly = e.clientY;
    if (world) world.dragging = true;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!down || !world) return;
    world.dragModel(e.clientX - lx, e.clientY - ly);
    lx = e.clientX; ly = e.clientY;
  });
  const up = () => { down = false; world?.endDrag(); };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
}
scrub?.addEventListener('input', () => { if (world) world.explodeUser = Number(scrub.value) / 100; });

/* ------------------------------------------------------------ resize: once per burst, position carried across */

let sizeRaf = 0;
let rebuildTimer = 0;
let lastH = window.innerHeight;
const coarse = window.matchMedia('(pointer: coarse)').matches;
const rebuildKeeping = (keep: number, full: boolean) => {
  if (full) buildScroll();
  else { setHeights(); ScrollTrigger.refresh(); beats.forEach((b) => { if (b.st) { b.start = b.st.start; b.end = b.st.end; } }); lenis?.resize(); }
  jumpTo(tToY(keep));
};
if (b8copy) new ResizeObserver(() => { if (measured && !still && holdT === null && fitB8()) rebuildKeeping(yToT(window.scrollY), true); }).observe(b8copy);
window.addEventListener('resize', () => {
  if (!sizeRaf) sizeRaf = requestAnimationFrame(() => { sizeRaf = 0; sizeWorld(); });
  if (still || !measured) return;
  // under the nonprofit row (a keyboard opening there, say) nothing of this page shows: it is measured again once the visitor is out
  if (library.covers()) { window.clearTimeout(rebuildTimer); const again = () => { if (library.covers()) { rebuildTimer = window.setTimeout(again, 200); return; } window.dispatchEvent(new Event('resize')); }; rebuildTimer = window.setTimeout(again, 200); return; }
  const dw = Math.abs(window.innerWidth - lastW), dh = Math.abs(window.innerHeight - lastH);
  // a phone's address bar showing or hiding changes the height a little; the pins stay as they are through that
  if (dw <= 2 && (dh <= 2 || (coarse && dh < 140))) return;
  // T from the last frame before the change is the visitor's place; it is held until the new pins exist
  if (holdT === null) holdT = T;
  window.clearTimeout(rebuildTimer);
  rebuildTimer = window.setTimeout(() => {
    const keep = holdT ?? T;
    const full = Math.abs(window.innerWidth - lastW) > 2;
    lastW = window.innerWidth;
    lastH = window.innerHeight;
    rebuildKeeping(keep, full);
    holdT = null;
  }, 180);
});

/* ------------------------------------------------------------ boot: text first, then the scene */

const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1800))]);

/** sent straight to a section, and not moved since: be where its words are */
let touched = false;
for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(ev, () => { touched = true; }, { once: true, passive: true });
const landing = (first = false) => {
  const i = beats.findIndex((b) => b.el.id === location.hash.slice(1));
  if (i <= 0 || still || touched || library.isOpen()) return;
  // anywhere but the section's edge or its resting place, the browser has put a returning visitor back where they were reading
  if (first || [beats[i].start, restY(i)].some((y) => Math.abs(y - window.scrollY) < 6)) goTo(i, true);
};

(async () => {
  // If the page has already been painted (a slow device, a late script), the words are on screen in their final state:
  // hiding them again to animate them in would be a flash, so the entrance is skipped.
  const painted = performance.getEntriesByType('paint').some((e) => e.name === 'first-contentful-paint');
  playIntro(still || capture || painted);
  if (!still) {
    // pins first, so the page has its full length before anyone can scroll it; lines are split again once the fonts are in
    buildScroll();
    snap = true;
    landing(true);
    // the browser scrolls to the section's edge by itself once everything has loaded; the words rest further in
    if (document.readyState !== 'complete') window.addEventListener('load', () => requestAnimationFrame(() => landing()), { once: true });
  }
  library.fromHash(location.hash, true);
  // let the first paint of type happen before any shader work
  requestAnimationFrame(() => setTimeout(() => { void bootWorld(); }, 0));
  const hadFonts = document.fonts.status === 'loaded';
  await fontsReady;
  if (!still && !hadFonts) rebuildKeeping(yToT(window.scrollY), true);
  landing();
})();

/* ------------------------------------------------------------ test hooks for repeatable captures */

const settle = (n: number) => new Promise<void>((resolve) => {
  const target = frames + n;
  wanted = Math.max(wanted, n);
  const start = performance.now();
  const check = () => { if (frames >= target || !world || performance.now() - start > 20000) resolve(); else requestAnimationFrame(check); };
  check();
});

const w = window as unknown as Record<string, unknown>;
w.__seek = async (p: number) => {
  const y = Math.round(Math.max(0, Math.min(1, p)) * maxScroll());
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
  ScrollTrigger.update();
  beats.forEach((b) => {
    if (!b.st?.animation) return;
    const tw = b.st.getTween?.() as { progress?: (v: number) => void } | undefined;
    if (tw && typeof tw.progress === 'function') tw.progress(1);
    b.st.animation.progress(b.st.progress);
  });
  snap = true;
  await settle(3);
};
w.__seekT = (t: number) => (w.__seek as (p: number) => Promise<void>)(tToY(t) / maxScroll());
w.__info = () => ({ max: maxScroll(), still, hasGL, ready: !!world?.ready, lost: !!world?.lost, buffer: [canvas.width, canvas.height], T: Tsmooth, quality: world?.quality, sample: { share: world?.sampleShare ?? 0, chip: world?.chipPx ?? 0 }, beats: beats.map((b, i) => ({ id: b.el.id, start: b.start, end: b.end, rest: restY(i) })) });
w.__quality = (qv: number) => world?.setQuality(qv, true);
w.__pointer = (x: number, y: number) => world?.setPointer(x, y);
w.__explode = (v: number) => { if (world) world.explodeUser = v; };
w.__spin = (v: number) => { if (world) { world.spin = v; world.spinVel = 0; } };
w.__settle = settle;
w.__library = async (open: boolean, index = 0) => { if (open) { library.open(index, true); if (library.state().mode === 'site') library.leave(true); library.focus(index); await siteReady(); await settle(capture ? 3 : 4); if (capture) { for (let k = 0; k < 14; k++) await settle(1); } } else { library.close(true); await settle(4); } };
w.__speed = (k: number) => { gsap.globalTimeline.timeScale(k); };
w.__door = async (v: number) => { library.setDoor(v); await settle(3); };

// inside the library: jump into a site, hold it anywhere along its way in, and wait until its own shader is what is on screen
const siteReady = async () => { const t0 = performance.now(); while (world && !(library.state().ready) && performance.now() - t0 < 60000) await new Promise((r) => setTimeout(r, 30)); };
w.__site = async (i: number, o: { push?: number; arr?: number; hop?: number; y?: number; t?: number; ptr?: number[] } = {}) => {
  if (!library.isOpen()) library.open(i, true);
  if (library.state().index !== i || library.state().mode !== 'site') { if (library.state().mode === 'site') library.leave(true); library.focus(i); library.enter(i, true); }
  await siteReady();
  library.probe({ push: 1, arr: 1, y: 0, ...o });
  await siteReady();
  await settle(2);
};
w.__lib = () => ({ ...library.state(), gl: world ? { geo: world.renderer.info.memory.geometries, tex: world.renderer.info.memory.textures, prog: world.renderer.info.programs?.length } : null, tier: world?.stage.tier, art: world?.stage.size });
