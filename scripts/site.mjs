// Look at one site of the library, inside the built page.
//   node scripts/site.mjs atrium [--p=0,.25,.5,.75,1] [--phone] [--both] [--extra] [--out=shots/round4] [--no-build]
// --extra adds the room, the way in, the arrival, reduced motion and no WebGL.
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const args = Object.fromEntries(process.argv.slice(3).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const KEYS = ['kiln', 'tideline', 'signal', 'atrium', 'orchard', 'brass'];
const names = process.argv[2] === 'all' ? KEYS : process.argv[2].split(',');
const OUT = resolve(ROOT, args.out || 'shots/round4');
await mkdir(OUT, { recursive: true });
if (!args['no-build']) execSync('npm run build', { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer(async (req, res) => { try { let p = new URL(req.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; const f = join(ROOT, 'dist', p); const b = await readFile(f); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const problems = [];
const DESK = { width: Number(args.w || 1440), height: Number(args.h || 900) }, PHONE = { width: 390, height: 844 };
const open = async (vp, query, o = {}) => {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: !!o.mobile, hasTouch: !!o.mobile, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels/.test(m.text())) problems.push(m.text().slice(0, 1500)); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto(base + query, { waitUntil: 'load' });
  if (!o.nogl) await page.waitForFunction(() => window.__info?.().ready, null, { timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
};
const P = args.p ? String(args.p).split(',').map(Number) : [0, 0.25, 0.5, 0.75, 1];
const sheet = async (file, list, cols, w) => {
  const ctx = await browser.newContext({ viewport: { width: cols * (w + 8) + 16, height: 600 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const tmp = join(OUT, '_sheet.html');
  await writeFile(tmp, `<body style="margin:0;background:#22282a;color:#ddd;font:11px sans-serif"><div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:8px;padding:8px;align-items:start">${list.map((f) => `<figure style="margin:0"><img src="file://${join(OUT, f)}.png" style="width:${w}px;display:block"><figcaption style="padding:2px 0">${f}</figcaption></figure>`).join('')}</div>`);
  await page.goto('file://' + tmp); await page.waitForLoadState('networkidle');
  await page.screenshot({ path: join(OUT, file + '.png'), fullPage: true });
  await ctx.close();
};
for (const name of names) {
  const i = KEYS.indexOf(name);
  for (const mobile of args.both ? [false, true] : [!!args.phone]) {
    const pre = `${name}-${mobile ? 'p' : 'd'}`, list = [];
    const { ctx, page } = await open(mobile ? PHONE : DESK, `?shot&q=${mobile ? 2 : 3}`, { mobile });
    const snap = async (n) => { await page.screenshot({ path: join(OUT, `${pre}-${n}.png`) }); list.push(`${pre}-${n}`); };
    if (args.extra) {
      await page.evaluate((k) => window.__library(true, k), i);
      await page.waitForTimeout(700);
      await snap('room');
      for (const s of [0.35, 0.7, 0.92]) { await page.evaluate(([k, v]) => window.__site(k, { push: v, arr: 1 }), [i, s]); await snap(`in${Math.round(s * 100)}`); }
      for (const a of [-0.45, 0.02, 0.35, 0.65]) { await page.evaluate(([k, v]) => window.__site(k, { push: 1, arr: v }), [i, a]); await page.waitForTimeout(80); await snap(`arr${a < 0 ? 'm' : ''}${Math.round(Math.abs(a) * 100)}`); }
    }
    // by default, the site's own resting places
    const at = args.p ? P : await page.evaluate((k) => window.__site(k, {}).then(() => [...document.querySelectorAll('.site:not([inert]) [data-stop]')].map((e) => Number(e.dataset.stop))), i);
    for (const p of at) {
      await page.evaluate(([k, y]) => window.__site(k, { y }), [i, p]);
      await page.evaluate(() => window.__settle(2));
      await page.waitForTimeout(80);
      await snap(`y${String(Math.round(p * 100)).padStart(3, '0')}`);
    }
    if (args.over) console.log(pre, await page.evaluate(() => { const s = document.querySelector('.site:not([inert])'); const out = []; s.querySelectorAll('h3,h4,p,a,button,li').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width && (b.right > innerWidth + 1 || b.left < -1)) out.push(`${e.className || e.tagName}:${Math.round(b.left)}-${Math.round(b.right)}`); }); return out.join(' '); }));
    await ctx.close();
    if (args.extra) {
      const r = await open(mobile ? PHONE : DESK, `?shot&q=${mobile ? 2 : 3}#library/${name}`, { mobile, reduced: true });
      await r.page.evaluate((k) => window.__site(k, {}), i);
      await r.page.evaluate(() => { const s = document.querySelector('.site:not([inert]) [data-scroll]'); s.scrollTop = innerHeight * 1.0; return window.__settle(2); });
      await r.page.screenshot({ path: join(OUT, `${pre}-rm.png`) }); list.push(`${pre}-rm`);
      await r.ctx.close();
      const n = await open(mobile ? PHONE : DESK, `?nogl#library/${name}`, { mobile, nogl: true });
      await n.page.waitForTimeout(500);
      await n.page.screenshot({ path: join(OUT, `${pre}-nogl.png`) }); list.push(`${pre}-nogl`);
      await n.ctx.close();
    }
    if (list.length > 1) await sheet(`sheet-${pre}`, list, mobile ? Math.min(list.length, 7) : Math.min(list.length, 3), mobile ? 270 : 620);
  }
}
await browser.close(); server.close();
console.log(problems.length ? 'PROBLEMS\n' + [...new Set(problems)].join('\n') : 'console clean');
