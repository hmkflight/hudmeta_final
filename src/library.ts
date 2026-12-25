// The library. Three places a visitor can be: the page, the room, or inside one of the six sites.
//   page -> room   a chalk doorway opens (door)
//   room -> site   the camera walks into the frame (push), then the site arrives in its own way (arr)
//   site -> site   the next frame opens inside the view (hop)
// Every site is real HTML in its own scroll container. In the room the same HTML hangs in its frame, laid over the picture by a CSS matrix.
import gsap from 'gsap';
import type { World } from './world/World';
import { SITES, stillUrl, moreStills, rowStill } from './sites';
import type { Run } from './sites/types';
import { cleanPick, makeRow, type RowPick } from './row';

export interface LibraryDeps {
  world: () => World | null;
  still: boolean;
  capture: boolean;
  stopScroll: () => void;
  startScroll: () => void;
  goToStart: () => void;
  closeMenu: () => void;
  /** be at the section this address names, if it names one */
  land: (hash: string) => HTMLElement | null;
}
export interface Library {
  setDoor(v: number): void;
  open(index?: number, instant?: boolean): void;
  close(instant?: boolean, toStart?: boolean): void;
  focus(i: number): void;
  enter(i: number, instant?: boolean): void;
  leave(instant?: boolean): void;
  hop(step: number, instant?: boolean): void;
  pick(i: number): void;
  isOpen(): boolean;
  /** once a frame, before the world draws */
  tick(dt: number, time: number): void;
  fromHash(hash: string, instant: boolean): boolean;
  /** the nonprofit row fills the window: nothing behind it needs drawing */
  covers(): boolean;
  worldReady(): void;
  probe(o: { push?: number; arr?: number; hop?: number; y?: number; t?: number; ptr?: number[] }): void;
  state(): Record<string, unknown>;
  /** once a frame, after the room's camera has moved */
  hang(): void;
}

const ADDRESS = 'hudsonmyung63@gmail.com';
type Mode = 'closed' | 'room' | 'in' | 'site' | 'out' | 'hop';
/** the seventh frame holds the nonprofit row; the six before it are the sites drawn here */
const ROW = SITES.length;
const N = ROW + 1;

