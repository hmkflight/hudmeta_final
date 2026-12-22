// Brass. One tube folds down the whole height of the page. Every part of the page hangs in the crook of a bend.
import { ss, clamp01, $, $$, type Art, type Frame, type Site } from './types.ts';

const FRAG = /* glsl */ `
uniform vec4 uB[4];      // bends: center x, center y, radius, straight part between the two quarters. They alternate right, left, right, left
uniform vec4 uTube;      // tube radius, y of the first run, where the first run starts, where the last one ends
uniform vec4 uMouth;     // center of the bell's mouth, its radius
uniform vec4 uValve;     // x of the first valve, y on the screen, spacing, size
uniform vec3 uDown;      // how far each valve is pressed
uniform vec2 uGlow;      // position of the running light along the tube, its strength
const vec3 GREEN = vec3(.051, .169, .141);
const vec3 BRASS = vec3(.784, .608, .290);
const vec3 PINK = vec3(.949, .722, .659);
const vec3 IVORY = vec3(.953, .929, .878);

float gM;     // 0 brass, 1 pearl button, 2 curtain
float side(int i){ return mod(float(i), 2.) < .5 ? 1. : -1.; }
float runY(int i){ return i == 0 ? uTube.y : uB[i - 1].y - uB[i - 1].z - uB[i - 1].w * .5; }
float tube(vec3 p){
  float d2 = 1e3; float bump = 0.;
  float r = uTube.x;
  for (int i = 0; i < 5; i++) {
    float y = runY(i);
    if (abs(p.y - y) < 1.2) {
      float a = i == 0 ? uTube.z : uB[i - 1].x, b = i == 4 ? uTube.w : uB[i].x;
      float lo = min(a, b), hi = max(a, b);
      float dx = p.x - clamp(p.x, lo, hi);
      float d = length(vec2(dx, p.y - y));
      if (d < d2) {
        d2 = d; bump = 0.;
        // ferrules where the lengths are joined: a collar with a bead at each end
        for (int k = 0; k < 2; k++) {
          float fx = k == 0 ? lo + r * 1.1 : hi - r * 1.1; float u = abs(p.x - fx) / (r * 1.5);
          bump = max(bump, .16 * smoothstep(1.02, .94, u) + .17 * exp(-pow((u - 1.) / .13, 2.)));
        }
      }
    }
    if (i < 4) {
      vec4 b = uB[i]; float s = side(i); vec2 q = vec2((p.x - b.x) * s, p.y - b.y);
      if (q.x > 0.) { float d = abs(length(vec2(q.x, max(abs(q.y) - b.w * .5, 0.))) - b.z); if (d < d2) { d2 = d; bump = 0.; } }
    }
  }
  return (length(vec2(d2, p.z)) - r * (1. + bump)) * (bump > 0. ? .85 : 1.);
}
float bell(vec3 p){
  vec3 T = vec3(uTube.z, uTube.y, 0.), M = uMouth.xyz, ax = T - M; float Lb = length(ax); ax /= Lb;
  float s = dot(p - M, ax); float R = length(p - M - ax * s);
  float rm = uMouth.w, r0 = uTube.x;
  if (s < -rm * 1.2 || s > Lb + .3) return max(abs(s - Lb * .5) - Lb * .5, R - rm);
  float u = clamp(s / Lb, 0., 1.), k = 1. - u;
  float f = .72 * pow(k, 5.) + .28 * pow(k, 1.6);
  float r = r0 + (rm - r0) * f, dr = (rm - r0) * (3.6 * pow(k, 4.) + .45 * pow(k, .6)) / Lb;
  float d = 1e3;
  if (s > 0.) d = (abs(R - r) - .009) / sqrt(1. + dr * dr);
  if (s > Lb) d = length(vec2(s - Lb, max(R - r0, 0.)));
  // the rolled rim, and the garland a little way in
  d = min(d, length(vec2(s - .004, R - rm)) - .0145);
  // the collar where the bell meets the first length of tube
  float c = max(abs(s - Lb + r0 * .9) - r0 * 1.2, abs(R - r0 * 1.12) - r0 * .14); d = min(d, c);
  d = min(d, length(p - T) - r0 * 1.2);
  return d * .74;
}
float mouthpiece(vec3 p){
  // the end of the horn: a backbore, a cup and a rim
  float s = side(0) * 1.; p -= vec3(uTube.w, runY(4), 0.); float r = uTube.x;
  float R = length(p.yz), x = p.x / r;
  float pr = r * (.82 - .22 * smoothstep(0., 3.4, x) + .95 * smoothstep(2.8, 4.7, x) + .12 * exp(-pow((x - 4.8) / .22, 2.)));
  float d = max(R - pr, max(-p.x, p.x - r * 4.9));
  d = max(d, -(length(p - vec3(r * 5.7, 0., 0.)) - r * 1.35));
  return d * .7 + s * 0.;
}
float valves(vec3 p){
  vec3 q = p; q.y -= uCam.y; q -= vec3(uValve.x, uValve.y, .28);
  float z = uValve.w, d = 1e3; gM = 0.;
  float i = clamp(floor(q.x / uValve.z + .5), 0., 2.);
  float dn = i < .5 ? uDown.x : i < 1.5 ? uDown.y : uDown.z;
  q.x -= i * uValve.z; float R = length(q.xz);
  float body = max(R - z * .52, abs(q.y + z * 1.1) - z * 1.1);
  body = min(body, max(R - z * .60, abs(q.y + z * .02) - z * .10)); body = min(body, max(R - z * .60, abs(q.y + z * 1.5) - z * .07)); body = min(body, max(R - z * .60, abs(q.y + z * 2.25) - z * .12));
  float yy = q.y - z * (.95 - .55 * dn);
  float stem = max(R - z * .13, abs(q.y - z * .45) - z * .5);
  float but = max(R - z * .50, abs(yy) - z * .085) - z * .03;
  float pearl = length(vec3(q.x, (yy - z * .10) * 2.6, q.z)) - z * .40;
  d = min(min(body, stem), but);
  // the bar that holds the three together
  vec3 b = p; b.y -= uCam.y; b -= vec3(uValve.x + uValve.z, uValve.y - z * .85, .28);
  d = min(d, max(length(b.yz) - z * .16, abs(b.x) - uValve.z));
  if (pearl * .5 < d) { d = pearl * .5; gM = 1.; }
  return d;
}
float curtain(vec2 p){
  float w = .10 * sin(p.x * 5.1 + .5 * sin(p.y * .5 + 1.)) + .055 * sin(p.x * 11.3 + 1.6 + .6 * sin(p.y * .8)) + .02 * sin(p.x * 23. + p.y * .7);
  return -1.35 + w;
}
bool gBell;
float map(vec3 p){
  float m = 0.;
  float d = tube(p);
  if (gBell) d = min(d, bell(p));
  if (uCam.y < runY(4) + 1.8) d = min(d, mouthpiece(p));
  float vx = max(p.x - uValve.x - uValve.z * 2.6, p.y - uCam.y - uValve.y - .2);
  if (vx < .1) { float v = valves(p); if (v < d) { d = v; m = gM; } } else d = min(d, vx + .1);
  gM = m;
  return d;
}
vec3 normal(vec3 p){ vec2 k = vec2(1., -1.) * .0014; return normalize(k.xyy * map(p + k.xyy) + k.yyx * map(p + k.yyx) + k.yxy * map(p + k.yxy) + k.xxx * map(p + k.xxx)); }

// the room: dark green, one big pink light high on the left, a warm lamp over a bar, a few small lights at the back
vec3 room(vec3 d, float rough){
  vec3 g = GREEN * GREEN;
  vec3 c = mix(g * .6, g * 3.4, smoothstep(-.6, .9, d.y)) + vec3(.030, .024, .014) * smoothstep(-1., .4, d.y);
  c += g * 2. * pow(max(1. - abs(d.y), 0.), 6.);
  vec3 L = normalize(vec3(-.56, .60, .57)); float k = dot(d, L);
  float e = mix(.012, .20, rough);
  c += mix(PINK * PINK, vec3(1., .86, .78), .35) * (6.2 / (1. + rough * 3.)) * smoothstep(.90 - e, .90 + e, k);
  c += vec3(.95, .62, .50) * .52 * pow(max(k, 0.), 3.5);
  c += vec3(.55, .62, .50) * .16 * pow(max(dot(d, normalize(vec3(.75, .35, .5))), 0.), 4.);
  // a long strip light along the ceiling
  vec2 s = vec2(atan(d.x, d.z), d.y); float st = smoothstep(.055 + e * .6, .03 - e * .1, abs(s.y - .80 + .06 * s.x)) * smoothstep(1.7, 1.1, abs(s.x - .3));
  c += IVORY * IVORY * st * 3.4 / (1. + rough * 2.);
  // two tall lights in the wings, so an upright length of tube has something to show
  c += mix(PINK * PINK, vec3(1., .84, .72), .4) * smoothstep(.17 + e, .11 - e * .3, abs(s.x + 1.02)) * smoothstep(.62, .40, abs(d.y - .04)) * 2.5 / (1. + rough * 2.);
  c += IVORY * IVORY * smoothstep(.06 + e, .03, abs(s.x - .72)) * smoothstep(.55, .35, abs(d.y - .04)) * 1.3 / (1. + rough * 2.);
  // the bar: amber, low
  float b = smoothstep(.07 + e, .02, abs(d.y + .13)) * smoothstep(.1, .5, d.x) * smoothstep(1., .75, d.x);
  c += vec3(1., .52, .18) * b * .55;
  // people-sized dark shapes break the horizon
  c *= 1. - .45 * smoothstep(.12, .0, abs(d.y + .02)) * step(.45, vnoise(vec2(s.x * 6., 1.)));
  return c;
}
float smudge(vec3 p){
  // handling: broad breath marks, finer wipe lines, and here and there a print
  float a = fbm(p.xy * 5. + p.z * 3.), b = vnoise(vec2(p.x * 9. + p.y * 60., p.y * 7. - p.x * 34.));
  vec2 c = p.xy * 3.1; vec2 id = floor(c); vec2 h = hash22(id); vec2 f = (fract(c) - .25 - h * .5) * vec2(1., .72);
  float r = length(f); float pr = step(.62, h.x) * smoothstep(.13, .09, r) * (.5 + .5 * sin(r * 170. + 2. * sin(atan(f.y, f.x) * 2.)));
  return sat(smoothstep(.36, .74, a) * .62 + b * .16 + pr * .5);
}
// distance along the tube, for the running light
float along(vec3 p){
  float s = 0.; float best = 1e3, at = 0.;
  for (int i = 0; i < 5; i++) {
    float y = runY(i), a = i == 0 ? uTube.z : uB[i - 1].x, b = i == 4 ? uTube.w : uB[i].x;
    float d = length(vec2(p.x - clamp(p.x, min(a, b), max(a, b)), p.y - y)); if (d < best) { best = d; at = s + abs(clamp(p.x, min(a, b), max(a, b)) - a); }
    s += abs(b - a);
    if (i < 4) { vec4 B = uB[i]; vec2 q = vec2((p.x - B.x) * side(i), p.y - B.y); if (q.x > 0.) { float e = abs(length(vec2(q.x, max(abs(q.y) - B.w * .5, 0.))) - B.z); if (e < best) { best = e; at = s + (B.z * PI + B.w) * sat(.5 - .5 * q.y / (B.z + B.w * .5)); } } s += B.z * PI + B.w; }
  }
  return at;
}
vec3 cloth(vec3 p, vec3 n){
  // velvet: dark face on, bright where it turns away
  vec3 L = normalize(vec3(-.56, .60, .72));
  float pool = exp(-pow(length((p.xy - vec2(uCam.x - .95, uCam.y + .75)) * vec2(.72, .62)), 2.) * 1.5);
  float rim = pow(1. - sat(n.z), 1.4);
  vec3 c = GREEN * GREEN * (.40 + 1.25 * max(dot(n, L), 0.)) + vec3(.018, .085, .062) * rim;
  c += vec3(.92, .27, .25) * (.004 + .030 * max(dot(n, L), 0.) + .15 * rim) * pool;
  return c * (.93 + .14 * vnoise(p.xy * vec2(140., 60.)));
}
vec3 brass(vec3 p, vec3 n, vec3 rd, bool self){
  float sm = smudge(p);
  vec3 w = vec3(vnoise(p.xy * 26.), vnoise(p.yx * 26. + 9.), vnoise(p.yz * 22. + 4.)) - .5;
  vec3 nn = normalize(n + w * (.010 + .035 * sm));
  vec3 r = reflect(rd, nn);
  float f = pow(1. - max(dot(-rd, nn), 0.), 5.);
  vec3 F = mix(vec3(.80, .56, .22), vec3(1., .95, .82), f);
  vec3 c = room(r, .05 + sm * .75);
  if (self) {
    // the next bend, the curtain and the bell seen in the metal
    float t = .07; bool h = false; int N = int(24. * uSteps);
    for (int i = 0; i < 24; i++) { if (i >= N) break; vec3 q = p + n * .006 + r * t; float d = map(q); if (d < .004) { h = true; break; } if (q.z < curtain(q.xy)) { c = cloth(q, vec3(0., 0., 1.)) * .9; break; } t += d; if (t > 2.6) break; }
    if (h) { vec3 q = p + r * t; vec3 n2 = normal(q); c = mix(c, vec3(.78, .54, .21) * room(reflect(r, n2), .3) + vec3(.045, .032, .012), .8); }
  }
  vec3 L = normalize(vec3(-.56, .60, .57));
  vec3 col = c * F + vec3(.75, .52, .20) * .05 * (.4 + max(dot(n, L), 0.));
  // tarnish gathers where hands do not reach
  col = mix(col, col * vec3(.72, .86, .74) + vec3(.004, .010, .008), smoothstep(.55, .85, fbm(p.xy * 2.1 + 20.)) * .5);
  return col;
}
void main(){
  vec2 q = screen();
  vec3 ro, rd;
  siteRay(q, ro, rd);
  gBell = uCam.y > uMouth.y - 2.2;
  float t = 1.4, d; bool hit = false; vec3 p;
  int M = int(112. * uSteps);
  float cl = 1e3;
  for (int i = 0; i < 112; i++) { if (i >= M) break; p = ro + rd * t; d = map(p); cl = min(cl, d); if (d < .0011) { hit = true; break; } t += d * .93; if (p.z < -1.2) break; }
  vec3 col;
  if (hit) {
    map(p); float m = gM; vec3 n = normal(p);
    if (m > .5) {
      vec3 r = reflect(rd, n); float a = vnoise(p.xy * 40.);
      col = IVORY * IVORY * (.16 + .6 * max(dot(n, normalize(vec3(-.56, .60, .57))), 0.)) + room(r, .2) * .16 + vec3(.10, .04, .06) * sin(a * 9. + n.x * 6.) * .22;
    } else {
      col = brass(p, n, rd, true);
      // inside the bell it gets dark quickly
      if (gBell) {
        vec3 T = vec3(uTube.z, uTube.y, 0.), Mo = uMouth.xyz, ax = T - Mo; float Lb = length(ax); ax /= Lb; float s = dot(p - Mo, ax), R = length(p - Mo - ax * s);
        if (s > .005 && s < Lb && dot(n, p - Mo - ax * s) < 0.) col *= mix(1., .05, smoothstep(.0, .42, s / Lb));
      }
      float o = 1.; for (int i = 1; i <= 3; i++) { float h = .035 * float(i); o -= max(h - map(p + n * h), 0.) * 5.; } col *= mix(.35, 1., sat(o));
    }
    float g = uGlow.y > .01 && m < .5 ? exp(-pow((along(p) - uGlow.x) / .34, 2.)) * uGlow.y : 0.;
    if (p.x > uValve.x + uValve.z * 2.6 || p.y - uCam.y > uValve.y + .25) col += (PINK * PINK * 1.5 + vec3(.5, .22, .10)) * g * (.35 + .65 * pow(sat(n.z), 1.5));
  } else {
    // the curtain behind
    float tc = (ro.z + 1.35) / -rd.z; p = ro + rd * tc;
    for (int i = 0; i < 4; i++) { float e = p.z - curtain(p.xy); tc += e * .8 / max(-rd.z, .2); p = ro + rd * tc; }
    vec2 e = vec2(.012, 0.);
    vec3 n = normalize(vec3(curtain(p.xy - e.xy) - curtain(p.xy + e.xy), curtain(p.xy - e.yx) - curtain(p.xy + e.yx), .024));
    col = cloth(p, n);
    // the horn's shadow on it, soft and pulled down to the right
    vec3 L = normalize(vec3(-.56, .60, .72)); vec3 s0 = p + L * ((.0 - p.z) / L.z);
    float sd = tube(vec3(s0.xy, 0.)); if (gBell) sd = min(sd, bell(vec3(s0.xy + vec2(0.), uMouth.z * .3)));
    col *= mix(.38, 1., smoothstep(-.05, .30, sd));
    if (uGlow.y > .01) { float g = exp(-pow((along(vec3(p.xy, 0.)) - uGlow.x) / .5, 2.)) * uGlow.y; col += PINK * PINK * .20 * g * exp(-max(tube(vec3(p.xy, 0.)), 0.) * 3.2); }
  }
  // the light itself hangs in the smoke
  col += PINK * PINK * .055 * exp(-length((q - vec2(-uAspect * .62, 1.15)) * vec2(.7, .9)) * 1.25) * (.7 + .5 * fbm(q * 1.3 + vec2(uT * .03, uT * .02)));
  // through the bell: a dark throat, a bright rim, then the room
  if (uArr < .985) {
    float a = uArr < 0. ? 1. - (1. + uArr) : uArr;                    // 1 open, 0 deep in the throat
    float open = uArr < 0. ? 3.2 * a * a * a : .05 + 3.4 * pow(a, 2.4);
    vec2 c = q - vec2(.18, .02) * (1. - a) * uAspect; float r = length(c), an = atan(c.y, c.x);
    float w = r / max(open, .001);
    if (w > 1.) {
      // the inside of the flare: long reflections running down it toward the eye
      float depth = 1. - 1. / w;
      float k = vnoise(vec2(an * 2.2 + 4., depth * 1.6)) * .6 + vnoise(vec2(an * 6.5 + 9., depth * 2.4 + uArr)) * .4;
      vec3 nn = normalize(vec3(-cos(an), -sin(an), .35 + .5 * depth));
      vec3 b = BRASS * BRASS * (room(reflect(vec3(c * .25, -1.), nn), .35) * 1.5 + .06 * k + PINK * PINK * .9 * pow(max(dot(vec2(cos(an), sin(an)), normalize(vec2(.62, -.78))), 0.), 7.) * smoothstep(.25, .8, k));
      b *= exp(-depth * 3.6) * (.35 + a);
      float edge = smoothstep(1.0, 1.0 + .012 / max(open, .06), w);
      col = mix(col, b, edge);
      col += (BRASS * BRASS * 2.2 + PINK * PINK * .7 * sat(.5 - c.x + c.y)) * exp(-pow((w - 1.012) * max(open, .15) / .011, 2.)) * (.25 + a);
    }
    col *= .12 + .88 * smoothstep(.0, .16, a);
  }
  col *= 1. - .16 * dot(q / vec2(uAspect, 1.), q / vec2(uAspect, 1.));
  col = col * 1.25;
  col = mix(col, 1. - exp(-(col - .6) / .4) * .4, step(.6, col));
  gl_FragColor = vec4(toDisp(col), 1.);
}
`;

