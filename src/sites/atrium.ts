// Atrium. A white room where the scroll position is the time of day.
import { keys, ss, near, $, $$, type Art, type Frame, type Site } from './types.ts';

const FRAG = /* glsl */ `
uniform vec3 uSun;      // toward the sun
uniform vec3 uSunC;
uniform vec3 uSky;
uniform float uDoorA;   // how far the green door stands open
uniform float uEve;     // the lamp behind the door
const vec3 PLASTER = vec3(.925, .921, .902);
const vec3 GREEN = vec3(.184, .365, .278);

float box(vec3 p, vec3 b){ vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float box2(vec2 p, vec2 b){ vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }

const vec2 HOLE = vec2(3.1, -6.4);
const vec2 HOLEH = vec2(2.5, 3.3);
float stair(vec3 p){
  // twenty-two steps along the back wall up to a landing; the wall of the stair is cut away in one long curve
  float bz = abs(p.z + 12.) - 1.;
  const float RUN = .3, RISE = .185;
  float i = clamp(floor(p.x / RUN), 0., 21.);
  float d = 1e3;
  for (int k = 0; k < 3; k++) {
    float j = clamp(i + float(k) - 1., 0., 21.);
    float h = (j + 1.) * RISE;
    d = min(d, box2(vec2(p.x - (j + .5) * RUN - 1.5, p.y - h * .5), vec2(RUN * .5 + 1.5, h * .5)));
  }
  d = min(d, box2(vec2(p.x - 7.8, p.y - 2.035), vec2(1.2, 2.035)));
  d = max(d, bz);
  float arch = length(vec2(p.x - 8.9, p.y * 1.02)) - 3.55;
  return max(d, -max(arch, -p.z - 12.55));
}
vec2 leaf(vec3 p, float a){ p.xy -= vec2(7.05, 5.27); p.z += 12.98; p.xz = rot(a) * p.xz; return vec2(box(p - vec3(.56, 0., .03), vec3(.55, 1.16, .035)), length(p - vec3(1., -.06, .11)) - .045); }
// Occlusion is worked out per surface instead of sampled: every wall, column and step darkens what comes near it, with no banding.
float near1(float d, float r, float k){ return 1. - k * exp(-max(d, 0.) / r); }
float ao(vec3 p, vec3 n){
  vec3 an = abs(n);
  float a = near1(p.y, .9, .34 * (1. - an.y)) * near1(p.y, .12, .3 * (1. - an.y));
  float ce = max(8. - p.y, -box2(p.xz - HOLE, HOLEH));
  a *= near1(ce, 1.3, .36 * (1. - an.y)) * near1(ce, .14, .22 * (1. - an.y));
  if (p.x > -6.8) a *= near1(p.z + 13., 1.1, .32 * (1. - an.z)) * near1(p.z + 13., .13, .24 * (1. - an.z));
  a *= near1(9. - p.x, 1.2, .32 * (1. - an.x)) * near1(9. - p.x, .13, .22 * (1. - an.x));
  float bm = box2(vec2(p.x + 6.2, p.y - 7.9), vec2(.62, 1.2));
  if (bm > .07) a *= near1(bm, .8, .3);
  float cz = mod(p.z + 2.9, 4.1) - 2.05;
  float cd = length(vec2(p.x + 6.2, cz)) - .5;
  if (n.y > .5) a *= near1(cd, .45, .5);
  float w = max(dot(vec2(p.x - .15, p.y - .1), vec2(-.525, .851)), p.y - 4.07);
  float wz = p.z + 11.;
  w = max(w, wz);
  if (w > .07) a *= near1(w, .5, .34) * near1(w, .1, .16);
  // under the stair, inside the cut
  float ar = length(vec2(p.x - 8.9, p.y * 1.02)) - 3.55;
  if (ar < 0. && wz < .03) a *= mix(.52, 1., exp(ar * .25)) * near1(-ar, .3, .25);
  vec3 bq = vec3(p.x + 2.7, p.y - .24, p.z + 11.6);
  float bd = box(bq, vec3(1.5, .22, .32));
  a *= near1(bd, .22, n.y > .5 || n.z > .5 ? .5 : .2);
  return a;
}
float gM;
float map(vec3 p){
  float back = box2(vec2(p.x - 7., p.z + 14.), vec2(13.8, 1.));
  back = max(back, p.y - 8.9);
  back = max(back, -box(p - vec3(7.62, 5.29, -13.4), vec3(.6, 1.2, 1.)));
  float d = min(back, max(p.y, -p.x - 9.));
  d = min(d, max(9. - p.x, p.y - 8.9));
  float ceilD = max(8. - p.y, -box2(p.xz - HOLE, HOLEH));
  d = min(d, max(max(ceilD, p.y - 8.9), -p.x - 6.7));
  // the colonnade
  float cz = mod(p.z + 2.9, 4.1) - 2.05;
  vec2 cq = vec2(p.x + 6.2, cz);
  float col = length(cq) - (.4 - .012 * p.y);
  col = max(col, p.y - 6.7);
  col = min(col, box(vec3(cq.x, p.y - .11, cq.y), vec3(.56, .11, .56)) - .01);
  col = min(col, box(vec3(cq.x, p.y - 6.62, cq.y), vec3(.54, .1, .54)) - .01);
  d = min(d, col);
  d = min(d, box2(vec2(p.x + 6.2, p.y - 7.9), vec2(.62, 1.2)));
  d = min(d, box2(vec2(p.x + 8.4, p.y - .3), vec2(.2, .3)));
  float st = stair(p);
  d = min(d, st);
  // a bench
  d = min(d, box(p - vec3(-2.7, .46, -11.6), vec3(1.5, .07, .32)) - .01);
  d = min(d, box(vec3(abs(p.x + 2.7) - 1.2, p.y - .2, p.z + 11.6), vec3(.06, .2, .26)) - .01);
  vec2 lf = leaf(p, uDoorA);
  d = min(d, min(lf.x, lf.y));
  gM = lf.x < d + 1e-4 ? 1. : lf.y < d + 1e-4 ? 2. : p.y < d + 1e-3 ? 3. : 0.;
  return d;
}
vec3 normal(vec3 p, float e){ vec2 k = vec2(1., -1.); return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)); }

// the sun, worked out rather than marched: through the colonnade, or through the opening in the roof
float gSoft;
float sunThrough(vec3 p){
  vec3 L = uSun;
  float a = 0.;
  if (p.x < -5.45) a = step(p.x, -5.) * smoothstep(-15., 9., 9. - 24. * (1. - clamp(abs(uArr) * 1.25, 0., 1.)));
  else if (L.x < -.02) {
    float t = (-6.2 - p.x) / L.x;
    vec3 q = p + L * t;
    float pen = .012 + .016 * t + gSoft;
    float cz = abs(mod(q.z + 2.9, 4.1) - 2.05) * abs(L.x) / length(L.xz);
    a = smoothstep(.39 - pen, .39 + pen, cz) * smoothstep(6.7 + pen, 6.7 - pen, q.y) * smoothstep(.6 - pen, .6 + pen, q.y) ;
    // the shutters slide back along the colonnade
    float sh = mix(9., -15., clamp(abs(uArr) * 1.25, 0., 1.));
    a *= smoothstep(sh - .3, sh + .3, q.z);
  }
  if (L.y > .02) {
    float t = (8. - p.y) / L.y;
    vec3 q = p + L * t;
    float pen = .012 + .016 * t + gSoft;
    float h = box2(q.xz - HOLE, HOLEH) - .04 * step(7.9, p.y);
    a = max(a, smoothstep(pen, -pen, h) * clamp(abs(uArr) * 2. - .6, 0., 1.));
  }
  return a;
}
// what stands inside the room and shades itself: stair, bench, door
float near(vec3 p, vec3 n){
  float t = .06, s = 1.;
  for (int i = 0; i < 18; i++) {
    vec3 q = p + n * .02 + uSun * t;
    float d = min(stair(q), box(q - vec3(-2.7, .46, -11.6), vec3(1.5, .07, .32)));
    s = min(s, 22. * d / t);
    t += clamp(d, .06, .8);
    if (s < .01 || t > 9.) break;
  }
  return sat(s);
}
vec3 skyAt(vec3 d){
  float h = sat(d.y * 1.4);
  vec3 c = mix(mix(uSky, vec3(1.), .55), uSky, h);
  float s = max(dot(d, uSun), 0.);
  // a line of low hills beyond the colonnade
  float hl = .035 + .03 * vnoise(vec2(atan(d.x, -d.z) * 5., 2.)) ;
  c = mix(c, uSky * .82, smoothstep(hl + .004, hl - .004, d.y) * .6);
  return c + uSunC * (.1 * pow(s, 6.) + .4 * pow(s, 60.));
}
vec3 shade(vec3 p, vec3 n, float m, float occ, float sh){
  float open = clamp(abs(uArr) * 1.1, .05, 1.);
  vec3 alb = PLASTER;
  // hand-floated plaster: broad, soft, barely there
  float fl = fbm(p.zy * vec2(.5, .9) + p.xy * vec2(.7, .4));
  alb *= .965 + .05 * fl;
  if (m > 2.5) { // floor: large pale slabs, honed
    vec2 g = abs(fract(p.xz / vec2(2.6, 2.6) + .5) - .5) * 2.6;
    float j = min(g.x, g.y);
    alb = vec3(.86, .855, .83) * (.97 + .035 * hash21(floor(p.xz / 2.6 + .5)) + .03 * fbm(p.xz * 3.));
    alb *= mix(.8, 1., smoothstep(.0, .025, j));
  }
  if (m > .5 && m < 1.5) alb = toLin(GREEN) * 1.25;
  if (m > 1.5 && m < 2.5) alb = vec3(.62, .5, .3);
  alb = m > .5 && m < 1.5 ? alb : alb * alb;
  // sky comes in from the open side and from above; the lit floor sends some of its light back up
  float side = .5 - .5 * n.x, up = .5 + .5 * n.y;
  vec3 skyL = uSky * uSky;
  float depth = exp(-max(p.x + 6., 0.) * .035);
  vec3 amb = skyL * (.3 + .55 * side * depth + .22 * up);
  float bounceY = exp(-p.y * .16) * (.55 + .45 * (.5 - .5 * n.y));
  amb += uSunC * PLASTER * .3 * bounceY * (.45 + .55 * smoothstep(-.1, .7, uSun.y));
  amb *= occ * open;
  float nl = max(dot(n, uSun), 0.);
  vec3 c = alb * (amb + uSunC * nl * sh * 1.25);
  // the lamp behind the door in the evening
  vec3 dl = vec3(7.6, 5.1, -13.) - p; float dd = length(dl);
  c += alb * vec3(1., .62, .3) * uEve * uDoorA * 1.3 / (1. + dd * dd * .5) * (max(dot(n, dl / dd), 0.) * .8 + .2) * occ;
  return c;
}
void main(){
  vec3 ro, rd;
  gSoft = 0.;
  siteRay(screen(), ro, rd);
  float t = 0., d = 0.;
  int N = int(100. * uSteps);
  bool hit = false;
  for (int i = 0; i < 100; i++) {
    if (i >= N) break;
    d = map(ro + rd * t);
    if (d < .0012 * t + .0006) { hit = true; break; }
    t += d * .95;
    if (t > 60.) break;
  }
  vec3 col;
  vec3 p = ro + rd * t;
  if (!hit && t > 30.) col = toLin(skyAt(rd)) * clamp(abs(uArr) * 1.1, .05, 1.);
  else {
    float dm = map(p); float m = gM;
    vec3 n = normal(p, .002 + .0004 * t);
    if (p.z < -13.05 && p.x > 6.) { col = vec3(1., .66, .36) * (.02 + uEve * .9); }
    else {
      float occ = ao(p, n);
      float sh = sunThrough(p + n * .02);
      if (sh > .01 && dot(n, uSun) > 0.) sh *= near(p, n);
      col = shade(p, n, m, occ, sh);
      if (m > 2.5 && uSteps > .6) {
        // honed stone gives back a soft picture of the room
        vec3 r = reflect(rd, n);
        float tr = .05;
        for (int i = 0; i < 26; i++) { float dr = map(p + r * tr); if (dr < .01 || tr > 22.) break; tr += dr; }
        vec3 q = p + r * tr; gSoft = .22;
        vec3 rc = tr > 21. ? toLin(skyAt(r)) : (gM > .5 && gM < 1.5 ? toLin(GREEN) * 1.4 : vec3(.7)) * (uSky * uSky * .75 + uSunC * sunThrough(q) * .7);
        float fr = .07 + .42 * pow(1. - max(dot(-rd, n), 0.), 4.); gSoft = 0.;
        col = mix(col, rc * clamp(abs(uArr) * 1.1, .05, 1.), fr);
      }
    }
  }
  // light hanging in the air between the columns
  float jit = hash21(gl_FragCoord.xy);
  float beam = 0.;
  float tm = min(t, 24.);
  for (int i = 0; i < 9; i++) { vec3 q = ro + rd * tm * (float(i) + jit) / 9.; beam += sunThrough(q) * step(-6.2, q.x); }
  col += uSunC * beam / 9. * tm * .0042;
  // shoulder, then display
  col = col * 1.12;
  col = mix(col, 1. - exp(-(col - .55) / .45) * .45, step(.55, col));
  gl_FragColor = vec4(toDisp(col), 1.);
}
`;

