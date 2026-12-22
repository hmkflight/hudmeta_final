// Kiln. Shelves, scrolled sideways. Everything on them has been poured over and left to set.
import { ss, lerp, clamp01, $, $$, type Art, type Frame, type Site } from './types.ts';

const N = 9;
const FRAG = /* glsl */ `
#define NV ${N}
uniform vec4 uV[NV];     // x, y of the shelf it stands on, scale, shape
uniform vec4 uG[NV];     // how far the over-glaze has run, spin, over-glaze colour (0 cobalt, 1 iron red, 2 porcelain), depth on the shelf
uniform vec4 uShelf[4];  // x from, x to, y, spare
uniform vec4 uPress;     // vessel, angle, height, how far it has run
uniform float uRed;      // where the red wall begins
const vec3 CELADON = vec3(.663, .769, .690);
const vec3 COBALT = vec3(.086, .188, .478);
const vec3 IRON = vec3(.557, .169, .118);
const vec3 PORC = vec3(.945, .953, .925);
const vec3 KEY = vec3(-.62, .66, .55);

float profile(float y, float k){
  if (k < .5) { // bottle
    float r = .105 + .30 * exp(-pow((y - .46) / .33, 2.)) + .075 * smoothstep(1.27, 1.52, y) + .05 * exp(-pow(y / .16, 2.));
    return r;
  }
  if (k < 1.5) { float u = (y - .5) / .565; return .60 * sqrt(max(1. - u * u, 0.)) + .035 * smoothstep(.93, 1.02, y); } // moon jar
  if (k < 2.5) return .21 + .40 * pow(sat(y / .46), .62) + .012 * smoothstep(.42, .46, y); // bowl
  if (k < 3.5) return .245 + .02 * sin(y * 5.) + .016 * smoothstep(.42, .5, y);             // cup
  float u = sat(y / .92); return .19 + .30 * pow(sin(PI * pow(u, 1.5) * .82 + .18), 1.3) - .02 * u; // shouldered jar
}
float tall(float k){ return k < .5 ? 1.52 : k < 1.5 ? 1.02 : k < 2.5 ? .46 : k < 3.5 ? .5 : .95; }

// where the over-glaze stops at this angle: a loose edge with a few long tongues, each ending in a bead
float edgeAt(float a, float seed, float run, float H){
  float n = vnoise(vec2(a * 1.6 + seed * 7., seed)) * .3 + vnoise(vec2(a * 4.3 + seed * 3., 9.)) * .1;
  float t = 0.;
  for (int i = 0; i < 6; i++) {
    float c = (float(i) + .5 + (hash11(seed * 9. + float(i)) - .5) * .7) / 6. * 2. * PI - PI;
    float d = abs(mod(a - c + PI, 2. * PI) - PI);
    float l = hash11(seed * 5. + float(i) * 3.);
    float w = .17 + .13 * hash11(seed + float(i) * 7.);
    float len = .10 + .62 * l * l;
    // a finger with a round end, and the skirt it grew out of
    float u = sat((w - d) / (w * .62)); u = u * u * (3. - 2. * u);
    t = smax(t, len * (u * .85 + .3 * exp(-pow(d / (w * 1.9), 2.))), .05);
  }
  return H * (1. - run * (.46 + n + t * .9));
}
float gGlaze; // 0 bare, 1 celadon, 2 over-glaze
float gThick;
float gEdge;
float vessel(vec3 p, int i, bool fine){
  vec4 v = uV[i], g = uG[i];
  p -= vec3(v.x, v.y, g.w); p /= v.z;
  float H = tall(v.w);
  float R = length(p.xz);
  if (!fine) { float b = max(R - .72, max(p.y - H - .1, -p.y - .1)); if (b > .25) return b * v.z; }
  float a = atan(p.x, p.z) + g.y;
  float y = clamp(p.y, 0., H);
  float r = profile(y, v.w);
  float seed = float(i) + 1.;
  // well clear of the surface, the plain profile is near enough
  if (!fine) { float far = max((R - r - .05) * .74, p.y - H); if (far > .07) return far * v.z; }
  // celadon stops short of the foot in a lazy line
  float foot = H * .085 + .03 * vnoise(vec2(a * 2.2, seed)) + .012 * sin(a * 3. + seed);
  float c = y - foot;
  float e = edgeAt(a, seed, g.x, H);
  float gr = (edgeAt(a + .025, seed, g.x, H) - e) / (.025 * max(r, .08));
  float o = y - e; gr = min(abs(gr), 4.5) * exp(-pow(o / .17, 2.));
  o /= sqrt(1. + gr * gr);
  // a press lets go of a new run
  if (int(uPress.x + .5) == i && uPress.w > .001) {
    float da = abs(mod(a - uPress.y + PI, 2. * PI) - PI) * r;
    float top = min(uPress.z, edgeAt(uPress.y, seed, g.x, H) + .04);
    float tip = top - uPress.w * (top + .06);
    float w = .05 + .035 * smoothstep(tip + .16, tip, y);
    float q = max(da - w, y - top);
    q = y < tip + w ? length(vec2(da, y - tip - w)) - w : q;
    o = -smin(-o, q, .07);
  }
  float th = .010 * smoothstep(-.004, .03, c) + .010 * exp(-pow((c - .02) / .02, 2.));
  float to = smoothstep(-.012, .03, o) * .016 + .020 * exp(-pow((o - .022) / .022, 2.));
  gGlaze = o > 0. ? 2. : c > 0. ? 1. : 0.;
  gThick = o; gEdge = c;
  r += th + to;
  float d = (R - r) * .74;
  // the mouth
  float wall = max(d, p.y - H);
  float inside = R - (profile(clamp(p.y + .02, .05, H), v.w) - .052);
  float floorY = v.w > 1.5 && v.w < 3.5 ? .06 : H - .4;
  float hollow = max(inside * .74, floorY - p.y);
  wall = smax(wall, -hollow, .018);
  wall = max(wall, -p.y);
  return wall * v.z;
}
int gId;
float gShelf;
float shelfD(vec3 p){
  float d = 1e3;
  for (int i = 0; i < 4; i++) {
    vec4 s = uShelf[i];
    vec3 q = vec3(p.x - .5 * (s.x + s.y), p.y - s.z + .045, p.z + .62);
    vec3 b = abs(q) - vec3(.5 * (s.y - s.x), .045, .6) + .012;
    d = min(d, length(max(b, 0.)) + min(max(b.x, max(b.y, b.z)), 0.) - .012);
  }
  return d;
}
float map(vec3 p){
  float d = min(p.z + 1.22, 5.);
  gId = -1; gShelf = 0.;
  float s = shelfD(p); if (s < d) { d = s; gShelf = 1.; }
  for (int i = 0; i < NV; i++) {
    if (abs(p.x - uV[i].x) > .72 * uV[i].z + d) continue;
    float v = vessel(p, i, false); if (v < d) { d = v; gId = i; gShelf = 0.; }
  }
  return d;
}
vec3 normal(vec3 p){ vec2 k = vec2(1., -1.) * .0022; return normalize(k.xyy * map(p + k.xyy) + k.yyx * map(p + k.yyx) + k.yxy * map(p + k.yxy) + k.xxx * map(p + k.xxx)); }
float shadow(vec3 p, vec3 l){
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float t = .02 + .03 * j, s = 1.;
  for (int i = 0; i < 26; i++) { float d = map(p + l * t); s = min(s, 7. * d / t + .02); t += clamp(d, .03, .22) * (.75 + .5 * j); if (s < .02 || t > 3.) break; }
  return sat(s) * sat(s) * (3. - 2. * sat(s));
}
float occ(vec3 p, vec3 n){ float o = 0., w = 1.; for (int i = 1; i <= 4; i++) { float h = .07 * float(i); o += (h - map(p + n * h)) * w; w *= .62; } return sat(1. - 2.6 * o); }
// what the glaze sees: a pale room, a tall window with a glazing bar on the left, a strip light on the right
vec3 env(vec3 d){
  vec3 c = mix(CELADON * .34, CELADON * .95, smoothstep(-.5, .7, d.y));
  c = mix(c, PORC * .34, smoothstep(-.2, -.75, d.y));
  vec3 w = normalize(vec3(-.74, .52, .55));
  vec3 u = normalize(cross(vec3(0., 1., 0.), w)), v = cross(w, u);
  float k = dot(d, w);
  if (k > 0.) {
    vec2 q = vec2(dot(d, u), dot(d, v)) / k;
    float m = smoothstep(.36, .33, abs(q.x)) * smoothstep(.56, .53, abs(q.y));
    m *= smoothstep(.012, .03, abs(q.x)) * smoothstep(.012, .03, abs(q.y - .12));
    c += vec3(1., .99, .95) * m * 5.2;
  }
  float s = smoothstep(.09, .05, abs(atan(d.x, d.z) - 1.18)) * smoothstep(-.35, -.1, d.y) * smoothstep(.8, .6, d.y);
  return c + vec3(.85, .95, 1.) * s * .8;
}
vec3 wall(vec3 p){
  float g = fbm(p.xy * vec2(.8, 1.1) + 3.);
  vec3 c = mix(CELADON * CELADON, vec3(.255, .038, .026), smoothstep(-.006, .006, p.x - uRed));   // the last stretch of wall is painted
  return c * (.93 + .12 * g + .03 * vnoise(p.xy * 60.));
}
// the pour: a sheet of cobalt that comes down over the page and leaves again
float tongue(float x, float s){ x *= uAspect < 1.2 ? 2.2 : 1.; return vnoise(vec2(x * 1.5 + s, s)) * .55 + vnoise(vec2(x * 4.7 + s * 2., s + 4.)) * .32 + vnoise(vec2(x * 13. + s, 2.)) * .1; }
void main(){
  vec2 q = screen();
  vec3 ro, rd;
  siteRay(q, ro, rd);
  float t = max((.35 - ro.z) / rd.z, 0.), d = 0.;
  bool hit = false;
  int M = int(150. * uSteps);
  for (int i = 0; i < 150; i++) { if (i >= M) break; d = map(ro + rd * t); if (d < .00016 * t) { hit = true; break; } t += max(d * .78, .0035); if (t > 14.) break; }
  // a ray that only skimmed an edge and ran out of steps belongs to the wall behind, not to the edge
  if (!hit && d > .0022 * t) t = (-1.22 - ro.z) / rd.z;
  vec3 p = ro + rd * t;
  map(p); int id = gId; float sh1 = gShelf;
  vec3 n = normal(p), L = normalize(KEY), col;
  float ndl = dot(n, L), sh = shadow(p + n * .01, L), o = occ(p, n);
  vec3 V = -rd;
  if (id >= 0) {
    float vv = 0.; vec4 g = vec4(0.), v = vec4(0.);
    for (int i = 0; i < NV; i++) if (i == id) { vv = vessel(p, i, true); g = uG[i]; v = uV[i]; }
    float gl = gGlaze, th = gThick, ed = gEdge;
    vec3 lp = (p - vec3(v.x, v.y, g.w)) / v.z; float H = tall(v.w);
    float a = atan(lp.x, lp.z) + g.y;
    bool inner = dot(n.xz, lp.xz) < 0. && lp.y < H - .01;
    vec3 over = g.z < .5 ? COBALT : g.z < 1.5 ? IRON : PORC * .97;
    vec3 alb; float gloss = 1.;
    if (gl > 1.5 || inner) {
      // thin where it left the rim, dark where it gathered
      float pool = exp(-max(th, 0.) * 9.);
      float rim = smoothstep(.05, .0, H - lp.y);
      alb = over * over * (g.z < 1.5 ? .62 : .95) * mix(1.1, .5, pool);
      alb = mix(alb, (g.z < .5 ? vec3(.30, .43, .62) : g.z < 1.5 ? vec3(.68, .36, .22) : PORC), (rim * .7 + .09 * fbm(vec2(a * 3., lp.y * 5.))) * (g.z < 1.5 ? 1. : 0.));
      alb *= .92 + .16 * vnoise(vec2(a * 9., lp.y * 2.2));
    } else if (gl > .5) {
      float pool = exp(-max(ed, 0.) * 16.) + .7 * exp(-max(-th, 0.) * 14.);
      alb = CELADON * CELADON * mix(vec3(1.18, 1.16, 1.14), vec3(.62, .78, .70), sat(pool * .8));
      // fine crackle
      vec2 cq = vec2(a * .55 * 7., lp.y * 7.); float cr = abs(vnoise(cq * 1.3) - .5) + abs(vnoise(cq * 2.1 + 8.) - .5) * .5;
      alb *= 1. - .16 * smoothstep(.035, .0, cr);
      alb = mix(alb, PORC * .9, smoothstep(.03, .0, H - lp.y) * .6);
    } else {
      alb = vec3(.60, .57, .50) * (.86 + .22 * vnoise(vec2(a * 40., lp.y * 60.)) + .1 * sin(lp.y * 190.)); gloss = 0.;
      alb *= alb * 1.25;
    }
    vec3 diff = alb * (vec3(1., .985, .95) * max(ndl, 0.) * sh * 1.35 + CELADON * (.30 + .28 * (n.y * .5 + .5)) * (.35 + .65 * o) + PORC * .12 * max(-n.y, 0.));
    vec3 r = reflect(rd, n);
    float F = .045 + .955 * pow(1. - max(dot(n, V), 0.), 5.) * smoothstep(.02, .2, dot(n, V));   // the very edge is too fine to carry a reflection cleanly
    // reflections of the shelf and the neighbours: a short look along the ray
    float ro2 = 1.; { float tt = .04; for (int i = 0; i < 9; i++) { float dd = map(p + n * .01 + r * tt); ro2 = min(ro2, 9. * dd / tt); tt += max(dd, .05); if (tt > 1.4) break; } ro2 = mix(.28, 1., sat(ro2)); }
    col = diff + (gloss > .5 ? env(r) * F * 1.25 * ro2 : vec3(0.));
    if (inner) col *= mix(.22, 1., smoothstep(H - (v.w > 1.5 && v.w < 3.5 ? .5 : .16), H, lp.y));
  } else if (sh1 > .5) {
    vec3 alb = PORC * PORC * (.96 + .05 * vnoise(p.xz * vec2(3., 40.)));
    col = alb * (vec3(1., .985, .95) * max(ndl, 0.) * sh * .95 + CELADON * .52 * o + .1);
    if (n.z > .6 || n.y < -.2) col = COBALT * COBALT * (.75 + .5 * sat(ndl)) + env(reflect(rd, n)) * .05;
    else { vec3 r = reflect(rd, n); float F = .04 + .5 * pow(1. - max(dot(n, V), 0.), 5.); col += env(r) * F * .5; }
  } else {
    col = wall(p) * (vec3(1., .985, .95) * max(ndl, 0.) * mix(.6, 1., sh) * 1.1 + .44 * mix(.6, 1., o));
    // window light falls across the wall in one soft diagonal
    float b = smoothstep(.5, -.4, abs((p.x - uCam.x) * .55 + p.y - .7) - .75);
    col *= .9 + .16 * b;
  }
  col = col * 1.08;
  col = mix(col, 1. - exp(-(col - .6) / .4) * .4, step(.6, col));
  // the pour
  if (uArr < .999) {
    float a = uArr < 0. ? 1. + uArr : 1.;
    float lead = 1.12 - a * a * 3.4 * (.62 + .62 * tongue(q.x, 1.));       // its lower edge
    float tail = uArr <= 0. ? 9. : 1.35 - pow(uArr * 1.12, 1.35) * 3.5 * (.55 + .75 * tongue(q.x, 5.)); // its upper edge, last to go
    float dl = q.y - lead, du = tail - q.y;
    float in1 = min(dl, du);
    if (in1 > 0.) {
      float e = .012;
      float gx = (tongue(q.x + e, 1.) - tongue(q.x - e, 1.)) / (2. * e);
      float bead = exp(-pow((dl - .035) / .045, 2.));
      float thin = exp(-max(du, 0.) * 5.);
      // the sheet falls in long folds; the window slides over them
      float fx = uAspect < 1.2 ? 2. : 1., sy = q.y * .35 + a * 1.4 + max(uArr, 0.) * 1.6;
      float f0 = fbm(vec2(q.x * 3.2 * fx, sy)), f1 = fbm(vec2((q.x + .02) * 3.2 * fx, sy)), f2 = fbm(vec2(q.x * 3.2 * fx, sy + .02));
      vec3 nn = normalize(vec3(-(f1 - f0) * 9. - gx * .22 * bead, -(f2 - f0) * 16. - (dl - .035) * 9. * bead, 1.));
      vec3 rr = reflect(normalize(vec3(q * .34, -1.)), nn);
      float ff = .05 + .7 * pow(1. - sat(nn.z), 1.6);
      vec3 c = COBALT * COBALT * (.42 + .8 * f0 + .5 * thin) * (.55 + .75 * max(dot(nn, L), 0.)) + env(rr) * ff * .55 + vec3(.9, .95, 1.) * pow(max(dot(rr, normalize(vec3(-.62, .5, .6))), 0.), 40.) * .5;
      float al = smoothstep(0., .006, dl) * smoothstep(0., .03, du);
      col = mix(col, c, al);
    } else if (dl < 0.) col *= 1. - .3 * exp(dl * 14.);
  }
  gl_FragColor = vec4(toDisp(col), 1.);
}
`;

