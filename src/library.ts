// The library: opening and closing the doorway, moving along the row, picking a style, and carrying the pick into the email.
import gsap from 'gsap';
import type { World } from './world/World';

export interface LibraryDeps {
  world: () => World | null;
  still: boolean;
  stopScroll: () => void;
  startScroll: () => void;
  goToStart: () => void;
  closeMenu: () => void;
}

export interface Library { setDoor(v: number): void; open(index?: number, instant?: boolean): void; close(instant?: boolean, toStart?: boolean): void; focus(i: number): void; pick(i: number): void; isOpen(): boolean }

const ADDRESS = 'hudsonmyung63@gmail.com';

export function initLibrary(d: LibraryDeps): Library {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>('.lib')!;
  const items = Array.from(el.querySelectorAll<HTMLElement>('.lib__item'));
  const heading = el.querySelector<HTMLElement>('.lib__h')!;
  const pos = el.querySelector<HTMLElement>('.lib__pos b')!;
  const said = el.querySelector<HTMLElement>('.lib__said')!;
  const closeBtn = el.querySelector<HTMLElement>('.lib__close')!;
  const note = el.querySelector<HTMLElement>('.lib__note')!;
  const steps = Array.from(el.querySelectorAll<HTMLButtonElement>('.lib__step'));
  const styleLine = document.querySelector<HTMLElement>('#style-line');
  const outside = Array.from(document.querySelectorAll<HTMLElement>('.hdr, main, .ftr, .skip'));
  const door = { v: 0 };
  let isOpen = false, index = 0, picked = -1, prevHash = '';
  let tween: gsap.core.Tween | null = null;

  // the room's words arrive only once the doorway has nearly passed, and leave before it closes
  const setDoor = (v: number) => {
    door.v = v;
    const w = d.world();
    if (w) w.portal = v;
    const t = Math.min(1, Math.max(0, (v - 0.62) / 0.34));
    el.style.opacity = w ? String(t * t * (3 - 2 * t)) : '1';
  };

  const focus = (i: number, jump = false) => {
    // keyboard focus travels with the sample: from one Pick button to the next
    const had = document.activeElement instanceof HTMLElement && document.activeElement.closest('.lib__item') ? true : false;
    index = Math.max(0, Math.min(items.length - 1, i));
    items.forEach((it, k) => it.classList.toggle('is-focus', k === index));
    pos.textContent = String(index + 1);
    said.textContent = `${items[index].dataset.style}, ${index + 1} of ${items.length}`;
    // aria-disabled, not disabled: a button that disables itself under the keyboard would drop focus on the page
    steps[0].setAttribute('aria-disabled', String(index === 0));
    steps[1].setAttribute('aria-disabled', String(index === items.length - 1));
    if (had) items[index].querySelector<HTMLElement>('.lib__pick')?.focus({ preventScroll: true });
    d.world()?.room.focus(index, jump);
  };

  const applyPick = () => {
    items.forEach((it, k) => {
      const b = it.querySelector<HTMLButtonElement>('.lib__pick')!;
      b.setAttribute('aria-pressed', String(k === picked));
      b.querySelector('span')!.textContent = k === picked ? 'Picked' : 'Pick this style';
    });
    const name = picked >= 0 ? items[picked].dataset.style ?? '' : '';
    note.hidden = !name;
    el.classList.toggle('has-pick', !!name);
    note.querySelector('b')!.textContent = name;
    if (styleLine) { styleLine.hidden = !name; styleLine.querySelector('b')!.textContent = name; }
    // the email is still the only action: the pick rides along in its subject and first line
    const subject = name ? `A website for my business (${name} style)` : 'A website for my business';
    const body = name ? `Style: ${name}\n\nMy business:\nWhat I need:\n` : '';
    const href = `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
    document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]').forEach((a) => a.setAttribute('href', href));
  };

  const setHash = (h: string) => { try { history.replaceState(null, '', h || location.pathname + location.search); } catch { /* a sandboxed frame may refuse */ } };

  const open = (i = index, instant = false) => {
    if (isOpen) { focus(i); return; }
    isOpen = true;
    d.closeMenu();
    d.stopScroll();
    el.hidden = false;
    el.classList.remove('is-leaving');
    root.classList.add('lib-open');
    outside.forEach((o) => o.setAttribute('inert', ''));
    focus(i, true);
    if (location.hash !== '#library') { prevHash = location.hash; setHash('#library'); }
    tween?.kill();
    if (instant || d.still || !d.world()) setDoor(1);
    else tween = gsap.to(door, { v: 1, duration: 1.9, ease: 'power2.inOut', onUpdate: () => setDoor(door.v) });
    // the heading is the dialog's name; where it has no box (narrow screens) the way out takes focus instead
    if (heading.getClientRects().length) heading.focus({ preventScroll: true }); else closeBtn.focus({ preventScroll: true });
  };

  const close = (instant = false, toStart = false) => {
    if (!isOpen) return;
    isOpen = false;
    const done = () => {
      el.hidden = true;
      root.classList.remove('lib-open');
      outside.forEach((o) => o.removeAttribute('inert'));
      d.startScroll();
      const lib = document.querySelector<HTMLElement>('.nav__lib');
      const back = toStart ? document.querySelector<HTMLElement>('#h8') : (lib && lib.offsetParent ? lib : document.querySelector<HTMLElement>('.menu-btn'));
      if (toStart) back?.setAttribute('tabindex', '-1');
      back?.focus({ preventScroll: true });
    };
    // leaving for the email: the page is moved to its last beat behind the room, so the doorway closes onto it
    if (toStart) d.goToStart();
    setHash(toStart ? '#start' : (prevHash === '#library' ? '' : prevHash));
    tween?.kill();
    if (instant || d.still || !d.world()) { setDoor(0); done(); return; }
    el.classList.add('is-leaving');
    tween = gsap.to(door, { v: 0, duration: 1.3, ease: 'power2.inOut', onUpdate: () => setDoor(door.v), onComplete: done });
  };

  const pick = (i: number) => { picked = picked === i ? -1 : i; applyPick(); };

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const link = t.closest?.('a[href="#library"]');
    if (link) { e.preventDefault(); open(); return; }
    if (!isOpen) return;
    if (t.closest('.lib__close')) close();
    else if (t.closest('.lib__go')) { e.preventDefault(); close(false, true); }
    else if (t.closest('.lib__step')) { const b = t.closest('.lib__step') as HTMLElement; if (b.getAttribute('aria-disabled') !== 'true') focus(index + Number(b.dataset.step)); }
    else if (t.closest('.lib__pick')) pick(items.indexOf(t.closest('.lib__item') as HTMLElement));
  });
  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') focus(index + 1);
    else if (e.key === 'ArrowLeft') focus(index - 1);
  });
  // swipe along the row on a phone
  let sx = 0, sy = 0;
  el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) focus(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#library' && !isOpen) open();
    else if (location.hash !== '#library' && isOpen) close();
  });

  applyPick();
  return { setDoor, open, close, focus, pick, isOpen: () => isOpen };
}
