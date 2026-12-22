// Signal. Five flags on one line, real cloth in hard daylight, then four blocks of color with a word printed across each.
import {
  Scene, PerspectiveCamera, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, WebGLRenderTarget, DepthTexture, NearestFilter, LinearFilter,
  LinearMipmapLinearFilter, DoubleSide, Vector2, Vector3, Vector4, Matrix4, CanvasTexture, RedFormat, type WebGLRenderer,
} from 'three';
import { ss, lerp, clamp01, $, $$, type Art, type Frame, type Geo, type Site } from './types.ts';

const CLOTH = /* glsl */ `
uniform float uT;
uniform float uWind;     // 0 calm to 1 streaming, raised by scroll speed
uniform vec4 uAt;        // hoist: x, y of its top corner, z, how far up the line it is (1 = home)
uniform vec4 uSize;      // fly length, hoist length, phase, slant of the line
uniform vec3 uPull;      // where the loose corner has been pulled to
uniform float uSheet;    // 1: a cloth that covers the view
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
vec3 cloth(vec2 q){
  float u = q.x, v = q.y;                       // u along the fly, v down the hoist
  if (uSheet > .5) {
    float x = (u - .5) * uSize.x, y = (.5 - v) * uSize.y;
    float ph = x * 1.5 + y * .7 - uT * (1.5 + 1.6 * uWind) + uSize.z;
    float z = .20 * sin(ph + .9 * vn(vec2(x * .7 - uT * .4, y * .9)) * 2.) + .10 * sin(ph * 2.3 + y * 1.6 + 1.) + .05 * sin(ph * 4.1 - y * 2.7);
    z += .12 * (vn(vec2(x * 1.6 - uT * .9, y * 1.9 + uT * .1)) - .5);
    z += uPull.z * exp(-dot(vec2(x, y) - uPull.xy, vec2(x, y) - uPull.xy) * 1.1);
    z *= 1. + .8 * uWind;
    return vec3(x + z * .22, y + z * .10, z);
  }
  float L = uSize.x, H = uSize.y, w = uT * (3.1 + 3.4 * uWind) + uSize.z;
  float A = (.022 + .15 * pow(u, .85)) * (1. + .35 * uWind);
  float k = u * L * 3.1 - w + v * 1.25;
  float n = vn(vec2(u * L * 1.4 - w * .35, v * 1.7 + uSize.z));
  float z = A * (sin(k + n * 1.5) + .42 * sin(k * 1.93 - v * 2.2 + 1.3) + .2 * sin(k * 3.7 + v * 5.));
  float sag = (.16 - .11 * uWind) * u * u * H * 1.5;
  float x = u * L * (.955 - .05 * abs(sin(k * .5))) + (v - .5) * .06 * sin(k * .7) * u;
  float y = -v * H - sag + u * .075 * sin(k * .62 + .8) + (.5 - v) * u * .1 * sin(k * .9);
  // tension runs out from the two corners that are tied on
  float c1 = sin(atan(v * H + .02, u * L + .05) * 17.) * exp(-u * 4.5) * .012;
  vec3 p = vec3(x + v * uSize.w, y, z + c1);
  // the pulled corner drags the cloth after it
  float pw = pow(u, 1.6) * pow(clamp(v, 0., 1.), 1.2);
  p += uPull * pw;
  p.z *= 1. - .6 * pw * clamp(length(uPull) * 1.4, 0., 1.);
  return p + uAt.xyz;
}
`;
const VERT = /* glsl */ `
${CLOTH}
uniform mat4 uShadowM;
varying vec2 vQ;
varying vec3 vW;
varying vec3 vN;
varying vec4 vS;
void main(){
  vec2 q = vec2(uv.x, 1. - uv.y);
  vQ = q;
  vec3 p = cloth(q);
  float e = .006;
  vec3 a = cloth(q + vec2(e, 0.)) - cloth(q - vec2(e, 0.)), b = cloth(q + vec2(0., e)) - cloth(q - vec2(0., e));
  vN = normalize(cross(b, a));
  vW = p;
  vS = uShadowM * vec4(p, 1.);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}
`;
const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uA;
uniform vec3 uB;
uniform float uMark;     // which code flag
uniform float uSheet;
uniform vec3 uWord;      // color of the printed word
uniform sampler2D uType;
uniform vec4 uTypeBox;   // where the word sits on the sheet: center and scale
uniform sampler2D uShadow;
uniform vec3 uSun;
uniform vec4 uSize;
uniform float uFlash;
varying vec2 vQ;
varying vec3 vW;
varying vec3 vN;
varying vec4 vS;
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float shade(vec3 s, float nl){
  if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  float o = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float d = texture2D(uShadow, s.xy + vec2(float(i), float(j)) * .0016).r; o += step(s.z - .0035, d); }
  return o / 9.;
}
void main(){
  vec3 n = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  if (dot(n, V) < 0.) n = -n;
  vec2 q = vQ;
  vec3 c = uA;
  float aa = fwidth(q.x) + fwidth(q.y);
  #define EDGE(d) clamp(.5 - (d) / aa, 0., 1.)
  if (uSheet < .5) {
    if (uMark > .5 && uMark < 1.5) c = mix(c, uB, EDGE(max(abs(q.x - .5), abs(q.y - .5)) - .2));                // a square in the middle
    else if (uMark > 1.5 && uMark < 2.5) c = mix(c, uB, EDGE(q.x - .5));                                         // two halves
    else if (uMark > 2.5 && uMark < 3.5) c = mix(c, uB, max(EDGE(abs(q.x - q.y) - .1), EDGE(abs(q.x + q.y - 1.) - .1))); // a saltire
    else if (uMark > 3.5) { vec2 k = step(.5, q); c = mix(c, uB, abs(k.x - k.y)); }                              // quarters
    // hems, and the tape along the hoist
    float hem = min(min(q.y, 1. - q.y) * uSize.y, (1. - q.x) * uSize.x);
    c *= 1. - .16 * smoothstep(.004, .0, abs(hem - .035));
    c = mix(c, vec3(.93), EDGE(q.x - .018));
  } else {
    vec2 w = vec2((q.x - .5) * uSize.x, (.5 - q.y) * uSize.y) - uTypeBox.xy; w /= uTypeBox.zw; 
    if (abs(w.x) < .5 && abs(w.y) < .5) { float m = texture2D(uType, w + .5).r; float f = max(fwidth(m), .02); c = mix(c, uWord, smoothstep(.5 - f, .5 + f, m)); }
  }
  float nl = dot(n, uSun);
  float s = shade(vS.xyz / vS.w * .5 + .5, nl);
  // hard sun in front, and the same sun coming through the cloth where it turns away
  float front = max(nl, 0.), back = max(-nl, 0.);
  float grazing = pow(1. - abs(dot(n, V)), 3.);
  vec3 lit = c * (.40 + .74 * front * s);
  vec3 thru = pow(c, vec3(1.35)) * (back * .95 * s + .10);
  vec3 col = lit + thru;
  // black cloth keeps a sheen, or its folds would vanish
  float dark = 1. - smoothstep(.05, .3, dot(c, vec3(.333)));
  vec3 r = reflect(-V, n);
  col += vec3(.9, .95, 1.) * (dark * .20 * pow(max(dot(r, uSun), 0.), 5.) * s + (.03 + .08 * dark) * grazing);
  col += vec3(1.) * pow(max(dot(r, uSun), 0.), 26.) * .10 * s;
  // the weave, only where it can be resolved
  vec2 th = vec2(q.x * uSize.x, q.y * uSize.y) * 150.;
  float vis = smoothstep(1.4, .4, fwidth(th.x) + fwidth(th.y));
  col *= 1. - .07 * vis * (.5 + .5 * sin(th.x * 6.283)) * (.5 + .5 * sin(th.y * 6.283));
  col = mix(col, 1. - exp(-(col - .82) / .18) * .18, step(.82, col));
  gl_FragColor = vec4(col, 1.);
}
`;
const DEPTH_FRAG = 'void main(){ gl_FragColor = vec4(1.); }';
const LINE_VERT = /* glsl */ `
uniform vec4 uL; varying vec2 vU;
void main(){ vec2 a = uL.xy, b = uL.zw, d = normalize(b - a); vec2 p = mix(a, b, uv.y) + vec2(-d.y, d.x) * (uv.x - .5) * .026; vU = vec2(uv.x, uv.y * length(b - a)); gl_Position = projectionMatrix * viewMatrix * vec4(p, -.02, 1.); }
`;
const LINE_FRAG = /* glsl */ `
precision highp float; varying vec2 vU;
void main(){ float s = fract(vU.y * 26. + vU.x * 1.4); float r = 1. - abs(vU.x * 2. - 1.); gl_FragColor = vec4(mix(vec3(.18, .18, .19), vec3(.62, .62, .6), r * (.45 + .55 * smoothstep(0., .5, s))), 1.); }
`;

const Y = [1, 0.831, 0], R = [0.894, 0, 0.169], B = [0, 0.278, 0.733], W = [1, 1, 1], K = [0.043, 0.043, 0.043];
//                       ground, mark, which
const FLAGS: [number[], number[], number][] = [[Y, K, 0], [B, W, 1], [R, W, 3], [W, R, 2], [Y, K, 4]];
export const BLOCKS = [
  { word: 'LOUD', ground: Y, ink: K, box: [0.06, -0.12, 1.13] },
  { word: 'NEAR', ground: R, ink: W, box: [-0.06, 0.16, 1.14] },
  { word: 'LATE', ground: B, ink: Y, box: [0.1, -0.1, 1.15] },
  { word: 'DARK', ground: K, ink: R, box: [-0.05, 0.2, 1.14] },
];
const SUN = new Vector3(-0.40, 0.52, 0.76).normalize();
export const blockOf = (p: number) => Math.min(4, Math.max(0, Math.round(p * 4)));

/** the line the flags are tied to, top end and bottom end, and how much of it each flag takes */
const lineEnds = (A: number) => (A < 1.2 ? [[-0.37, 0.9], [-0.31, -1.3]] : [[-A * 0.62, 0.92], [A * 0.12, -1.3]]);
const hang = (tall: boolean) => (tall ? { H: 0.2, gap: 0.016 } : { H: 0.4, gap: 0.03 });

function build(): Geo {
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.1, 40), sun = new OrthographicCamera(-3, 3, 2.4, -2.4, 0.1, 12);
  const own: { dispose(): void }[] = [];
  const geo = new PlaneGeometry(1, 1, 110, 56); own.push(geo);
  const rt = new WebGLRenderTarget(1024, 1024, { depthBuffer: true });
  rt.depthTexture = new DepthTexture(1024, 1024); rt.depthTexture.minFilter = NearestFilter; rt.depthTexture.magFilter = NearestFilter;
  own.push(rt, rt.depthTexture);
  const shadowM = new Matrix4();
  const time = { value: 0 }, wind = { value: 0 }, flash = { value: 0 };
  // each word is painted once per window shape: on one line, or two letters over two on a tall screen
  const made = new Map<string, CanvasTexture>();
  const word = (i: number, tall: boolean): CanvasTexture => {
    const key = i + (tall ? 't' : 'w');
    const had = made.get(key); if (had) return had;
    const b = BLOCKS[i], CW = tall ? 1024 : 2048, CH = tall ? 1500 : 640;
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const g = c.getContext('2d')!;
    const t = new CanvasTexture(c); t.format = RedFormat; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; own.push(t);
    const paint = () => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#fff'; g.font = '600px "Dela Gothic One"'; g.textAlign = 'center';
      const rows = tall ? [b.word.slice(0, 2), b.word.slice(2)] : [b.word], rh = CH / rows.length;
      rows.forEach((r, n) => { const m = g.measureText(r); const cap = m.actualBoundingBoxAscent || 440; g.setTransform((CW - 38) / m.width, 0, 0, (rh * 0.93) / cap, CW / 2, rh * (n + 0.965)); g.fillText(r, 0, 0); });
      t.needsUpdate = true;
    };
    paint();
    void document.fonts.load('600px "Dela Gothic One"', b.word).then(paint).catch(() => { /* the fallback stays */ });
    made.set(key, t);
    return t;
  };
  const mk = (sheet: boolean, a: number[], b: number[], mark: number) => {
    const u = {
      uT: time, uWind: wind, uAt: { value: new Vector4() }, uSize: { value: new Vector4(1, 1, 0, 0) }, uPull: { value: new Vector3() }, uSheet: { value: sheet ? 1 : 0 },
      uShadowM: { value: shadowM }, uA: { value: new Vector3(...a) }, uB: { value: new Vector3(...b) }, uMark: { value: mark }, uWord: { value: new Vector3() }, uType: { value: null as CanvasTexture | null },
      uTypeBox: { value: new Vector4(0, 0, 1, 1) }, uShadow: { value: rt.depthTexture }, uSun: { value: SUN }, uFlash: flash,
    };
    const m = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: DoubleSide });
    const d = new ShaderMaterial({ vertexShader: VERT, fragmentShader: DEPTH_FRAG, uniforms: u, side: DoubleSide });
    const mesh = new Mesh(geo, m); mesh.frustumCulled = false; scene.add(mesh); own.push(m, d);
    return { mesh, m, d, u };
  };
  const flags = FLAGS.map(([a, b, k]) => mk(false, a, b, k));
  const sheet = mk(true, Y, K, 0);
  const lm = new ShaderMaterial({ vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, uniforms: { uL: { value: new Vector4() } }, side: DoubleSide });
  const lg = new PlaneGeometry(1, 1), line = new Mesh(lg, lm); line.frustumCulled = false; scene.add(line); own.push(lm, lg);
  // the sky: flat white, a little cooler toward the bottom
  const sm = new ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., .9999, 1.); }', fragmentShader: 'varying vec2 vUv; void main(){ gl_FragColor = vec4(mix(vec3(.93, .95, .97), vec3(1.), smoothstep(0., .6, vUv.y)), 1.); }', depthWrite: false });
  const sg = new PlaneGeometry(1, 1), sky = new Mesh(sg, sm); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky); own.push(sm, sg);
  let cast = 5;
  return {
    scene, camera,
    set(f, eye) {
      const A = f.aspect, tall = A < 1.2, k = blockOf(f.p);
      time.value = f.t; wind.value = clamp01(f.extra.wind ?? 0);
      // the window camera: half-height is one unit on the plane z = 0
      const F = 3.4;
      const z = F * eye[2];
      camera.position.set(eye[0], eye[1], z);
      camera.rotation.set(0, 0, 0);
      const n = 0.1, sx = n / z;
      camera.projectionMatrix.makePerspective((-A - eye[0]) * sx, (A - eye[0]) * sx, (1 - eye[1]) * sx, (-1 - eye[1]) * sx, n, 40);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.updateMatrixWorld();
      const hero = k === 0;
      cast = hero ? 5 : 2;
      line.visible = hero; sheet.mesh.visible = !hero; sky.visible = hero;
      if (hero) {
        // the line runs down from the top left; five flags are tied along it
        const [a, b] = lineEnds(A);
        lm.uniforms.uL.value.set(a[0], a[1], b[0], b[1]);
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
        const { H, gap } = hang(tall);
        flags.forEach((g, i) => {
          // hauled up from the bottom of the line, one after another, with a hard stop at the top
          const q = f.arr >= 0 ? clamp01((f.arr - i * 0.13) / 0.36) : clamp01(1 - ((1 + f.arr) - (4 - i) * 0.12) / 0.4);
          const up = q >= 1 ? 1 : 1 - Math.pow(1 - q, 3) + Math.sin(q * Math.PI * 3) * 0.035 * (1 - q);
          const s = 0.02 + i * (H + gap) + (1 - up) * 3.6;
          const L = (tall ? [0.8, 0.94, 0.86, 0.98, 0.9] : [1.72, 1.9, 1.78, 1.96, 1.8])[i];
          g.u.uAt.value.set(a[0] + dx * s, a[1] + dy * s, (i % 2 ? 0.16 : -0.14) + i * 0.03, up);
          g.u.uSize.value.set(L, H * -dy * 1.12, i * 1.9, (dx / -dy) * H * -dy * 1.12);
          const on = (f.extra.who ?? -1) === i ? 1 : 0;
          g.u.uPull.value.set((f.extra.px ?? 0) * on, (f.extra.py ?? 0) * on, (f.extra.pz ?? 0) * on);
          g.mesh.visible = q > 0.001;
        });
      } else {
        const bl = BLOCKS[k - 1], u = sheet.u;
        u.uA.value.fromArray(bl.ground); u.uWord.value.fromArray(bl.ink); u.uType.value = word(k - 1, tall);
        // two flags fly in front of the cloth, out of frame, and only their shadows cross it
        flags.forEach((g, i) => { g.mesh.visible = false; g.u.uPull.value.set(0, 0, 0); g.u.uSize.value.set(1.9, .62, i * 2.3 + k, .2); g.u.uAt.value.set(-A * (i ? .1 : 1.05) + .25 * k - 1, (i ? -.35 : .95) + 1.0, 1.7, 1); });
        const w = A * 2 * 1.5, h = 3.1;
        u.uSize.value.set(w, h, k * 2.3, 0); u.uAt.value.set(0, 0, 0, 1);
        // the word is a little wider than the screen
        const ww = A * 2 * (tall ? 1.12 : bl.box[2]);
        u.uTypeBox.value.set(tall ? 0 : bl.box[0] * A * 0.5, tall ? [0.02, 0.12, -0.1, 0.12][k - 1] : bl.box[1], ww, tall ? ww * 1.18 : ww * 0.3125 * 1.12);
        u.uPull.value.set(f.extra.px ?? 0, f.extra.py ?? 0, f.extra.pz ?? 0);
      }
    },
    before(r: WebGLRenderer) {
      sun.position.copy(SUN).multiplyScalar(6); sun.lookAt(0, 0, 0); sun.updateMatrixWorld(); sun.updateProjectionMatrix();
      shadowM.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
      const was = flags.map((g) => g.mesh.visible), sheetWas = sheet.mesh.visible, lineWas = line.visible, skyWas = sky.visible;
      flags.forEach((g, i) => { g.mesh.material = g.d; g.u.uShadow.value = null as unknown as DepthTexture; g.mesh.visible = i < cast && (cast < 5 || was[i]); });
      sheet.mesh.visible = false; sheet.u.uShadow.value = null as unknown as DepthTexture; line.visible = false; sky.visible = false;
      r.setRenderTarget(rt); r.clear(); r.render(scene, sun);
      flags.forEach((g) => { g.mesh.material = g.m; g.u.uShadow.value = rt.depthTexture!; });
      flags.forEach((g, i) => { g.mesh.visible = was[i]; }); sheet.mesh.visible = sheetWas; sheet.u.uShadow.value = rt.depthTexture!; line.visible = lineWas; sky.visible = skyWas;
    },
    dispose() { own.forEach((o) => o.dispose()); },
  };
}

export const art: Art = { frag: '', state: () => ({}), cost: 0.7, build };

const flag = (c: string) => `<svg viewBox="0 0 60 40" aria-hidden="true">${c}</svg>`;
const HTML = /* html */ `
<div class="site__scroll" data-scroll>
  <section class="si-s si-0" data-stop="0"><h3 class="si-h" tabindex="-1">Be there by dark.</h3><p class="si-l">One night on the harbor wall. Bring a coat and somebody loud.</p></section>
  <section class="si-s si-1" data-stop=".25"><h4 class="si-w">Loud</h4><p class="si-l">You will hear it before you see it.</p></section>
  <section class="si-s si-2" data-stop=".5"><h4 class="si-w">Near</h4><p class="si-l">Follow the flags down to the water. They are hard to miss.</p></section>
  <section class="si-s si-3" data-stop=".75"><h4 class="si-w">Late</h4><p class="si-l">It starts when the light goes and stops when you do.</p></section>
  <section class="si-s si-4" data-stop="1"><h4 class="si-w">Dark</h4><p class="si-l">This is the part you came for.</p><p class="si-foot"><b>Signal</b> Sample design by Hudmeta</p></section>