/* ------------------------------------------------------------------ the shape of the tube, shared by the picture and the page */
export interface Horn { bends: number[][]; r: number; y0: number; start: number; end: number; mouth: number[]; bottom: number; tall: boolean }
export const horn = (A: number): Horn => {
  if (A < 1.2) {
    const cx = A - 0.31, q = 0.22;
    return { tall: true, r: 0.052, y0: 0.4, start: cx - 0.02, end: 0.06, mouth: [-0.09, 0.40, 0.62, 0.215], bottom: -6.12,
      bends: [[cx, -0.255, q, 0.87], [-cx, -1.73, q, 1.2], [cx, -3.37, q, 1.2], [-cx, -5.01, q, 1.2]] };
  }
  const w = Math.min(1, A / 1.6), cx = A - 0.98, lx = -(A - 1.28);
  return { tall: false, r: 0.085, y0: 0.2, start: A - 0.7, end: 0.42, mouth: [0.24 * w, 0.08, 0.62, 0.43], bottom: -6.14,
    bends: [[A - 0.7, -0.36, 0.56, 0], [lx, -1.74, 0.8, 0.04], [cx, -3.38, 0.8, 0.04], [lx, -5.02, 0.8, 0.04]] };
};
/** first valve's center, height on the screen, spacing, size */
export const valveAt = (A: number): number[] => (A < 1.2 ? [-A + 0.10, -0.70, 0.135, 0.052] : A > 1.98 ? [-A + 0.2, -0.66, 0.3, 0.085] : [-A + 0.13, -0.70, 0.155, 0.066]);
const VZ = (3.2 - 0.28) / 3.2;
const B = new Float32Array(16);

