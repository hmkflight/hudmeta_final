// Look at one site's shader on its own, small and fast.
//   node scripts/art.mjs atrium --p=0,0.25,0.5 --arr=1 --w=720 --h=450 --out=/tmp/a.png [--t=4] [--eye=0,0,1] [--steps=1]
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const args = Object.fromEntries(process.argv.slice(3).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const name = process.argv[2];
const W = Number(args.w || 720), H = Number(args.h || 450);
const { SITE_HEAD } = await import(pathToFileURL(resolve(ROOT, 'src/sites/glsl.ts')));
const mod = await import(pathToFileURL(resolve(ROOT, `src/sites/${name}.ts`)));
const art = mod.art;
const list = (s, d) => (s === undefined ? d : String(s).split(',').map(Number));
const eye = list(args.eye, [0, 0, 1]);
const shots = [];
for (const p of list(args.p, [0])) for (const arr of list(args.arr, [1])) {
  const u = art.state({ p, arr, t: Number(args.t ?? 4), aspect: W / H, ptr: [0, 0], still: false, extra: args.x ? JSON.parse(args.x) : {} });
  shots.push({ p, arr, u: { uRes: [W, H], uAspect: W / H, uT: Number(args.t ?? 4), uArr: arr, uEye: eye, uSteps: Number(args.steps || 1), ...u } });
}
const frag = '#version 300 es\n#define varying in\n#define texture2D texture\nprecision highp float;\nout highp vec4 pc_o;\n#define gl_FragColor pc_o\n' + SITE_HEAD + art.frag;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const page = await browser.newPage({ viewport: { width: W, height: (H + 6) * shots.length }, deviceScaleFactor: 1 });
page.on('console', (m) => console.log(m.text()));
await page.setContent('<body style="margin:0;background:#000"></body>');
await page.evaluate(({ frag, shots, W, H }) => {
  for (const s of shots) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.style.cssText = 'display:block;margin-bottom:6px'; document.body.append(c);
    const g = c.getContext('webgl2', { preserveDrawingBuffer: true });
    const sh = (t, src) => { const o = g.createShader(t); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { const l = g.getShaderInfoLog(o); const n = Number((l.match(/0:(\d+)/) || [])[1]); console.log(l + '\n' + src.split('\n').slice(Math.max(0, n - 3), n + 1).join('\n')); } return o; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 a; out vec2 vUv; void main(){ vUv = a*.5+.5; gl_Position = vec4(a,0.,1.); }')); g.attachShader(p, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(p); g.useProgram(p);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    for (const [k, v] of Object.entries(s.u)) {
      const l = g.getUniformLocation(p, k) || g.getUniformLocation(p, k + '[0]'); if (!l) continue;
      if (typeof v === 'number') g.uniform1f(l, v);
      else if (v.stride) g['uniform' + v.stride + 'fv'](l, new Float32Array(v.data));
      else g['uniform' + v.length + 'f'](l, ...v);
    }
    g.viewport(0, 0, W, H); const t0 = performance.now(); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); console.log(`p=${s.p} arr=${s.arr} ${(performance.now() - t0).toFixed(0)} ms`);
  }
}, { frag, shots, W, H });
await page.screenshot({ path: args.out || `/tmp/art-${name}.png` });
await browser.close();
