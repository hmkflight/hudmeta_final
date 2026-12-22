// Render the held picture of each site from its own shader: src/sites/stills/<site>-w.webp and -t.webp.
//   node scripts/bake.mjs atrium,kiln   (needs a build; build again afterwards so the page carries them)
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const KEYS = ['kiln', 'tideline', 'signal', 'atrium', 'orchard', 'brass'];
const names = (process.argv[2] || 'all') === 'all' ? KEYS : process.argv[2].split(',');
await mkdir(join(ROOT, 'src/sites/stills'), { recursive: true });
const html = await readFile(join(ROOT, 'dist/index.html'));
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
for (const [suffix, vp, dsf, w, h] of [['w', { width: 1440, height: 900 }, 1, 1200, 750], ['t', { width: 390, height: 844 }, 2, 546, 1182]]) {
  const page = await (await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: dsf > 1, hasTouch: dsf > 1 })).newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/?shot&bare&q=3`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__info?.().ready, null, { timeout: 120000 });
  for (const n of names) {
    await page.evaluate((i) => window.__site(i, {}), KEYS.indexOf(n));
    await page.evaluate(() => { document.querySelector('.lib').style.visibility = 'hidden'; return window.__settle(2); });
    await page.screenshot({ path: '/tmp/_bake.png' });
    await page.evaluate(() => { document.querySelector('.lib').style.visibility = ''; });
    const out = join(ROOT, `src/sites/stills/${n}-${suffix}.webp`);
    console.log(execFileSync('python3', ['-c', `from PIL import Image;import os;im=Image.open('/tmp/_bake.png').convert('RGB').resize((${w},${h}),Image.LANCZOS);im.save('${out}','WEBP',quality=66,method=6);print('${n}-${suffix}',round(os.path.getsize('${out}')/1024,1),'kB')`]).toString().trim());
    const extra = { kiln: 3, tideline: 3, atrium: 4 }[n] || 0;
    for (let k = 1; k <= extra; k++) {
      await page.evaluate(([i, y]) => window.__site(i, { y }), [KEYS.indexOf(n), k / extra]);
      await page.evaluate(() => { document.querySelector('.lib').style.visibility = 'hidden'; return window.__settle(2); });
      await page.screenshot({ path: '/tmp/_bake.png' });
      await page.evaluate(() => { document.querySelector('.lib').style.visibility = ''; });
      console.log(execFileSync('python3', ['-c', `from PIL import Image;im=Image.open('/tmp/_bake.png').convert('RGB').resize((${Math.round(w * 0.8)},${Math.round(h * 0.8)}),Image.LANCZOS);im.save('${out.replace('.webp', k + '.webp')}','WEBP',quality=54,method=6);print('${n} still',${k})`]).toString().trim());
    }
    if (n === 'brass') {
      // the whole horn on one long picture: a band from the middle of many views, faded into each other so the light has no seams
      const max = await page.evaluate(() => { const s = document.querySelector('.s-brass [data-scroll]'); return [s.scrollHeight, s.clientHeight]; });
      const [total, vh] = max, step = vh * 0.25, ys = [0]; for (let y = step; y < total - vh; y += step) ys.push(y); ys.push(total - vh);
      for (let k = 0; k < ys.length; k++) { await page.evaluate(([i, y]) => window.__site(i, { y }), [5, ys[k] / (total - vh)]); await page.evaluate(() => { document.querySelector('.lib').style.visibility = 'hidden'; return window.__settle(2); }); await page.screenshot({ path: `/tmp/_horn${k}.png` }); await page.evaluate(() => { document.querySelector('.lib').style.visibility = ''; }); }
      const py = `
import json, numpy as np
from PIL import Image
ys=json.loads('${JSON.stringify(ys)}'); total=${total}; vh=${vh}; d=${dsf}
W=Image.open('/tmp/_horn0.png').width
acc=np.zeros((int(total*d),W,3)); wt=np.zeros((int(total*d),1,1))
for k,y in enumerate(ys):
    im=np.asarray(Image.open(f'/tmp/_horn{k}.png').convert('RGB')).astype(float); H=im.shape[0]
    u=np.arange(H)/H; w=np.clip(1-np.abs(u-.45)/.27,0,1)
    if k==0: w=np.where(u<.45,1,w)
    if k==len(ys)-1: w=np.where(u>.45,1,w)
    a=int(round(y*d)); h=min(H,acc.shape[0]-a); acc[a:a+h]+=im[:h]*w[:h,None,None]; wt[a:a+h]+=w[:h,None,None]
im=Image.fromarray((acc/np.maximum(wt,1e-6)).clip(0,255).astype('uint8')); s=${suffix === 'w' ? 1000 : 520}/W
im=im.resize((int(W*s),int(im.height*s)),Image.LANCZOS); im.save('${out.replace('.webp', '1.webp')}','WEBP',quality=58,method=6); print('horn',im.size)`;
      console.log(execFileSync('python3', ['-c', py]).toString().trim());
    }
  }
}
await browser.close(); server.close();
