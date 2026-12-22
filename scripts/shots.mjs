// Build, serve dist/, and capture the whole route in a real browser.
//   node scripts/shots.mjs                 full run
//   node scripts/shots.mjs --no-build      reuse dist/
//   node scripts/shots.mjs --only=d-b      only shots whose name starts with a prefix (comma separated)
//   node scripts/shots.mjs --out=shots/r2  output folder
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const OUT = resolve(ROOT, args.out || 'shots/latest');
const only = args.only ? String(args.only).split(',') : null;
const want = (name) => !only || only.some((p) => name.startsWith(p));

if (!args['no-build']) execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
await mkdir(OUT, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = join(ROOT, 'dist', p);
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/sub/path/`.replace('/sub/path/', '/');

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const problems = [];
const external = [];

async function open(viewport, query = '', opts = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: !!opts.mobile, hasTouch: !!opts.mobile, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`));
  page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });
  await page.goto(base + query, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  if (!opts.noWorld) await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  else await page.waitForTimeout(600);
  return { context, page };
}

const shot = async (page, name, o = {}) => { await page.screenshot({ path: join(OUT, name + '.png'), ...o }); process.stdout.write(name + ' '); };

// reading-zone T for each beat, and the three in-between frames of every hand-off
const REST = [0.0, 0.32, 0.54, 0.34, 0.35, 0.46, 0.35, 0.35, 0.44];
const beatsT = REST.map((r, i) => i + r);
const betweens = [];
for (let i = 0; i < 8; i++) betweens.push([`${i}${i + 1}a`, i + 0.74], [`${i}${i + 1}b`, i + 0.88], [`${i}${i + 1}c`, i + 1.03]);

async function route(prefix, viewport, mobile) {
  const names = [...beatsT.map((_, i) => `${prefix}-b${i}`), ...betweens.map(([n]) => `${prefix}-t${n}`), `${prefix}-b2early`, `${prefix}-footer`];
  if (!names.some(want)) return;
  const { context, page } = await open(viewport, `?shot&q=${mobile ? 2 : 3}`, { mobile });
  for (let i = 0; i < beatsT.length; i++) {
    const name = `${prefix}-b${i}`;
    if (!want(name)) continue;
    await page.evaluate((t) => window.__seekT(t), beatsT[i]);
    await shot(page, name);
  }
  if (want(`${prefix}-b2early`)) { await page.evaluate(() => window.__seekT(2.2)); await shot(page, `${prefix}-b2early`); }
  for (const [n, t] of betweens) {
    const name = `${prefix}-t${n}`;
    if (!want(name)) continue;
    await page.evaluate((tt) => window.__seekT(tt), t);
    await shot(page, name);
  }
  if (want(`${prefix}-footer`)) { await page.evaluate(() => window.__seek(1)); await shot(page, `${prefix}-footer`); }
  await context.close();
}

const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

await route('d', DESK, false);
await route('p', PHONE, true);

// phone menu open
if (want('p-menu')) {
  const { context, page } = await open(PHONE, '?shot&q=2', { mobile: true });
  await page.click('.menu-btn');
  await page.waitForTimeout(900);
  await shot(page, 'p-menu');
  await context.close();
}