// four shelves. y: height of the line on the screen, in half-heights
export const SHELVES = [
  { y: -0.36, wide: 1 }, { y: -0.1, wide: 1 }, { y: 0.02, wide: 1 }, { y: -0.02, wide: 1 },
];
const S = 1.5;  // metres per half-height at the shelf's front edge
interface Pot { sec: number; x: number; tx: number; scale: number; ts: number; shape: number; glaze: number; col: number; z: number; tz?: number }
const POTS: Pot[] = [
  { sec: 0, x: -0.62, tx: -0.38, scale: 1.02, ts: 0.56, shape: 2, glaze: 0.62, col: 0, z: -0.52 },
  { sec: 0, x: 0.42, tx: 0.03, scale: 1.12, ts: 0.92, shape: 0, glaze: 0.86, col: 0, z: -0.66, tz: -0.8 },
  { sec: 0, x: 1.52, tx: 0.42, scale: 1.18, ts: 0.6, shape: 1, glaze: 0.74, col: 0, z: -0.58 },
  { sec: 1, x: 0.78, tx: 0.05, scale: 1.27, ts: 0.98, shape: 1, glaze: 0.95, col: 0, z: -0.66 },
  { sec: 2, x: -1.5, tx: -0.3, scale: 0.98, ts: 0.74, shape: 3, glaze: 0.8, col: 2, z: -0.5 },
  { sec: 2, x: -0.7, tx: 0.24, scale: 1.0, ts: 0.76, shape: 3, glaze: 0.7, col: 0, z: -0.62 },
  { sec: 2, x: 0.55, tx: 9, scale: 1.08, ts: 0.6, shape: 2, glaze: 0.9, col: 2, z: -0.6 },
  { sec: 2, x: 1.72, tx: 9, scale: 0.8, ts: 0.6, shape: 0, glaze: 0.55, col: 2, z: -0.7 },
  { sec: 3, x: 1.0, tx: 0.2, scale: 1.3, ts: 1.0, shape: 4, glaze: 0.95, col: 1, z: -0.62 },
];

