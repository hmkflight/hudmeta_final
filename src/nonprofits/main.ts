import '@fontsource/bowlby-one/latin-400.css';
import '@fontsource-variable/familjen-grotesk/wght.css';
import './styles/main.css';
import type { Stage } from './scene';
import type { Rect } from './core/engine';
import type { Def } from './core/types';
import * as host from './host';
import { bySlug, defs } from './worlds/defs';
import { fill, html, unfill, words, type Choice } from './ui/world';

const doc = document.documentElement, $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!, $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const home = $('#home'), wrap = $('#world'), row = $('.row'), bar = $('#bar'), all = $<HTMLDialogElement>('#all'), veil = $('#veil'), say = $('#say');
const still = matchMedia('(prefers-reduced-motion: reduce)'), touchy = matchMedia('(pointer: coarse)');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (t: number) => t * t * (3 - 2 * t);
const hold = $<HTMLButtonElement>('#hold'), skip = $<HTMLAnchorElement>('#skip'); const barHome = bar.innerHTML.replace(/<button id="hold".*?<\/button>/, '');
/** where the way out leads: the page, or the library room */
let backTo = 'Hudmeta'; const label = () => { const m = bar.querySelector('.mark'); if (!m) return; m.querySelector('span')!.textContent = backTo; m.setAttribute('aria-label', backTo === 'Hudmeta' ? 'Back to Hudmeta' : 'Back to the library'); };
let stage: Stage | null = null, dead = false, def: Def | null = null, p = 0, paused = false;
/** hanging in Hudmeta's frame, or on the way in or out of it: one held picture */
let waiting = host.inside;
const pick: Record<string, Choice> = {}; let name = '';
const choice = (d: Def) => { const c = pick[d.slug] ??= { name, cause: 0, pal: 0 }; c.name = name; return c; };
const fonts = new Set<string>(); const fontFor = (d?: Def) => { if (d && !fonts.has(d.slug)) { fonts.add(d.slug); void d.font.css().then(() => document.fonts.ready).then(measure); } };

/* ---- where things are ---- */
type Track = { el: HTMLElement; items: HTMLElement[]; marks: number[]; tops: number[]; bots: number[]; flow: boolean; mid: number; head: number; bar: number };
let track: Track; let W = 0, H = 0, tall = false;
function read(el: HTMLElement, items: HTMLElement[]): Track {
  el.classList.remove('flow'); for (const i of items) i.style.transform = ''; H = $('.stage', el).getBoundingClientRect().height || innerHeight; W = doc.clientWidth; tall = W < H * 0.95 || W < 560;
  const inner = (i: HTMLElement) => { const kids = [...i.children] as HTMLElement[], a = kids[0].getBoundingClientRect(), b = kids[kids.length - 1].getBoundingClientRect(); return { top: a.top, bottom: b.bottom }; };
  const base = $('.stage', el).getBoundingClientRect().top, b = items.map(inner), hd = Math.max(56, bar.getBoundingClientRect().height);
  const flow = dead || b.some(r => r.top - base < hd - 6 || r.bottom - base > H + 2) || items.some(i => i.scrollWidth > i.clientWidth + 2);
  el.classList.toggle('flow', flow); const mid = items[0].children.length > 1 ? items[0].children[1].getBoundingClientRect().top - base : H;
  const y0 = el.getBoundingClientRect().top + scrollY;
  const marks = flow ? items.map(i => i.getBoundingClientRect().top + scrollY) : items.map((_, i) => y0 + i * (el.offsetHeight - H) / (items.length - 1));
  if (tall && def) items.forEach(i => i.style.setProperty('--tt', `${(inner(i).top - i.getBoundingClientRect().top).toFixed(1)}px`));
  return { el, items, marks, bar: hd, tops: b.map(r => r.top - base), bots: b.map(r => r.bottom - base), flow, mid, head: items[0].children[0].getBoundingClientRect().bottom - base };
}
function measure() {
  // a frame that is not shown has no size: nothing measured in it would be true
  if (!(def ? wrap : row).getBoundingClientRect().width) return;
  const keep = held ?? (track ? spot() : null), was = track?.el; held = null;
  if (dead && track) { track = def ? { ...track, items: $$('.ch', wrap) } : { ...track, items: $$('.stop', row) }; } stills();
  track = def ? read($('.track', wrap), $$('.ch', wrap)) : read(row, $$('.stop', row));
  if (was === track.el && keep) goTo(keep);
  stage?.e.size(); onScroll();
}
/** where the reader is, in terms that survive a new layout: a chapter position, or a distance into a section below */
type Spot = { q: number; el?: Element; f?: number }; let held: Spot | null = null, lastSpot: Spot | null = null;
function spot(): Spot { const end = track.marks[track.marks.length - 1]; if (scrollY <= end + 2) return { q: place() }; const el = $$('section:not(.ch),footer', def ? wrap : home).filter(e => e !== track.el && e.getBoundingClientRect().top <= innerHeight / 2).pop(); if (!el) return { q: place() }; const b = el.getBoundingClientRect(); return { q: -1, el, f: (innerHeight / 2 - b.top) / b.height }; }
function goTo(s: Spot) { let y = s.q >= 0 ? at(s.q) : 0; if (s.el) { const b = s.el.getBoundingClientRect(); y = b.top + scrollY + b.height * s.f! - innerHeight / 2; } if (Math.abs(y - scrollY) < 2) return; lenis?.resize(); scrollTo(0, y); lenis?.scrollTo(y, { immediate: true, force: true }); }
const at = (q: number) => { const m = track.marks, i = clamp(Math.floor(q), 0, m.length - 2); return lerp(m[i], m[i + 1], q - i); };
function place() { const m = track.marks, y = scrollY; let i = 0; while (i < m.length - 2 && y >= m[i + 1]) i++; return clamp(i + (y - m[i]) / (m[i + 1] - m[i] || 1), 0, m.length - 1); }