// hover, focus and the interactive object
if (want('d-state')) {
  const { context, page } = await open(DESK, '?shot&q=3');
  await page.hover('.nav a:nth-child(2)');
  await page.waitForTimeout(500);
  await shot(page, 'd-state-hover-nav', { clip: { x: 720, y: 0, width: 720, height: 120 } });
  await page.hover('.hdr__start');
  await page.waitForTimeout(500);
  await shot(page, 'd-state-hover-start', { clip: { x: 720, y: 0, width: 720, height: 120 } });
  await page.mouse.move(400, 500);
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  await shot(page, 'd-state-focus-nav', { clip: { x: 0, y: 0, width: 1440, height: 120 } });
  await page.evaluate(() => window.__seekT(8.44));
  await page.hover('#copy');
  await page.waitForTimeout(500);
  await shot(page, 'd-state-hover-copy');
  await page.focus('.b8 .btn--start');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  await page.waitForTimeout(500);
  await shot(page, 'd-state-focus-mail');
  await page.click('#copy');
  await page.waitForTimeout(300);
  await shot(page, 'd-state-copied', { clip: { x: 0, y: 450, width: 900, height: 450 } });
  // the model: scrub apart, then drag to spin
  await page.evaluate(() => window.__seekT(5.46));
  await page.evaluate(() => { const s = document.querySelector('#scrub'); s.value = '100'; s.dispatchEvent(new Event('input')); });
  await page.mouse.move(1000, 400); await page.mouse.down(); await page.mouse.move(1120, 420, { steps: 6 }); await page.mouse.up();
  await page.evaluate(() => window.__settle(3));
  await shot(page, 'd-state-model-apart');
  await page.evaluate(() => { const s = document.querySelector('#scrub'); s.value = '0'; s.dispatchEvent(new Event('input')); });
  await page.evaluate(() => window.__settle(3));
  await shot(page, 'd-state-model-closed');
  // the back of the model: the board's print
  await page.evaluate(() => { window.__explode(0.62); window.__spin(3.6); });
  await page.evaluate(() => window.__settle(3));
  await shot(page, 'd-state-model-back');
  await page.evaluate(() => window.__spin(0.66));
  // pointer lamp on the wall
  await page.evaluate(() => window.__seekT(1.4));
  await page.mouse.move(520, 380);
  await page.evaluate(() => window.__settle(14));
  await shot(page, 'd-state-lamp');
  await context.close();
}

// reduced motion: a document over held frames
if (want('rm')) {
  for (const [prefix, vp, mobile] of [['rm-d', DESK, false], ['rm-p', PHONE, true]]) {
    if (!want(prefix)) continue;
    const { context, page } = await open(vp, `?shot&q=${mobile ? 2 : 3}`, { mobile, reduced: true });
    const count = await page.evaluate(() => document.querySelectorAll('.beat').length);
    for (const i of [0, 2, 4, 5, 8]) {
      if (i >= count) continue;
      await page.evaluate((k) => { document.querySelectorAll('.beat')[k].scrollIntoView(); }, i);
      await page.evaluate(() => window.__settle(3));
      await shot(page, `${prefix}-b${i}`);
    }
    await context.close();
  }
}

// no WebGL: the drawn plan
if (want('nogl')) {
  const { context, page } = await open(DESK, '?nogl', { noWorld: true });
  await shot(page, 'nogl-d-top');
  await page.evaluate(() => document.querySelector('#price').scrollIntoView());
  await page.waitForTimeout(300);
  await shot(page, 'nogl-d-price');
  await context.close();
  const p = await open(PHONE, '?nogl', { noWorld: true, mobile: true });
  await shot(p.page, 'nogl-p-top');
  await p.context.close();
}