const flat4 = (n: number) => new Float32Array(n * 4);
const V = flat4(N), G = flat4(N), SH = flat4(4);
/** width of one shelf's stretch of page, in metres. Shared with the page, so words and pots travel together. */
export const pitch = (aspect: number) => 2 * aspect * S;

export const art: Art = {
  frag: FRAG,
  cost: 1.7,
  state(f: Frame) {
    const tall = f.aspect < 1.2, W = pitch(f.aspect), x = f.p * 3 * W;
    const k = tall ? 1 : Math.min(1.12, f.aspect / 1.6);
    POTS.forEach((o, i) => {
      const at = o.sec * W;
      const turn = (f.ptr[0] ?? 0) * 0.35 + (f.still ? 0 : Math.sin(f.t * 0.12 + i) * 0.05);
      V.set([at + (tall ? o.tx : o.x * k), SHELVES[o.sec].y * S, tall ? o.ts : o.scale, o.shape], i * 4);
      // the over-glaze creeps while its shelf goes by
      G.set([o.glaze * (0.82 + 0.3 * ss(-0.32, 0.3, f.p - o.sec / 3)), turn + i * 1.9, o.col, tall ? o.tz ?? o.z : o.z], i * 4);
    });
    SHELVES.forEach((s, i) => { const g = tall ? 0.05 : 0.09; SH.set([i === 0 ? -9 : i * W - W / 2 + g, i === 3 ? 3 * W + 9 : i * W + W / 2 - g, s.y * S, 0], i * 4); });
    return {
      uCam: [x, 0.62, 6], uTgt: [x, 0.62, 0], uLens: [6 / S, 6, 0], uShift: [0, -0.62 / S],
      uV: { stride: 4, data: V }, uG: { stride: 4, data: G }, uShelf: { stride: 4, data: SH }, uRed: lerp(2.66, 2.34, ss(0.68, 0.98, f.p)) * W,
      uPress: [f.extra.pi ?? -1, f.extra.pa ?? 0, f.extra.py ?? 0, f.extra.pr ?? 0],
    };
  },
};

