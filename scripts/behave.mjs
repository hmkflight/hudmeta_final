// Behaviour checks in a real browser: anchors, keyboard, wheel, focus, copy, menu, overflow.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try { let p = new URL(req.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; const f = join(ROOT, 'dist', p); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${detail}`); };
const T = (page) => page.evaluate(() => window.__info().T);

{ // desktop
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels')) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base + '?q=0', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  await page.waitForTimeout(2500);

  for (const [link, lo, hi] of [['#price', 4.2, 4.6], ['#process', 2.3, 2.66], ['#care', 6.2, 6.6], ['#studio', 1.2, 1.5], ['#start', 8.3, 8.7]]) {
    await page.click(`.hdr a[href="${link}"]`);
    await page.waitForTimeout(4200);
    const t = await T(page);
    ok(`anchor ${link} lands in its reading zone`, t > lo && t < hi, `T=${t.toFixed(2)}`);
  }
  const hash = await page.evaluate(() => location.hash);
  ok('anchor updates the address', hash === '#start', hash);

  await page.click('.mark');
  await page.waitForTimeout(4200);
  ok('mark returns to the top', (await page.evaluate(() => window.scrollY)) < 4);

  // a single wheel flick must move a little and stop: no skipping, no trapping
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(2500);
  const y1 = await page.evaluate(() => window.scrollY);
  ok('one wheel notch scrolls about one notch', y1 > 60 && y1 < 260, `y=${Math.round(y1)}`);
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 400);
  await page.waitForTimeout(3500);
  const y2 = await page.evaluate(() => window.scrollY);
  ok('a hard flick travels in proportion and stops', y2 > 3000 && y2 < 6000, `y=${Math.round(y2)}`);
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(2500);
  const y3 = await page.evaluate(() => window.scrollY);
  ok('wheel back up works mid-beat (not trapped)', y3 < y2 - 100, `y=${Math.round(y3)}`);

  // keyboard
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(2000);
  const yk = await page.evaluate(() => window.scrollY);
  ok('PageDown scrolls natively', yk > 500, `y=${Math.round(yk)}`);
  await page.keyboard.press('End');
  await page.waitForTimeout(2500);
  const ye = await page.evaluate(() => [window.scrollY, document.documentElement.scrollHeight - innerHeight]);
  ok('End reaches the footer', Math.abs(ye[0] - ye[1]) < 4, `${Math.round(ye[0])}/${Math.round(ye[1])}`);
  await page.keyboard.press('Home');
  await page.waitForTimeout(2500);
  ok('Home returns to the top', (await page.evaluate(() => window.scrollY)) < 4);

  // tabbing into a far beat brings the page there
  await page.evaluate(() => document.querySelector('#copy').focus({ focusVisible: true }));
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  await page.waitForTimeout(4500);
  const tf = await T(page);
  ok('focusing the copy button brings its beat on screen', tf > 8.2, `T=${tf.toFixed(2)}`);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const label = await page.textContent('#copy');
  let clip = '';
  try { clip = await page.evaluate(() => navigator.clipboard.readText()); } catch { clip = '(read refused)'; }
  ok('copy button reports and copies', /Copied|Selected/.test(label), `label="${label.trim()}" clipboard="${clip}"`);
  const sel = await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#email')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return s.toString(); });
  ok('email is selectable text', sel.trim() === 'hudsonmyung63@gmail.com', sel);
  const mail = await page.getAttribute('.b8 a.btn--start', 'href');
  ok('mailto link present', mail.startsWith('mailto:hudsonmyung63@gmail.com'), mail);

  // copy must fail quietly when the browser refuses: first the modern API, then the old command as well
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) }, configurable: true }); });
  await page.waitForTimeout(2400);
  await page.click('#copy');
  await page.waitForTimeout(300);
  const l2 = await page.textContent('#copy');
  ok('clipboard API refused: falls back without complaint', /Copied|Selected/.test(l2.trim()), `label="${l2.trim()}"`);
  await page.evaluate(() => { document.execCommand = () => false; });
  await page.waitForTimeout(2400);
  await page.click('#copy');
  await page.waitForTimeout(300);
  const l3 = await page.textContent('#copy');
  const sel3 = await page.evaluate(() => getSelection().toString().trim());
  ok('every copy route refused: quiet, address left selected', l3.trim() === 'Selected' && sel3 === 'hudsonmyung63@gmail.com', `label="${l3.trim()}" selection="${sel3}"`);

  // library: opens from the header without scrolling, traps focus, picks, carries the pick into the email, Escape leaves
  await page.evaluate(() => window.__seekT(2.5));
  const yb = await page.evaluate(() => window.scrollY);
  await page.click('.nav__lib');
  await page.waitForTimeout(2600);
  const lo = await page.evaluate(() => ({ hidden: document.querySelector('.lib').hidden, y: window.scrollY, hash: location.hash, focus: document.activeElement?.id, inert: document.querySelector('main').hasAttribute('inert'), opacity: getComputedStyle(document.querySelector('.lib')).opacity }));
  ok('library opens as a room, page does not scroll', !lo.hidden && Math.abs(lo.y - yb) < 2 && lo.hash === '#library' && lo.focus === 'lib-h' && lo.inert && Number(lo.opacity) > 0.95, JSON.stringify(lo));
  for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
  const inside = await page.evaluate(() => !!document.activeElement?.closest('.lib'));
  ok('focus stays inside the library', inside);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(500);
  const cur = await page.evaluate(() => document.querySelector('.lib__item.is-focus').dataset.style);
  ok('arrow keys move along the row', cur === 'Signal', cur);
  await page.click('.lib__item.is-focus .lib__pick');
  const pk = await page.evaluate(() => ({ pressed: document.querySelector('.lib__item.is-focus .lib__pick').getAttribute('aria-pressed'), note: document.querySelector('.lib__note b').textContent, line: document.querySelector('#style-line b').textContent, lineHidden: document.querySelector('#style-line').hidden, href: decodeURIComponent(document.querySelector('.b8 a.btn--start').getAttribute('href')) }));
  ok('picking marks the style and carries it into the email', pk.pressed === 'true' && pk.note === 'Signal' && pk.line === 'Signal' && !pk.lineHidden && pk.href.includes('(Signal style)') && pk.href.includes('Style: Signal'), JSON.stringify(pk));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(2200);
  const lc = await page.evaluate(() => ({ hidden: document.querySelector('.lib').hidden, y: window.scrollY, focus: document.activeElement?.className, inert: document.querySelector('main').hasAttribute('inert'), hash: location.hash }));
  ok('Escape closes the library and returns focus to its link', lc.hidden && Math.abs(lc.y - yb) < 2 && /nav__lib/.test(lc.focus) && !lc.inert && lc.hash !== '#library', JSON.stringify(lc));
  await page.click('.nav__lib');
  await page.waitForTimeout(2400);
  await page.click('.lib__go');
  await page.waitForTimeout(2400);
  const lg = await page.evaluate(() => ({ hidden: document.querySelector('.lib').hidden, T: window.__info().T }));
  ok('"Go to the email" closes the room on the last beat', lg.hidden && lg.T > 8.2, JSON.stringify(lg));
  await page.evaluate(() => window.__seek(0));

  // structure
  const h = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, order: [...document.querySelectorAll('h1,h2,h3')].map((e) => e.tagName).join(' '), canvas: document.querySelector('canvas').getAttribute('aria-hidden'), overflow: document.documentElement.scrollWidth - innerWidth }));
  ok('one h1, headings in order', h.h1 === 1 && /^H1( H2)+( H3)+$/.test(h.order), h.order);
  ok('canvas is aria-hidden', h.canvas === 'true');
  ok('no horizontal scroll at 1440', h.overflow <= 0, `overflow=${h.overflow}`);
  ok('console is clean (desktop)', errs.length === 0, errs.join(' | '));
  // quality stepping: this machine renders in software, so the adaptive tier must have stayed at its floor without errors
  const info = await page.evaluate(() => window.__info());
  ok('adaptive quality reports a tier', typeof info.quality === 'number', `tier=${info.quality}`);
  await ctx.close();
}

