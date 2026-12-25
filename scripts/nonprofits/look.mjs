// contact sheet of one world: scripts/slot node scripts/look.mjs table [pal=0] [cause=0] [acts=3] [only=desk|phone] [ps=0,.5,1]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process'; import { mkdirSync } from 'node:fs';
const [w, ...rest] = process.argv.slice(2), o = Object.fromEntries(rest.map(s => s.split('='))), dir = `shots/${w}`; mkdirSync(dir, { recursive: true });
const ps = (o.ps ?? '0,0.5,1,1.5,2,2.5,3,3.5,4').split(',').map(Number), port = process.env.PORT ?? 5190;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
for (const [n, vw, vh] of [['desk', 1280, 720], ['phone', 390, 844]]) {
  if (o.only && o.only !== n) continue;
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => /error|warn/i.test(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(m.text().slice(0, 300)));
  await pg.goto(`http://localhost:${port}/nonprofits/lab.html?w=${w}&pal=${o.pal ?? 0}&cause=${o.cause ?? 0}`); await pg.waitForFunction('window.ready', null, { timeout: 90000 });
  let k = 0; const files = [];
  for (const p of ps) { const i = await pg.evaluate(a => window.show(a), { p, acts: p >= 1.6 ? +(o.acts ?? 3) : 0, since: +(o.since ?? 9), t: +(o.t ?? 1 + p) }); const f = `${dir}/${n}-${String(k++).padStart(2, '0')}.jpg`; await pg.screenshot({ path: f, type: 'jpeg', quality: 82 }); files.push(f); if (Number.isInteger(p)) console.log(n, p, JSON.stringify(i)); }
  execFileSync('python3', ['scripts/nonprofits/sheet2.py', `${dir}/${n}-*.jpg`, `${dir}/${n}.jpg`, n === 'desk' ? '620' : '230', n === 'desk' ? '3' : '9']); await pg.close();
}
await b.close();