/** the part of the window the words leave free, at chapter q */
function clear(q: number): Rect {
  const n = track.items.length, top = track.bar, one = (i: number): Rect => {
    const vh = innerHeight;
    if (track.flow && tall) return { x: 0, y: top, w: W, h: Math.max(110, vh * (vh <= 600 && W < vh * 0.95 ? 0.37 : 0.42) - 8) };
    if (!def && i === 0 && !track.flow && !(H < 500 && !tall)) { const y = tall ? track.head + 14 : Math.min(track.head * 0.86, H * 0.36), e = tall ? track.mid - 6 : H; return { x: 0, y, w: W, h: Math.max(110, e - y) }; }
    if (tall) {
      // a low phone window can leave no room above the words (the giving form): the picture then moves up out of sight instead of standing in them
      const room = track.tops[i] - top - 14; if (room < 92) return { x: 0, y: -260, w: W, h: 160 };
      return { x: 0, y: top, w: W, h: room };
    }
    const w = W * 0.5, left = def && !track.flow ? def.sides[i] === 'left' : true; return { x: left ? W - w : 0, y: top, w, h: (track.flow ? vh : H) - top - 16 };
  };
  const i = clamp(Math.floor(q), 0, n - 2), f = smooth(clamp((q - i - 0.1) / 0.8)), a = one(i), b = one(i + 1);
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) };
}
const HERO = '#BFE8D4';
const piles = $$('.pile'); let last = -1, inked = '';
function onScroll() {
  if (!track) return; p = place(); if (!held) lastSpot = spot();
  const show = still.matches ? Math.round(p) : p, now = Math.round(p);
  if (!track.flow) track.items.forEach((el, i) => { const o = 1 - clamp((Math.abs(show - i) - (def ? 0.14 : 0.1)) / (def ? 0.16 : 0.13)) - (!def && i === 8 ? clamp((scrollY - track.marks[8]) / (H * 0.3)) : 0); el.style.opacity = Math.max(0, o).toFixed(3); el.style.pointerEvents = o > 0.6 ? 'auto' : 'none'; const inn = still.matches ? 0 : (i - show) * 46; el.style.transform = o > 0 && inn ? `translate3d(0,${inn.toFixed(1)}px,0)` : ''; });
  else track.items.forEach(el => { el.style.opacity = el.style.pointerEvents = el.style.transform = ''; });
  // on the smallest phones the words scroll over the picture: it steps back between chapters
  $('#stage').style.opacity = stage && def && track.flow && tall ? String(1 - clamp((Math.abs(p - now) - 0.2) / 0.2)) : '';
  const past = scrollY > track.marks[track.marks.length - 1] + H * 0.98;
  if (stage) {
    stage.asleep = paused || past || waiting;
    if (def) { if (doc.style.backgroundColor) doc.style.backgroundColor = ''; const f = p - Math.floor(p); stage.goal = Math.floor(p) + smooth(clamp((f - 0.2) / 0.6)); }
    else { stage.shelf.p = show; stage.shelf.still = still.matches || paused || past || waiting; stage.shelf.hung = waiting; const c = `#${stage.shelf.tint(show).getHexString()}`; doc.style.backgroundColor = c; if (now !== last) doc.style.setProperty('--bg', now ? defs[now - 1].shelf.wall : HERO); }
    if (!past) stage.e.wake();
  } else if (!def) doc.style.setProperty('--bg', now ? defs[now - 1].shelf.wall : '#BFE8D4');
  if (!def) { row.style.setProperty('--now', String(now)); const s = now ? defs[now - 1].shelf.ink : '#0B2A22'; const ink = past ? '#0B2A22' : s; if (ink !== inked) { inked = ink; doc.style.setProperty('--ink', ink); } } else inked = '';
  if (past && !def && !still.matches) for (const el of piles) { const r = el.getBoundingClientRect(); el.style.setProperty('--f', smooth(clamp((innerHeight - r.top - 40) / (innerHeight * 0.36))).toFixed(3)); }
  hold.hidden = still.matches || dead; row.style.cursor = '';
  if (now !== last) { last = now; if (!def) for (const k of [now - 1, now, now - 2]) fontFor(defs[k]); }
}
function toY(y: number, quick = false) { lenis ? lenis.scrollTo(y, { immediate: quick, force: true, duration: 1.4 }) : scrollTo({ top: y, behavior: quick || still.matches ? 'auto' : 'smooth' }); }
let lenis: import('lenis').default | null = null;