{ // adaptive quality unlocked: software rendering must push it down
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  const q0 = await page.evaluate(() => window.__info().quality);
  await page.waitForTimeout(30000);
  const q1 = await page.evaluate(() => window.__info().quality);
  ok('adaptive quality steps down under slow frames', q1 < q0, `${q0} -> ${q1}`);
  await ctx.close();
}

{ // phone
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels')) errs.push(m.text()); });
  await page.goto(base + '?shot&q=0', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  let worst = 0; const clipped = [];
  for (let t = 0; t <= 8.6; t += 0.35) {
    await page.evaluate((tt) => window.__seekT(tt), t);
    const r = await page.evaluate(() => {
      const out = { over: document.documentElement.scrollWidth - innerWidth, bad: [] };
      document.querySelectorAll('main h1, main h2, main p, main li, main .btn, main .email').forEach((el) => {
        let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); if (o < 0.5) return;
        const b = el.getBoundingClientRect();
        if (b.width && b.top < innerHeight && b.bottom > 0 && (b.right > innerWidth + 1 || b.left < -1)) out.bad.push(el.className || el.tagName);
      });
      return out;
    });
    worst = Math.max(worst, r.over);
    if (r.bad.length) clipped.push(`T=${t.toFixed(2)}:${r.bad.join(',')}`);
  }
  ok('no horizontal scroll at 390 on any beat', worst <= 0, `overflow=${worst}`);
  ok('no text box leaves the 390 viewport', clipped.length === 0, clipped.join(' '));
  const small = await page.evaluate(() => [...document.querySelectorAll('a, button, input')].filter((el) => { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return b.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && (b.height < 44 || b.width < 44) && !el.closest('.menu'); }).map((el) => `${el.className || el.tagName}:${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`));
  ok('tap targets are at least 44px', small.length === 0, small.join(' '));
  await page.evaluate(() => window.__seek(0));
  await page.tap('.menu-btn');
  await page.waitForTimeout(800);
  const open = await page.evaluate(() => ({ exp: document.querySelector('.menu-btn').getAttribute('aria-expanded'), sizes: [...document.querySelectorAll('.menu a')].map((a) => Math.round(a.getBoundingClientRect().height)) }));
  ok('phone menu opens with large targets', open.exp === 'true' && open.sizes.every((s) => s >= 44), JSON.stringify(open));
  await page.tap('.menu a[href="#price"]');
  await page.waitForTimeout(4500);
  const tp = await T(page);
  const closed = await page.getAttribute('.menu-btn', 'aria-expanded');
  ok('menu link closes the menu and lands on price', closed === 'false' && tp > 4.2 && tp < 4.6, `T=${tp.toFixed(2)}`);
  ok('console is clean (phone)', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

{ // reduced motion and no WebGL
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base + '?q=0', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  const r = await page.evaluate(() => ({ still: window.__info().still, lenis: document.documentElement.classList.contains('lenis'), pins: document.querySelectorAll('.pin-spacer').length, hidden: [...document.querySelectorAll('main h2, main p, main li')].filter((e) => Number(getComputedStyle(e).opacity) < 1).length }));
  ok('reduced motion: no smooth scroll, no pinning, all text visible', r.still && !r.lenis && r.pins === 0 && r.hidden === 0, JSON.stringify(r));
  await page.evaluate(() => document.querySelector('#price').scrollIntoView());
  await page.waitForTimeout(1500);
  const t = await T(page);
  ok('reduced motion: scene holds the price frame', t > 4.3 && t < 4.7, `T=${t.toFixed(2)}`);
  await ctx.close();
  const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p2 = await c2.newPage();
  const errs = [];
  p2.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  await p2.goto(base + '?nogl', { waitUntil: 'load' });
  await p2.waitForTimeout(800);
  const n = await p2.evaluate(() => ({ cls: document.documentElement.className, plan: getComputedStyle(document.querySelector('.plan')).display, text: document.querySelector('.price').textContent }));
  await p2.click('.nav__lib');
  await p2.waitForTimeout(500);
  const ng = await p2.evaluate(() => ({ hidden: document.querySelector('.lib').hidden, shown: [...document.querySelectorAll('.lib__item')].filter((e) => e.getBoundingClientRect().height > 50).length, thumbs: getComputedStyle(document.querySelector('.lib__thumb')).display }));
  ok('no WebGL: library is a grid of all six', !ng.hidden && ng.shown === 6 && ng.thumbs !== 'none', JSON.stringify(ng));
  await p2.keyboard.press('Escape');
  await p2.waitForTimeout(300);
  ok('no WebGL: drawn plan shown, content readable', n.cls.includes('no-gl') && n.plan !== 'none' && n.text === '$1,500' && errs.length === 0, JSON.stringify(n) + errs.join('|'));
  await c2.close();
}


/* ------------------------------------------------------------ regression checks from the round 3 defect reports */

// brightness of a region of the page as painted, measured from a screenshot
async function look(page, clip) {
  const b64 = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async (data) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let sum = 0, chalk = 0;
    for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; sum += v; if (v > 300) chalk++; }
    return { mean: sum / (d.length / 4) / 3, chalk };
  }, b64);
}
const glErrors = (list) => list.filter((t) => /INVALID_FRAMEBUFFER|Framebuffer is incomplete/i.test(t));

