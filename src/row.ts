// The nonprofit row: a page of its own that hangs in the library's seventh frame.
// It is an iframe, so neither design can disturb the other, and nothing of it is fetched until somebody walks towards it.
// It holds one still picture while it hangs, starts to move when the visitor is through the frame, and is taken down when the library closes.
import type { Run, Site } from './sites/types';

export interface RowPick { title: string; org: string; kind: string; colors: string }
export interface Row {
  site: Site;
  /** start fetching; safe to call often */
  load(box?: string): void;
  ready(): boolean;
  /** resolves when the first picture is up, or after `ms` */
  whenReady(ms: number): Promise<void>;
  arrive(back: string): void;
  /** back to the top and still, so the picture in the frame is the one the visitor walked into */
  rest(ms: number): Promise<void>;
  go(box: string): void;
  end(): void;
  frame(): HTMLIFrameElement | null;
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
export const cleanPick = (p: unknown): RowPick | null => {
  if (!p || typeof p !== 'object') return null;
  const o = p as Record<string, unknown>;
  const r = { title: text(o.title, 40), org: text(o.org, 60), kind: text(o.kind, 40), colors: text(o.colors, 40) };
  return r.title || r.org ? r : null;
};

export function makeRow(on: { at(box: string): void; leave(): void; start(p: RowPick | null): void }): Row {
  let host: HTMLElement | null = null, el: HTMLIFrameElement | null = null, up = false;
  let waits: (() => void)[] = [], rests: (() => void)[] = [];
  const send = (m: object) => el?.contentWindow?.postMessage(m, '*');
  window.addEventListener('message', (e) => {
    if (!el || e.source !== el.contentWindow) return;
    const m = e.data as { hm?: string; box?: unknown; pick?: unknown } | null;
    if (!m || typeof m !== 'object') return;
    if (m.hm === 'ready') { up = true; el.classList.add('is-up'); waits.forEach((f) => f()); waits = []; }
    else if (m.hm === 'rested') { rests.forEach((f) => f()); rests = []; }
    else if (m.hm === 'at') on.at(/^[a-z]+$/.test(String(m.box)) ? String(m.box) : '');
    else if (m.hm === 'leave') on.leave();
    else if (m.hm === 'start') on.start(cleanPick(m.pick));
  });
  const wait = (list: (() => void)[], ms: number) => new Promise<void>((r) => { list.push(r); window.setTimeout(r, ms); });
  const run: Run = { update: () => ({}) };
  return {
    site: {
      key: 'nonprofits', name: 'Nonprofits', arrive: 0.5, lean: 0,
      html: '<h3 class="lib__said" tabindex="-1">Nonprofits</h3><div data-scroll hidden></div>',
      mount: (h) => { host = h; return run; },
    },
    load: (box = '') => {
      if (el || !host) return;
      el = document.createElement('iframe');
      el.name = 'hudmeta'; el.title = 'Website concepts for nonprofits'; el.className = 'row-page';
      el.src = `./nonprofits/index.html${box ? `#${box}` : ''}`;
      host.appendChild(el);
    },
    ready: () => up,
    whenReady: (ms) => (up ? Promise.resolve() : wait(waits, ms)),
    arrive: (back) => { send({ hm: 'arrive', back }); el?.focus({ preventScroll: true }); },
    rest: (ms) => { if (!up) return Promise.resolve(); const p = wait(rests, ms); send({ hm: 'rest' }); return p; },
    go: (box) => send({ hm: 'go', box }),
    end: () => { if (!el) return; const old = el; send({ hm: 'end' }); el = null; up = false; waits = []; rests = []; window.setTimeout(() => old.remove(), 60); },
    frame: () => el,
  };
}
