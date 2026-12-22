// node scripts/probe.mjs <query#hash> <w> <h> "<async js>"   run something in the built page and print it
import { readFile } from 'node:fs/promises'; import { createServer } from 'node:http'; import { join, resolve, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const server = createServer(async (q, r) => { try { const p = new URL(q.url, 'http://x').pathname; const f = join(ROOT, 'dist', p.endsWith('/') ? p + 'index.html' : p); r.writeHead(200, { 'content-type': { '.html': 'text/html' }[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const [, , query, w, h, js, shot] = process.argv;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const mobile = Number(w) < 600;
const page = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile })).newPage();
page.on('console', (m) => { if (!/ReadPixels|KHR_parallel/.test(m.text())) console.log('[c]', m.text().slice(0, 600)); }); page.on('pageerror', (e) => console.log('[e]', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/${query}`, { waitUntil: 'load' });
if (!/nogl/.test(query)) await page.waitForFunction(() => window.__info?.().ready, null, { timeout: 120000 });
await page.evaluate(() => document.fonts.ready);
console.log(JSON.stringify(await page.evaluate(`(async()=>{${js}})()`), null, 1));
if (shot) await page.screenshot({ path: shot });
await b.close(); server.close();