</div>
<nav class="si-nav" aria-label="Signal">
  <a href="#library/signal" data-go="1">LOUD_FLAG<span>Loud</span></a><a href="#library/signal" data-go="2">NEAR_FLAG<span>Near</span></a><a href="#library/signal" data-go="3">LATE_FLAG<span>Late</span></a><a href="#library/signal" data-go="4">DARK_FLAG<span>Dark</span></a>
</nav>`
  .replace('LOUD_FLAG', flag('<path fill="#FFD400" d="M0 0h60v40H0z"/><path fill="#0B0B0B" d="M30 0h30v20H30zM0 20h30v20H0z"/>'))
  .replace('NEAR_FLAG', flag('<path fill="#E4002B" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="9" d="M0 0l60 40M60 0L0 40"/>'))
  .replace('LATE_FLAG', flag('<path fill="#0047BB" d="M0 0h60v40H0z"/><path fill="#fff" d="M18 12h24v16H18z"/>'))
  .replace('DARK_FLAG', flag('<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#E4002B" d="M30 0h30v40H30z"/>'));

export const site: Site = {
  key: 'signal', name: 'Signal', html: HTML, arrive: 1.7, lean: 0.05,
  mount(el, still) {
    const links = $$(el, '.si-nav a'), nav = $(el, '.si-nav'), secs = $$(el, '.si-s'), head = $(el, '.si-h'), first = $(el, '.si-0 .si-l'), scroll = $(el, '[data-scroll]');
    const noGl = document.documentElement.classList.contains('no-gl');
    let A = 1.6, block = 0, who = -1, down = false, gx = 0, gy = 0, sx = 0, sy = 0, wind = 0, last = 0;
    const pull = [0, 0, 0], vel = [0, 0, 0], goal = [0, 0, 0];
    const at = (e: PointerEvent) => [((e.clientX / el.clientWidth) * 2 - 1) * A, 1 - (e.clientY / el.clientHeight) * 2];
    scroll.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('a,button')) return;
      const [x, y] = at(e);
      if (block === 0) {
        const [a, b] = lineEnds(A), { H, gap } = hang(A < 1.2), dy = (a[1] - b[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
        who = Math.max(0, Math.min(4, Math.floor((a[1] - y - 0.03) / ((H + gap) * dy))));
      } else { who = 9; goal[0] = pull[0] = x; goal[1] = pull[1] = y; }
      down = true; gx = x; gy = y; sx = pull[0]; sy = pull[1];
    });
    scroll.addEventListener('pointermove', (e) => { if (!down) return; const [x, y] = at(e); if (block === 0) { goal[0] = Math.max(-1.1, Math.min(0.7, sx + (x - gx))); goal[1] = Math.max(-0.8, Math.min(0.8, sy + (y - gy))); goal[2] = 0.45; } else { goal[0] = x; goal[1] = y; } });
    const up = () => { down = false; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return {
      update(k) {
        A = k.vw / k.vh;
        const b = blockOf(k.p);
        if (b !== block) { block = b; who = -1; down = false; pull.fill(0); vel.fill(0); goal.fill(0); wind = 1; }
        const h = Math.min(k.dt, 0.033);
        if (block === 0) { if (!down) goal.fill(0); }
        else goal[2] = down ? 0.55 : 0;
        for (let i = 0; i < 3; i++) {
          if (block !== 0 && i < 2) { pull[i] = goal[i]; continue; }
          vel[i] += ((goal[i] - pull[i]) * (down ? 160 : 210) - vel[i] * (down ? 20 : 7)) * h; pull[i] += vel[i] * h;
        }
        const speed = Math.abs(k.y - last) / Math.max(k.dt, 0.004) / k.vh; last = k.y;
        wind += (clamp01(speed * 0.5) - wind) * (1 - Math.exp(-k.dt / (speed * 0.5 > wind ? 0.06 : 0.7)));
        // hard cuts: a block is on or it is off
        if (!noGl) secs.forEach((s, i) => { s.classList.toggle('on', i === b); });
        el.dataset.block = String(b);
        links.forEach((n, i) => { if (i + 1 === b) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); });
        const a = k.arr;
        const n = still ? 1 : a < 0 ? (a > -0.75 ? 0 : 1) : a > 0.72 ? 1 : 0;
        head.style.visibility = first.style.visibility = n ? '' : 'hidden';
        links.forEach((l, i) => { l.style.visibility = still || (a < 0 ? a < -0.8 + i * 0.05 : a > 0.74 + i * 0.06) ? '' : 'hidden'; });
        nav.dataset.on = String(n);
        return { wind: still ? 0 : wind, who, px: pull[0], py: pull[1], pz: pull[2] };
      },
    };
  },
};
