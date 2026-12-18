// Small interface pieces: rolling numerals, the phone menu, copy, and the pointer.

/** Turn "$1,500" into columns whose real text is the final digit. The digits it rolls past are CSS content, so copying still gives "$1,500". */
export function buildRoll(el: HTMLElement): HTMLElement[] {
  const text = el.dataset.roll ?? el.textContent ?? '';
  el.textContent = '';
  // Each digit is its own rolling column, and the digits it rolls past are generated content. Assistive technology
  // gets none of that: the element is named with the whole number and its insides are taken out of the tree.
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', text);
  const strips: HTMLElement[] = [];
  let n = 0;
  for (const ch of text) {
    if (/\d/.test(ch)) {
      const col = document.createElement('span');
      col.className = 'roll__c';
      const strip = document.createElement('span');
      strip.className = 'roll__s';
      const count = 3 + (n % 3);
      const pre: string[] = [];
      for (let i = 0; i < count; i++) pre.push(String((Number(ch) + 7 * (i + 1) + n * 3) % 10));
      strip.dataset.pre = pre.join('\n');
      strip.dataset.k = String(count);
      strip.textContent = ch;
      col.appendChild(strip);
      col.setAttribute('aria-hidden', 'true');
      el.appendChild(col);
      strips.push(strip);
      n++;
    } else {
      const s = document.createElement('span');
      s.textContent = ch;
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
    }
  }
  return strips;
}

export function initMenu(onOpen: (open: boolean) => void): () => void {
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn')!;
  const menu = document.querySelector<HTMLElement>('.menu')!;
  const label = btn.querySelector<HTMLElement>('.menu-btn__t')!;
  const outside = Array.from(document.querySelectorAll<HTMLElement>('main, .ftr, .rail, .skip'));
  const set = (open: boolean) => {
    menu.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.toggleAttribute('inert', !open);
    // the page behind an open menu takes no focus and no clicks
    outside.forEach((o) => o.toggleAttribute('inert', open));
    label.textContent = open ? 'Close' : 'Menu';
    onOpen(open);
  };
  menu.toggleAttribute('inert', true);
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  window.addEventListener('resize', () => { if (window.innerWidth >= 900 && btn.getAttribute('aria-expanded') === 'true') set(false); });
  return () => set(false);
}

export function initCopy(): void {
  const btn = document.querySelector<HTMLButtonElement>('#copy');
  const email = document.querySelector<HTMLElement>('#email');
  if (!btn || !email) return;
  const label = btn.querySelector<HTMLElement>('span')!;
  let timer = 0;
  const select = () => {
    try {
      const range = document.createRange();
      range.selectNodeContents(email);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    } catch { /* nothing to do */ }
  };
  btn.addEventListener('click', async () => {
    const text = email.textContent!.trim();
    let ok = false;
    // Ask first whether this frame may use the clipboard, so a sandbox that forbids it is never even asked.
    const policy = (document as unknown as { featurePolicy?: { allowsFeature(n: string): boolean } }).featurePolicy;
    const allowed = policy ? policy.allowsFeature('clipboard-write') : !!navigator.clipboard;
    if (allowed) {
      try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = false; }
    }
    if (!ok) {
      // refused: say nothing. Select the address and try the older command; if that fails too, one keystroke copies it.
      select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      // copied: the selection has done its job. Refused: it stays, so one keystroke copies the address.
      if (ok) { try { window.getSelection()?.removeAllRanges(); } catch { /* nothing to do */ } }
    }
    label.textContent = ok ? 'Copied' : 'Selected';
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { label.textContent = label.dataset.idle ?? 'Copy address'; }, 2200);
  });
}

export function initPointer(): (dt: number) => void {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const el = document.querySelector<HTMLElement>('.ptr');
  if (!fine || !el) return () => {};
  const x = el.querySelector<HTMLElement>('.ptr__x')!;
  const o = el.querySelector<HTMLElement>('.ptr__o')!;
  const ob = o.querySelector<HTMLElement>('b')!;
  let mx = -100, my = -100, ox = -100, oy = -100, seen = false;
  el.classList.add('is-off');
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; ox = mx; oy = my; document.documentElement.classList.add('has-ptr'); el.classList.remove('is-off'); }
    x.style.transform = `translate3d(${mx}px,${my}px,0)`;
    const t = e.target as HTMLElement | null;
    const drag = t?.closest?.('[data-cursor]') as HTMLElement | null;
    const isRange = t?.matches?.('input');
    const link = t?.closest?.('a,button,input,.email');
    el.classList.toggle('is-drag', !!drag && !isRange);
    el.classList.toggle('is-link', !!link);
    if (drag) ob.dataset.t = drag.dataset.cursor ?? '';
  }, { passive: true });
  window.addEventListener('pointerdown', () => el.classList.add('is-down'));
  window.addEventListener('pointerup', () => el.classList.remove('is-down'));
  document.addEventListener('pointerleave', () => el.classList.add('is-off'));
  document.addEventListener('pointerenter', () => { if (seen) el.classList.remove('is-off'); });
  return (dt: number) => {
    if (!seen) return;
    const k = 1 - Math.pow(0.0004, dt);
    ox += (mx - ox) * k; oy += (my - oy) * k;
    o.style.transform = `translate3d(${ox.toFixed(1)}px,${oy.toFixed(1)}px,0)`;
  };
}