export const art: Art = {
  frag: FRAG,
  cost: 1.7,
  state(f: Frame) {
    const h = horn(f.aspect), y = -(f.extra.y ?? f.p * (1 - h.bottom - 2));
    h.bends.forEach((b, i) => B.set(b, i * 4));
    const v = valveAt(f.aspect);
    return {
      uCam: [0, y, 3.2], uTgt: [0, y, 0], uLens: [3.2, 3.2, 0], uShift: [0, 0],
      uB: { stride: 4, data: B }, uTube: [h.r, h.y0, h.start, h.end], uMouth: h.mouth,
      // they stand nearer than the page, so their place on the screen is worked back to that distance
      uValve: [f.extra.bare ? -99 : v[0] * VZ, v[1] * VZ, v[2] * VZ, v[3] * VZ],
      uDown: [f.extra.d0 ?? 0, f.extra.d1 ?? 0, f.extra.d2 ?? 0], uGlow: [f.extra.gs ?? 0, f.extra.ga ?? 0],
    };
  },
};

const HTML = /* html */ `
<div class="site__scroll" data-scroll><div class="br-page">
  <i data-stop="0"></i><i data-stop=".25"></i><i data-stop=".5"></i><i data-stop=".8"></i><i data-stop="1"></i>
  <section class="br-s br-0"><h3 class="br-h" tabindex="-1"><span>Doors</span> <span>at eight.</span> <span>Loud</span> <span>by <em>nine.</em></span></h3></section>
  <section class="br-s br-1"><h4 class="br-t">Something <em>slow</em> to begin.</h4><p class="br-p">The first hour is for talking. Nobody tunes up until the ice has settled.</p></section>
  <section class="br-s br-2"><h4 class="br-t">Stand near the <em>bell.</em></h4><p class="br-p">It is louder there, and warmer. You can feel the low notes in the floor.</p></section>
  <section class="br-s br-3"><h4 class="br-t">The last one is <em>quiet.</em></h4><p class="br-p">They turn the pink light down and play it to whoever is left.<a class="br-a" href="#library/brass" data-go="0">From the top</a></p></section>
  <footer class="br-foot"><p>Sample design by Hudmeta</p></footer>
</div></div>
<p class="br-word"><a href="#library/brass" data-go="0">Brass</a></p>
<nav class="br-nav" aria-label="Brass"><a href="#library/brass" data-go="1">First</a><a href="#library/brass" data-go="2">Floor</a><a href="#library/brass" data-go="3">Last</a></nav>`;

