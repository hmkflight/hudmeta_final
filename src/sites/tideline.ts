// Tideline. One tall page cut through by a waterline. Scrolling lowers the visitor from the sky to the seabed.
import { ss, lerp, clamp01, $, $$, type Art, type Frame, type Site } from './types.ts';

const FRAG = /* glsl */ `
uniform float uLine;    // the waterline on the lens, in half-heights
uniform float uDeep;    // eye depth under the surface, metres
uniform float uBuoyX;
uniform float uTall;    // the weed stands taller the further down you are
const vec3 FOG = vec3(.866, .894, .894);
const vec3 SAND = vec3(.725, .659, .557);
const vec3 SEA = vec3(.153, .294, .341);
const vec3 DEEP = vec3(.039, .118, .157);
const vec3 BUOY = vec3(1., .353, .212);
const vec3 SUN = vec3(.42, .74, -.53);

float lens(float x){ return uLine + .013 * sin(x * 2.1 + uT * .9) + .007 * sin(x * 5.3 - uT * 1.35) + .003 * sin(x * 13. + uT * 2.1); }

/* ---- above */
float cloud(vec3 d){
  vec2 p = d.xz / (abs(d.y) + .16);
  float a = fbm(p * vec2(.55, 1.5) + vec2(uT * .012, 3.));
  float b = fbm(p * vec2(1.7, 4.2) + vec2(uT * .02, 9.) + a);
  return a * .68 + b * .32;
}
vec3 sky(vec3 d){
  float h = max(d.y, 0.);
  float c = smoothstep(.3, .74, cloud(d));
  vec3 lit = vec3(.955, .955, .935), dark = vec3(.62, .69, .71);
  vec3 col = mix(dark, lit, c);
  float s = max(dot(normalize(vec3(d.x, d.y, d.z)), normalize(vec3(.34, .3, -.9))), 0.);
  col += vec3(.16, .14, .1) * pow(s, 9.);
  col = mix(col, FOG * vec3(1.0, 1., .99), exp(-h * 6.5));
  return col;
}
float waves(vec2 p, float t){
  float h = 0.;
  h += .11 * sin(p.x * .42 + p.y * .9 + t * .8);
  h += .07 * sin(p.x * -.75 + p.y * 1.5 + t * 1.15 + sin(p.x * .4) * .8);
  float s = sin(p.x * 1.7 + p.y * 2.3 + t * 1.6 + 1.3 * vnoise(p * .8)); h += .035 * (1. - abs(s));
  s = sin(p.x * -2.9 + p.y * 3.7 + t * 2.1 + 1.6 * vnoise(p * 1.1 + 7.)); h += .02 * (1. - abs(s));
  return h;
}
vec3 waveN(vec2 p, float t, float dist){
  float e = .02 + dist * .004;
  float a = waves(p, t), b = waves(p + vec2(e, 0.), t), c = waves(p + vec2(0., e), t);
  float k = exp(-dist * .06);
  vec2 g = vec2(b - a, c - a) / e;
  g += (vec2(vnoise(p * vec2(5., 9.) + t * .9), vnoise(p * vec2(5., 9.) + 40. - t * .8)) - .5) * .32 * k;
  g += (vec2(vnoise(p * vec2(14., 22.) + t * 1.7), vnoise(p * vec2(14., 22.) + 80.)) - .5) * .16 * k * k;
  return normalize(vec3(-g.x, 1., -g.y));
}
float buoySdf(vec3 p){
  // a round float with a short mast
  float bob = .05 * sin(uT * 1.1), lean = .13 * sin(uT * .8 + 1.);
  p.y -= bob; p.xy = rot(lean) * p.xy;
  vec3 q = p; q.y *= 1.12;
  float d = length(q) - .42;
  d = smin(d, length(vec3(p.x, (p.y + .42) * .62, p.z)) - .17, .22);
  d = smin(d, max(length(p.xz) - mix(.12, .055, sat((p.y - .3) / .7)), abs(p.y - .62) - .36), .1);
  d = min(d, length(vec2(length(p.xz) - .1, p.y - 1.05)) - .03);
  return d;
}
vec3 buoyAt(){ return vec3(uBuoyX, 0., -6.4); }
bool hitBuoy(vec3 ro, vec3 rd, out float t, out vec3 n){
  vec3 c = buoyAt();
  float b = dot(c - ro, rd); vec3 q = ro + rd * b - c;
  t = 1e3; n = vec3(0.);
  if (dot(q, q) > 1.7) return false;
  float s = b - 1.3;
  for (int i = 0; i < 26; i++) { float d = buoySdf(ro + rd * s - c); if (d < .002) { t = s; break; } s += d; if (s > b + 1.3) return false; }
  if (t > 900.) return false;
  vec3 p = ro + rd * t - c; vec2 k = vec2(1., -1.) * .004;
  n = normalize(k.xyy * buoySdf(p + k.xyy) + k.yyx * buoySdf(p + k.yyx) + k.yxy * buoySdf(p + k.yxy) + k.xxx * buoySdf(p + k.xxx));
  return true;
}
vec3 above(vec3 ro, vec3 rd){
  vec3 col = sky(rd);
  // a low shore on the left, half lost in haze
  float az = atan(rd.x, -rd.z);
  float dune = .012 + .05 * smoothstep(.1, -.75, az) * (.55 + .6 * vnoise(vec2(az * 5., 1.))) + .004 * vnoise(vec2(az * 40., 2.));
  col = mix(col, mix(FOG, SAND, .62) * mix(.86, 1., smoothstep(0., dune, rd.y)), smoothstep(dune + .002, dune - .002, rd.y) * smoothstep(.12, -.05, az));
  float tb; vec3 nb;
  bool b = hitBuoy(ro, rd, tb, nb);
  float t = 1e3;
  if (rd.y < .02) {
    // walk to the swell, then close in on it
    float s = max((ro.y - .24) / max(-rd.y, .004), .4), ds = .12; float prev = s; bool h = false;
    for (int i = 0; i < 46; i++) {
      vec3 p = ro + rd * s;
      float d = p.y - waves(p.xz, uT);
      if (d < 0.) { h = true; break; }
      prev = s; s += max(d * .9, ds); ds *= 1.09;
      if (s > 120.) break;
    }
    if (h) {
      for (int i = 0; i < 5; i++) { float m = .5 * (prev + s); vec3 p = ro + rd * m; if (p.y - waves(p.xz, uT) < 0.) s = m; else prev = m; }
      t = s;
    } else if (rd.y < -.004) t = min(ro.y / -rd.y, 400.);
  }
  if (t < 900.) {
    vec3 p = ro + rd * t;
    vec3 n = waveN(p.xz, uT, t);
    float nv = max(dot(n, -rd), 0.);
    float f = .02 + .98 * pow(1. - nv, 5.);
    f = mix(f, .62, smoothstep(12., 90., t));
    vec3 r = reflect(rd, n); r.y = abs(r.y) + .02;
    vec3 refl = sky(normalize(r));
    float crest = smoothstep(-.05, .2, waves(p.xz, uT));
    vec3 body = mix(DEEP * 1.15, SEA * 1.12, .35 + .65 * crest);
    body += vec3(.05, .13, .13) * pow(crest, 2.) * (1. - nv) * 1.4;
    vec3 w = mix(body, refl, sat(f));
    float sp = pow(max(dot(r, normalize(vec3(.34, .22, -.9))), 0.), 220.);
    w += vec3(1., .97, .88) * sp * .8 * exp(-t * .02);
    // the float's own reflection, broken by the swell
    vec3 bp = buoyAt(); vec2 dl = vec2(p.x - bp.x + n.x * 1.2, p.z - bp.z);
    w = mix(w, BUOY * .72, smoothstep(.4, .1, abs(dl.x)) * smoothstep(-.1, .3, dl.y) * smoothstep(3.4, .4, dl.y) * .5);
    col = mix(w, FOG, 1. - exp(-t * .012));
  }
  if (b && tb < t) {
    vec3 L = normalize(vec3(.5, .8, .3));
    float d = max(dot(nb, L), 0.), r = pow(1. - max(dot(nb, -rd), 0.), 3.);
    vec3 p = ro + rd * tb - buoyAt();
    vec3 a = p.y > .33 && p.y < .98 ? vec3(.18, .2, .2) : BUOY;
    vec3 c = a * (.42 + .7 * d) + r * .25 * sky(reflect(rd, nb)) + pow(max(dot(reflect(rd, nb), L), 0.), 40.) * .5;
    c *= mix(.55, 1., smoothstep(-.12, .12, p.y));
    col = mix(c, FOG, .06);
  }
  return col;
}

/* ---- below */
float caustic(vec2 p, float t){
  float a = vnoise(p * 1.3 + vec2(t * .25, t * .1)), b = vnoise(p * 2.7 - vec2(t * .3, -t * .22) + a * 1.6);
  float r = 1. - abs(2. * mix(a, b, .5) - 1.);
  return pow(r, 7.);
}
float bed(vec2 p){
  return -5.1 + p.x * .16 + .34 * vnoise(p * .33 + 4.) + .3 * vnoise(p * .12 + 20.) + .028 * sin(p.y * 7. + p.x * 1.4 + 2.4 * vnoise(p * .9)) ;
}
vec3 water(vec3 rd, float y){
  float up = rd.y * .5 + .5;
  float d = clamp(-y * .13, 0., 1.);
  vec3 top = mix(vec3(.38, .57, .59), SEA * 1.18, sat(d * 1.6));
  vec3 bot = mix(SEA * .72, DEEP * .9, sat(d * 1.5 + .1));
  return mix(bot, top, smoothstep(.2, .86, up));
}
vec4 weed(vec3 ro, vec3 rd, float tmax){
  vec4 acc = vec4(0.);
  for (int j = 0; j < 5; j++) {
    float z = 2.6 + float(j) * 1.55 + float(j * j) * .16;
    float t = z / max(-rd.z, .05);
    if (t > tmax || acc.a > .98) continue;
    vec3 p = ro + rd * t;
    p.x += .4 * float(j);
    float cw = .62 + .1 * float(j);
    float id = floor(p.x / cw);
    for (int k = -1; k <= 1; k++) {
      float c = id + float(k);
      vec2 h = hash22(vec2(c, float(j) * 7.3));
      if (h.x > .74) continue;
      float bx = (c + .5 + (h.y - .5) * .7) * cw;
      float y0 = bed(vec2(bx - .4 * float(j), ro.z - z)) - .08;
      float H = (1.3 + 2.5 * hash11(c * 3.1 + float(j))) * uTall;
      float v = (p.y - y0) / H;
      if (v < 0. || v > 1.) continue;
      float sway = (sin(uT * .55 + c * 1.7 - v * 2.2) * .34 + .3) * v * v + .05 * sin(uT * 1.2 + v * 9. + c);
      float w = .064 * pow(sin(PI * pow(v, .5)), .8) * (.6 + h.y * .8) + .004;
      float e = p.x - bx - sway;
      float edge = w * (1. + .17 * sin(v * H * 11. + c * 4.) + .1 * sin(v * H * 23. + c));
      float a = smoothstep(edge, edge - .012 - .002 * t, abs(e));
      if (a <= 0.) continue;
      float rib = smoothstep(.012, .0, abs(e));
      float lit = .35 + .65 * v + .35 * smoothstep(-1., 1., e / w);
      vec3 col = mix(vec3(.05, .11, .1), vec3(.29, .38, .27), lit * .62);
      col = mix(col, vec3(.42, .46, .3), rib * .4);
      col += vec3(.2, .26, .2) * caustic(p.xy * 1.4, uT) * .5 * v;
      col = mix(col, water(rd, p.y), 1. - exp(-t * .15));
      acc.rgb += (1. - acc.a) * a * col; acc.a += (1. - acc.a) * a;
    }
  }
  return acc;
}
// a shoal, turning slowly in the light under the surface. x: silver, y: cover
vec4 shoal(vec3 ro, vec3 rd, float tmax){
  vec4 acc = vec4(0.);
  for (int j = 0; j < 3; j++) {
    float z = 4.3 + float(j) * .75, t = z / max(-rd.z, .05);
    if (t > tmax) continue;
    vec3 p = ro + rd * t;
    vec2 c = p.xy - vec2(.45 + .3 * sin(uT * .11 + float(j) * .5), -1.5 + .12 * sin(uT * .17));
    c.y += .22 * sin(c.x * 1.1 + uT * .25 + float(j));
    float el = length(c / vec2(1.75, .8));
    if (el > 1.15) continue;
    vec2 cell = vec2(.46, .185), g = c / cell; g.x -= uT * .22 + float(j) * .37; float row = floor(g.y); g.x += .5 * mod(row, 2.);
    vec2 id = vec2(floor(g.x), row), h = hash22(id + float(j) * 31.);
    if (h.x > 1.02 - el * .75) continue;
    vec2 f = (fract(g) - .5) * cell - (h - .5) * vec2(.12, .05);
    float s = .8 + .4 * h.y; f /= s;
    f.y += .010 * sin(f.x * 22. - uT * 7. + h.x * 20.);           // the swimming bend
    float w = .034 * pow(sat(1. - pow(abs(f.x - .012) / .125, 1.7)), .75);
    float body = max(abs(f.y) - w, abs(f.x - .012) - .122);
    float tail = max(abs(f.y) - .34 * (-f.x - .085), max(f.x + .085, -f.x - .15) );
    float d = min(body, tail), aa = .0016 * t;
    float a = smoothstep(aa, -aa, d);
    if (a <= 0.) continue;
    float v = f.y / max(w, .004);
    vec3 col = mix(vec3(.50, .62, .62), vec3(.10, .19, .22), smoothstep(-.1, .75, v));
    float flash = smoothstep(.55, 1., sin(uT * .9 + id.x * 1.3 + id.y * .7 + float(j)));
    col += vec3(.42, .5, .48) * smoothstep(.5, 0., abs(v + .25)) * (.25 + .75 * flash);
    col = mix(col, vec3(.03, .06, .07), smoothstep(.011, .006, length(f - vec2(.098, .004))));
    col = mix(col, water(rd, p.y), 1. - exp(-t * .095));
    acc.rgb += (1. - acc.a) * a * col; acc.a += (1. - acc.a) * a;
  }
  return acc;
}
vec3 below(vec3 ro, vec3 rd){
  float t = 60.;
  vec3 col = water(rd, ro.y);
  // the surface, seen from under it
  if (rd.y > .01) {
    float ts = -ro.y / rd.y;
    if (ts < 60.) {
      vec3 p = ro + rd * ts;
      vec3 n = waveN(p.xz * 1.6, uT, ts * .5);
      float snell = smoothstep(.28, .72, rd.y + (n.x + n.z) * .35);
      vec3 s = mix(water(vec3(0., -.2, 0.), -1.5) * 1.05, vec3(.86, .93, .9), snell);
      s += vec3(.6, .7, .65) * caustic(p.xz * .9, uT) * .5;
      col = mix(s, col, 1. - exp(-ts * .13)); t = ts;
    }
  }
  // the bed
  float s = .3; bool h = false; float prev = s;
  for (int i = 0; i < 72; i++) {
    vec3 p = ro + rd * s; float d = p.y - bed(p.xz);
    if (d < .004 * s) { h = true; break; }
    prev = s; s += max(d * .62, .006 * s);
    if (s > 26. || p.y > .2) break;
  }
  if (h) {
    t = s;
    vec3 p = ro + rd * s;
    vec2 e = vec2(.03 + .003 * s, 0.);
    vec3 n = normalize(vec3(bed(p.xz - e.xy) - bed(p.xz + e.xy), 2. * e.x, bed(p.xz - e.yx) - bed(p.xz + e.yx)));
    float li = .3 + .75 * max(dot(n, normalize(SUN)), 0.);
    vec3 a = SAND * (.8 + .22 * vnoise(p.xz * 9.) + .16 * (vnoise(p.xz * 60.) - .5) * exp(-s * .3));
    // a few stones
    vec2 g = p.xz * .85; vec2 id = floor(g); vec2 hh = hash22(id + 3.);
    float st = length((fract(g) - .3 - hh * .4) * vec2(1., 1.4)) - .09 - .12 * hh.x;
    if (hh.y > .5) { a = mix(a, vec3(.36, .39, .37), smoothstep(.02, -.02, st)); li *= mix(1., .7, smoothstep(.14, 0., st)); }
    vec3 c = a * li * vec3(.5, .66, .66);
    c += SAND * (caustic(p.xz * 1.5 + p.y, uT) * .4 + caustic(p.xz * 3.1 - p.y + 9., uT * 1.2) * .16) * max(n.y, 0.);
    col = mix(c, water(rd, ro.y - .6), 1. - exp(-s * .15));
  }
  // the mooring: float, chain, sinker
  vec3 bp = buoyAt(); float tb; vec3 nb;
  if (hitBuoy(ro, rd, tb, nb) && tb < t) {
    float d = max(dot(nb, normalize(SUN)), 0.);
    // under the waterline a float is painted dark; a band of its own color is left at the top
    vec3 q = ro + rd * tb - bp;
    float band = smoothstep(-.17, -.145, q.y + .05 * sin(uT * 1.1) * -1.);
    vec3 a = mix(vec3(.045, .085, .10), BUOY, band);
    float rim = pow(1. - max(dot(nb, -rd), 0.), 2.5) * smoothstep(-.4, .5, nb.y + .3);
    vec3 c = a * (.38 + .75 * d) + vec3(.45, .62, .60) * rim * .5 + vec3(.5, .62, .58) * caustic(q.xy * 3. + q.z, uT) * .10 * max(nb.y + .6, 0.);
    col = mix(c, water(rd, 0.), 1. - exp(-tb * .035)); t = tb;
  }
  {
    float tz = (bp.z - ro.z) / min(rd.z, -.05);
    vec3 p = ro + rd * tz;
    float y1 = bed(bp.xz);
    float sag = .22 * sin((p.y / y1) * 2.6 + uT * .3) * smoothstep(0., -1.4, p.y);
    float e = abs(p.x - bp.x - sag);
    if (tz < t && p.y < -.3 && p.y > y1) {
      float k = fract(p.y * 9.); float ln = floor(p.y * 9.);
      float wd = mod(ln, 2.) < .5 ? .034 * sqrt(max(1. - pow(k * 2. - 1., 2.), 0.)) + .004 : .012;
      float hole = mod(ln, 2.) < .5 ? smoothstep(.006, .012, abs(e) + abs(k - .5) * .05) : 1.;
      float a = smoothstep(wd, wd - .008, e) * hole;
      vec3 c = mix(vec3(.13, .2, .21), vec3(.6, .68, .64), smoothstep(-.02, .03, p.x - bp.x - sag));
      col = mix(col, mix(c, water(rd, p.y), 1. - exp(-tz * .1)), a);
    }
    // sinker
    vec3 q = ro + rd * tz; vec2 sq = vec2(q.x - bp.x - .11, q.y - y1 - .02); vec2 sk = vec2(length(sq * vec2(1., 1.25)) - .3, -sq.y - .1);
    if (tz < t + 1.5) col = mix(col, mix(vec3(.16, .2, .19) * (.5 + 1.5 * smoothstep(-.1, .3, sq.y + sq.x * .4)), water(rd, q.y), .42), smoothstep(.012, 0., max(sk.x, sk.y)));
  }
  vec4 fi = shoal(ro, rd, t);
  col = col * (1. - fi.a) + fi.rgb;
  vec4 w = weed(ro, rd, t);
  col = col * (1. - w.a) + w.rgb;
  // shafts of light from the surface
  float sh = 0., jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float tm = min(t, 13.);
  vec3 S = normalize(SUN);
  for (int i = 0; i < 18; i++) {
    float si = tm * (float(i) + jit) / 18.;
    vec3 p = ro + rd * si;
    vec2 c = p.xz - S.xz * (p.y / S.y);
    float a = vnoise(c * 1.15 + uT * .09) * vnoise(c * 2.6 - uT * .13 + 5.);
    sh += smoothstep(.22, .62, a) * exp(-si * .13) * exp(p.y * .24);
  }
  col += vec3(.62, .82, .8) * sh / 18. * tm * .08;
  // silt
  for (int j = 0; j < 3; j++) {
    float z = 1.1 + float(j) * .9;
    vec2 p = rd.xy / -rd.z * z * 5. + vec2(uT * .05 * (1. + float(j) * .4), -uT * .03 - ro.y * 5.);
    vec2 id = floor(p), f = fract(p) - .5; vec2 hh = hash22(id + float(j) * 19.);
    float d = length(f - (hh - .5) * .7);
    col += vec3(.7, .8, .74) * smoothstep(.03 + .02 * hh.x, 0., d) * step(.55, hh.y) * .28;
  }
  return col;
}
void main(){
  vec2 q = screen();
  vec3 ro, rd;
  siteRay(q, ro, rd);
  float L = lens(q.x), d = q.y - L;
  float aa = 1.5 * 2. / uRes.y;
  vec3 col;
  float up = smoothstep(-aa, aa, d);
  // the film of water clinging to the glass bends what is just under it
  float film = exp(-max(-d, 0.) * 26.);
  if (up > .001) { vec3 o = ro; o.y = max(.46 + ro.y * .15, .3); col = above(o, rd); }
  if (up < .999) {
    vec3 rb = rd; rb.y += film * .16; rb = normalize(rb);
    vec3 o = ro; o.y = -.32 - uDeep + ro.y * .3;
    vec3 b = below(o, rb);
    b += vec3(.5, .62, .6) * film * .16;
    col = up > .001 ? mix(b, col, up) : b;
  }
  // the meniscus: a dark lower lip, a bright line, a soft shade above it
  col *= 1. - .5 * exp(-pow((d + .008) * 150., 2.));
  col += vec3(.95, 1., .98) * exp(-pow((d - .001) * 380., 2.)) * .85;
  col = mix(col, col * .8, smoothstep(.05, 0., d) * step(0., d) * .7);
  gl_FragColor = vec4(col, 1.);
}
`;