const HTML = /* html */ `
<div class="site__scroll" data-scroll>
  <div class="ki-tall">
    <i data-stop="0"></i><i data-stop=".3333"></i><i data-stop=".6667"></i><i data-stop="1"></i>
    <div class="ki-pin"><div class="ki-track">
      <section class="ki-s ki-1"><h3 class="ki-h" tabindex="-1">Fired twice. <span>Used daily.</span></h3></section>
      <section class="ki-s ki-2"><div class="ki-c"><h4 class="ki-t">It ran before it set.</h4><p class="ki-p">Glaze is a liquid with a long memory. Look for the place it stopped.</p></div></section>
      <section class="ki-s ki-3"><div class="ki-c"><h4 class="ki-t">Made to be picked up.</h4><p class="ki-p">The foot is left bare so your fingers know where to go.</p></div></section>
      <section class="ki-s ki-4"><div class="ki-c"><h4 class="ki-t">Then there is the red.</h4><p class="ki-p">Iron and a great deal of patience. Put flowers in it, or nothing.</p><a class="ki-a" href="#library/kiln" data-go="0">Back along the shelf</a></div></section>
    </div></div>
  </div>
</div>
<nav class="ki-nav" aria-label="Kiln">
  <a class="ki-word" href="#library/kiln" data-go="0"><span>Kiln</span></a><a href="#library/kiln" data-go="1"><span>Glaze</span></a><a href="#library/kiln" data-go="2"><span>Table</span></a><a href="#library/kiln" data-go="3"><span>Red</span></a>
</nav>
<p class="ki-hint">Press a pot. The glaze is still wet.</p>
<p class="ki-foot">Sample design by Hudmeta</p>`;

