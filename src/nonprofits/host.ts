/**
 * This page lives in two places. On its own address it owns the address bar. Inside the Hudmeta library it hangs in a frame
 * (an iframe named "hudmeta") and the page outside owns the address, the way in and the way out. Everything that differs is here.
 */
export type Pick = { title: string; org: string; kind: string; colors: string };
type Out =
  | { hm: 'ready' } | { hm: 'rested' }              // first picture drawn; back at the top and holding still
  | { hm: 'at'; box: string }                       // a box was opened (its name) or closed ('')
  | { hm: 'title'; title: string }                  // what the window should be called
  | { hm: 'leave' } | { hm: 'start'; pick: Pick | null };
export type In = { hm: 'arrive'; back: string; all?: boolean } | { hm: 'label'; back: string } | { hm: 'veil' } | { hm: 'edge'; at: number[] } | { hm: 'rest' } | { hm: 'go'; box: string } | { hm: 'end' };

export const inside = window.name === 'hudmeta' && window.parent !== window;
let held = location.hash;
export const tell = (m: Out) => { if (inside) window.parent.postMessage(m, '*'); };
export const listen = (f: (m: In) => void) => { if (inside) addEventListener('message', e => { const m = e.data as In | null; if (e.source === window.parent && m && typeof m === 'object' && typeof m.hm === 'string') f(m); }); };

/** the address as this page sees it: '' or '#table' or '#evidence' */
export const at = () => inside ? held : location.hash;
export function push(hash: string, state: object = {}) {
  if (inside) { held = hash; tell({ hm: 'at', box: hash.slice(1) }); return; }
  try { history.pushState(state, '', hash || location.pathname + location.search); } catch { /* a sandboxed frame may refuse */ }
}
export const note = (state: object) => { if (!inside) try { history.replaceState(state, ''); } catch { /* same */ } };
/** the window's title, wherever the window is */
export const title = (t: string) => { document.title = t; tell({ hm: 'title', title: t }); };
/** the page outside moved (Back, Forward, a link): follow without writing anything */
export const moved = (box: string) => { held = box ? `#${box}` : ''; };

/** the visitor wants this one: Hudmeta's own email section takes it from here */
export function start(pick: Pick | null) {
  if (inside) { tell({ hm: 'start', pick }); return; }
  try { pick ? sessionStorage.setItem('hudmeta-pick', JSON.stringify(pick)) : sessionStorage.removeItem('hudmeta-pick'); } catch { /* the email still opens, without the note */ }
  location.href = '../index.html#start';
}