/** Where the waterline rests on the lens for a scroll position, in half-heights. */
const lineAt = (p: number) => 0.02 + 5.2 * Math.pow(clamp01(p / 0.62), 1.25);
export const wave = (line: number, x: number, t: number) => line + 0.013 * Math.sin(x * 2.1 + t * 0.9) + 0.007 * Math.sin(x * 5.3 - t * 1.35) + 0.003 * Math.sin(x * 13 + t * 2.1);
const settle = (a: number) => { // from over the lens down to its place, with one slow slosh past it
  if (a >= 1) return 0;
  if (a < 0) return 1.5 * ss(0, 1, 1 + a);
  return 1.5 * Math.exp(-a * 4.6) * Math.cos(a * 7.2) * (1 - ss(0.8, 1, a));
};
const lineOf = (f: { p: number; arr: number }, pull: number) => lineAt(f.p) + pull + settle(f.arr);

export const art: Art = {
  frag: FRAG,
  cost: 1.15,
  state(f: Frame) {
    const tall = f.aspect < 1.2;
    return {
      uCam: [0, 0, 0], uTgt: [0, lerp(0.02, -0.06, f.p), -1], uLens: [tall ? 1.6 : 1.75, 6, 0], uShift: [0, -0.31 - 0.02 * f.p],
      uLine: lineOf(f, f.extra.pull ?? 0), uDeep: 3.95 * ss(0, 1, f.p) * 0.6 + 3.95 * f.p * 0.4, uBuoyX: tall ? 0.98 : 2.75, uTall: lerp(1, 1.7, ss(0.3, 0.64, f.p)),
    };
  },
};

