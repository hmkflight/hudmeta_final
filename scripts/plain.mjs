// Every stop of every site in the two plain versions: no WebGL, and reduced motion.   node scripts/plain.mjs [--no-rm]
import { createServer } from 'node:http'; import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { join, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT = resolve(fileURLToPath(import.meta.url), '../..'), OUT = join(ROOT, 'shots/round4'); await mkdir(OUT, { recursive: true });
const html = await readFile(join(ROOT, 'dist/index.html'));
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }); await new Promise((r) => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const KEYS = ['kiln', 'tideline', 'signal', 'atrium', 'orchard', 'brass'];
for (const mode of process.argv.includes('--no-rm') ? ['nogl'] : ['nogl', 'rm']) for (const [pre, vp, m] of [['d', { width: 1440, height: 900 }, false], ['p', { width: 390, height: 844 }, true]]) {
  const page = await (await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: m, hasTouch: m, reducedMotion: mode === 'rm' ? 'reduce' : 'no-preference' })).newPage();
  const rows = [];
  for (const k of KEYS) {
    await page.goto('about:blank'); await page.goto(`http://127.0.0.1:${server.address().port}/?shot&q=1${mode === 'nogl' ? '&nogl' : ''}#library/${k}`);
    if (mode === 'rm') { await page.waitForFunction(() => window.__info?.().ready, null, { timeout: 120000 }); await page.evaluate((i) => window.__site(i, {}), KEYS.indexOf(k)); }
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
    const n = await page.evaluate(() => document.querySelectorAll('.site:not([inert]) [data-stop]').length); const row = [];
    for (let i = 0; i < n; i++) {
      await page.evaluate((j) => { const s = document.querySelector('.site:not([inert])'); const t = s.querySelectorAll('[data-stop]')[j]; const c = s.querySelector('[data-scroll]'); c.scrollTop = t.offsetTop; }, i);
      if (mode === 'rm') await page.evaluate(() => window.__settle(3)); await page.waitForTimeout(150);
      row.push('data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'));
    }
    rows.push(row);
  }
  const w = m ? 190 : 330;
  await page.context().close();
  const s = await b.newPage({ viewport: { width: 5 * (w + 6) + 12, height: 600 } });
  await s.setContent(`<body style="margin:0;background:#22282a"><div style="padding:6px">${rows.map((r) => `<div style="display:flex;gap:6px;margin-bottom:6px">${r.map((x) => `<img src="${x}" style="width:${w}px">`).join('')}</div>`).join('')}</div>`);
  await s.waitForTimeout(300); await s.screenshot({ path: join(OUT, `sheet-plain-${mode}-${pre}.png`), fullPage: true }); await s.close();
}
await b.close(); server.close();
