/** Every word on the index, as HTML. Used at build time so the page reads without scripts. */
import { defs } from './worlds/defs';
import { findings, phoneSource, standard, type Verdict } from './evidence';
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const title = (t: string) => esc(t).replace('Pop-up', '<span class="nb">Pop-up</span>');
const face = (f: string) => `font-family:'${f}',serif${f.includes('Variable') ? ';font-weight:800' : ''}`;
const link = (u: string, t: string) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`;
const heads: Record<Verdict, [string, string, string]> = {
  holds: ['Heads', 'It holds up', 'Tested with real people or real gifts, sometimes in only one study. I build on it.'],
  mixed: ['On edge', 'It depends', 'Good studies disagree, the proof is thin, or it is only a link. I use it, and never promise it.'],
  not: ['Tails', 'Do not count on it', 'Often repeated, weakly backed. I never sell a site on these.'],
};
export function home() {
  return `
<section class="row" id="boxes" aria-label="Eight website concepts">
  <div class="stage">
    <div class="stop hero" data-i="0"><h1 tabindex="-1">Good causes deserve better websites.</h1><p>Eight 3D website concepts, not client sites. Open one, add your name, and see how it could look.</p><p class="go"><button class="btn" type="button" data-next>See the first concept</button><button class="txt" type="button" data-all>See all eight</button></p></div>
    ${defs.map((d, i) => `<div class="stop" data-i="${i + 1}" style="--wall:${d.shelf.wall};--ink:${d.shelf.ink}"${d.slug === 'flock' ? ' data-dark' : ''}><h2 style="${face(d.font.display)}">${title(d.title)}</h2><p class="line">${d.line}</p><p class="suits">${d.suits}</p><p class="go"><button class="btn" type="button" data-open="${d.slug}">Open this concept<span class="vh">, ${esc(d.title)}</span></button></p></div>`).join('')}
  </div>
</section>
<section class="ev" id="evidence" aria-labelledby="ev-h">
  <div class="wrap"><h2 id="ev-h">I checked what gets people to give.</h2><p class="lead">The 3D is there to win attention. A clear, quick form is what lets people give. Here are twelve common beliefs about giving, sorted by what the research says.</p>
  ${(['holds', 'mixed', 'not'] as Verdict[]).map(v => `<div class="pile ${v}"><div class="pile-h"><span class="coin" aria-hidden="true"></span><h3>${heads[v][1]}</h3><p>${heads[v][2]}</p></div><div class="facts">${findings.filter(f => f.verdict === v).map((f, i) => `<details id="f-${f.id}"${i ? '' : ' open'}><summary>${esc(f.claim)}</summary><div><p>${esc(f.found)}</p><p><b>My rule:</b> ${esc(f.rule)}</p><p class="src">${link(f.url, f.source)}${f.also ? `<br>${link(f.also.url, f.also.source)}` : ''}</p></div></details>`).join('')}</div></div>`).join('')}
  </div>
</section>
<section class="std" id="standard" aria-labelledby="st-h">
  <div class="wrap"><h2 id="st-h">Eleven rules for every nonprofit site I build</h2><p class="lead">These concepts follow every rule a demo can. Checked amounts, photo consent and tracking come when I build your real site.</p>
  <ol>${standard.map(s => `<li><h3>${esc(s.rule)}</h3><p>${esc(s.how)}</p></li>`).join('')}</ol><p class="src">Phone figures: ${link(phoneSource.url, phoneSource.source)}</p></div>
</section>
<section class="fit" id="fit" aria-labelledby="fi-h">
  <div class="wrap"><h2 id="fi-h">Try it with your name on it.</h2><p class="lead">Every concept takes your name, three color sets and three kinds of cause. Type yours, then open one.</p>
  <form class="namer"><label for="n0">Your nonprofit’s name</label><input id="n0" name="org" maxlength="90" autocomplete="organization" placeholder="For example, Riverside Food Bank"><button class="btn" type="submit">Show me</button></form></div>
</section>
<section class="hire" id="contact" aria-labelledby="hi-h">
  <div class="wrap"><h2 id="hi-h">Want one of these?</h2><p class="lead">Pick one concept. I rebuild it around your work and your words. I’m Hudson Myung, and I design and build it myself in Irvine, California.</p>
  <dl class="terms"><div><dt>$1,500</dt><dd>for one website: every page and every revision. Help with hosting is included. The domain is not.</dd></div><div><dt>One week</dt><dd>at most. The aim is a few business days.</dd></div><div><dt>$500</dt><dd>every six months for care: repairs, maintenance and any change you ask for</dd></div></dl>
  <p class="go"><button class="btn" type="button" data-start>Email Hudson</button><span class="mail">hudsonmyung63@gmail.com</span></p></div>
</section>
<footer class="foot"><div class="wrap"><p class="big" aria-hidden="true">Hudmeta</p><p>Nonprofit website concepts by Hudmeta, Irvine, California. The nonprofits, amounts and stories inside the boxes are made up. The research is real, and linked.</p><p><button class="txt" type="button" data-all>All eight concepts</button> <a href="#evidence">Research</a> <a href="#standard">My rules</a> <a href="#contact">Price</a> <a href="#boxes" data-top>Back to the top</a> <a href="../index.html" data-host>Back to Hudmeta</a></p></div></footer>`;
}
export const menu = () => `<ul>${defs.map((d, i) => `<li><button type="button" data-open="${d.slug}" style="--wall:${d.shelf.wall};--ink:${d.shelf.ink}"><img data-src="stills/home-${i + 1}.webp" alt="" width="132" height="132"><b style="${face(d.font.display)}">${title(d.title)}</b><span>${d.suits}</span></button></li>`).join('')}</ul>`;