// one day. az: where the sun stands along the colonnade, el: how high. Everything else follows from it.
const DAY = keys([
  //  p     az     el    warm  door  eve | camera          look at           shift  up | tall screens: sideways, up
  [0.00, [0.86, 0.135, 0.36, 0.00, 0.0], [0.6, 1.9, 5.6], [0.6, 1.9, -13], [0.20], [2.3, 0.24]],
  [0.25, [0.55, 0.40, 0.14, 0.00, 0.0], [-1.7, 1.8, 2.6], [0.6, 1.8, -13], [0.20], [0.4, 0.22]],
  [0.50, [0.35, 1.38, 0.00, 0.00, 0.0], [2.7, 5.7, 5.2], [2.7, 5.7, -13], [-0.36], [2.0, -0.42]],
  [0.75, [0.66, 0.34, 0.62, 0.10, 0.2], [1.6, 2.2, -0.6], [4.4, 2.2, -13], [0.16], [1.75, 0.2]],
  [1.00, [1.02, 0.10, 1.00, 1.15, 1.0], [1.3, 1.9, 5.0], [1.3, 1.9, -13], [0.20], [2.3, 0.24]],
]);

export const art: Art = {
  frag: FRAG,
  state(f: Frame) {
    const [d, cam, tgt, up, tall] = DAY(f.p);
    const az = d[0] + (f.extra.sun ?? 0) * 0.9, el = Math.max(0.06, d[1] + (f.extra.lift ?? 0) * 0.5), warm = d[2];
    const w = f.aspect < 1.2;
    if (w) { cam[0] += tall[0]; tgt[0] += tall[0]; }
    const sun = [-Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
    const mix = (a: number, b: number) => a + (b - a) * warm;
    return {
      uCam: cam, uTgt: tgt, uLens: [w ? 1.72 : 2.36, 17, 0], uShift: [0, w ? tall[1] : up[0]],
      uSun: sun, uSunC: [mix(1.05, 1.2), mix(0.98, 0.70), mix(0.86, 0.36)],
      uSky: [mix(0.74, 0.72), mix(0.825, 0.72), mix(0.885, 0.80)],
      uDoorA: d[3], uEve: d[4],
    };
  },
};

const HTML = /* html */ `
<div class="site__scroll" data-scroll>
  <section class="at-s at-hero" data-stop="0"><div class="at-v">
    <h3 class="at-h" tabindex="-1">A room is mostly light.</h3>
    <p class="at-p at-sub">We keep the rest out of its way.</p>
  </div></section>
  <section class="at-s at-morning" data-stop=".25"><div class="at-v"><div class="at-c">
    <h4 class="at-t">Morning</h4>
    <p class="at-p">The east side wakes first. Take the bench and let the day come to you.</p>
  </div></div></section>
  <section class="at-s at-noon" data-stop=".5"><div class="at-v"><div class="at-c">
    <h4 class="at-t">Noon</h4>
    <p class="at-p">The roof is open above the floor. Stand in the square of sun.</p>
  </div></div></section>
  <section class="at-s at-late" data-stop=".75"><div class="at-v"><div class="at-c">
    <h4 class="at-t">Late</h4>
    <p class="at-p">Light climbs the stair at its own pace. Follow it up.</p>
  </div></div></section>
  <section class="at-s at-eve" data-stop="1"><div class="at-v"><div class="at-c">
    <h4 class="at-t">Evening</h4>
    <p class="at-p">One green door, left on the latch.</p>
    <a class="at-a" href="#library/atrium" data-go="0">See the day again</a>
  </div>
  <footer class="at-foot"><p>Sample design by Hudmeta</p></footer></div></section>
</div>
<p class="at-word"><a href="#library/atrium" data-go="0">Atrium</a></p>
<button class="at-nav" type="button" aria-expanded="false" aria-controls="at-plan">Plan</button>
<label class="at-sun"><span>Drag the sun</span><input type="range" min="-100" max="100" value="0" aria-label="Move the sun" /></label>
<nav class="at-plan" id="at-plan" aria-label="Plan of the room" inert>
  <svg viewBox="-9 -14.5 19.5 21" aria-hidden="true">
    <path class="w" d="M-6.8-13H9V6" /><path class="w" d="M7.05-13h1.15" stroke="#2F5D47" />
    <g class="c"></g>
    <path class="t" d="M1.5-13v2M1.8-13v2M2.1-13v2M2.4-13v2M2.7-13v2M3-13v2M3.3-13v2M3.6-13v2M3.9-13v2M4.2-13v2M4.5-13v2M4.8-13v2M5.1-13v2M5.4-13v2M5.7-13v2M6-13v2M6.3-13v2M6.6-13v2M1.5-11H9M-4.2-11.9h3v.6h-3z" />
    <path class="t d" d="M.6-9.7h5v6.6h-5z" />
    <path class="r" d="M0 0V-30" />
  </svg>
  <ol>
    <li style="--x:24%;--y:23%"><a href="#library/atrium" data-go="1">Morning</a></li>
    <li style="--x:62%;--y:42%"><a href="#library/atrium" data-go="2">Noon</a></li>
    <li style="--x:70%;--y:19.5%"><a href="#library/atrium" data-go="3">Late</a></li>
    <li style="--x:84%;--y:2.5%"><a href="#library/atrium" data-go="4">Evening</a></li>
  </ol>
</nav>`;

export const site: Site = {
  key: 'atrium', name: 'Atrium', html: HTML, arrive: 2.6, lean: 0.05,
  mount(el, still) {
    const views = $$(el, '.at-v');
    const nav = $<HTMLButtonElement>(el, '.at-nav'), plan = $(el, '.at-plan'), word = $(el, '.at-word');
    const ray = el.querySelector<SVGElement>('.r')!, cols = el.querySelector<SVGElement>('.c')!;
    const range = $<HTMLInputElement>(el, '.at-sun input'), sunUi = $(el, '.at-sun');
    cols.innerHTML = [-13.2, -9.1, -5, -0.9, 3.2].map((z) => `<circle cx="-6.2" cy="${z + 0.35}" r=".42"/>`).join('');
    const setPlan = (open: boolean) => { nav.setAttribute('aria-expanded', String(open)); nav.textContent = open ? 'Close' : 'Plan'; plan.classList.toggle('is-open', open); plan.toggleAttribute('inert', !open); };
    nav.addEventListener('click', () => setPlan(nav.getAttribute('aria-expanded') !== 'true'));
    plan.addEventListener('click', () => setPlan(false));
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.getAttribute('aria-expanded') === 'true') { e.stopPropagation(); setPlan(false); nav.focus(); } });
    // the sun follows a sideways drag anywhere on the room, or the slider; it keeps its place until the page is scrolled on
    let goal = 0, sun = 0, vel = 0, lx = 0, down = false, y0 = 0;
    const scroll = $(el, '[data-scroll]');
    scroll.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('a,button')) return; down = true; lx = e.clientX; });
    scroll.addEventListener('pointermove', (e) => { if (!down) return; goal = Math.max(-1, Math.min(1, goal + ((e.clientX - lx) / innerWidth) * 1.7)); lx = e.clientX; range.value = String(Math.round(goal * 100)); });
    const up = () => { down = false; };
    scroll.addEventListener('pointerup', up); scroll.addEventListener('pointercancel', up); scroll.addEventListener('pointerleave', up);
    range.addEventListener('input', () => { goal = Number(range.value) / 100; });
    return {
      update(k) {
        if (Math.abs(k.y - y0) > k.vh * 0.35) { y0 = k.y; if (!down) { goal = 0; range.value = '0'; } }
        vel += ((goal - sun) * 60 - vel * 13) * Math.min(k.dt, 0.033); sun += vel * Math.min(k.dt, 0.033);
        if (still) sun = goal;
        const a = Math.abs(k.arr);
        if (!still) views.forEach((v, i) => {
          const o = near(k.p, i * 0.25, i === 0 ? 0.035 : 0.06, 0.07) * (i === 0 ? ss(0.5, 0.95, a) : 1);
          v.style.opacity = o.toFixed(3);
          v.style.visibility = o < 0.01 ? 'hidden' : '';
          v.style.pointerEvents = o < 0.5 ? 'none' : '';
        });
        const n = ss(0.72, 1, a);
        nav.style.opacity = n.toFixed(3);
        word.style.opacity = (n * (k.vw / k.vh < 1.2 && !still ? 1 - ss(0.02, 0.08, k.p) : 1)).toFixed(3);   // on a phone the words pass through this corner
        sunUi.style.opacity = (n * k.inside * (1 - ss(0.88, 0.96, k.p))).toFixed(3);
        const [d] = DAY(k.p);
        ray.setAttribute('transform', `translate(1.2 -4) rotate(${(-90 + ((d[0] + sun * 0.9) * 180) / Math.PI * -1).toFixed(1)})`);
        return { sun };
      },
    };
  },
};