export const site: Site = {
  key: 'kiln', name: 'Kiln', html: HTML, arrive: 2.7, lean: 0.03,
  mount(el, still) {
    const track = $(el, '.ki-track'), nav = $(el, '.ki-nav'), tags = $$(el, '.ki-nav a'), head = $(el, '.ki-h'), hint = $(el, '.ki-hint'), foot = $(el, '.ki-foot');
    const scroll = $(el, '[data-scroll]');
    let pi = -1, pa = 0, py = 0, pr = 0, held = false, hits = 0, A = 1.6, last = 0, swing = 0, sv = 0, p0 = 0;
    const clean = document.documentElement.classList.contains('no-gl');
    if (clean) hint.hidden = true;
    // which pot is under the pointer, and where on it
    const press = (cx: number, cy: number) => {
      const tall = A < 1.2, W = pitch(A), k = tall ? 1 : Math.min(1.12, A / 1.6);
      const x = ((cx / el.clientWidth) * 2 - 1) * A * S + p0 * 3 * W, y = (1 - (cy / el.clientHeight) * 2) * S;
      let best = -1, bd = 1e9;
      POTS.forEach((o, i) => {
        const s = tall ? o.ts : o.scale, vx = o.sec * W + (tall ? o.tx : o.x * k), h = [1.52, 1.02, 0.46, 0.5, 0.95][o.shape] * s, top = SHELVES[o.sec].y * S + h;
        const dx = Math.abs(x - vx) / (0.6 * s);
        if (dx < 1 && y > SHELVES[o.sec].y * S - 0.05 && y < top + 0.08 && dx < bd) { bd = dx; best = i; }
      });
      if (best < 0) return;
      const o = POTS[best], s = tall ? o.ts : o.scale, vx = o.sec * W + (tall ? o.tx : o.x * k);
      pi = best; pr = 0.02; held = true; hits++;
      pa = Math.asin(Math.max(-0.92, Math.min(0.92, (x - vx) / (0.52 * s)))) + ((V[0] * 0 + G[best * 4 + 1]) || 0);
      py = Math.max(0.12, Math.min(1.45, (y - SHELVES[o.sec].y * S) / s));
    };
    scroll.addEventListener('pointerdown', (e) => { if (!(e.target as HTMLElement).closest('a,button')) press(e.clientX, e.clientY); });
    const up = () => { held = false; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return {
      update(k) {
        A = k.vw / k.vh; p0 = k.p;
        track.style.transform = `translate3d(${(-k.p * 3 * 100).toFixed(4)}vw,0,0)`;
        // the tags hang from whichever shelf is passing, and swing when the page moves
        const u = k.p * 3, i = Math.min(2, Math.floor(u)), f = ss(0.32, 0.68, u - i);
        const y = lerp(SHELVES[i].y, SHELVES[i + 1].y, f);
        nav.style.transform = `translateY(${((0.5 - y * 0.5) * k.vh).toFixed(1)}px)`;
        const speed = (k.p - last) / Math.max(k.dt, 0.004); last = k.p;
        const h = Math.min(k.dt, 0.033);
        sv += ((Math.max(-1, Math.min(1, speed * 3)) * 22 - swing) * 50 - sv * 3.4) * h; swing += sv * h;
        if (!still) tags.forEach((t, n) => { t.style.transform = `rotate(${(swing * (0.7 + n * 0.12) * (A < 1.2 ? 0.4 : 1)).toFixed(2)}deg)`; });
        tags.forEach((t, n) => { if (Math.round(u) === n) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
        // the headline is what the pour leaves behind: it is uncovered from the top as the sheet falls past it
        const a = k.arr;
        const n = a < 0 ? 1 - ss(0.55, 1, 1 + a) : ss(0.62, 0.95, a);
        // between two shelves there is nothing to hang from
        const off = still ? 0 : ss(0.14, 0.3, Math.abs(u - Math.round(u)));
        nav.style.opacity = (n * (1 - off)).toFixed(3); nav.style.pointerEvents = off > 0.6 ? 'none' : '';
        head.style.clipPath = a >= 1 || still ? '' : a < 0 ? `inset(0 -5% ${(ss(0.5, 0.95, 1 + a) * 110).toFixed(1)}% -5%)` : `inset(-10% -5% ${((1 - ss(0.45, 0.86, a)) * 115).toFixed(1)}% -5%)`;
        const g = (1 - ss(0.02, 0.1, k.p)) * k.inside * (a < 0 ? 0 : n) * (hits > 1 ? 0 : 1);
        hint.style.opacity = g.toFixed(3);
        const e = ss(0.93, 1, k.p); foot.style.opacity = e.toFixed(3); foot.style.visibility = e < 0.02 ? 'hidden' : '';
        if (pi >= 0) pr = held || pr < 0.35 ? Math.min(1.05, pr + k.dt * (0.75 - pr * 0.4)) : Math.min(1.05, pr + k.dt * 0.12 * (1.05 - pr));
        return { pi, pa, py, pr: clamp01(pr) };
      },
    };
  },
};