// the opening, frame by frame (time driven, so not perfectly repeatable in software rendering)
if (want('intro')) {
  const context = await browser.newContext({ viewport: DESK, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(base + '?q=3', { waitUntil: 'commit' });
  for (const ms of [250, 900, 2000, 4000]) { await page.waitForTimeout(ms === 250 ? 250 : ms - 250); await shot(page, `intro-${ms}`); }
  await context.close();
}

// other window shapes: a short laptop window, a mid-width window, a phone on its side
if (want('v')) {
  const SHAPES = [['v1366x700', { width: 1366, height: 700 }, false], ['v1024x700', { width: 1024, height: 700 }, false], ['v844x390', { width: 844, height: 390 }, true]];
  for (const [prefix, vp, mobile] of SHAPES) {
    if (!want(prefix)) continue;
    const { context, page } = await open(vp, `?shot&q=${mobile ? 2 : 3}`, { mobile });
    for (let i = 0; i < beatsT.length; i++) { await page.evaluate((t) => window.__seekT(t), beatsT[i]); await shot(page, `${prefix}-b${i}`); }
    await page.evaluate(() => { window.__seekT(5.46); const s = document.querySelector('#scrub'); s.value = '100'; s.dispatchEvent(new Event('input')); window.__spin(0); return window.__settle(3); });
    await shot(page, `${prefix}-b5-apart-front`);
    await page.evaluate(() => window.__library(true, 2));
    await page.waitForTimeout(600); await page.evaluate(() => window.__settle(2));
    await shot(page, `${prefix}-lib-signal`);
    await page.evaluate(() => document.querySelector('.lib__item.is-focus .lib__pick').click());
    await page.waitForTimeout(400); await page.evaluate(() => window.__settle(2));
    await shot(page, `${prefix}-lib-signal-picked`);
    await page.evaluate(() => window.__library(false));
    if (mobile || vp.width < 900) { await page.evaluate(() => window.__seekT(0.1)); await page.click('.menu-btn'); await page.waitForTimeout(900); await shot(page, `${prefix}-menu`); }
    await context.close();
    const files = (await readdir(OUT)).filter((f) => f.startsWith(prefix + '-') && f.endsWith('.png') && !f.includes('sheet')).sort();
    await sheetOf(`${prefix}-sheet`, files, 4, Math.round(440 * Math.min(1, vp.width / 1440) + 0), `${vp.width}x${vp.height}`);
  }
  if (want('v-rm')) {
    const { context, page } = await open(PHONE, '?shot&q=2', { mobile: true, reduced: true });
    await page.evaluate(() => window.scrollTo(0, document.querySelector('#process').offsetTop + 420));
    await page.evaluate(() => window.__settle(3));
    await shot(page, 'v-rm-p-header');
    await context.close();
    const d = await open(DESK, '?shot&q=3');
    const info = await d.page.evaluate(() => window.__info());
    await d.page.evaluate((p) => window.__seek(p), (info.beats[8].end + 150) / info.max);
    await shot(d.page, 'v-b8-leaving');
    await d.context.close();
  }
}

// the library: the doorway move, the room, each of the six samples, the picked state, and the other versions
if (want('lib')) {
  const NAMES = ['kiln', 'tideline', 'signal', 'atrium', 'orchard', 'brass'];
  {
    const { context, page } = await open(DESK, '?shot&q=3');
    await page.evaluate(() => window.__seekT(1.4));
    await page.evaluate(() => window.__library(true, 0));
    for (const [n, v] of [['1', 0.2], ['2', 0.42], ['3', 0.64], ['4', 0.84]]) {
      await page.evaluate((d) => window.__door(d), v);
      await shot(page, `lib-d-door${n}`);
    }
    await page.evaluate(() => window.__door(1));
    for (let i = 0; i < 6; i++) {
      await page.evaluate((k) => window.__library(true, k), i);
      await page.waitForTimeout(700);
      await page.evaluate(() => window.__settle(2));
      await shot(page, `lib-d-s${i + 1}-${NAMES[i]}`);
    }
    await page.evaluate(() => window.__library(true, 4));
    await page.click('.lib__item.is-focus .lib__pick');
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__settle(2));
    await shot(page, 'lib-d-picked');
    await page.focus('.lib__close');
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
    await page.waitForTimeout(300);
    await shot(page, 'lib-d-focus-close', { clip: { x: 720, y: 0, width: 720, height: 120 } });
    await page.click('.lib__note .lib__go');
    await page.waitForTimeout(4500);
    await page.evaluate(() => window.__seekT(8.44));
    await shot(page, 'lib-d-email');
    await context.close();
  }
  {
    const { context, page } = await open(PHONE, '?shot&q=2', { mobile: true });
    await page.evaluate(() => window.__seekT(0.2));
    await page.click('.menu-btn');
    await page.waitForTimeout(900);
    await shot(page, 'lib-p-menu');
    await page.evaluate(() => window.__library(true, 0));
    await page.evaluate(() => window.__door(0.5));
    await shot(page, 'lib-p-door');
    await page.evaluate(() => window.__door(1));
    for (const i of [0, 1, 2, 3, 4, 5]) {
      await page.evaluate((k) => window.__library(true, k), i);
      await page.waitForTimeout(700);
      await page.evaluate(() => window.__settle(2));
      await shot(page, `lib-p-s${i + 1}-${NAMES[i]}`);
    }
    await page.tap('.lib__item.is-focus .lib__pick');
    await page.waitForTimeout(400);
    await page.evaluate(() => window.__settle(2));
    await shot(page, 'lib-p-picked');
    await context.close();
  }
  {
    // reduced motion: opened the way a visitor would, by the header link; no doorway travel
    const { context, page } = await open(DESK, '?shot&q=3', { reduced: true });
    await page.click('.nav__lib');
    await page.waitForTimeout(900);
    await page.evaluate(() => window.__settle(3));
    await shot(page, 'lib-rm-d');
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(600);
    await page.evaluate(() => window.__settle(3));
    await shot(page, 'lib-rm-d-signal');
    await context.close();
  }
  {
    const { context, page } = await open(DESK, '?nogl', { noWorld: true });
    await page.click('.nav__lib');
    await page.waitForTimeout(600);
    await shot(page, 'lib-nogl-d');
    await context.close();
    const p = await open(PHONE, '?nogl', { noWorld: true, mobile: true });
    await p.page.click('.menu-btn');
    await p.page.waitForTimeout(700);
    await p.page.click('.menu a[href="#library"]');
    await p.page.waitForTimeout(700);
    await shot(p.page, 'lib-nogl-p');
    await p.context.close();
  }
}

async function sheetOf(name, list, cols, tileW, label) {
  if (!list.length) return;
  const html = `<!doctype html><body style="margin:0;background:#0A1216;color:#ECE7DB;font:11px sans-serif"><div style="display:grid;grid-template-columns:repeat(${cols},${tileW}px);gap:6px;padding:10px;align-items:start">${list.map((f) => `<figure style="margin:0"><img src="file://${join(OUT, f)}" style="width:${tileW}px;display:block"><figcaption style="padding:3px 0;opacity:.7">${f.replace('.png', '')}</figcaption></figure>`).join('')}</div><p style="padding:0 10px 10px">${label}</p></body>`;
  const tmp = join(OUT, `_${name}.html`);
  await writeFile(tmp, html);
  const context = await browser.newContext({ viewport: { width: cols * (tileW + 6) + 20, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto('file://' + tmp);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: true });
  await context.close();
  process.stdout.write(`${name} `);
}
if (!only || args.sheet) {
  const all = (await readdir(OUT)).filter((f) => f.startsWith('lib-') && f.endsWith('.png') && !f.includes('sheet') && !f.includes('focus'));
  await sheetOf('lib-sheet', all.filter((f) => !f.includes('-p-') && !f.endsWith('-p.png')).sort(), 4, 440, 'Library, desktop 1440x900: doorway, six samples, picked, email, reduced motion, no WebGL.');
  await sheetOf('lib-p-sheet', all.filter((f) => f.includes('-p-') || f.endsWith('-p.png')).sort(), 5, 300, 'Library, phone 390x844.');
}

// contact sheets: one image of the whole route per viewport
async function sheet(prefix, cols, tileW, label) {
  const files = (await readdir(OUT)).filter((f) => f.startsWith(prefix + '-') && f.endsWith('.png') && !f.includes('state') && !f.includes('sheet'));
  if (!files.length) return;
  const order = [];
  for (let i = 0; i < 9; i++) {
    order.push(`${prefix}-b${i}.png`);
    for (const s of ['a', 'b', 'c']) order.push(`${prefix}-t${i}${i + 1}${s}.png`);
  }
  order.push(`${prefix}-footer.png`);
  const list = order.filter((f) => files.includes(f));
  const html = `<!doctype html><body style="margin:0;background:#0A1216;color:#ECE7DB;font:11px sans-serif"><div style="display:grid;grid-template-columns:repeat(${cols},${tileW}px);gap:6px;padding:10px">${list.map((f) => `<figure style="margin:0"><img src="file://${join(OUT, f)}" style="width:${tileW}px;display:block"><figcaption style="padding:3px 0;opacity:.7">${f.replace('.png', '')}</figcaption></figure>`).join('')}</div><p style="padding:0 10px 10px">${label}</p></body>`;
  const tmp = join(OUT, `_${prefix}-sheet.html`);
  await writeFile(tmp, html);
  const context = await browser.newContext({ viewport: { width: cols * (tileW + 6) + 20, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto('file://' + tmp);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(OUT, `${prefix}-sheet.png`), fullPage: true });
  await context.close();
  process.stdout.write(`${prefix}-sheet `);
}
if (!only || args.sheet) { await sheet('d', 4, 440, 'Desktop 1440x900. Rows: beat, then three hand-off frames.'); await sheet('p', 8, 190, 'Phone 390x844.'); }

await browser.close();
server.close();
console.log('\n');
console.log(problems.length ? 'CONSOLE PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'console: clean');
console.log(external.length ? 'EXTERNAL REQUESTS:\n' + [...new Set(external)].join('\n') : 'network: no requests left the origin');
await writeFile(join(OUT, '_log.txt'), `problems:\n${[...new Set(problems)].join('\n')}\nexternal:\n${[...new Set(external)].join('\n')}\n`);
