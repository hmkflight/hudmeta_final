// the two pictures a shared link shows, 1200 x 630. node scripts/nonprofits/share.mjs [url]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
const url = process.argv[2] ?? 'http://localhost:5191/', b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
mkdirSync('public/share', { recursive: true });
const shot = async (path, name, go) => { const g = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage(); await g.goto(url + path); await go(g); await g.screenshot({ path: `public/share/${name}.jpg`, type: 'jpeg', quality: 86 }); };
await shot('index.html', 'hudmeta', async (g) => { await g.waitForFunction('window.__info && window.__info().ready', null, { timeout: 90000 }); await g.waitForTimeout(6000); });
await shot('nonprofits/index.html', 'nonprofits', async (g) => { await g.waitForFunction("document.documentElement.classList.contains('ready')", null, { timeout: 90000 }); await g.addStyleTag({ content: '#bar,.hero p{visibility:hidden!important}' }); await g.waitForTimeout(5200); });
await b.close();