/* ---- in and out of a box ---- */
let busy = false;
/** while the coin drops, the page holds still. Listened for only then: a page that might refuse a touch makes the phone wait for it on every scroll. */
const refuse = (e: Event) => e.preventDefault();
const hush = (on: boolean) => { busy = on; for (const ev of ['wheel', 'touchmove'] as const) on ? addEventListener(ev, refuse, { passive: false }) : removeEventListener(ev, refuse); };
function build(d: Def) {
  def = d; fontFor(d); const next = defs[(defs.indexOf(d) + 1) % defs.length];
  wrap.className = 'w'; wrap.innerHTML = html(d, next, choice(d), d.slug === 'strings'); home.hidden = true; wrap.hidden = false;
  bar.innerHTML = `<button type="button" data-home>All concepts</button><nav aria-label="This concept"><button type="button" data-fit>Make it yours</button><button type="button" class="give" data-to="4">Give</button></nav>`; $('nav', bar).append(hold); skip.href = '#give'; skip.textContent = 'Skip to the giving form';
  fill(wrap, d, choice(d)); $<HTMLInputElement>('#fname').value = name; host.title(`${d.title}, a nonprofit website concept by Hudmeta`); last = -1;
}
async function open(d: Def, push = true, coin = true) {
  if (busy) return; hush(true); all.open && all.close();
  try {
    if (push) host.push(`#${d.slug}`, { box: d.slug, y: scrollY });
    const c = choice(d), i = defs.indexOf(d); veil.style.setProperty('--veil', d.palettes[c.pal].bg);
    fontFor(d); void d.load().catch(() => {});
    if (stage && !dead && !still.matches && coin && !def) {
      if (Math.abs(place() - (i + 1)) > 0.04) { toY(at(i + 1), true); await frame(); onScroll(); stage.shelf.p = i + 1; }
      row.classList.add('gone'); await new Promise<void>(r => { stage!.shelf.pay(i, r); setTimeout(r, 4000); });
      veil.style.opacity = '1';
    } else await fade(1);
    build(d); lenis?.resize(); scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true }); measure();
    await Promise.race([picture(d), new Promise(r => setTimeout(r, 1500))]);
    row.classList.remove('gone'); $('h1', wrap).focus({ preventScroll: true }); await fade(0);
  } finally { hush(false); veil.style.opacity = '0'; settle(); }
}
/** the 3D for the open box; the words never wait long for it */
let broken = false;
async function picture(d: Def) {
  if (!stage || dead) return; stage.clearWorld = clear; stage.onsky = l => doc.classList.toggle('dusk', l);
  try { await stage.open(d, choice(d)); } catch (e) { if (def !== d) return; console.warn('This 3D world did not load, showing its picture.', e); broken = true; noPicture(); return; }
  if (def === d) onScroll();
}
/** Back or Forward pressed while a box was opening: catch up with the address */
function settle() { const d = bySlug(host.at().slice(1)); if (d && d !== def) void open(d, false, false); else if (!d && def) void leave(false, host.at()); }
async function leave(push = true, to = '') {
  if (!def || busy) return; lastPick = taken(def); to = sect(to) ? to : ''; hush(true); const i = defs.indexOf(def);
  if (!waiting) { veil.style.setProperty('--veil', defs[i].shelf.wall); await fade(1); } snd?.stop();
  def = null; unfill(); wrap.hidden = true; wrap.innerHTML = ''; home.hidden = false; bar.innerHTML = barHome; label(); $('nav', bar).append(hold); skip.href = '#evidence'; skip.textContent = 'Skip the boxes'; doc.classList.remove('dusk'); $<HTMLInputElement>('#n0').value = name; if (broken) { broken = false; dead = !!stage?.e.lost; doc.classList.toggle('dead', dead); doc.classList.toggle('ready', !dead); } host.title('Nonprofit website concepts by Hudmeta'); last = -1;
  if (push) host.push(to); stage?.home(); measure();
  const y = to ? $(to).getBoundingClientRect().top + scrollY : at(i + 1); lenis?.resize(); scrollTo(0, y); lenis?.scrollTo(y, { immediate: true, force: true }); onScroll();
  if (!to) if (!waiting) $<HTMLElement>(`.stop [data-open=${defs[i].slug}]`).focus({ preventScroll: true });
  if (!waiting) await fade(0); hush(false); settle();
}
const frame = () => new Promise(r => requestAnimationFrame(r));
function fade(to: number, ms = to ? 260 : 420) { if (still.matches || document.hidden) { veil.style.opacity = String(to); return Promise.resolve(); } const a = veil.animate([{ opacity: getComputedStyle(veil).opacity }, { opacity: to }], { duration: ms, easing: 'ease-out', fill: 'forwards' }); return Promise.race([a.finished, new Promise(r => setTimeout(r, 700))]).then(() => { veil.style.opacity = String(to); a.cancel(); }); }