const COPY = /* html */ `
<div class="td-in">
  <section class="td-s" style="--at:0"><p class="td-h">Come at low water. Stay until it turns.</p><p class="td-p td-r td-first">A few rooms on a slow coast.</p></section>
  <section class="td-s" style="--at:1"><div class="td-l td-b"><p class="td-t">Down here the day loses its edges.</p><p class="td-p">Swim before breakfast. Nobody is waiting.</p></div></section>
  <section class="td-s" style="--at:2"><div class="td-l td-m td-b"><p class="td-t">Everything leans with the current.</p><p class="td-p">Give it an afternoon and you will too.</p></div></section>
  <section class="td-s" style="--at:3"><div class="td-r td-b"><p class="td-t">Rest a while on the bottom.</p><p class="td-p">Then come up slowly.</p></div></section>
</div>`;
// the page is set twice, once in ink and once in pale, and the waterline decides which is seen. Assistive technology gets the first.
const REAL = COPY.replace('<p class="td-h">Come at low water. Stay until it turns.</p>', '<h3 class="td-h" tabindex="-1">Come at low water. Stay until it turns.</h3>').replace(/<p class="td-t">(.*?)<\/p>/g, '<h4 class="td-t">$1</h4>');
const HTML = `
<div class="site__scroll" data-scroll>
  <div class="td-tall">
    <i data-stop="0"></i><i data-stop=".3333"></i><i data-stop=".6667"></i><i data-stop="1"></i>
    <div class="td-pin">
      <div class="td-w td-air">${REAL}</div>
      <div class="td-w td-sea" aria-hidden="true">${COPY}</div>
    </div>
  </div>
</div>
` + /* html */ `
<p class="td-word"><a href="#library/tideline" data-go="0">Tideline</a></p>
<nav class="td-nav" aria-label="Depth"><i class="td-mark" aria-hidden="true"></i>
  <a href="#library/tideline" data-go="0">Air</a><a href="#library/tideline" data-go="1">Swim</a><a href="#library/tideline" data-go="2">Weed</a><a href="#library/tideline" data-go="3">Bed</a>
</nav>
<div class="td-grip" role="slider" tabindex="0" aria-label="Waterline" aria-orientation="vertical" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"><i aria-hidden="true"></i><span>Pull the water</span></div>
<div class="td-end"><a class="td-up" href="#library/tideline" data-go="0">Back to the surface</a><p>Sample design by Hudmeta</p></div>`;

