/** The words, form and fitting panel of one concept. */
import type { Def } from '../core/types';
import { findings } from '../evidence';
import { esc } from '../page';
export type Choice = { name: string; cause: number; pal: number };
const heart = (i: number) => i;
export function html(d: Def, next: Def, c: Choice, sound: boolean) {
  const k = d.causes[c.cause], f = findings.find(f => f.id === d.reason.id)!, s = d.sides; void heart;
  return `<div class="track"><div class="stage">
  <section class="ch" data-i="0" data-side="${s[0]}"><div class="in"><p class="org" data-org></p><h1 tabindex="-1" data-head>${esc(k.head)}</h1><p class="b" data-lede>${esc(k.lede)}</p><p class="go"><button class="btn" type="button" data-to="4">Give</button><button class="txt" type="button" data-to="1">See how it works</button></p><p class="note">A website concept by Hudmeta. The nonprofit and the amounts are made up.</p><p class="help" hidden>Need help now in the US? <a href="tel:988">Call or text 988</a>.</p></div></section>
  <section class="ch" data-i="1" data-side="${s[1]}"><div class="in"><h2 data-w="story.head"></h2><p class="b" data-w="story.body"></p></div></section>
  <section class="ch" data-i="2" data-side="${s[2]}"><div class="in"><h2 data-w="turn.head"></h2><p class="b" data-w="turn.body"></p><p class="go"><button class="btn" type="button" data-act data-w="turn.button"></button>${sound ? '<button class="txt" type="button" data-sound aria-pressed="false">Turn sound on</button>' : ''}</p><p class="b count" data-count aria-live="polite"></p></div></section>
  <section class="ch" data-i="3" data-side="${s[3]}"><div class="in"><h2 data-w="proof.head"></h2><p class="b" data-w="proof.body"></p><ul class="gifts" data-gifts></ul><p class="note">Made-up amounts.</p></div></section>
  <section class="ch" data-i="4" data-side="${s[4]}"><div class="in"><h2 data-w="give.head"></h2>
    <form class="form" id="give" novalidate><fieldset><legend data-legend></legend><div data-opts></div>
    <div class="own"><label for="own">Another amount, $</label><input id="own" type="text" inputmode="decimal" autocomplete="off" maxlength="7"></div></fieldset>
    <label class="tick"><input type="checkbox" name="monthly"> Give this every month</label>
    <p class="err" id="gerr" role="alert"></p><button class="btn" type="submit">Give</button><p class="note" data-thanks role="status">Sample form. No money is taken.</p></form></div></section>
  </div></div>
  <section class="after"><div class="wrap">
    <div><h2>The thinking behind it</h2><p>${esc(d.reason.why)}</p><p>${esc(f.found)}</p><p class="src"><a href="${f.url}" target="_blank" rel="noopener">${esc(f.source)}</a></p></div>
    <div><h2>What you can change</h2><p>${esc(d.bends)}</p><p>Name, colors and cause are one tap away. The giving form stays the same in every version.</p><p class="go"><button class="btn" type="button" data-fit>Make it yours</button></p></div>
    <div class="next"><div><h2>Want this for your nonprofit?</h2><p>$1,500 for the whole website, built in one week at most. The domain is not included.</p></div><p class="go" style="margin:0"><button class="btn" type="button" data-start>Email Hudson about this one</button><button class="txt" type="button" data-open="${next.slug}">Open ${esc(next.title)}</button><button class="txt" type="button" data-home>All concepts</button></p></div>
  </div></section>
  <dialog id="fitter" tabindex="-1" aria-labelledby="fit-h" data-lenis-prevent><div class="dlg-top"><h2 id="fit-h">Make it yours</h2><button class="txt" type="button" data-fitclose>Done</button></div>
    <p class="org" data-org></p>
    <label class="f" for="fname">Nonprofit name</label><input id="fname" type="text" maxlength="90" autocomplete="organization">
    <fieldset><legend>Kind of cause</legend><div class="pick">${d.causes.map((q, i) => `<label><input type="radio" name="cause" value="${i}"${i === c.cause ? ' checked' : ''}>${esc(q.kind)}</label>`).join('')}</div></fieldset>
    <fieldset style="margin:0"><legend>Colors</legend><div class="pick">${d.palettes.map((q, i) => `<label><input type="radio" name="pal" value="${i}"${i === c.pal ? ' checked' : ''}><i style="--a:${q.bg};--b:${q.pop}" aria-hidden="true"></i>${esc(q.name)}</label>`).join('')}</div></fieldset><p class="go" style="margin-top:14px"><button class="btn" type="button" data-start>Email Hudson about this one</button></p></dialog>`;
}
/** fill in everything that depends on the name, cause and colours */
/** the shared words with this cause's own words laid over them */
export const words = (d: Def, cause: number) => { const o = d.causes[cause].over; return { story: o?.story ?? d.story, turn: o?.turn ?? d.turn, proof: o?.proof ?? d.proof, give: o?.give ?? d.give }; };
export function fill(root: HTMLElement, d: Def, c: Choice, acts = 0) {
  const say = words(d, c.cause) as unknown as Record<string, Record<string, string>>; root.querySelectorAll<HTMLElement>('[data-w]').forEach(e => { const [a, b] = e.dataset.w!.split('.'); e.textContent = say[a][b]; });
  root.querySelector('[data-count]')!.textContent = words(d, c.cause).turn.done(acts);
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!, k = d.causes[c.cause], p = d.palettes[c.pal], org = c.name.trim() || k.org;
  root.querySelectorAll('[data-org]').forEach(e => { e.textContent = org; }); $('[data-head]').textContent = k.head; $('[data-lede]').textContent = k.lede; $('[data-legend]').textContent = `Give to ${org}`;
  $('.note').textContent = c.name.trim() ? 'A website concept by Hudmeta, not this organization’s real site. The words and amounts are made up.' : 'A website concept by Hudmeta. The nonprofit and the amounts are made up.';
  $('.help').hidden = k.note !== 'help';
  $('[data-gifts]').innerHTML = k.gifts.map(g => `<li><b>$${g.amount}</b><span>${esc(g.does)}</span></li>`).join('');
  const was = root.querySelector<HTMLInputElement>('[name=amount]:checked')?.dataset.n;
  $('[data-opts]').innerHTML = k.gifts.map((g, i) => `<label class="o"><input type="radio" name="amount" value="${g.amount}" data-n="${i}"${String(i) === was ? ' checked' : ''}><b>$${g.amount}</b><span>${esc(g.does)}</span></label>`).join('');
  const st = document.documentElement.style; for (const [a, b] of Object.entries({ '--bg': p.bg, '--ink': p.ink, '--card': p.card, '--cardInk': p.cardInk, '--pop': p.pop, '--popInk': p.popInk, '--display': `"${d.font.display}"`, '--text': `"${d.font.text}"`, '--dw': d.font.display.includes('Variable') ? '800' : '400', '--gf': d.slug === 'flock' ? 'var(--text)' : 'var(--display)', '--gw': d.slug === 'weather' ? '5.8rem' : '4.6rem', '--fs': d.slug === 'flock' ? '.7' : '1' })) st.setProperty(a, b);
  document.querySelector('meta[name=theme-color]')!.setAttribute('content', p.bg);
}
export const unfill = () => { const st = document.documentElement.style; for (const a of ['--bg', '--ink', '--card', '--cardInk', '--pop', '--popInk', '--display', '--text', '--dw', '--fs', '--gw', '--gf']) st.removeProperty(a); };
