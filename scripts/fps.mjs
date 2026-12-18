// Frame-time sample. On this machine WebGL runs in software, so these numbers describe the CPU rasteriser, not a GPU.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const server = createServer(async (req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(await readFile(join(ROOT, 'dist/index.html'))); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, vp, q, mobile] of [['desktop 1440x900, tier locked at 3', { width: 1440, height: 900 }, '?q=3', false], ['desktop 1440x900, adaptive', { width: 1440, height: 900 }, '', false], ['phone 390x844, adaptive', { width: 390, height: 844 }, '', true]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/${q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
  await page.waitForTimeout(12000);
  const r = await page.evaluate(() => new Promise((resolve) => {
    const times = []; let last = performance.now(); const start = last; const max = document.documentElement.scrollHeight - innerHeight;
    const tick = (now) => { times.push(now - last); last = now; window.scrollTo(0, ((now - start) / 20000) * max); if (now - start < 20000) requestAnimationFrame(tick); else { times.sort((a, b) => a - b); resolve({ frames: times.length, medianMs: times[Math.floor(times.length / 2)], p95Ms: times[Math.floor(times.length * 0.95)], tier: window.__info().quality }); } };
    requestAnimationFrame(tick);
  }));
  console.log(`${name}: median ${r.medianMs.toFixed(0)} ms (${(1000 / r.medianMs).toFixed(1)} fps), p95 ${r.p95Ms.toFixed(0)} ms, ended on quality tier ${r.tier}`);
  await ctx.close();
}
await browser.close(); server.close();