/* ---- taps and keys ---- */
let lastPick: host.Pick | null = null, deaf = 0;
const taken = (d: Def): host.Pick => { const c = choice(d); return { title: d.title, org: name.trim(), kind: c.cause || name.trim() ? d.causes[c.cause].kind : '', colors: c.pal || name.trim() ? d.palettes[c.pal].name : '' }; };
const pics = () => $$<HTMLImageElement>('img[data-src]', all).forEach(i => { i.src = new URL(i.dataset.src!, document.baseURI).href; i.removeAttribute('data-src'); });
hold.addEventListener('click', () => { paused = !paused; hold.setAttribute('aria-pressed', String(paused)); onScroll(); });
let snd: { on: boolean; toggle(): boolean; pluck(i: number, n: number): void; strum(): void; stop(): void } | null = null;
const sect = (h: string) => /^#(evidence|standard|fit|contact)$/.test(h);
const menu = () => { defs.forEach(fontFor); all.showModal(); pics(); };
const count = () => { if (def && stage) $('[data-count]', wrap).textContent = words(def, choice(def).cause).turn.done(stage.s.acts); };
let bare = 0, fitBy: HTMLElement | null = null;
function act() { if (!def) return; if (stage && !dead) { stage.act(); count(); } else $('[data-count]', wrap).textContent = words(def, choice(def).cause).turn.done(++bare); }
document.addEventListener('click', async e => {
  const b = (e.target as Element).closest<HTMLElement>('button,a'); if (!b) return; const d = b.dataset;
  // the second tap of a double tap would land on whatever has just arrived under the finger
  if (e.detail && performance.now() < deaf) { e.preventDefault(); return; } if (touchy.matches && ('next' in d || 'close' in d || 'to' in d || 'fitclose' in d)) deaf = performance.now() + 340;
  if ('open' in d) { if (b.closest('#all')) all.close(); await open(bySlug(d.open!)!, true, !def); }
  else if ('next' in d) toY(at(1)); else if ('all' in d) menu();
  else if ('close' in d) all.close(); else if ('home' in d) await leave();
  else if ('host' in d) { if (host.inside) { e.preventDefault(); host.tell({ hm: 'leave' }); } }
  else if ('start' in d) { e.preventDefault(); host.start(def ? taken(def) : lastPick ? { ...lastPick, org: name.trim() } : name.trim() ? { title: '', org: name.trim(), kind: '', colors: '' } : null); }
  else if ('top' in d) { e.preventDefault(); toY(0); }
  else if (b.id === 'skip' && def) { e.preventDefault(); toY(at(4), true); onScroll(); $('[name=amount]', wrap).focus({ preventScroll: true }); }
  else if (b instanceof HTMLAnchorElement && b.getAttribute('href')?.startsWith('#')) { e.preventDefault(); const h = b.getAttribute('href')!, t = $(h); if (!host.inside) { host.note({ y: scrollY }); host.push(h); } toY(t.getBoundingClientRect().top + scrollY, b.id === 'skip'); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  else if ('to' in d) toY(at(+d.to!)); else if ('act' in d) act();
  else if ('fit' in d) { fitBy = b; const f = $<HTMLDialogElement>('#fitter'); f.classList.toggle('at-left', !tall && def!.sides[Math.round(p)] === 'right'); f.open ? f.close() : f.show(); if (f.open) (touchy.matches ? f : $('#fname')).focus({ preventScroll: true }); }   // on a phone the keyboard waits until the field is tapped
  else if ('fitclose' in d) { $<HTMLDialogElement>('#fitter').close(); (fitBy?.isConnected ? fitBy : $('[data-fit]', bar)).focus({ preventScroll: true }); }
  else if ('sound' in d) { snd ??= (await import('./worlds/strings-sound')).sound; const on = snd.toggle(); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Turn sound off' : 'Turn sound on'; }
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || all.open) return;
  // in a field, Escape puts the field down first; what was typed stays
  const a = document.activeElement; if (a instanceof HTMLInputElement && a.type === 'text') { a.blur(); a.closest<HTMLElement>('#fitter')?.focus({ preventScroll: true }); return; }
  const f = document.querySelector<HTMLDialogElement>('#fitter'); if (f?.open) { f.close(); (fitBy?.isConnected ? fitBy : $('[data-fit]', bar)).focus({ preventScroll: true }); } else if (host.inside && !busy) { if (def) void leave(); else host.tell({ hm: 'leave' }); } });
all.addEventListener('click', e => { if (e.target === all) all.close(); });
const SAMPLE = 'Sample form. No money is taken.';
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target as HTMLFormElement;
  if (f.matches('.namer')) { name = $<HTMLInputElement>('#n0').value.trim(); save(); toY(at(1), true); menu(); const now = $('#all-say'); now.textContent = ''; if (name) setTimeout(() => { now.textContent = `${name} is now on every box.`; }, 150); return; }
  const own = $<HTMLInputElement>('#own', f), raw = own.value.trim().replace(/[$,\s]/g, ''), amt = raw ? (/^\d+(\.\d{1,2})?$/.test(raw) ? +raw : NaN) : +(f.querySelector<HTMLInputElement>('[name=amount]:checked')?.value ?? NaN), err = $('.err', f), th = $('[data-thanks]', f);
  own.removeAttribute('aria-invalid'); own.removeAttribute('aria-describedby'); th.textContent = SAMPLE;
  if (!(amt >= 1) || amt > 100000) { err.textContent = raw ? 'Type an amount from 1 to 100000.' : 'Pick an amount, or type your own.'; if (raw) { own.setAttribute('aria-invalid', 'true'); own.setAttribute('aria-describedby', 'gerr'); own.focus(); } else $('[name=amount]', f).focus(); return; }
  err.textContent = ''; const m = $<HTMLInputElement>('[name=monthly]', f).checked; th.textContent = `This is where $${amt.toLocaleString('en-US')}${m ? ' a month' : ''} would go to the payment page. Nothing was taken.`;
});
document.addEventListener('input', e => {
  const i = e.target as HTMLInputElement; if (!def) return; const c = choice(def); if (i.closest('form,#fitter')) { $('[data-thanks]', wrap).textContent = SAMPLE; $('.err', wrap).textContent = ''; }
  if (i.id === 'fname') { name = c.name = i.value; fill(wrap, def, c, stage?.s.acts ?? bare); clearTimeout(re); re = window.setTimeout(measure, 160); }
  else if (i.id === 'own') { if (i.value) $$<HTMLInputElement>('[name=amount]', wrap).forEach(r => { r.checked = false; }); }
  else if (i.name === 'amount') $<HTMLInputElement>('#own', wrap).value = '';
  else if (i.name === 'cause') { c.cause = +i.value; fill(wrap, def, c, stage?.s.acts ?? bare); stage?.world?.cause(c.cause); measure(); }
  else if (i.name === 'pal') { c.pal = +i.value; fill(wrap, def, c, stage?.s.acts ?? bare); stage?.world?.paint(def.palettes[c.pal]); stage?.e.wake(); }
  if (i.closest('#fitter')) save();
}); let re = 0;
// a faded chapter that gets keyboard focus comes back into view
document.addEventListener('focusin', e => { if (!track || track.flow || busy) return; const c = (e.target as Element).closest<HTMLElement>('.stop,.ch'); if (!c) return; const i = +c.dataset.i!; if (Math.abs(place() - i) > 0.3 && (e.target as Element).matches(':focus-visible')) toY(at(i)); });
addEventListener('popstate', e => { if (busy) return; if (bySlug(host.at().slice(1)) !== (def ?? undefined)) { settle(); return; } if (!def) { const t = host.at().length > 1 && document.getElementById(host.at().slice(1)); toY(t && t !== row ? t.getBoundingClientRect().top + scrollY : (e.state as { y?: number } | null)?.y ?? 0, true); } });
// while the coin drops, the page holds still
addEventListener('keydown', e => { if (busy && /^(Arrow|Page|Home|End| )/.test(e.key)) e.preventDefault(); if (busy && (e.key === ' ' || e.key === 'Enter')) stage?.shelf.rush(); }); addEventListener('pointerdown', () => { if (busy) stage?.shelf.rush(); });