export function initLibrary(d: LibraryDeps): Library {
  const row = makeRow({
    at: (box) => { if (mode !== 'site' || index !== ROW || closing || resting) return; rowBox = box; pushHash('#nonprofits' + (box ? '/' + box : '')); },
    leave: () => { if (mode === 'site' && index === ROW) stepOut(); },
    start: (p) => { if (mode !== 'site' || index !== ROW) return; carry(p); close(false, true); },
    title: (t) => { rowTitle = t; retitle(); },
  });
  const DEFS = [...SITES, row.site];
  let rowBox = '', cameFrom: 'page' | 'library' = 'library', closing = false, walk = 0;
  /** the visitor is being taken to the row: the doorway is opening or its page is still loading, and nothing in the room takes a click */
  let held = false;
  let resting = false, wantAll = false, opener: HTMLElement | null = null;
  // motion can be turned off while the page is open, so this is asked each time and not once
  const less = window.matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => d.still || less.matches;
  const TITLE = document.title; let rowTitle = '';
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('.lib')!;
  const q = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const items = Array.from(el.querySelectorAll<HTMLElement>('.lib__item'));
  const heading = q('.lib__h'), pos = q('.lib__pos b'), said = q('.lib__said'), closeBtn = q('.lib__close'), note = q('.lib__note'), ui = q('.lib__ui');
  const steps = Array.from(el.querySelectorAll<HTMLButtonElement>('.lib__step'));
  const bar = q('.sbar'), barTo = q('.sbar__to'), barName = q('.sbar__name'), barPick = q<HTMLButtonElement>('.sbar__pick'), barSteps = Array.from(el.querySelectorAll<HTMLButtonElement>('.sbar__step'));
  const hit = q<HTMLButtonElement>('.lib__hit');
  const styleLine = document.querySelector<HTMLElement>('#style-line');
  const outside = Array.from(document.querySelectorAll<HTMLElement>('.hdr, main, .ftr, .skip'));

  /* ---------------------------------------------------------------- the six pages */

  const holder = q('.lib__sites');
  const flat = () => d.still || !d.world();
  const sites = DEFS.map((s, i) => {
    const art = document.createElement('article');
    art.className = `site s-${s.key}`;
    art.dataset.site = s.key;
    art.setAttribute('aria-label', `${s.name}${i === ROW ? ', eight website concepts' : ', a sample site'}`);
    art.hidden = true;
    art.inert = true;
    art.innerHTML = `<div class="site__still" aria-hidden="true"></div>${s.html}`;
    holder.appendChild(art);
    const run: Run = s.mount(art, d.still || root.classList.contains('no-gl'));
    const scroll = art.querySelector<HTMLElement>('[data-scroll]')!;
    const stops = Array.from(art.querySelectorAll<HTMLElement>('[data-stop]'));
    // keyboard focus on something in a part that is not on screen brings that part up
    art.addEventListener('focusin', (e) => {
      const t = e.target as HTMLElement;
      if (mode !== 'site' || !t.matches(':focus-visible')) return;
      const k = stops.findIndex((x) => x.contains(t));
      if (k >= 0 && !flat() && Math.abs(Number(stops[k].dataset.stop) - pOf(i)) > 0.05) goStop(i, k);
    });
    return { def: s, el: art, run, scroll, stops, y: 0, shown: false, css: '' };
  });
  const maxOf = (i: number) => Math.max(1, sites[i].scroll.scrollHeight - sites[i].scroll.clientHeight);
  const pOf = (i: number) => sites[i].scroll.scrollTop / maxOf(i);
  const goStop = (i: number, k: number) => {
    const s = sites[i], t = s.stops[Math.max(0, Math.min(s.stops.length - 1, k))];
    const top = flat() ? t.offsetTop : Number(t.dataset.stop) * maxOf(i);
    s.scroll.scrollTo({ top, behavior: d.still || d.capture ? 'auto' : 'smooth' });
  };

  /* ---------------------------------------------------------------- state */

  let mode: Mode = 'closed';
  let index = 0, picked = -1, prevHash = '';
  let concept: RowPick | null = null;
  const door = { v: 0 }, push = { v: 0 }, arr = { v: 1 }, hop = { v: 0 }, veil = { v: 1 };
  let next = -1;                       // the site a hop is opening
  let tl: gsap.core.Animation | null = null, doorT: gsap.core.Animation | null = null;
  let warmTimer = 0;
  const forced: { t?: number; ptr?: number[] } = {};
  const ptr = [0, 0], ptrGoal = [0, 0];
  window.addEventListener('pointermove', (e) => { ptrGoal[0] = (e.clientX / innerWidth) * 2 - 1; ptrGoal[1] = 1 - (e.clientY / innerHeight) * 2; }, { passive: true });

  const isOpen = () => mode !== 'closed';
  /* The address. Going into the row adds an entry, so Back leads out of it; leaving by a button goes back over the entries that were
     added, so Back never leads into it again. How many there are is written in each entry itself. While the page follows the
     address (quiet) nothing is written at all. */
  let quiet = false, late = false, undo: { to: string; at: number } | null = null;
  const url = (h: string) => h || location.pathname + location.search;
  const depth = () => { const n = (history.state as { hm?: unknown } | null)?.hm; return typeof n === 'number' ? n : 0; };
  const pushHash = (h: string, fresh = false) => { if (quiet) return; try { if (location.hash !== h) history.pushState({ hm: fresh ? 0 : depth() + 1, rm: roomAt }, '', url(h)); } catch { /* a sandboxed frame may refuse */ } };
  const setHash = (h: string) => { if (quiet) return; try { history.replaceState(history.state, '', url(h)); } catch { /* same */ } };
  /** the entry the room itself stands on, so a site or the row can be left for the room and not for the page */
  let roomAt = 0;
  const goHome = (to: string, level = 0) => {
    if (quiet) return;
    const n = depth() - level;
    if (n > 0) { undo = { to, at: performance.now() }; history.go(-n); } else if (location.hash !== to) setHash(to);
  };
  const hush = <T>(f: () => T): T => { const was = quiet; quiet = true; try { return f(); } finally { quiet = was; } };
  /** a move has ended: if the address changed on the way, catch up with it */
  const settled = () => { if (late) { late = false; window.setTimeout(follow); } };
  const warm = (i: number, wait: number) => {
    window.clearTimeout(warmTimer);
    const go = () => { const w = d.world(); if (w && isOpen()) void w.stage.warm(i); };
    if (wait) warmTimer = window.setTimeout(go, wait); else go();
  };

  // the room's words arrive only once the doorway has nearly passed, and leave before it closes
  const setDoor = (v: number) => {
    door.v = v;
    const w = d.world();
    if (w) w.portal = v;
    const t = Math.min(1, Math.max(0, (v - 0.82) / 0.16));
    el.style.opacity = w ? String(t * t * (3 - 2 * t)) : '1';
  };

  /** which layer takes focus and clicks, and what assistive technology can reach */
  const arrange = () => {
    const inSite = mode === 'site', idle = mode === 'room' && !held && !closing;
    ui.inert = !idle;
    hit.hidden = !idle;
    const shown = inSite || mode === 'hop' || (mode === 'in' && push.v >= 1);
    bar.hidden = !shown || index === ROW;
    el.classList.toggle('in-site', mode !== 'room' && mode !== 'closed');
    el.classList.toggle('at-site', shown);
    // the drawn pointer belongs to the page and the room; from the click on a frame onward the visitor has a plain one
    root.classList.toggle('site-open', mode !== 'room' && mode !== 'closed');
    sites.forEach((s, i) => { s.el.inert = !(inSite && i === index); s.el.setAttribute('aria-hidden', String(!(inSite && i === index))); });
    barName.textContent = DEFS[mode === 'hop' && next >= 0 ? next : index].name;
    barSteps[0].setAttribute('aria-disabled', String(index === 0));
    barSteps[1].setAttribute('aria-disabled', String(index >= ROW - 1));
    applyPick();
    retitle();
  };
  /** the window's title and the dialog's name say where the visitor is */
  const retitle = () => {
    const there = index === ROW && !closing && (mode === 'site' || mode === 'in' || held);
    document.title = there ? rowTitle || 'Nonprofit website concepts by Hudmeta' : TITLE;
    if (there) { el.removeAttribute('aria-labelledby'); el.setAttribute('aria-label', 'Nonprofit website concepts'); }
    else { el.removeAttribute('aria-label'); el.setAttribute('aria-labelledby', heading.id); }
  };

  const focus = (i: number, jump = false) => {
    // keyboard focus travels with the frame: from one Enter button to the next
    const a = document.activeElement;
    const had = a instanceof HTMLElement && a.closest('.lib__item') ? (a.classList.contains('lib__pick') ? '.lib__pick' : '.lib__enter') : '';
    index = Math.max(0, Math.min(N - 1, i));
    items.forEach((it, k) => it.classList.toggle('is-focus', k === index));
    pos.textContent = String(index + 1);
    said.textContent = `${DEFS[index].name}, ${index + 1} of ${N}`;
    // aria-disabled, not disabled: a button that disables itself under the keyboard would drop focus on the page
    steps[0].setAttribute('aria-disabled', String(index === 0));
    steps[1].setAttribute('aria-disabled', String(index === N - 1));
    hit.setAttribute('aria-label', `Enter ${DEFS[index].name}`);
    if (had) items[index].querySelector<HTMLElement>(had)?.focus({ preventScroll: true });
    d.world()?.room.focus(index, jump);
    if (isOpen()) warm(index, jump || d.capture ? 0 : 220);
    window.clearTimeout(rowTimer);
    // the row's own page is fetched for a visitor who stops one frame before it, or in front of it, so its words are up like the others'
    if (index >= ROW - 1 && isOpen() && d.world()) rowTimer = window.setTimeout(() => { if (index >= ROW - 1 && mode === 'room' && !closing) { row.label('Library'); row.load(); } }, index === ROW ? 260 : 800);
  };
  let rowTimer = 0;

  /** on a tall window the words have a height of their own, and the frame stands in what they leave */
  const makeRoom = () => {
    const w = d.world(), name = items[index].querySelector<HTMLElement>('.lib__name');
    if (!w || !isOpen() || !name || innerWidth / innerHeight >= 1.2) return;
    const H = w.size[1] || innerHeight, top = ui.getBoundingClientRect().bottom - parseFloat(getComputedStyle(ui).paddingBottom);
    // measured on all seven and the tallest used, so the frame does not move from one to the next
    const words = Math.max(...items.map((it) => {
      const was = it.style.cssText, on = it.classList.contains('is-focus');
      if (!on) it.style.cssText = 'display:flex;flex-direction:column;visibility:hidden;position:absolute;left:0;right:0';
      const kids = ([...it.children] as HTMLElement[]).filter((k) => k.offsetHeight), first = kids[0], last = kids[kids.length - 1];
      const h = first ? last.offsetTop + last.offsetHeight - first.offsetTop : 0;
      it.style.cssText = was;
      return h;
    }));
    const foot = q('.lib__foot').offsetHeight, pad = parseFloat(getComputedStyle(items[index]).paddingBottom);
    w.room.between = [q('.lib__bar').offsetHeight / H, (top - foot - pad - words) / H];
  };

  const applyPick = () => {
    items.forEach((it, k) => {
      const b = it.querySelector<HTMLButtonElement>('.lib__pick');
      if (!b) return;
      b.setAttribute('aria-pressed', String(k === picked));
      b.querySelector('span')!.textContent = k === picked ? 'Picked' : 'Pick this style';
    });
    const here = picked === index;
    barPick.setAttribute('aria-pressed', String(here));
    barPick.setAttribute('aria-label', `Pick ${DEFS[index].name}`);
    barPick.querySelector('span')!.textContent = here ? 'Picked' : 'Pick this style';
    const name = picked >= 0 ? SITES[picked].name : '';
    const np = concept;
    note.hidden = !name;
    el.classList.toggle('has-pick', !!name);
    bar.classList.toggle('is-picked', here);
    note.querySelector('b')!.textContent = name;
    if (styleLine) {
      styleLine.hidden = !name && !np;
      styleLine.querySelector('.label')!.textContent = np && !np.title ? 'For' : np ? 'Concept' : 'Style';
      styleLine.querySelector('b')!.textContent = np ? np.title || np.org : name;
      styleLine.querySelector('.style-line__for')!.textContent = np && np.title && np.org ? `For ${np.org}` : '';
    }
    // the email is still the only action: the pick rides along in its subject and first line
    const subject = np ? `A website for ${np.org || 'our nonprofit'}${np.title ? ` (${np.title})` : ''}` : name ? `A new website (${name} style)` : 'A new website';
    const first = np && np.title && np.org ? `We are ${np.org}. We are interested in a website based on ${np.title}.`
      : np && np.title ? `We are interested in a website based on ${np.title}.`
        : np ? `We are ${np.org}, and we are interested in a website. We have not picked a concept yet.`
          : name ? `I would like a website in the ${name} style.` : 'I would like a website.';
    const body = `Hi Hudson,\n\n${first}\n${np?.kind ? `Kind of cause: ${np.kind}\n` : ''}${np?.colors ? `Colors: ${np.colors}\n` : ''}\nWhat we do:\nWhat people should be able to do on the site:\nOur current website, if there is one:\n${np ? 'Our donation service, if there is one:\n' : ''}\nThank you,\n`;
    const href = `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]').forEach((a) => a.setAttribute('href', href));
  };
  const keep = (p: RowPick | null) => { concept = p; try { p ? sessionStorage.setItem('hudmeta-pick', JSON.stringify(p)) : sessionStorage.removeItem('hudmeta-pick'); } catch { /* no storage here */ } };
  const pick = (i: number) => { picked = picked === i ? -1 : i; keep(null); applyPick(); };
  /** what a visitor chose in the nonprofit row rides along in the email, in place of a style; it is kept until something else is chosen */
  const carry = (p: RowPick | null) => { if (p) { keep(p); picked = -1; } applyPick(); };

  /* ---------------------------------------------------------------- page <-> room */

  const loadStills = (only?: number) => {
    const portrait = innerWidth / innerHeight < 1.2;
    sites.forEach((s, n) => {
      if (only !== undefined && n !== only) return;
      const url = s.def.key === 'nonprofits' ? rowStill(innerWidth / innerHeight) : stillUrl(s.def.key, portrait);
      if (!url || s.el.dataset.still) return;
      s.el.dataset.still = '1';
      s.el.style.setProperty('--still', `url("${url}")`);
      items[sites.indexOf(s)].style.setProperty('--still', `url("${url}")`);
      if (!d.world()) moreStills(s.def.key, portrait).forEach((u, n) => s.el.style.setProperty(`--still${n + 1}`, `url("${u}")`));
      const img = new Image();
      img.crossOrigin = 'anonymous';   // a frame without an origin of its own may only draw pictures it was given this way
      img.src = url;
      img.decode().then(() => { const i = sites.indexOf(s); const go = () => { const w = d.world(); if (w) w.room.setStill(i, img); else if (isOpen()) window.setTimeout(go, 400); }; go(); }).catch(() => { /* the frame shows its own colour instead */ });
    });
  };

  const open = (i = index, instant = false) => {
    if (isOpen()) { if (mode === 'room') focus(i); return; }
    mode = 'room';
    d.closeMenu();
    d.stopScroll();
    // nothing of the room may show before the doorway does
    if (!instant && !calm() && d.world()) { door.v = 0; setDoor(0); }
    el.hidden = false;
    root.classList.add('lib-open');
    outside.forEach((o) => o.setAttribute('inert', ''));
    push.v = 0; hop.v = 0; arr.v = 1;
    // on the way straight to the row, only its own picture is needed
    loadStills(cameFrom === 'page' && i === ROW ? ROW : undefined);
    arrange();
    focus(i, true);
    if (!/^#(library|nonprofits)/.test(location.hash)) prevHash = location.hash;
    if (quiet) { /* the address is already right, and fromHash knows where the room stands */ } else if (cameFrom === 'library') { roomAt = depth() + 1; pushHash('#library'); roomAt = depth(); } else pushHash('#nonprofits');
    tl?.kill(); doorT?.kill();
    makeRoom();
    if (instant || calm() || !d.world()) setDoor(1);
    else doorT = gsap.to(door, { v: 1, duration: cameFrom === 'page' ? 1.55 : 1.9, ease: 'power2.inOut', onUpdate: () => setDoor(door.v) });
    // the heading is the dialog's name; where it has no box (narrow screens) the way out takes focus instead
    if (held) { el.focus({ preventScroll: true }); said.textContent = 'Opening the nonprofit concepts'; }
    else if (heading.getClientRects().length) heading.focus({ preventScroll: true }); else closeBtn.focus({ preventScroll: true });
  };

  const close = (instant = false, toStart = false, land: HTMLElement | null = null) => {
    if (!isOpen() || closing) return;
    closing = true; walk++;
    const turning = mode === 'in';
    canvas(true);
    // from further down the row, or inside a box, its page clears to the colour of the picture that waits in the frame
    if (index === ROW && mode === 'site') row.veil();
    const done = () => {
      el.classList.remove('is-passing', 'is-late', 'is-back');
      closing = held = resting = wantAll = false; cameFrom = 'library'; rowBox = rowTitle = '';
      row.end();
      mode = 'closed';
      push.v = 0; hop.v = 0; next = -1;
      const w = d.world();
      if (w) { w.push = 0; w.hop = 0; w.site = null; w.stage.park(); }
      sites.forEach((s) => { s.el.hidden = true; s.shown = false; s.scroll.scrollTop = 0; s.y = 0; });
      arrange();
      el.hidden = true;
      root.classList.remove('lib-open', 'site-open', 'lib-leaving');
      outside.forEach((o) => o.removeAttribute('inert'));
      d.startScroll();
      const tabs = [opener, document.querySelector<HTMLElement>(index === ROW ? '.nav__np' : '.nav__lib'), document.querySelector<HTMLElement>('.menu-btn')];
      const back = land ?? (toStart ? document.querySelector<HTMLElement>('#h8') : tabs.find((t) => t && t.getClientRects().length && getComputedStyle(t).visibility !== 'hidden'));
      opener = null;
      if (toStart) back?.setAttribute('tabindex', '-1');
      back?.focus({ preventScroll: true });
      settled();
    };
    // leaving for the email: the page is moved to its last beat behind the room, so the doorway closes onto it
    if (toStart) d.goToStart();
    if (!toStart) goHome(prevHash); else pushHash('#start', true);
    tl?.kill(); doorT?.kill();
    arrange();
    if (instant || calm() || !d.world()) { setDoor(0); done(); return; }
    doorT = gsap.to(door, { v: 0, duration: Math.max(0.5, 1.3 * door.v), ease: turning ? 'power1.out' : 'power2.inOut', onUpdate: () => { setDoor(door.v); if (door.v < 0.05) root.classList.add('lib-leaving'); }, onComplete: done });
  };

  /** the page's own canvas rests while the row covers it */
  const canvas = (on: boolean) => { const c = document.querySelector<HTMLElement>('#world'); if (c) c.style.visibility = on ? '' : 'hidden'; };
  const covers = () => mode === 'site' && index === ROW && !closing && push.v >= 1 && row.ready();

  /** straight to the nonprofit row from the page: through the doorway and on into its frame, in one movement */
  const toRow = () => {
    if (isOpen()) { if (mode === 'room') enter(ROW); return; }
    cameFrom = 'page'; rowBox = '';
    if (flat() || calm()) { open(ROW); enter(ROW); return; }
    // the room is only passed through: its words and buttons stay away
    held = true;
    el.classList.add('is-passing');
    open(ROW);
    row.label('Hudmeta');
    row.to('');
    const my = ++walk;
    tl = gsap.delayedCall(1.2, () => walkIn(my, 350));
  };
  /** wait a moment for the row's page, then walk into the frame. If it is slow, its picture is what the visitor walks into. */
  const walkIn = (my: number, wait: number) => {
    void row.whenReady(wait).then(() => {
      if (walk !== my || mode !== 'room' || index !== ROW || closing) return;
      held = false; mode = 'in';
      row.label(cameFrom === 'page' ? 'Hudmeta' : 'Library');
      arrange();
      tl = gsap.timeline({ onComplete: arrived }).fromTo(push, { v: 0 }, { v: 1, duration: 1.3, ease: 'sine.inOut' });
    });
  };
  /** the visitor changed their mind while the row was still loading */
  const letGo = () => { walk++; tl?.kill(); held = wantAll = false; rowBox = ''; el.classList.remove('is-passing'); arrange(); items[ROW].querySelector<HTMLElement>('.lib__enter')?.focus({ preventScroll: true }); said.textContent = `Library, Nonprofits, ${N} of ${N}`; };
  /** out of the row the way the visitor came: back to the page, or back to the room */
  const stepOut = (instant = false) => { if (cameFrom === 'page') close(instant); else leave(instant); };

  /* ---------------------------------------------------------------- room <-> site */

  const arrived = () => {
    mode = 'site'; held = false;
    doorT?.kill(); setDoor(1);
    el.classList.remove('is-passing');
    push.v = 1; arr.v = 1; hop.v = 0;
    arrange();
    const s = sites[index];
    s.el.hidden = false;   // nothing hidden can take focus
    s.el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
    said.textContent = `${s.def.name}, a sample site`;
    if (index === ROW) {
      d.world()?.stage.park();
      // the last step of the walk leaves the page a hair smaller than the window, and nothing is drawn after this to finish it
      place(ROW, '', 1); shade(0);
      said.textContent = row.ready() ? 'Nonprofits, eight website concepts' : 'Still loading the nonprofit concepts';
      const my = walk, all = wantAll; wantAll = false;
      const here = () => mode === 'site' && index === ROW && !closing && walk === my;
      // slow, or not coming at all: its picture stays up, with a bar to leave by and a plain link to the page itself
      barTo.textContent = cameFrom === 'page' ? 'page' : 'library';
      q('.sbar__back').setAttribute('aria-label', `Back to the ${barTo.textContent}`);
      const slow = window.setTimeout(() => { if (here() && !row.ready()) { el.classList.add('is-late'); bar.hidden = false; barName.textContent = 'Loading the concepts'; window.setTimeout(() => { if (here() && !row.ready()) barName.textContent = said.textContent = 'The concepts are not loading here'; }, 9000); } }, 600);
      void row.whenReady(120000).then(() => {
        window.clearTimeout(slow);
        if (!here() || !row.ready()) return;
        el.classList.remove('is-late'); bar.hidden = true;
        said.textContent = 'Nonprofits, eight website concepts';
        canvas(flat());
        row.arrive(cameFrom === 'page' ? 'Hudmeta' : 'Library', all);
      });
      settled();
      return;
    }
    if (!flat()) window.setTimeout(() => { if (mode === 'site') warm(Math.min(N - 1, index + 1), 0); }, 2200);
    settled();
  };

  const enter = (i: number, instant = false) => {
    if (mode !== 'room' || closing || (held && !instant)) return;
    if (i !== index) focus(i, true);
    if (index === ROW) { row.to(rowBox); pushHash('#nonprofits' + (rowBox ? '/' + rowBox : '')); } else pushHash('#library/' + DEFS[index].key);
    sites[index].scroll.scrollTop = 0; sites[index].y = 0;
    tl?.kill();
    if (instant || calm() || !d.world()) { walk++; arrived(); return; }
    // a click while the doorway is still opening: it finishes quickly under the first steps
    if (door.v < 1) { doorT?.kill(); doorT = gsap.to(door, { v: 1, duration: 0.45, ease: 'power1.out', onUpdate: () => setDoor(door.v) }); }
    if (index === ROW) {
      held = true;
      arrange();
      el.focus({ preventScroll: true });
      said.textContent = 'Opening the nonprofit concepts';
      walkIn(++walk, 300);
      return;
    }
    mode = 'in';
    arrange();
    arr.v = -1;
    tl = gsap.timeline({ onComplete: arrived })
      .fromTo(push, { v: 0 }, { v: 1, duration: 1.7, ease: 'power2.inOut' }, 0)
      .to(arr, { v: 0, duration: 0.9, ease: 'power1.in' }, 0.6)
      .to(arr, { v: 1, duration: DEFS[index].arrive, ease: 'none' }, 1.5)
      .call(() => { bar.hidden = false; el.classList.add('at-site'); }, undefined, 1.75);
  };

  /** standing in front of the frame again */
  const backInRoom = () => {
    const s = sites[index];
    mode = 'room'; push.v = 0; arr.v = 1; veil.v = 1; resting = false; el.classList.remove('is-passing', 'is-back');
    s.scroll.scrollTop = 0; s.scroll.style.scrollSnapType = '';
    loadStills();
    arrange();
    items[index].querySelector<HTMLElement>('.lib__enter')?.focus({ preventScroll: true });
    said.textContent = `Library, ${s.def.name}, ${index + 1} of ${N}`;
    settled();
  };
  /** Escape or Back on the way in: turn round where you are */
  const turnBack = () => {
    if (mode !== 'in' || closing) return;
    if (index === ROW && cameFrom === 'page') { close(); return; }
    goHome('#library', roomAt);
    walk++; tl?.kill(); rowBox = ''; wantAll = false;
    const t = Math.max(0.4, 1.45 * push.v);
    mode = 'out'; arrange();
    tl = gsap.timeline({ onComplete: backInRoom }).to(push, { v: 0, duration: t, ease: 'power2.out' }, 0).to(arr, { v: arr.v < 0 ? -1 : 1, duration: t, ease: 'none' }, 0);
  };

  const leave = (instant = false) => {
    if (mode !== 'site' || closing) return;
    if (index === ROW) { leaveRow(instant); return; }
    goHome('#library', roomAt);
    const s = sites[index];
    tl?.kill();
    if (instant || calm() || !d.world()) { backInRoom(); return; }
    mode = 'out';
    arrange();
    // the frame has to show the top of the site again. From further down, the words clear first, the page returns to its top unseen, and the words come back in the frame
    s.scroll.style.scrollSnapType = 'none';
    const far = s.scroll.scrollTop > 8;
    veil.v = 1;
    tl = gsap.timeline({ onComplete: backInRoom })
      .fromTo(push, { v: 1 }, { v: 0, duration: 1.45, ease: 'power2.inOut' }, 0.1);
    if (far) (tl as gsap.core.Timeline)
      .to(veil, { v: 0, duration: 0.26, ease: 'power1.out' }, 0)
      .call(() => { s.scroll.scrollTop = 0; s.y = 0; }, undefined, 0.28)
      .to(veil, { v: 1, duration: 0.4, ease: 'power1.in' }, 0.62);
  };

  const leaveRow = (instant: boolean) => {
    if (resting && !instant) return;
    goHome('#library', roomAt);
    rowBox = ''; cameFrom = 'library';
    const my = ++walk;
    tl?.kill();
    canvas(true);
    if (instant || flat()) { void row.rest(0); backInRoom(); return; }
    resting = true;
    el.focus({ preventScroll: true });
    void row.rest(1500).then(() => {
      if (walk !== my || mode !== 'site') return;
      if (calm()) { backInRoom(); return; }
      mode = 'out'; arrange();
      tl = gsap.timeline({ onComplete: backInRoom }).fromTo(push, { v: 1 }, { v: 0, duration: 1.45, ease: 'power2.inOut' }, 0.05).call(() => { el.classList.add('is-back'); }, undefined, 1.15);
    });
  };

  const hopTo = (step: number, instant = false) => {
    const to = index + step;
    if (mode !== 'site' || to < 0 || to >= ROW) return;
    setHash('#library/' + DEFS[to].key);
    const land = () => {
      const w = d.world();
      const from = sites[index];
      from.el.hidden = true; from.shown = false; from.scroll.scrollTop = 0; from.y = 0; from.el.style.transform = ''; from.el.style.opacity = '';
      next = -1; hop.v = 0;
      w?.stage.release();
      focus(to, true);
    };
    sites[to].scroll.scrollTop = 0; sites[to].y = 0;
    tl?.kill();
    if (instant || calm() || !d.world()) { land(); arrived(); return; }
    mode = 'hop';
    next = to;
    d.world()!.stage.hold();
    warm(to, 0);
    arrange();
    arr.v = -1;
    tl = gsap.timeline({ onComplete: arrived })
      .fromTo(hop, { v: 0 }, { v: 1, duration: 1.7, ease: 'power1.inOut' }, 0)
      .to(arr, { v: 0, duration: 0.85, ease: 'power1.in' }, 0.85)
      .call(() => { mode = 'in'; push.v = 1; land(); arrange(); }, undefined, 1.7)
      .to(arr, { v: 1, duration: DEFS[to].arrive, ease: 'none' }, 1.7);
  };

  /** size of the opening, in screens: it arrives small, holds a moment, then the visitor walks into it */
  const growOf = (v: number) => {
    const G = 0.2;
    if (v < 0.2) { const u = 1 - v / 0.2; return G * (1 - u * u * u); }
    const u = (v - 0.2) / 0.8;
    return G * Math.pow(1 / G, u * u * (3 - 2 * u));
  };

  /* ---------------------------------------------------------------- once a frame */

  const place = (i: number, css: string, op: number) => {
    const s = sites[i];
    if (s.el.hidden) s.el.hidden = false;
    if (s.css !== css) { s.css = css; s.el.style.transform = css; }
    const o = op > 0.995 ? '' : op.toFixed(3);
    if (s.el.style.opacity !== o) s.el.style.opacity = o;
  };
  const drop = (i: number) => { const s = sites[i]; if (!s.el.hidden) { s.el.hidden = true; s.shown = false; } };

  const tick = (dt: number, time: number) => {
    if (mode === 'closed') return;
    const w = d.world();
    const vw = innerWidth, W = w ? w.size[0] : innerWidth, H = w ? w.size[1] : innerHeight;
    const k = 1 - Math.exp(-dt / 0.35);
    if (forced.ptr) { ptr[0] = forced.ptr[0]; ptr[1] = forced.ptr[1]; } else { ptr[0] += (ptrGoal[0] - ptr[0]) * k; ptr[1] += (ptrGoal[1] - ptr[1]) * k; }
    const live = mode === 'hop' ? next : index;
    const t = forced.t ?? (d.still || d.capture ? 4 : time);
    const inside = mode === 'room' ? 0 : mode === 'hop' ? hop.v : Math.max(0, Math.min(1, (push.v - 0.6) / 0.4));

    const run = (i: number, a: number, ins: number) => {
      const s = sites[i];
      // a page has to be laid out before its script can measure it
      if (s.el.hidden) s.el.hidden = false;
      const y = s.scroll.scrollTop, max = maxOf(i);
      s.y = d.still || d.capture || Math.abs(y - s.y) < 0.2 ? y : s.y + (y - s.y) * (1 - Math.exp(-dt / 0.11));
      let p = s.y / max;
      if (flat()) {
        // held art: one still frame for whichever part owns the middle of the screen
        const mid = s.scroll.scrollTop + s.scroll.clientHeight * 0.5;
        p = 0;
        s.stops.forEach((x, n) => { if (x.offsetTop <= mid) { p = Number(x.dataset.stop); s.el.dataset.at = String(n); } });
      }
      const extra = s.run.update({ p, y: s.y, max, vh: s.scroll.clientHeight || innerHeight, vw, arr: a, dt, t, ptr, inside: ins, still: d.still });
      return { p, extra };
    };

    const r = run(live, arr.v, inside);
    if (w) {
      const L = DEFS[live].lean ?? 0.05;
      const m = d.still ? 0 : 1;
      w.push = push.v; w.hop = mode === 'hop' ? hop.v : 0; w.grow = growOf(hop.v);
      // the doorway already draws the page and the room; the frame keeps its still until the visitor is through it
      w.site = door.v < 0.98 || live === ROW ? null : { index: live, lean: [ptr[0] * L * m, ptr[1] * L * 0.6 * m], frame: { p: r.p, arr: arr.v, t, aspect: W / H, ptr, still: d.still, extra: r.extra } };
    }

    // where each page hangs
    if (mode === 'site') {
      // on the way out the row stays in its frame while the doorway closes: see hang()
      if (!(closing && index === ROW && w)) place(index, '', 1);
      sites.forEach((_s, i) => { if (i !== index) drop(i); });
    } else if (mode === 'hop') {
      const g = w!.grow, z = 1 + 0.35 * hop.v;
      place(index, `translate(${((1 - z) * W) / 2}px,${((1 - z) * H) / 2}px) scale(${z.toFixed(5)})`, Math.max(0, 1 - hop.v * 7));
      place(next, `translate(${((1 - g) * W) / 2}px,${((1 - g) * H) / 2}px) scale(${g.toFixed(5)})`, 1);
      sites[next].el.style.zIndex = '2'; sites[index].el.style.zIndex = '1';
    } else if (w) {
      // drawn after the camera has moved: see hang()
    } else sites.forEach((_s, i) => drop(i));
  };

  // the frame's lip shades the row's page as it shades the six painted pictures, until the visitor is through it
  let lip = '';
  const shade = (v: number) => { const t = v.toFixed(2); if (t !== lip) { lip = t; sites[ROW].el.style.setProperty('--lip', t); } };

  /** in the room, and on the way in and out: each page is laid over its picture with the camera's own matrix */
  const hang = () => {
    const w = d.world();
    if (!w || mode === 'closed' || mode === 'hop') return;
    const W = w.size[0], H = w.size[1];
    shade(mode === 'site' && !closing ? 0 : 1 - Math.min(1, Math.max(0, (push.v - 0.6) / 0.4)));
    if (mode === 'site') { if (closing && index === ROW) place(ROW, w.room.matrix(ROW, W, H), 1); return; }
    sites.forEach((s, i) => {
      const f = w.room.focusOf(i);
      const near = Math.abs(i - index) <= 1;
      if (!near && f < 0.02) { drop(i); return; }
      if (!s.shown && i !== index) { s.shown = true; s.el.hidden = false; s.run.update({ p: 0, y: 0, max: 1, vh: H, vw: W, arr: 1, dt: 0.016, t: 4, ptr: [0, 0], inside: 0, still: d.still }); }
      place(i, w.room.matrix(i, W, H), Math.max(0.16, f) * (mode === 'out' && i === index ? veil.v : 1));
    });
    // the frame itself is a button
    if (!hit.hidden) {
      const b = sites[index].el.getBoundingClientRect();
      hit.style.transform = `translate(${b.left.toFixed(1)}px,${b.top.toFixed(1)}px)`;
      hit.style.width = b.width.toFixed(1) + 'px'; hit.style.height = b.height.toFixed(1) + 'px';
    }
  };

  /* ---------------------------------------------------------------- input */

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const link = t.closest?.<HTMLAnchorElement>('a[href="#library"], a[data-row]');
    if (link) {
      // a new tab was asked for: the nonprofit concepts have an address of their own
      if (link.dataset.row !== undefined && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
      e.preventDefault();
      if (isOpen()) return;
      opener = link;
      if (link.dataset.row === undefined) { cameFrom = 'library'; open(index === ROW ? 0 : index); } else { d.closeMenu(); toRow(); }
      return;
    }
    if (!isOpen()) return;
    const go = t.closest<HTMLElement>('[data-go]');
    if (go && mode === 'site') { e.preventDefault(); goStop(index, Number(go.dataset.go)); return; }
    if (t.closest('.site a')) { e.preventDefault(); return; }
    if (t.closest('.sbar__own')) return;
    if (t.closest('.lib__close')) close();
    else if (t.closest('.lib__go')) { e.preventDefault(); close(false, true); }
    else if (t.closest('.sbar__back')) { if (index === ROW) stepOut(); else leave(); }
    else if (t.closest('.sbar__pick')) pick(index);
    else if (t.closest('.sbar__step')) { const b = t.closest('.sbar__step') as HTMLElement; if (b.getAttribute('aria-disabled') !== 'true') hopTo(Number(b.dataset.step)); }
    else if (t.closest('.lib__step')) { const b = t.closest('.lib__step') as HTMLElement; if (b.getAttribute('aria-disabled') !== 'true') focus(index + Number(b.dataset.step)); }
    else if (t.closest('.lib__all')) { wantAll = true; enter(ROW); }
    else if (t.closest('.lib__pick')) pick(items.indexOf(t.closest('.lib__item') as HTMLElement));
    else if (t.closest('.lib__enter')) enter(items.indexOf(t.closest('.lib__item') as HTMLElement));
    else if (t.closest('.lib__hit')) enter(index);
  });
  window.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); if (closing) return; if (mode === 'room') { if (held && cameFrom === 'library') { goHome('#library', roomAt); letGo(); } else close(); } else if (mode === 'in') turnBack(); else if (index === ROW) stepOut(); else leave(); return; }
    if (mode === 'site' && index === ROW) return;
    if (mode === 'site') {
      // the scrolling keys move the site wherever focus happens to be: on its heading, its navigation or the bar above it
      const t = e.target as HTMLElement, h = sites[index].scroll.clientHeight, max = maxOf(index), y = sites[index].scroll.scrollTop;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || t.matches?.('input, [role=slider]') || (e.key === ' ' && t.matches?.('a, button'))) return;
      const to = ({ PageDown: y + h * 0.85, PageUp: y - h * 0.85, ' ': y + (e.shiftKey ? -h : h) * 0.85, ArrowDown: y + h * 0.14, ArrowUp: y - h * 0.14, Home: 0, End: max } as Record<string, number>)[e.key];
      if (to === undefined) return;
      e.preventDefault();
      sites[index].scroll.scrollTo({ top: Math.max(0, Math.min(max, to)), behavior: e.repeat || d.still ? 'auto' : 'smooth' });
      return;
    }
    if (mode !== 'room' || held || closing || (e.target as HTMLElement).matches?.('input')) return;
    if (e.key === 'ArrowRight') focus(index + 1);
    else if (e.key === 'ArrowLeft') focus(index - 1);
  });
  window.addEventListener('resize', () => { window.setTimeout(makeRoom, 60); });
  void document.fonts.ready.then(makeRoom);
  // the row's files are fetched when somebody reaches for it, not before: most visitors never will
  for (const ev of ['pointerover', 'focusin', 'touchstart'] as const) document.addEventListener(ev, (e) => { if ((e.target as Element).closest?.('a[data-row]')) row.hint(); }, { passive: true });
  // a wheel turned over a site's fixed navigation or the bar still scrolls the site
  el.addEventListener('wheel', (e) => {
    if (mode !== 'site' || index === ROW || e.ctrlKey || (e.target as HTMLElement).closest('[data-scroll], input')) return;
    sites[index].scroll.scrollTop += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
  }, { passive: true });
  // swipe along the row on a phone
  let sx = 0, sy = 0;
  el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (mode !== 'room' || held || closing) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) focus(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  const ROW_AT = /^#(?:nonprofits|library\/nonprofits)(?:\/([a-z]+))?\/?$/i;
  /** #library opens the room, #library/kiln opens that site, #nonprofits/table opens that box. Nothing is written: the address is already right. */
  const fromHash = (hash: string, instant: boolean): boolean => hush(() => {
    const rm = (history.state as { rm?: unknown } | null)?.rm;
    roomAt = typeof rm === 'number' ? Math.min(rm, depth()) : depth();
    const np = ROW_AT.exec(hash);
    if (np) {
      const box = (np[1] ?? '').toLowerCase();
      if (mode === 'site' && index === ROW) { rowBox = box; row.to(box); return true; }
      if (mode === 'closed') {
        prevHash = '';
        if (!instant && !box) { toRow(); return true; }   // Forward, or typed: in through the doorway like anybody else
        cameFrom = 'page'; el.classList.add('is-passing'); open(ROW, true);
      }
      if (mode === 'site') leave(true);
      if (mode === 'room') { rowBox = box; focus(ROW, true); enter(ROW, true); }
      return true;
    }
    const m = /^#library(?:\/([a-z]+))?\/?$/i.exec(hash);
    if (!m) return false;
    const i = SITES.findIndex((s) => s.key === m[1]?.toLowerCase());
    if (i < 0) {
      if (mode === 'closed') { cameFrom = 'library'; open(index, instant); } else if (mode === 'site') { cameFrom = 'library'; leave(instant); } else if (held) letGo();
      return true;
    }
    if (mode === 'closed') { cameFrom = 'library'; open(i, true); }
    if (mode === 'site' && i !== index) leave(true);
    if (mode === 'room') { focus(i, true); enter(i, true); }
    return true;
  });
  /** the address moved (Back, Forward, or typed) */
  const follow = () => {
    const h = location.hash;
    if (closing || resting || mode === 'out' || mode === 'hop') { late = true; return; }
    if (mode === 'in' && /^#(library\/|nonprofits)/i.test(h)) { late = true; return; }
    hush(() => {
      if (mode === 'in' && h === '#library') { cameFrom = 'library'; turnBack(); return; }
      if (mode !== 'in' && fromHash(h, false)) return;
      // a section's address: the page is taken there, unless this is only the way back to where the visitor was
      const to = isOpen() && h === prevHash ? null : d.land(h);
      if (isOpen()) { prevHash = h; close(false, false, to); }
    });
  };
  window.addEventListener('popstate', () => {
    const u = undo; undo = null;
    if (u && performance.now() - u.at < 1500) { if (location.hash !== u.to) setHash(u.to); return; }
    follow();
  });
  // what was chosen in the row, there or on the row's own address, is still chosen after a reload
  try { concept = cleanPick(JSON.parse(sessionStorage.getItem('hudmeta-pick') ?? 'null')); } catch { /* no storage here */ }

  applyPick();
  return {
    setDoor, open, close, focus, enter, leave, hop: hopTo, pick, isOpen, fromHash, covers,
    tick: (dt, time) => { tick(dt, time); },
    worldReady: () => { if (isOpen()) { makeRoom(); setDoor(1); d.world()?.room.focus(index, true); warm(index, 0); } },
    probe: (o) => {
      tl?.kill();
      if (o.t !== undefined) forced.t = o.t;
      if (o.ptr) forced.ptr = o.ptr;
      if (o.push !== undefined) { push.v = o.push; mode = o.push >= 1 ? 'site' : 'in'; if (o.push <= 0) mode = 'room'; arrange(); if (o.push > 0 && o.push < 1) bar.hidden = true; }
      if (o.arr !== undefined) { arr.v = o.arr; }
      if (o.hop !== undefined) { if (mode !== 'hop') { next = index + 1; mode = 'hop'; d.world()!.stage.hold(); void d.world()!.stage.warm(next); arrange(); } hop.v = o.hop; }
      if (o.y !== undefined) { const s = sites[index]; s.scroll.scrollTop = o.y * maxOf(index); s.y = s.scroll.scrollTop; }
    },
    state: () => ({ mode, index, push: push.v, arr: arr.v, y: sites[index].scroll.scrollTop, max: maxOf(index), ready: index === ROW ? row.ready() || mode === 'room' : d.world()?.stage.ready(mode === 'hop' ? next : index) ?? true, box: rowBox, closing, from: cameFrom }),
    hang,
  };
}
