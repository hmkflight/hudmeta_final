// The nonprofit row: a page of its own that hangs in the library's seventh frame.
// It is an iframe, so neither design can disturb the other, and nothing of it is fetched until somebody walks towards it.
// It holds one still picture while it hangs, starts to move when the visitor is through the frame, and is taken down when the library closes.
import type { Run, Site } from './sites/types';

export interface RowPick { title: string; org: string; kind: string; colors: string }
export interface Row {
  site: Site;
  /** start fetching; safe to call often */
  load(): void;
  /** somebody is reaching for it: its files start on their way, nothing is built */
  hint(): void;
  /** be at this box ('' for the row itself), fetching first if need be */
  to(box: string): void;
  ready(): boolean;
  /** resolves when the first picture is up, or after `ms` */
  whenReady(ms: number): Promise<void>;
  /** where the way out leads, said before the visitor can read it */
  label(back: string): void;
  arrive(back: string, all: boolean): void;
  /** on the way out: clear to the colour of the picture in the frame */
  veil(): void;
  /** back to the top and still, so the picture in the frame is the one the visitor walked into */
  rest(ms: number): Promise<void>;
  end(): void;
  frame(): HTMLIFrameElement | null;
}

/** one short line of plain text, never with half an emoji in it (written without lookbehind, which an older iPhone cannot read at all) */
const text = (v: unknown, max: number) => (typeof v === 'string' ? Array.from(v.replace(/\s+/g, ' ').trim()).filter((c) => !/^[\ud800-\udfff]$/.test(c)).slice(0, max).join('') : '');
export const cleanPick = (p: unknown): RowPick | null => {
  if (!p || typeof p !== 'object') return null;
  const o = p as Record<string, unknown>;
  const r = { title: text(o.title, 40), org: text(o.org, 90), kind: text(o.kind, 40), colors: text(o.colors, 40) };
  return r.title || r.org ? r : null;
};

export function makeRow(on: { at(box: string): void; leave(): void; start(p: RowPick | null): void; title(t: string): void }): Row {
  let host: HTMLElement | null = null, el: HTMLIFrameElement | null = null, up = false, born = 0, hinted = false, cur = '', inside = '', named = '';
  let waits: (() => void)[] = [], rests: (() => void)[] = [];
  // a frame may not know about the phone's notch: the page around it does
  const probe = document.createElement('i');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  const edge = () => { if (!up) return; document.body.appendChild(probe); const c = getComputedStyle(probe); send({ hm: 'edge', at: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(parseFloat) }); probe.remove(); };
  window.addEventListener('resize', edge);
  const send = (m: object) => el?.contentWindow?.postMessage(m, '*');
  window.addEventListener('message', (e) => {
    if (!el || e.source !== el.contentWindow) return;
    const m = e.data as { hm?: string; box?: unknown; pick?: unknown } | null;
    if (!m || typeof m !== 'object') return;
    if (m.hm === 'ready' && up) { edge(); if (inside) { send({ hm: 'go', box: cur }); send({ hm: 'arrive', back: inside }); } }   // its page was reloaded on its own
    else if (m.hm === 'ready') { up = true; edge(); if (named) send({ hm: 'label', back: named }); if (host) window.setTimeout(() => { host!.style.background = ''; }, 300); if (el.dataset.box !== undefined) { send({ hm: 'go', box: el.dataset.box }); delete el.dataset.box; } el.classList.add('is-up'); waits.forEach((f) => f()); waits = []; }
    else if (m.hm === 'rested') { rests.forEach((f) => f()); rests = []; }
    else if (m.hm === 'at') { cur = /^[a-z]+$/.test(String(m.box)) ? String(m.box) : ''; on.at(cur); }
    else if (m.hm === 'title') on.title(text((m as { title?: unknown }).title, 90));
    else if (m.hm === 'leave') on.leave();
    else if (m.hm === 'start') on.start(cleanPick(m.pick));
  });
  const wait = (list: (() => void)[], ms: number) => new Promise<void>((r) => { list.push(r); window.setTimeout(r, ms); });
  // a slow page for one box waits behind that box's own colour, not behind the picture of all eight
  const WALL: Record<string, string> = { table: '#F4B41A', quilt: '#F29BB0', well: '#F2D3A2', weather: '#8DB7E8', flock: '#F26B43', strings: '#5C1F3E', book: '#8CC987', windows: '#16264A' };
  const make = (box: string) => {
    if (!host) return;
    host.style.background = WALL[box] ?? '';
    el = document.createElement('iframe'); born = performance.now(); up = false;
    el.name = 'hudmeta'; el.title = 'Website concepts for nonprofits'; el.className = 'row-page';
    el.src = `./nonprofits/index.html${box ? `#${box}` : ''}`;
    host.appendChild(el);
  };
  const run: Run = { update: () => ({}) };
  return {
    site: {
      key: 'nonprofits', name: 'Nonprofits', arrive: 0.5, lean: 0,
      html: '<h3 class="lib__said" tabindex="-1">Nonprofits</h3><div data-scroll hidden></div>',
      mount: (h) => { host = h; return run; },
    },
    load: () => { if (!el) make(''); },
    hint: () => {
      if (hinted) return; hinted = true;
      const page = './nonprofits/index.html';
      void fetch(page).then((r) => r.text()).then((t) => {
        const doc = new DOMParser().parseFromString(t, 'text/html');
        doc.querySelectorAll('link[rel=modulepreload], link[rel=stylesheet], link[rel=preload], script[src]').forEach((n) => {
          const l = document.createElement('link'); l.rel = 'prefetch'; l.href = new URL(n.getAttribute('href') ?? n.getAttribute('src')!, new URL(page, document.baseURI)).href;
          if (n.getAttribute('as') === 'font') { l.as = 'font'; l.crossOrigin = 'anonymous'; }
          document.head.appendChild(l);
        });
      }).catch(() => { hinted = false; });
    },
    to: (box) => {
      cur = box;
      // a page that never came is asked for again, not waited for a second time
      if (el && !up && performance.now() - born > 6000) { el.remove(); el = null; }
      if (el) send({ hm: 'go', box }); else make(box);
      if (el && !up) el.dataset.box = box;
    },
    ready: () => up,
    whenReady: (ms) => (up ? Promise.resolve() : wait(waits, ms)),
    label: (back) => { named = back; send({ hm: 'label', back }); },
    veil: () => send({ hm: 'veil' }),
    arrive: (back, all) => { inside = back; send({ hm: 'arrive', back, all }); el?.focus({ preventScroll: true }); },
    rest: (ms) => { inside = cur = ''; if (!up) return Promise.resolve(); const p = wait(rests, ms); send({ hm: 'rest' }); return p; },
    end: () => { inside = cur = ''; if (!el) return; const old = el; send({ hm: 'end' }); el = null; up = false; waits = []; rests = []; /* its last breath must not take the focus back */ old.inert = true; window.setTimeout(() => old.remove(), 60); },
    frame: () => el,
  };
}
