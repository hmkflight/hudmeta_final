// Hosting checks: a deep sub-path, a sandboxed frame, a srcdoc frame, and file://.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const PREFIX = '/clients/hudmeta/v1/';
const standalone = await readFile(join(ROOT, 'dist/index.html'), 'utf8');
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/sandbox') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<body style="margin:0"><iframe id="f" sandbox="allow-scripts" src="${PREFIX}index.html?q=0" style="width:100vw;height:100vh;border:0"></iframe>`); }
  if (u.pathname === '/srcdoc') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:100vw;height:100vh;border:0"></iframe><script>document.getElementById('f').srcdoc = ${JSON.stringify(standalone).replace(/<\/script/g, '<\\/script')};</script>`); }
  if (!u.pathname.startsWith(PREFIX)) { res.writeHead(404); return res.end(); }
  try { let p = u.pathname.slice(PREFIX.length) || 'index.html'; const f = join(ROOT, 'dist', p); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function run(name, url, inFrame) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const bad = [], failed = [];
  page.on('console', (m) => { if (m.type() === 'error') bad.push(m.text().slice(0, 140)); });
  page.on('pageerror', (e) => bad.push(e.message.slice(0, 140)));
  page.on('requestfailed', (r) => failed.push(r.url().slice(-50)));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url().slice(-50)}`); });
  await page.goto(url, { waitUntil: 'load' });
  const target = inFrame ? page.frames()[1] : page.mainFrame();
  let ready = false;
  try { await target.waitForFunction(() => window.__info && window.__info().ready, null, { timeout: 60000 }); ready = true; } catch { ready = false; }
  const state = await target.evaluate(() => ({ cls: document.documentElement.className, h1: document.querySelector('h1')?.innerText.replace(/\n/g, ' '), font: document.fonts.check('900 40px "Big Shoulders Display"') })).catch((e) => ({ err: String(e).slice(0, 100) }));
  if (ready && inFrame) {
    // inside a sandbox: a nav click must still scroll, copy must not throw
    await target.click('.hdr a[href="#price"]');
    await page.waitForTimeout(4500);
    state.T = await target.evaluate(() => Number(window.__info().T.toFixed(2)));
    await target.evaluate(() => window.__seekT(8.44));
    await target.click('#copy');
    await page.waitForTimeout(300);
    state.copy = await target.evaluate(() => document.querySelector('#copy').innerText);
  }
  await page.screenshot({ path: join(ROOT, 'shots', `frame-${name}.png`) });
  console.log(`${ready && !bad.length && !failed.length ? 'PASS' : 'FAIL'}  ${name}  ready=${ready} ${JSON.stringify(state)} errors=${JSON.stringify(bad)} failed=${JSON.stringify(failed)}`);
  await ctx.close();
}
await run('subpath-single-file', `${base}${PREFIX}index.html?q=0`, false);
await run('subpath-split', `${base}${PREFIX}split/index.html?q=0`, false);
await run('sandbox-url-single-file', `${base}/sandbox`, true);
await run('sandbox-srcdoc-single-file', `${base}/srcdoc`, true);
await run('file-single-file', 'file://' + join(ROOT, 'dist/index.html'), false);
await browser.close(); server.close();