export const site: Site = {
  key: 'tideline', name: 'Tideline', html: HTML, arrive: 2.8, lean: 0.04,
  mount(el, still) {
    const air = $(el, '.td-air'), sea = $(el, '.td-sea'), ins = $$(el, '.td-in');
    const word = $(el, '.td-word'), links = $$(el, '.td-nav a'), mark = $(el, '.td-mark'), grip = $(el, '.td-grip'), end = $(el, '.td-end'), nav = $(el, '.td-nav');
    let goal = 0, pull = 0, vel = 0, down = false, y0 = 0, line = 0;
    grip.addEventListener('pointerdown', (e) => { down = true; grip.classList.add('by-hand'); grip.setPointerCapture(e.pointerId); e.preventDefault(); grip.focus({ preventScroll: true }); });
    grip.addEventListener('pointermove', (e) => { if (!down) return; const h = el.clientHeight; goal = Math.max(-0.8, Math.min(0.9, 1 - (e.clientY / h) * 2 - lineAt(0))); });
    const up = () => { down = false; };
    grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
    grip.addEventListener('blur', () => grip.classList.remove('by-hand'));
    grip.addEventListener('keydown', (e) => { grip.classList.remove('by-hand'); const d = e.key === 'ArrowUp' ? 0.12 : e.key === 'ArrowDown' ? -0.12 : 0; if (d) { e.preventDefault(); goal = Math.max(-0.8, Math.min(0.9, goal + d)); } });
    return {
      update(k) {
        if (Math.abs(k.y - y0) > k.vh * 0.2 && !down) { y0 = k.y; goal = 0; }
        const h = Math.min(k.dt, 0.033);
        vel += ((goal - pull) * 46 - vel * (down ? 13 : 6.5)) * h; pull += vel * h;
        if (still) pull = goal;
        line = lineOf(k, pull);
        const A = k.vw / k.vh, t = k.t, N = 28;
        const pts: string[] = [];
        for (let i = 0; i <= N; i++) { const u = i / N; pts.push(`${(u * 100).toFixed(2)}% ${((0.5 - wave(line, (u * 2 - 1) * A, t) * 0.5) * k.vh).toFixed(1)}px`); }
        const edge = pts.join(',');
        air.style.clipPath = line < -1.1 ? '' : `polygon(0% 0%,100% 0%,${[...pts].reverse().join(',')})`;
        sea.style.clipPath = `polygon(${edge},100% 100%,0% 100%)`;
        air.style.visibility = line > 1.06 ? 'hidden' : '';
        ins.forEach((n) => { n.style.transform = `translate3d(0,${-k.y}px,0)`; });
        const wet = (n: HTMLElement) => { const b = n.offsetTop + n.offsetHeight / 2 + (n.parentElement === nav ? nav.offsetTop - nav.offsetHeight / 2 : 0); return (0.5 - line * 0.5) * k.vh < b; };
        word.classList.toggle('wet', wet(word));
        const gone = A < 1.2 && !still ? ss(0.34, 0.38, k.p) * (1 - ss(0.88, 0.96, k.p)) : 0; // on a phone the words pass through this corner
        word.style.opacity = gone ? (1 - gone).toFixed(3) : ''; word.style.pointerEvents = gone > 0.5 ? 'none' : '';
        // the scale also crosses the open sea above the line, which is as dark as what is under it
        const sea0 = 0.355 * k.vh;
        links.forEach((n) => n.classList.toggle('wet', wet(n) || n.offsetTop + n.offsetHeight / 2 + nav.offsetTop - nav.offsetHeight / 2 > sea0));
        const near = Math.round(k.p * 3);
        links.forEach((n, i) => { if (i === near) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); });
        const a = links[0], b = links[3];
        mark.style.transform = `translateY(${(a.offsetTop + a.offsetHeight / 2 + (b.offsetTop - a.offsetTop) * k.p).toFixed(1)}px)`;
        const g = (1 - ss(0.03, 0.09, k.p)) * (k.arr < 0 ? 0 : ss(0.6, 0.9, k.arr)) * k.inside;
        grip.style.transform = `translateY(${((0.5 - line * 0.5) * k.vh).toFixed(1)}px)`;
        grip.style.opacity = g.toFixed(3); grip.style.visibility = g < 0.05 ? 'hidden' : '';
        grip.setAttribute('aria-valuenow', String(Math.round(goal * 100)));
        const e = ss(0.9, 0.99, k.p);
        end.style.opacity = e.toFixed(3); end.style.visibility = e < 0.02 ? 'hidden' : '';
        return { pull };
      },
    };
  },
};
