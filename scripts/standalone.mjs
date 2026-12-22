// Fold the whole site into one file, dist/index.html: no asset requests at all.
// A sandboxed frame with an opaque origin cannot fetch sibling module files without CORS headers, and a srcdoc
// frame has no siblings. One file runs in both, from any path, and from file://.
import { execSync } from 'node:child_process';
import { readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const TMP = join(ROOT, '.standalone');
execSync('npx vite build', { cwd: ROOT, stdio: 'inherit', env: { ...process.env, STANDALONE: '1' } });
let html = await readFile(join(TMP, 'index.html'), 'utf8');
const assets = await readdir(join(TMP, 'assets'));
for (const f of assets) {
  const body = await readFile(join(TMP, 'assets', f), 'utf8');
  if (f.endsWith('.css')) {
    html = html.replace(new RegExp(`<link[^>]+href="[^"]*${f.replace(/[.]/g, '\\.')}"[^>]*>`), () => `<style>${body}</style>`);
  } else if (f.endsWith('.js')) {
    // the library's stills are pictures, not code: they travel as data beside the script, so the browser never has to parse them as JavaScript
    const stills = [];
    let js = body.replace(/(["'`])(data:image\/webp;base64,[A-Za-z0-9+/=]+)\1/g, (_m, _q, uri) => `__stills[${stills.push(uri) - 1}]`);
    if (stills.length) { js = `const __stills=JSON.parse(document.getElementById('stills').textContent);${js}`; html = html.replace('</head>', () => `  <script type="application/json" id="stills">${JSON.stringify(stills)}</script>\n</head>`); }
    html = html.replace(new RegExp(`<script[^>]+src="[^"]*${f.replace(/[.]/g, '\\.')}"[^>]*></script>`), () => `<script type="module">${js.replace(/<\/script/g, '<\\/script')}</script>`);
  }
}
if (/assets\//.test(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''))) throw new Error('an asset reference survived');
await writeFile(join(ROOT, 'dist', 'index.html'), html);
await rm(TMP, { recursive: true, force: true });
console.log(`dist/index.html (single file)  ${(html.length / 1024).toFixed(0)} kB`);