export const site: Site = {
  key: 'brass', name: 'Brass', html: HTML, arrive: 2.6, lean: 0.045,
  mount(el, still) {
    const page = $(el, '.br-page'), secs = $$(el, '.br-s'), stops = $$(el, '[data-stop]'), foot = $(el, '.br-foot'), head = $(el, '.br-h');
    const nav = $(el, '.br-nav'), keys = $$(el, '.br-nav a'), word = $(el, '.br-word');
    const bare = new URLSearchParams(location.search).has('bare') ? 1 : 0;
    const down = [0, 0, 0], held = [false, false, false];
    let W = 0, H = 0, gs = -9, ga = 0, kick = 0;
    // titles that follow the bend are set letter by letter along the inside of the tube
    const letters = secs.slice(1).map((s) => {
      const t = $(s, '.br-t'); const text = t.textContent!;
      t.setAttribute('aria-label', text); t.setAttribute('role', 'heading'); t.setAttribute('aria-level', '4');
      const out: HTMLElement[] = [];
      t.childNodes.forEach((n) => { const it = n.nodeType === 1; for (const c of n.textContent!) { const x = document.createElement('span'); x.textContent = c === ' ' ? '\u00a0' : c; if (c === ' ') x.dataset.sp = '1'; x.setAttribute('aria-hidden', 'true'); if (it) x.className = 'it'; out.push(x); } });
      t.replaceChildren(...out);
      return out;
    });
    const layout = (vw: number, vh: number) => {
      const A = vw / vh, h = horn(A), px = vh / 2, X = (x: number) => (x + A) * px, Y = (y: number) => (1 - y) * px;
      page.style.height = `${(1 - h.bottom) * px}px`;
      const max = (1 - h.bottom - 2) * px;
      // each stop brings one crook to the middle of the screen
      stops.forEach((s, i) => { const y = i === 0 ? 0 : i === 4 ? max : Math.max(0, Math.min(max, Y(h.bends[i][1]) - vh * (h.tall ? 0.47 : 0.53))); s.dataset.stop = (y / max).toFixed(4); s.style.top = `${y}px`; });
      h.bends.forEach((b, i) => {
        if (i === 0) return;
        const s = secs[i], [cx, cy, q, v] = b, top = cy + q + v / 2 - h.r, bot = cy - q - v / 2 + h.r, left = i % 2 === 1;
        s.style.top = `${Y(top)}px`; s.style.height = `${(top - bot) * px}px`;
        const p = $(s, '.br-p'), t = $(s, '.br-t');
        letters[i - 1].forEach((n) => { if (n.dataset.sp) n.textContent = h.tall ? ' ' : '\u00a0'; });
        if (h.tall) {
          t.style.fontSize = ''; letters[i - 1].forEach((n) => { n.style.transform = ''; }); p.style.cssText = '';
          s.style.left = `${X(left ? cx - q + h.r : -A) + (left ? 20 : 22)}px`; s.style.width = `${(left ? A - (cx - q + h.r) : cx + q - h.r + A) * px - 42}px`;
          return;
        }
        s.style.left = '0px'; s.style.width = '100%';
        // walk the baseline: up the inside of the bend and out along the run, or along the run and down
        const size = Math.min(vw * 0.062, vh * 0.105), R = (q - h.r - 0.055) * px - size * 0.74, ox = X(cx), oy = (h.r - q - v / 2 + (top - bot) / 2 + (cy - (top + bot) / 2)) * 0 + (top - cy) * px;
        t.style.fontSize = `${size}px`;
        const adv = letters[i - 1].map((n) => n.offsetWidth - size * 0.012);
        const total = adv.reduce((a, c) => a + c, 0), quarter = (Math.PI / 2) * R;
        const flatY = oy - R, half = (v / 2) * px;
        // left bends start partway up the curve; right bends end partway down it
        let u = left ? -Math.min(quarter * 0.86, total * 0.5) : -(total - Math.min(quarter * 0.82, total * 0.42));
        letters[i - 1].forEach((n, j) => {
          const m = u + adv[j] / 2; u += adv[j];
          let x, y, a;
          if (left ? m >= 0 : m <= 0) { x = ox + m; y = flatY - half; a = 0; }
          else { const th = m / R; x = ox + Math.sin(th) * R; y = oy - half - Math.cos(th) * R; a = th; }
          n.style.transform = `translate(${(x - n.offsetWidth / 2).toFixed(1)}px,${(y - size * 0.98).toFixed(1)}px) rotate(${a.toFixed(4)}rad)`;
        });
        p.style.top = `${(oy - R * 0.28).toFixed(0)}px`;
        if (left) { p.style.left = `${ox + R * 0.02}px`; p.style.right = ''; } else { p.style.right = `${vw - ox + R * 0.02}px`; p.style.left = ''; }
      });
      foot.style.top = `${h.tall ? Y(h.bends[3][1] - h.bends[3][2] - h.bends[3][3] / 2) - 128 : (1 - h.bottom) * px - 46}px`;
      const va = valveAt(A);
      keys.forEach((n, i) => { const w = Math.min(64, va[2] * px); n.style.width = `${w}px`; n.style.left = `${X(va[0] + i * va[2]) - w / 2}px`; n.style.top = `${Y(va[1]) - 44}px`; n.style.height = `${(1 + va[1]) * px + 40}px`; });
      head.style.setProperty('--hx', `${X(h.tall ? -A : -A) }px`);
      if (h.tall) secs[0].style.top = `${Y(0.05)}px`; else secs[0].style.top = '';
    };
    const play = (i: number) => { kick = 1; gs = 0.0; ga = 1; held[i] = true; window.setTimeout(() => { held[i] = false; }, 260); };
    keys.forEach((n, i) => {
      n.addEventListener('pointerdown', () => play(i));
      n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') play(i); });
    });
    void document.fonts.load('60px "Bodoni Moda"').then(() => document.fonts.load('italic 60px "Bodoni Moda"')).then(() => { W = 0; }).catch(() => { /* set in the fallback */ });
    return {
      update(k) {
        if (k.vw !== W || k.vh !== H) { W = k.vw; H = k.vh; layout(W, H); }
        const h = Math.min(k.dt, 0.033);
        const s1 = Number(stops[1].dataset.stop), s2 = Number(stops[2].dataset.stop), s3 = Number(stops[3].dataset.stop), near = k.p > (s2 + s3) / 2 ? 3 : k.p > (s1 + s2) / 2 ? 2 : k.p > s1 / 2 ? 1 : 0;
        for (let i = 0; i < 3; i++) down[i] += ((held[i] ? 1 : near === i + 1 ? 0.45 : 0) - down[i]) * (1 - Math.exp(-h * 22));
        keys.forEach((n, i) => { if (near === i + 1) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); });
        // the light leaves the bell and runs the length of the horn
        if (kick) { gs += k.dt * 7.5; ga = 1 - ss(13, 17, gs); if (gs > 17) { kick = 0; ga = 0; } }
        const a = k.arr, n = still ? 1 : a < 0 ? 1 - ss(0.25, 0.6, 1 + a) : ss(0.62, 0.9, a);
        head.style.opacity = nav.style.opacity = n.toFixed(3);
        // on a phone the wordmark gives its corner to the words once they start to move through it
        word.style.opacity = (n * (k.vw / k.vh < 1.2 && !still ? 1 - ss(0.01, 0.05, k.p) : 1)).toFixed(3);
        // the tube is the page, so it always moves with the page and never on its own
        return { bare, y: k.y / (k.vh / 2), d0: down[0], d1: down[1], d2: down[2], gs, ga: still ? 0 : ga * clamp01(gs * 2) };
      },
    };
  },
};
