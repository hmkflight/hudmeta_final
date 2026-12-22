// All six sites side by side: full view, phone, a 200 px thumbnail, and the layout in grey.   node scripts/six.mjs   (after site.mjs all --both)
import { join, resolve } from 'node:path'; import { fileURLToPath } from 'node:url'; import { readFile } from 'node:fs/promises';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const OUT = resolve(fileURLToPath(import.meta.url), '../../shots/round4'), K = ['kiln', 'tideline', 'signal', 'atrium', 'orchard', 'brass'];
const uri = async (f) => 'data:image/png;base64,' + (await readFile(join(OUT, f + '.png'))).toString('base64');
const row = async (v, w, css = '') => `<div style="display:flex;gap:10px;margin-bottom:14px">${(await Promise.all(K.map((k) => uri(`${k}-${v}-y000`)))).map((u) => `<img src="${u}" style="width:${w}px;${css}">`).join('')}</div>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 6 * 330 + 40, height: 800 } });
await p.setContent(`<body style="margin:0;padding:12px;background:#22282a">${await row('d', 320)}${await row('p', 320)}${await row('d', 200)}${await row('d', 320, 'filter:grayscale(1)')}`);
await p.waitForTimeout(500); await p.screenshot({ path: join(OUT, 'sheet-six.png'), fullPage: true }); await b.close();