/* ---- pointer on the picture ---- */
let down: { x: number; y: number; at: number; moved: boolean } | null = null;
const ndc = (e: PointerEvent): [number, number] => [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / stage!.e.H * 2];
const overBox = (e: PointerEvent) => { if (p < 0.6 || Math.abs(p - Math.round(p)) > 0.35 || scrollY > at(8) + 4) return false; const f = clear(p); return e.clientX > f.x + f.w * 0.16 && e.clientX < f.x + f.w * 0.9 && e.clientY > f.y + f.h * 0.08 && e.clientY < f.y + f.h * 0.95; };
const onPic = (e: PointerEvent) => !(e.target as Element).closest('button,a,input,form,dialog,label,summary,.after,.ev,.std,.fit,.hire,.foot,.bar');
addEventListener('pointermove', e => { if (!stage || dead || waiting) return; const [x, y] = ndc(e); if (e.pointerType === 'mouse' || down) { stage.tx = x; stage.ty = y; stage.shelf.px = still.matches ? 0 : x; stage.shelf.py = still.matches ? 0 : y; if (!def && e.pointerType === 'mouse') row.style.cursor = overBox(e) ? 'pointer' : ''; if (!still.matches && scrollY < track.marks[track.marks.length - 1] + H) stage.e.wake(); }
  if (def && Math.abs(p - 2) < 0.45) { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.moved = true; const flat = !down || e.pointerType === 'mouse' || Math.abs(e.clientX - down.x) > Math.abs(e.clientY - down.y); const strum = def.slug === 'strings' && e.pointerType === 'mouse' && onPic(e); if (((down?.moved && flat) || strum) && stage.touch(x, y, true)) count(); } });