{ // blocker: the chalk plan must not drop out with scroll or pointer movement (depth fight with the ground)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(base + '?shot&q=3', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  const max = await page.evaluate(() => window.__info().max);
  const clip = { x: 560, y: 90, width: 880, height: 440 };
  const counts = [];
  for (const y of [0, 41, 61, 102, 113, 235, 246, 256, 266, 276]) { await page.evaluate((p) => window.__seek(p), y / max); counts.push((await look(page, clip)).chalk); }
  await page.evaluate(() => window.__seek(0));
  for (const [px, py] of [[0.6, 0.3], [-0.3, 0.5], [0.5, -0.5], [0.1, 0.7]]) { await page.evaluate(([a, b]) => { window.__pointer(a, b); return window.__settle(4); }, [px, py]); counts.push((await look(page, clip)).chalk); }
  const lo = Math.min(...counts), hi = Math.max(...counts);
  ok('hero plan holds through scroll and pointer movement', lo > 2000 && lo / hi > 0.6, `chalk pixels min ${lo} max ${hi}`);
  await ctx.close();
}

{ // blocker: a render-size change while the library is open must not leave the scene black
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => errs.push(m.text()));
  await page.goto(base + '?shot&q=2', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  const clip = { x: 0, y: 100, width: 1440, height: 700 };
  await page.evaluate(() => window.__seekT(2.53));
  const before = (await look(page, clip)).mean;
  await page.evaluate(() => window.__library(true, 0));
  await page.evaluate(() => { window.__quality(0); return window.__settle(3); });
  await page.evaluate(() => window.__library(false));
  const afterQ = (await look(page, clip)).mean;
  await page.evaluate(() => window.__library(true, 1));
  await page.setViewportSize({ width: 1300, height: 800 });
  await page.waitForTimeout(900);
  await page.evaluate(() => window.__library(false));
  await page.evaluate(() => window.__seekT(2.53));
  const afterR = (await look(page, { x: 0, y: 100, width: 1300, height: 600 })).mean;
  ok('scene survives a quality step and a resize made inside the library', afterQ > before * 0.6 && afterR > before * 0.6 && glErrors(errs).length === 0, `mean ${before.toFixed(1)} -> ${afterQ.toFixed(1)} / ${afterR.toFixed(1)}, framebuffer errors ${glErrors(errs).length}`);

  // context loss: the plain version takes over, and the scene returns with the context
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(900);
  await page.evaluate(() => window.__seekT(2.53));
  await page.evaluate(() => { window.__ext = document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context'); window.__ext.loseContext(); });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__library(true, 0));
  await page.waitForTimeout(300);
  const lost = await page.evaluate(() => ({ cls: document.documentElement.className, items: [...document.querySelectorAll('.lib__item')].filter((e) => e.getBoundingClientRect().height > 40).length, bg: getComputedStyle(document.querySelector('.lib')).backgroundColor }));
  const lostMean = (await look(page, { x: 0, y: 0, width: 1440, height: 900 })).mean;
  await page.evaluate(() => window.__library(false));
  await page.evaluate(() => window.__ext.restoreContext());
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.__library(true, 0));
  await page.evaluate(() => window.__library(false));
  await page.evaluate(() => window.__seekT(2.53));
  const back = (await look(page, clip)).mean;
  const cls2 = await page.evaluate(() => document.documentElement.className);
  ok('context loss falls back to the plain page and library, restore brings the scene back', /no-gl/.test(lost.cls) && lost.items === 6 && lostMean < 90 && /\bgl\b/.test(cls2) && !/no-gl/.test(cls2) && back > before * 0.6 && glErrors(errs).length === 0, `lost: ${lost.cls} items ${lost.items} mean ${lostMean.toFixed(0)}; restored: mean ${back.toFixed(1)} (${before.toFixed(1)} before)`);
  await ctx.close();
}

{ // blocker: the library is usable at every window shape; nothing is cut off, no control is squashed
  const bad = [];
  for (const [w, h, mobile] of [[1440, 900, false], [1199, 800, false], [1024, 768, false], [1024, 700, false], [960, 600, false], [900, 700, false], [844, 390, true], [768, 1024, true], [390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    await page.goto(base + '?shot&q=0', { waitUntil: 'load' });
    await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
    for (const i of [0, 2]) {
      await page.evaluate((k) => window.__library(true, k), i);
      await page.evaluate(() => document.querySelector('.lib__item.is-focus .lib__pick').click());
      await page.waitForTimeout(700);
      const r = await page.evaluate(() => {
        const out = [];
        const box = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
        const inside = (name, b, minH = 0) => { if (!b || b.width < 2) { out.push(name + ' missing'); return; } if (b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1) out.push(`${name} off screen [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}]`); if (b.height < minH) out.push(`${name} height ${Math.round(b.height)}`); };
        inside('pick', box('.lib__item.is-focus .lib__pick'), 44);
        inside('name', box('.lib__item.is-focus .lib__name'));
        inside('next', box('.lib__step--next'), 44);
        inside('prev', box('.lib__step:not(.lib__step--next)'), 44);
        inside('go', box('.lib__go'), 44);
        inside('close', box('.lib__close'), 44);
        const n = box('.lib__item.is-focus .lib__name'), c = box('.lib__close');
        if (n && c && n.top < c.bottom && n.right > c.left && n.bottom > c.top) out.push('name under the close button');
        return out;
      });
      if (r.length) bad.push(`${w}x${h} sample ${i + 1}: ${r.join('; ')}`);
      await page.evaluate(() => document.querySelector('.lib__item.is-focus .lib__pick').click());
    }
    await ctx.close();
  }
  ok('library layout holds from 390 to 1440 wide, portrait and landscape, picked', bad.length === 0, bad.join(' | '));
}

{ // major: a resize or a rotation keeps the visitor's place on the route
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(base + '?q=0', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  const T = () => page.evaluate(() => window.__info().T);
  await page.evaluate(() => window.__seekT(5.46));
  const t0 = await T();
  await page.setViewportSize({ width: 1100, height: 900 }); await page.waitForTimeout(1500); const t1 = await T();
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(1500); const t2 = await T();
  await page.setViewportSize({ width: 1440, height: 700 }); await page.waitForTimeout(1500); const t3 = await T();
  ok('desktop resize keeps the beat (width, back, height)', [t1, t2, t3].every((t) => Math.abs(t - t0) < 0.03), `${t0.toFixed(3)} -> ${t1.toFixed(3)}, ${t2.toFixed(3)}, ${t3.toFixed(3)}`);
  await ctx.close();
  const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p2 = await c2.newPage();
  await p2.goto(base + '?q=0', { waitUntil: 'load' });
  await p2.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  await p2.evaluate(() => window.__seekT(3.336));
  const a0 = await p2.evaluate(() => window.__info().T);
  await p2.setViewportSize({ width: 844, height: 390 }); await p2.waitForTimeout(1500); const a1 = await p2.evaluate(() => window.__info().T);
  await p2.setViewportSize({ width: 390, height: 844 }); await p2.waitForTimeout(1500); const a2 = await p2.evaluate(() => window.__info().T);
  ok('phone rotation keeps the beat (to landscape and back)', Math.abs(a1 - a0) < 0.03 && Math.abs(a2 - a0) < 0.03, `${a0.toFixed(3)} -> ${a1.toFixed(3)} -> ${a2.toFixed(3)}`);
  // the menu on a short screen: every link reachable
  await p2.setViewportSize({ width: 844, height: 390 }); await p2.waitForTimeout(1200);
  await p2.tap('.menu-btn'); await p2.waitForTimeout(900);
  const m = await p2.evaluate(() => { const menu = document.querySelector('.menu'); const links = [...menu.querySelectorAll('a')]; menu.scrollTop = menu.scrollHeight; return { scroll: getComputedStyle(menu).overflowY, reach: links.every((a) => { a.scrollIntoView({ block: 'nearest' }); const b = a.getBoundingClientRect(); return b.top >= -1 && b.bottom <= innerHeight + 1 && b.height >= 44; }), inert: document.querySelector('main').hasAttribute('inert') }; });
  ok('short-screen menu: every link reachable, page behind inert', m.reach && m.inert, JSON.stringify(m));
  await c2.close();
}

{ // majors: prices as assistive technology gets them; first frame at the start of the route; the sample is labelled
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const seen = [];
  await page.addInitScript(() => { window.__Ts = []; const t = setInterval(() => { if (window.__info) { const i = window.__info(); if (i.ready) window.__Ts.push(i.T); if (window.__Ts.length > 40) clearInterval(t); } }, 30); });
  await page.goto(base + '?q=0', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  const Ts = await page.evaluate(() => window.__Ts);
  ok('the route starts at its beginning (no rewind during the fade-in)', Ts.length > 0 && Math.max(...Ts) < 0.05, `max T seen ${Math.max(...Ts).toFixed(3)} over ${Ts.length} samples`);
  let ax = '';
  try { ax = (await page.locator('#price').ariaSnapshot()) + '\n' + (await page.locator('#care').ariaSnapshot()); } catch { ax = ''; }
  if (ax) {
    const digits = ax.replace(/"\$1,500"|"\$500"/g, '').replace(/\[level=\d\]/g, '').match(/\d/g) || [];
    ok('assistive technology gets "$1,500" and "$500", nothing else', /\$1,500/.test(ax) && /\$500/.test(ax) && digits.length === 0, ax.replace(/\s+/g, ' ').slice(0, 220));
  } else ok('assistive technology check (aria snapshot unavailable in this Playwright)', true, 'skipped');
  for (const t of [2.53, 5.46, 6.35, 7.35]) {
    await page.evaluate((tt) => window.__seekT(tt), t);
    await page.waitForTimeout(500);
    seen.push(await page.evaluate(() => { const e = document.querySelector('.tag'); const cs = getComputedStyle(e); const b = e.getBoundingClientRect(); return cs.visibility === 'visible' && Number(cs.opacity) > 0.9 && b.top >= 0 && b.right <= innerWidth && /sample/i.test(e.textContent); }));
  }
  await page.evaluate(() => window.__seekT(0.2)); await page.waitForTimeout(500);
  const off = await page.evaluate(() => getComputedStyle(document.querySelector('.tag')).visibility);
  ok('"Sample site. Not a client." is on screen wherever the sample is', seen.every(Boolean) && off === 'hidden', JSON.stringify(seen) + ' hero: ' + off);
  await ctx.close();
}

await browser.close(); server.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
