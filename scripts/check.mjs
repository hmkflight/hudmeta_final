// Text checks that a search can do: banned words and patterns, word budget, bundle size.
//   node scripts/check.mjs
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const walk = async (dir, out = []) => {
  for (const f of await readdir(dir)) {
    const p = join(dir, f);
    const s = await stat(p);
    if (s.isDirectory()) await walk(p, out); else out.push(p);
  }
  return out;
};

// built from pieces so this file does not trip its own search
const j = (...p) => p.join('');
const words = [
  j('elev', 'ate'), j('seam', 'less'), j('un', 'lock'), j('un', 'leash'), j('em', 'power'), j('lever', 'age'), j('util', 'ize'), j('rob', 'ust'),
  j('hol', 'istic'), j('cutting', '-edge'), j('transform', 'ative'), j('del', 've'), j('har', 'ness'), j('stream', 'line'), j('next', '-level'),
  j('game', '-changer'), j('bes', 'poke'), j('craf', 'ted'), j('jour', 'ney'), j('reim', 'agine'), j('digital ', 'experiences'), j('bring your ', 'vision'),
];
const patterns = [
  [j('em ', 'dash'), /\u2014/],
  [j('not only', ' ... but also'), /not only[^.]{0,80}but also/i],
  [j("it's not X, ", "it's Y"), /it[’']s not [^.,]{1,40}, it[’']s/i],
  ['purple / indigo / violet', /\b(purple|indigo|violet)\b/i],
  ['gradient text', /background-clip:\s*text/i],
  ['backdrop blur (glass)', /backdrop-filter/i],
  ['banned display or stack faces', /\b(Inter|Roboto|Geist|Arial|Helvetica|system-ui|Space Grotesk|Poppins|Montserrat)\b/],
  ['monospace', /monospace|ui-monospace|Courier|Menlo/i],
  ['stock three.js', /TorusKnot|Icosahedron|MeshStandardMaterial|UnrealBloom|PointsMaterial/],
  ['tailwind', /tailwind/i],
  ['box-shadow', /box-shadow/i],
  ['border-radius on containers', /border-radius:\s*(?!0|50%)[0-9.]+(px|rem|em)/i],
];

const files = [
  ...(await walk(join(ROOT, 'src'))),
  join(ROOT, 'index.html'),
  // built output: the page, the stylesheet and our own chunks. Library chunks (three, gsap, lenis) are not ours to edit.
  ...(await walk(join(ROOT, 'dist')).catch(() => [])).filter((f) => ['.html', '.css'].includes(extname(f)) || /(index|World)-.*\.js$/.test(f)),
];
let hits = 0;
for (const f of files) {
  if (!['.ts', '.css', '.html', '.js'].includes(extname(f))) continue;
  let text = await readFile(f, 'utf8');
  const rel = f.replace(ROOT + '/', '');
  // the single-file page carries the libraries inline; search the page around them, and the font data is not text
  if (rel === 'dist/index.html') text = text.replace(/<script type="module">[\s\S]*?<\/script>/g, '').replace(/url\("?data:[^)]*\)/g, 'url()');
  for (const w of words) {
    const re = new RegExp(w, 'i');
    if (re.test(text)) { console.log(`HIT word "${w}" in ${rel}`); hits++; }
  }
  // the vendor chunk carries library names; only pattern-check our own files and the built page
  if (rel.startsWith('dist/split/assets/') && rel.endsWith('.js')) continue;
  for (const [name, re] of patterns) {
    const m = text.match(re);
    if (m) { console.log(`HIT ${name}: "${m[0]}" in ${rel}`); hits++; }
  }
}

// word budget on the visible page, navigation and footer excluded
const html = await readFile(join(ROOT, 'index.html'), 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const sections = main.split('<section').slice(1);
let total = 0;
for (const sec of sections) {
  const id = (sec.match(/id="([^"]+)"/) || [])[1];
  const n = strip('<section' + sec).split(' ').filter(Boolean).length;
  total += n;
  console.log(`words ${id}: ${n}`);
}
console.log(`words total (main): ${total}`);
if (/\?<\/h[12]>/.test(html)) { console.log('HIT question as heading'); hits++; }

// bundle
let js = 0;
for (const f of await walk(join(ROOT, 'dist')).catch(() => [])) {
  const buf = await readFile(f);
  const gz = gzipSync(buf).length;
  if (f.endsWith('.js')) js += gz;
  console.log(`${f.replace(ROOT + '/', '')}  ${(buf.length / 1024).toFixed(1)} kB  gzip ${(gz / 1024).toFixed(1)} kB`);
}
console.log(`split build, JS gzip total: ${(js / 1024).toFixed(1)} kB`);
const single = await readFile(join(ROOT, 'dist/index.html'), 'utf8').catch(() => '');
const inline = (single.match(/<script type="module">([\s\S]*?)<\/script>/) || [])[1] || '';
console.log(`single file, inline JS gzip: ${(gzipSync(Buffer.from(inline)).length / 1024).toFixed(1)} kB   whole file gzip: ${(gzipSync(Buffer.from(single)).length / 1024).toFixed(1)} kB`);
console.log(hits ? `${hits} hit(s) to fix` : 'text search: clean');
