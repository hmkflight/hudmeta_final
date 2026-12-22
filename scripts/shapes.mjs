// The six sites, their first and a later view, and the room, at other window shapes.   node scripts/shapes.mjs
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT = resolve(fileURLToPath(import.meta.url), '../..'), html = await readFile(join(ROOT, 'dist/index.html'));
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }); await new Promise((r) => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
for (const [w, h, m] of [[1366, 700, false], [1920, 1080, false], [844, 390, true], [768, 1024, true]]) {
  if (process.argv[2] && process.argv[2] !== `${w}x${h}`) continue;
  const page = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: m, hasTouch: m })).newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/?shot&q=1`); await page.waitForFunction(() => window.__info?.().ready, null, { timeout: 120000 });
  const rows = [];
  for (let i = 0; i < 6; i++) {
    const row = []; const snap = async () => row.push('data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 82 })).toString('base64'));
    await page.evaluate((k) => window.__library(true, k), i); await page.waitForTimeout(650); await snap();
    for (const s of [0, 1, 2, 3]) { await page.evaluate(([k, j]) => window.__site(k, {}).then(() => { const st = document.querySelectorAll('.site:not([inert]) [data-stop]'); return window.__site(k, { y: Number(st[j].dataset.stop) }); }), [i, s]); await page.waitForTimeout(60); await snap(); }
    rows.push(row);
  }
  await page.context().close();
  const tw = Math.round(w > h ? 380 : 230); const s = await b.newPage({ viewport: { width: 5 * (tw + 6) + 12, height: 600 } });
  await s.setContent(`<body style="margin:0;background:#22282a"><div style="padding:6px">${rows.map((r) => `<div style="display:flex;gap:6px;margin-bottom:6px">${r.map((x) => `<img src="${x}" style="width:${tw}px">`).join('')}</div>`).join('')}</div>`);
  await s.waitForTimeout(300); await s.screenshot({ path: join(ROOT, `shots/round4/sheet-shape-${w}x${h}.png`), fullPage: true }); await s.close();
}
await b.close(); server.close();