addEventListener('pointerdown', e => { if (onPic(e)) down = { x: e.clientX, y: e.clientY, at: performance.now(), moved: false }; });
addEventListener('pointerup', e => { const d = down; down = null; if (!d || d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.at > 500 ||   // a flick or a long press is not a tap
     !stage || dead || !onPic(e)) return; const [x, y] = ndc(e);
  if (def) { if (Math.abs(p - 2) < 0.45 && stage.touch(x, y, false)) count(); }
  else if (overBox(e)) void open(defs[Math.round(p) - 1]); });
addEventListener('pointercancel', () => { down = null; });

/* ---- start ---- */
addEventListener('scroll', onScroll, { passive: true });
let rz = 0, lastW = innerWidth, lastH = innerHeight, docH = 0; new ResizeObserver(() => { if (doc.offsetHeight === docH && innerWidth === lastW) return; docH = doc.offsetHeight; clearTimeout(rz); rz = window.setTimeout(measure, 120); }).observe(doc); addEventListener('resize', () => {
  // on a phone the address bar changes the height a little: the page stays where it is through that
  const dh = Math.abs(innerHeight - lastH); if (touchy.matches && innerWidth === lastW && dh < 140) return;
  // where the keyboard makes the page itself shorter, the field being typed in is brought back into sight
  const field = document.activeElement; if (touchy.matches && field instanceof HTMLInputElement && field.type === 'text' && innerHeight < lastH) setTimeout(() => { if (document.activeElement === field) field.scrollIntoView({ block: 'center' }); }, 180);
  lastW = innerWidth; lastH = innerHeight; held ??= lastSpot; clearTimeout(rz); rz = window.setTimeout(measure, 120);
});
still.addEventListener('change', () => { measure(); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
measure(); void document.fonts.ready.then(measure);
/** still pictures in place of the 3D, only fetched when the 3D cannot run */
function stills() { if (!dead) { $$('.still').forEach(i => i.remove()); return; } const own = def?.slug ?? 'home'; track.items.forEach((el, i) => { if ($$('.still', el).length) return; const im = new Image(); im.className = 'still'; im.alt = ''; im.loading = 'lazy'; im.width = im.height = 720; im.src = new URL(`stills/${own}-${i}.webp`, document.baseURI).href; el.prepend(im); }); }
function noPicture() { dead = true; doc.classList.remove('ready'); doc.classList.add('dead'); measure(); }
/** what the visitor typed and chose, kept for as long as the tab is open: this page is taken down every time they step out of it */
const save = () => { try { sessionStorage.setItem('hudmeta-fit', JSON.stringify({ name, pick })); } catch { /* private window */ } };
const recall = () => { try {
  const k = JSON.parse(sessionStorage.getItem('hudmeta-fit') ?? 'null') as { name?: unknown; pick?: Record<string, Choice> } | null; if (!k) return;
  if (typeof k.name === 'string') name = k.name.slice(0, 90);
  for (const d of defs) { const c = k.pick?.[d.slug], ok = (v: unknown, n: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n; if (c && ok(c.cause, d.causes.length) && ok(c.pal, d.palettes.length)) pick[d.slug] = { name, cause: c.cause, pal: c.pal }; }
  $<HTMLInputElement>('#n0').value = name;
} catch { /* nothing kept */ } };
const start = async () => {
  recall();
  const d0 = bySlug(host.at().slice(1)), sec = !d0 && host.at().length > 1 && document.getElementById(host.at().slice(1));
  if (d0) { build(d0); measure(); } // the words first, the picture when it comes
  let back = 0; if (!host.inside) try { const k = JSON.parse(sessionStorage.getItem('hudmeta-nonprofits') ?? 'null'); if (k && k.h === host.at() && k.w === innerWidth) { back = k.y; } } catch { /* no memory, start at the top */ }
  if (back) { scrollTo(0, back); onScroll(); } else if (sec && sec !== row) scrollTo(0, sec.getBoundingClientRect().top + scrollY);
  try {
    const [{ Stage }] = await Promise.all([import('./scene'), document.fonts.load('40px "Bowlby One"').catch(() => {})]);
    stage = await Stage.make($<HTMLCanvasElement>('#stage'), () => clear(p)); stage.clearWorld = clear; stage.e.size();
    stage.e.onground = c => doc.style.setProperty('--sky', c); stage.e.onlost = noPicture; stage.e.onback = () => { if (broken) return; dead = false; doc.classList.remove('dead'); doc.classList.add('ready'); stage!.relight(); if (def && stage!.def !== def) void picture(def); measure(); };
    onScroll(); if (def) void picture(def); else { stage.shelf.hop(!waiting && !still.matches && p < 0.05); stage.e.draw(); } doc.classList.add('ready');
  } catch (e) { console.warn('No 3D here, showing the page without it.', e); noPicture(); }
  if (host.inside) { await frame(); await frame(); host.tell({ hm: 'ready' }); }
  if (!touchy.matches && !still.matches) { const L = (await import('lenis')).default; lenis = new L({ autoRaf: true, lerp: 0.11 }); }
};
/* ---- hanging in Hudmeta's library ---- */
host.listen(async m => {
  if (m.hm === 'edge') { m.at.forEach((v, i) => v > 0 ? doc.style.setProperty('--s' + 'trbl'[i], `${v}px`) : doc.style.removeProperty('--s' + 'trbl'[i])); measure(); }
  else if (m.hm === 'label') { backTo = m.back; label(); }
  else if (m.hm === 'veil') { waiting = true; onScroll(); stage?.e.wake(); if (def || scrollY > 4) { veil.style.setProperty('--veil', HERO); void fade(1, 180); } }
  else if (m.hm === 'arrive') {
    waiting = false; backTo = m.back; label(); doc.classList.add('in'); onScroll();
    if (def) $('h1', wrap).focus({ preventScroll: true });
    else if (sect(host.at())) { const t = $(host.at()); t.tabIndex = -1; t.focus({ preventScroll: true }); }
    else { stage?.shelf.hop(!still.matches && p < 0.05); stage?.e.wake(); $('h1', home).focus({ preventScroll: true }); if (m.all) menu(); }
  }
  else if (m.hm === 'go') { host.moved(m.box); if (!busy) { settle(); if (!def && sect(host.at())) toY($(host.at()).getBoundingClientRect().top + scrollY, true); } }
  else if (m.hm === 'rest') {
    // the way out shows the opening of this page again, whatever the visitor was looking at
    while (busy) await new Promise(r => setTimeout(r, 60));
    if (all.open) all.close(); host.moved(''); const far = !!def || scrollY > 4; waiting = true; onScroll(); stage?.e.wake();
    // one wash of the frame's own colour; the page goes back to its opening under it, and the picture comes up as the visitor steps back
    if (far) { veil.style.setProperty('--veil', HERO); await fade(1, 200); if (def) await leave(false); lenis?.resize(); scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true }); onScroll(); stage?.e.wake(); await frame(); await frame(); }
    onScroll(); doc.classList.remove('in'); host.tell({ hm: 'rested' }); if (far) void fade(0, 420);
  } else if (m.hm === 'end') { stage?.e.renderer.forceContextLoss(); }
});
addEventListener('pagehide', () => { try { sessionStorage.setItem('hudmeta-nonprofits', JSON.stringify({ h: host.at(), w: innerWidth, y: scrollY })); } catch { /* private window */ } });
requestAnimationFrame(() => setTimeout(start, 30));
// a new version of the page reloads it: keep the name and choices the visitor made
type Hot = { snapshot(f: () => unknown): void; ready?(f: (d: { name?: string; pick?: Record<string, Choice> }) => void): void }; const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot;
try { hot?.snapshot(() => ({ name, pick })); hot?.ready?.(d => { if (!d?.name && !d?.pick) return; name = d.name ?? ''; Object.assign(pick, d.pick); $<HTMLInputElement>('#n0').value = name; if (def) fill(wrap, def, choice(def)); }); } catch { /* not needed to use the page */ }
Object.assign(window, { __coin: { get stage() { return stage; }, get track() { return track; }, at, place, open, leave, get busy() { return busy; } } });
