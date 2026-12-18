// Debug helper: node scripts/eval.mjs <width> <height> <T> "<js expression>" [query]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const [w, h, T, expr, query = '?shot&q=3', shotPath] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try { let p = new URL(req.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; const f = join(ROOT, 'dist', p); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const mobile = Number(w) < 800;
const ctx = await browser.newContext({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
page.on('console', (m) => console.log('[console]', m.type(), m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/${query}`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
if (!query.includes('nogl')) await page.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 120000 });
if (T !== 'x') await page.evaluate((t) => window.__seekT(Number(t)), T);
const out = await page.evaluate(expr);
console.log(JSON.stringify(out, null, 1));
if (shotPath) await page.screenshot({ path: shotPath });
await browser.close(); server.close();
