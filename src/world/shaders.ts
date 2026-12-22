// All GLSL for the plot. Colours arrive as token uniforms; nothing is hard-coded here.

export const COMMON = /* glsl */ `
precision highp float;
uniform vec3 uNight;
uniform vec3 uSlate;
uniform vec3 uDust;
uniform vec3 uChalk;
uniform vec3 uLine;     // draft: chalk-line blue
uniform vec3 uLampC;    // live: lamp yellow
uniform vec3 uStake;    // yours: stake orange
uniform float uWarm;    // 0 night, 1 dawn
uniform float uTime;
uniform float uFog;
uniform float uLive;
uniform float uRaise;
uniform float uSelf;    // how much the finished page lights itself
uniform float uFrontX;  // facade x of the colour front
uniform float uOpen;    // iris of the hero art on the building
uniform vec3 uLampP;    // position of the lamp over the hall
uniform vec4 uPtr;      // xyz world position of the inspection lamp, w strength
uniform vec3 uSunDir;   // direction of the dawn sun on the horizon
uniform sampler2D uPage;
uniform sampler2D uRelief;  // shadows the raised parts of the page throw on it

float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }

vec3 lampColor(){ return uLampC * vec3(1., .97, .9); }
vec3 sunVec(){ return normalize(vec3(uSunDir.x, .2, uSunDir.z)); }
const vec3 SLOT = vec3(5., 11.4, -55.2);   // a line of light across the back wall: the header rule of a page, switched on

// Every neutral surface is a position on one tonal ramp built from the tokens: night, slate, dust, chalk.
vec3 ramp(float t){
  t = clamp(t, 0., 1.);
  vec3 c0 = uNight * .5;
  return t < .4 ? mix(c0, uSlate, t / .4) : (t < .78 ? mix(uSlate, uDust, (t - .4) / .38) : mix(uDust, uChalk, (t - .78) / .22));
}
// light from the lamp over the hall, from the lit slot on the back wall, and a low fill along the aisle
float lampAt(vec3 p, vec3 n){
  vec3 L = uLampP - p; float dl = length(L);
  float a = 1.5 / (1. + dl * dl * .0042) * max(dot(n, L / dl) * .75 + .25, 0.);
  vec3 L2 = SLOT - p; float d2 = length(L2);
  a += 1.3 / (1. + d2 * d2 * .016) * max(dot(n, L2 / d2) * .7 + .3, 0.);
  vec3 L3 = vec3(5., 5., clamp(p.z, -44., -6.)) - p; float d3 = length(L3);
  a += (.25 + .75 * uWarm) * .8 / (1. + d3 * d3 * .03) * max(dot(n, L3 / max(d3, 1e-3)) * .8 + .2, 0.);
  return a * uLive;
}

// Night: two tones of the base. Dawn: a real sky, blue overhead, pale toward the horizon, burning where the sun is.
vec3 skyColor(vec3 dir){
  float h = clamp(dir.y, -.2, 1.);
  float hp = max(h, 0.);
  vec3 nHor = mix(uNight, uSlate, .9) * 1.2;
  vec3 cn = mix(uNight * .5, nHor, pow(1. - hp, 7.));
  cn += nHor * .3 * exp(-abs(h) * 30.);
  if (uWarm < .001) return cn;
  float az = max(dot(normalize(dir.xz + 1e-5), normalize(uSunDir.xz)), 0.);
  float az1 = az * az, az2 = pow(az, 10.);
  vec3 zen = mix(uNight, uLine, .22) * .8;
  vec3 mid = mix(uNight, uLine, .62) * .8;
  vec3 pale = mix(uLine, uChalk, .62) * .94;
  vec3 hot = mix(uStake, uLampC, .42 + .42 * az2);
  vec3 cd = mix(zen, mid, smoothstep(.75, .16, hp));
  cd = mix(cd, pale, smoothstep(.34, .02, hp) * (.5 + .45 * az1));
  cd = mix(cd, mix(pale, hot, .5 + .5 * az1), exp(-hp * 13.) * (.3 + .6 * az1 * az1));
  cd = mix(cd, uLampC * 1.12, exp(-hp * 36.) * az2);
  vec3 sv = normalize(vec3(uSunDir.x, .03, uSunDir.z));
  cd += uLampC * pow(max(dot(normalize(dir), sv), 0.), 500.) * 1.1;
  return mix(cn, cd, uWarm);
}

vec3 applyFog(vec3 col, vec3 wpos){
  vec3 d = wpos - cameraPosition;
  float dist = length(d);
  float hf = exp(-max(wpos.y, 0.) * .018);
  float f = 1. - exp(-dist * uFog * (.35 + .65 * hf));
  vec3 fd = normalize(vec3(d.x, max(d.y, 0.) * .15, d.z));
  return mix(col, skyColor(fd) * mix(1., .8, uWarm), clamp(f, 0., 1.));
}

float aperture(vec2 q, float soft){
  // the hero art of the page, in facade coordinates
  vec2 lo = vec2(-1., 5.8), hi = vec2(11., 13.);
  vec2 a = smoothstep(lo - soft, lo + soft, q) * (1. - smoothstep(hi - soft, hi + soft, q));
  return a.x * a.y;
}
vec2 pageUv(vec2 q){ return vec2(q.x / 24. + .5, q.y / 15.); }
`;

/* ------------------------------------------------------------------ blocks */

export const BLOCK_VERT = /* glsl */ `
${COMMON}
attribute vec3 aSize;
attribute vec4 aData;   // order, kind, rand, layer
uniform float uBuild;
uniform float uClad;
uniform vec3 uFront;    // x position of the cladding front, softness, enabled
uniform float uExplode;
varying vec3 vLocal;
varying vec3 vSize;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vLN;
varying vec4 vData;
varying vec2 vPage;
varying float vClad;
varying float vGrow;
varying mat3 vBasis;
void main(){
  float order = aData.x;
  float e = smoothstep(order * .62, order * .62 + .38, uBuild);
  vec3 p = position;
  vec3 size = aSize;
#ifdef GROW_Y
  p.y *= max(e, .0004);
  size.y *= max(e, .0004);
  vLocal = vec3(position.x, position.y - .5, position.z);
#else
  float dz = mix(.014, 1., e);
  p.z *= dz;
  size.z *= dz;
  vLocal = vec3(position.xy, position.z - .5);
#endif
  vec4 ip = instanceMatrix * vec4(p, 1.);
  vec4 ic = instanceMatrix * vec4(0., 0., 0., 1.);
  vPage = ip.xy;
#ifdef EXPLODE
  ip.z += aData.w * uExplode;
#endif
  vec4 wp = modelMatrix * ip;
  vWorld = wp.xyz;
  vSize = size;
  vLN = normal;
  vN = normalize(mat3(modelMatrix) * normal);
  vBasis = mat3(modelMatrix);
  vData = aData;
  vGrow = e;
  vClad = uFront.z > .5 ? smoothstep(-.5, .5, (uFront.x - ic.x) / uFront.y) : uClad;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const BLOCK_FRAG = /* glsl */ `
${COMMON}
uniform sampler2D uBoard;
uniform float uDrawOn;
uniform float uLineW;
uniform float uGhost;
varying vec3 vLocal;
varying vec3 vSize;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vLN;
varying vec4 vData;
varying vec2 vPage;
varying float vClad;
varying float vGrow;
varying mat3 vBasis;

void main(){
  float kind = vData.y;
  float rnd = vData.z;
#ifdef GROW_Y
  if (vGrow < .002) discard;
#endif
  vec3 an = abs(vLN);
  vec3 dd = (.5 - abs(vLocal)) * vSize;
  float d = min(mix(dd.x, 1e4, step(.5, an.x)), min(mix(dd.y, 1e4, step(.5, an.y)), mix(dd.z, 1e4, step(.5, an.z))));
  float aa = max(fwidth(d), 1e-5);
  float line = 1. - smoothstep(aa * uLineW, aa * (uLineW + 1.1), d);

  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1. : -1.);
  float dist = length(cameraPosition - vWorld);

  bool gridLayer = false;
#ifdef EXPLODE
  gridLayer = kind > 3.5 && kind < 4.5;
#endif
  // every edge is broken by a small chamfer: the surface leans toward the face next to it, and that sliver catches the light
  float small = min(vSize.x, min(vSize.y, vSize.z));
  float bw = clamp(small * .22, .012, .075);
  vec3 lean = sign(vLocal) * (1. - smoothstep(vec3(0.), vec3(bw), dd)) * (1. - step(.5, an));
  float px = max(fwidth(vWorld.x) + fwidth(vWorld.y) + fwidth(vWorld.z), 1e-4) * .5;
  float seen = smoothstep(.25, 1.1, bw / px);          // once a chamfer is thinner than a pixel it is only a line of light
  float cham = max(abs(lean.x), max(abs(lean.y), abs(lean.z)));
  vec3 Nb = normalize(N + mat3(vBasis) * lean * 1.05 * seen);

  // unlit kinds: chalk stakes (4), the flag (5)
  if (kind > 3.5 && kind < 5.5 && !gridLayer) {
    // a stake is a squared post with a painted top, shaded on its sides
    vec3 c = kind < 4.5 ? mix(uDust, uChalk, .45) * (.26 + .5 * max(dot(Nb, normalize(vec3(-.6, .5, .62))), 0.) + .4 * uWarm * max(dot(Nb, sunVec()), 0.)) : uStake;
    if (kind < 4.5) c = mix(c, uStake * (.5 + .5 * max(dot(Nb, normalize(vec3(-.6, .5, .62))), 0.)), step(vSize.y - .22, (vLocal.y + .5) * vSize.y) * step(vSize.y, 4.));
    if (kind > 4.5) c *= .86 + .3 * max(dot(N, normalize(vec3(.3, .5, .8))), 0.);
    gl_FragColor = vec4(applyFog(c, vWorld), kind > 4.5 ? .1 : 0.);
    return;
  }
  // the lit slot (3) is the only surface in the hall that emits
  if (kind > 2.5 && kind < 3.5) {
    float up = vLocal.y + .5;
    vec3 c = mix(lampColor(), uChalk, .35) * (.25 + 1.4 * uLive) * (.78 + .22 * sin(up * 3.14159));
    gl_FragColor = vec4(applyFog(c, vWorld), uLive);
    return;
  }

  // drawn outline, wiping across each block in turn
  float wipe = uDrawOn * 1.7 - vData.x * .7;
  float drawn = smoothstep(0., .04, wipe - (vLocal.x + .5) * .45);

  // the finish rises up each block as the colour front passes it
  float fill = step(vLocal.y + .5, vClad * 1.2 - .08);
#ifdef GROW_Y
  fill = 1.;
#endif
  if (gridLayer) fill = 0.;

  // before the finish, the page is a hidden-line drawing: faces fill in with a dithered fade, edges stay chalk
  vec2 fc = floor(gl_FragCoord.xy);
  float ign = fract(52.9829189 * fract(dot(fc, vec2(.06711056, .00583715))));
  float ghost = step(ign, uGhost * 1.02 - .01) * drawn * (gridLayer ? 0. : 1.);
  if (fill < .5) {
    if (gl_FrontFacing) { if (ghost < .5 && line * drawn < .02) discard; }
    else { if (ghost > .5 || line * drawn * (gridLayer ? 1. : 1. - uGhost) < .02) discard; }
  } else if (!gl_FrontFacing) discard;

  // ----- light as one scalar
  vec3 Nf = N;
  N = Nb;
  float hemi = N.y * .5 + .5;
  float keyN = max(dot(N, normalize(vec3(-.8, .46, .4))) * .8 + .2, 0.);
  keyN *= keyN * (1. - uWarm);
  float sun = max(dot(N, sunVec()), 0.) * uWarm;
  float lampL = lampAt(vWorld, N);
  vec3 P = uPtr.xyz - vWorld;
  float dp = length(P);
  float ptr = uPtr.w * exp(-dp * dp * .03) * max(dot(N, P / max(dp, 1e-3)) * .6 + .4, 0.);
  float gy = smoothstep(0., 2.4, vWorld.y);
  float fres = pow(1. - max(dot(N, V), 0.), 4.);
  float front = step(.5, vLN.z);
  vec3 col;
  float emit = 0.;

  if (kind > 1.5 && kind < 2.5) {
    // ----- the page: its own picture, lit a little by the world and mostly by itself
    vec3 tex = vLN.z < -.5 ? mix(uChalk, uDust, .5) : texture2D(uPage, pageUv(vPage)).rgb;
    float lit = .16 + hemi * .1 + keyN * .4 + sun * .5 + uWarm * .16 + lampL * .34 + ptr * .5;
    float self = uSelf * mix(.5, 1., front);
    // the slab takes the shadows of what stands on it; the raised parts take none
    float slab = step(vSize.z, .27) * front;
    float under = mix(1., texture2D(uRelief, pageUv(vPage)).r, slab * .9);
    // enamel on board: a low sheen that moves with the viewer, broken a little by the brush
    float br = vnoise(vWorld.xy * vec2(3., 46.));
    vec3 Rf = reflect(-V, normalize(N + vec3(0., (br - .5) * .05, 0.)));
    float sheen = pow(max(dot(Rf, normalize(vec3(-.45, .62, .64))), 0.), 14.);
    col = tex * mix(lit, 1.0, self) * under;
    // sides are cut edges: darker toward the slab, the color of the face at the front
    float depthIn = clamp((vLocal.z + .5), 0., 1.);
    col *= mix(mix(.30, .74, depthIn) * (.72 + .5 * hemi), 1., front);
    // the chamfer: light along the top and left edges, shade along the bottom and right
    float edgeLit = dot(lean, vec3(-.62, .78, 0.)) * front * seen;
    col += (tex * .45 + uChalk * .28) * max(edgeLit, 0.) * mix(.55, .8, self);
    col *= 1. - .42 * max(-edgeLit, 0.);
    col += uChalk * sheen * .10 * front;
    col *= mix(.8, 1., gy);
    col += fres * skyColor(reflect(-V, N)) * .16;
    emit = uSelf * .07 * front;
  } else if (kind > 6.5) {
    // ----- the board: blueprint on the front, a print on the back
    float L = (.1 + hemi * .14 + keyN * .6 + sun * .7 + lampL * .55 + ptr * .5) * mix(.55, 1., gy);
    col = ramp(L * .5);
    vec2 uv = pageUv(vPage);
    if (vLN.z > .5) col = mix(col, uLine * (.55 + .6 * clamp(L, 0., 1.)), texture2D(uBoard, uv).r);
    else if (vLN.z < -.5) col = mix(col, uChalk * (.3 + .7 * clamp(L, 0., 1.)), texture2D(uBoard, vec2(1. - uv.x, uv.y)).g);
    col += fres * skyColor(reflect(-V, N)) * .3;
  } else {
    // ----- hall structure: neutrals on the ramp
    float expo = .8;
    if (kind > .5 && kind < 1.5) expo = 1.18;
    else if (kind > 5.5) expo = .56;
    float L = .11 + hemi * mix(.16, .24, uWarm) + keyN * .68 + sun * 1.0 + lampL * .7 + ptr * .5;
    L *= mix(.7, 1., gy);
#ifndef GROW_Y
    float crev = smoothstep(0., .55, (vLocal.z + .5) * vSize.z);
    L *= mix(.45, 1., max(crev, step(.5, an.z)));
#endif
    // fine board-marked grit, stretched along the long axis of each face
    vec3 gp = vWorld * vec3(3., 14., 3.) + vWorld.zxy * vec3(11., 2., 9.);
    // cast in boards: a slow change of tone from one lift to the next, a fine joint between them, and hardly any grain
    float lift = kind > 5.5 ? vWorld.y / 1.5 : (vWorld.x + vWorld.y + vWorld.z) * .22;
    float tone = vnoise(vec2(floor(lift) * 3.7, rnd * 40.)) * .10 + vnoise(vWorld.xy * .5 + vWorld.zy * .7) * .10;
    float joint = kind > 5.5 ? smoothstep(.0, max(.012, fwidth(lift) * 1.2), abs(fract(lift) - .5)) : 1.;
    L *= (.90 + tone) * (.97 + .06 * vnoise(gp.xy + gp.z)) * mix(.8, 1., joint);
    // where it stands on the ground, and where the roof sits on it
    L *= mix(.42, 1., smoothstep(0., .9, vWorld.y)) ;
    // the chamfer catches whatever light there is
    L += seen * cham * (.10 + .34 * lampL + .26 * keyN + .30 * sun + .12 * ptr) * (.45 + .55 * max(dot(Nb, normalize(vec3(-.35, .8, .5))), 0.));
    col = ramp(L * expo);
    // light keeps its colour: lamp yellow inside, gold on sunlit faces, sky blue in the shade
    col *= mix(vec3(1.), mix(vec3(1.), uLampC, .55) * 1.18, clamp(lampL * 1.2, 0., 1.));
    col *= mix(vec3(1.), mix(vec3(1.), uLampC, .4) * 1.12, sun);
    col += uLine * .07 * uWarm * hemi * (1. - sun);
    col += fres * skyColor(reflect(-V, N)) * .5;
  }

  // edges: chalk outline in the drawing, a thin catch-light once finished
  float pl = uPtr.w * exp(-dp * dp * .01);
  vec3 wire = gridLayer ? uLine * 1.05 : (gl_FrontFacing ? uChalk * mix(1., .62, smoothstep(24., 130., dist)) : uLine * .7) * (.72 + .5 * pl);
  vec3 solid = col + uChalk * line * (.03 + .2 * ptr) * (kind > 1.5 && kind < 2.5 ? .4 : 1.);
  vec3 draft = mix(uNight, uSlate, .5) * (.5 + .55 * keyN + .35 * hemi) * mix(.6, 1., gy) + uSlate * uChalk * ptr * 1.1 + fres * uSlate * .35;
  // the colour front is a hot line of light: you watch the page being switched on
  float hot = 0.;
#ifndef GROW_Y
#ifndef EXPLODE
  { float d = vPage.x - uFrontX - (vLocal.y + .5) * .5; hot = exp(-d * d * 5.) * smoothstep(-15.2, -12.5, uFrontX) * (1. - smoothstep(12., 13.4, uFrontX)); solid += uLampC * exp(-abs(d) * .55) * step(d, 0.) * .16 * step(uFrontX, 13.4) * smoothstep(-15.2, -12.5, uFrontX); }
#endif
#endif
  vec3 outc = fill > .5 ? solid : mix(ghost > .5 ? draft : wire, wire, line * drawn);
  outc += uLampC * hot * (.35 + .65 * step(.02, line * drawn));
  gl_FragColor = vec4(applyFog(outc, vWorld), max(fill > .5 ? emit : 0., hot * .7));
}
`;

/* ------------------------------------------------------------------ hero art of the sample page */

export const ART_VERT = /* glsl */ `
uniform float uZ;
varying vec2 vUv;
varying vec3 vWorld;
varying float vPx;
void main(){
  vUv = uv;
  vPx = position.x;
  vec4 wp = modelMatrix * vec4(position.xy, position.z + uZ, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// The shopfront of the sample page: a striped canvas awning in low sun, its shadow on a painted wall, a lit window and a door.
// Everything has a side toward the light and a side away from it. The canvas breathes; the shadow follows it.
export const ART_FRAG = /* glsl */ `
${COMMON}
uniform float uArtT;
varying vec2 vUv;
varying vec3 vWorld;
varying float vPx;
float edge(float d){ return clamp(.5 - d / max(fwidth(d), 1e-5), 0., 1.); }
float rect(vec2 p, vec2 c, vec2 h){ vec2 d = abs(p - c) - h; return max(d.x, d.y); }
const float STR = 12.;
// the lower edge of the awning at x: rounded tongues that lift and fall in the breeze
float hem(float x, float t){ float u = fract(x * STR / 1.6667) - .5; float sway = .010 * sin(x * 4.2 - t * 1.1) + .006 * sin(x * 9.1 + t * 1.7); return .475 + sway + .045 * (1. - sqrt(max(1. - u * u * 3.9, 0.))); }
void main(){
  const float AS = 12. / 7.2;
  vec2 p = vec2(vUv.x * AS, vUv.y);
#ifndef MODEL
  if (vPx > uFrontX) discard;
  vec2 ic = (vUv - .5) * vec2(AS, 1.);
  float ir = length(ic) - uOpen * 1.12;
  if (ir < 0.) discard;
#endif
  float t = uArtT;
  vec2 S = vec2(.135, -.165);                          // where the sun throws a shadow, per unit of height off the wall
  // ----- the wall: painted boards, lit from the upper left
  float bd = fract(p.x * 13.); float brd = smoothstep(0., .05, bd) * smoothstep(1., .93, bd);
  vec3 wall = mix(uLine, uChalk, .10) * (.80 + .10 * vnoise(vec2(floor(p.x * 13.) * 3.1, 2.)) + .05 * vnoise(p * vec2(60., 6.)));
  wall *= mix(.74, 1., brd); wall += uChalk * .10 * smoothstep(.12, .04, abs(bd - .08));
  // the awning's shadow falls long and soft down the wall
  float sh = smoothstep(-.012, .022, p.y - (hem(p.x - S.x * 1.05, t) + S.y * 1.05));
  float lit = 1. - .62 * sh;
  vec3 col = wall * lit * mix(vec3(1.05, 1., .92), vec3(.80, .90, 1.08), sh);
  // ----- the window: a deep frame, warm inside
  vec2 wc = vec2(.54, .335); vec2 wh = vec2(.36, .155);
  float fr = rect(p, wc, wh + .022), gl = rect(p, wc, wh);
  col = mix(col, col * .55, edge(rect(p - S * .16, wc, wh + .022)) * (1. - edge(fr)));
  vec3 frame = mix(uChalk, uDust, .12) * (.62 + .38 * lit); frame *= 1. - .28 * step(wc.y - wh.y, p.y) * step(p.x, wc.x - wh.x);
  col = mix(col, frame, edge(fr));
  vec2 q = (p - wc) / wh;
  vec3 room = mix(uLampC * 1.02, mix(uLampC, uStake, .55) * .72, smoothstep(-.2, 1., length(q * vec2(.7, 1.) - vec2(-.1, .35))));
  // a shelf with loaves and jars, each with a bright side and a dark one
  float shelf = abs(q.y + .30) - .035; room = mix(room, mix(uNight, uStake, .30), edge(shelf));
  for (int i = 0; i < 6; i++) {
    float fi = float(i); vec2 c = vec2(-.78 + fi * .31, -.265); float r1 = .085 + .035 * hash11(fi + 3.);
    vec2 d = vec2((q.x - c.x) * 1.2, (q.y - c.y) * .52); float jar = mod(fi, 3.) < 1.5 ? length(d - vec2(0., r1 * .62)) - r1 : rect(d, vec2(0., r1 * 1.1), vec2(r1 * .62, r1 * 1.1)) - .008;
    vec3 jc = mod(fi, 3.) < .5 ? mix(uStake, uNight, .25) : mod(fi, 3.) < 1.5 ? mix(uLampC, uStake, .45) : uChalk;
    room = mix(room, jc * (.62 + .55 * smoothstep(r1, -r1, d.x + d.y * .4)), edge(jar));
  }
  room = mix(room, uNight, edge(rect(q, vec2(-.02, -.80), vec2(.86, .20)) ) * .55);
  float mull = min(abs(q.x - .02) - .022, abs(q.y - .42) - .035);
  room = mix(room, frame, edge(mull));
  room = mix(room, uChalk, .30 * smoothstep(.10, .0, abs(q.x + q.y * .55 - .42)) * step(-.2, q.y));       // glare across the glass
  room *= 1. - .45 * smoothstep(.10, .0, 1. - q.y) ;
  col = mix(col, room, edge(gl));
  // the sill, with its own shadow
  col = mix(col, col * .5, edge(rect(p, vec2(.555, .150), vec2(.40, .016))));
  col = mix(col, uChalk * (.92 * lit + .08), edge(rect(p, vec2(.54, .172), vec2(.40, .010))));
  // ----- the door, standing open a little
  vec2 dc = vec2(1.27, .235);
  col = mix(col, col * .5, edge(rect(p - S * .14, dc, vec2(.165, .25))) );
  col = mix(col, frame, edge(rect(p, dc, vec2(.165, .25))));
  col = mix(col, uLampC, edge(rect(p, dc, vec2(.140, .228))));
  float lx = (p.x - (dc.x - .140)) / .215; float skew = (p.y - dc.y) * (1. + .16 * lx);
  vec3 leafc = uStake * (.66 + .30 * lit) * (1. - .18 * lx);
  float pan = min(abs(rect(vec2(lx, skew), vec2(.5, .11), vec2(.30, .075))), abs(rect(vec2(lx, skew), vec2(.5, -.10), vec2(.30, .085))));
  leafc *= 1. - .35 * smoothstep(.02, .0, pan);
  col = mix(col, leafc, edge(max(max(-lx, lx - 1.), abs(skew) - .228) * .2));
  // ----- the pavement
  float gy = p.y - .012; col = mix(col, mix(uChalk, uDust, .5) * (.55 + .3 * smoothstep(.0, .3, p.x)), edge(gy));
  // ----- the awning: canvas over ribs, brightest where it turns to the sun, the light coming through at the hem
  float h = hem(p.x, t), top = .915;
  float u = p.x * STR / AS; float id = floor(u), f = fract(u) - .5;
  float up = (p.y - h) / (top - h);
  float bil = .018 * sin(p.x * 3.1 - t * .8) * (1. - up);
  float nrm = -f * 1.15 + bil * 9.;
  float shade = .80 + .34 * clamp(-nrm * .62 + .42, 0., 1.) + .10 * up;
  shade *= 1. - .20 * smoothstep(.42, .5, abs(f));                                                      // the seam over each rib
  vec3 can = mod(id, 2.) < .5 ? uStake : uChalk;
  can = can * shade + can * uLampC * .16 * smoothstep(.34, .0, up);
  float val = smoothstep(.012, .0, abs(p.y - (.555 + .010 * sin(p.x * 4.2 - t * 1.1))));                  // the fold where the valance hangs
  can *= 1. - .34 * val; can *= mix(.86, 1., smoothstep(.548, .572, p.y));
  float aw = max(h - p.y, p.y - top);
  col = mix(col, can, edge(aw));
  // the box it rolls into
  float bx = rect(p, vec2(AS * .5, .938), vec2(AS, .028)); col = mix(col, mix(uChalk, uDust, .25) * (.70 + .38 * smoothstep(.91, .965, p.y)), edge(bx));
  col = mix(col, wall * 1.05, edge(.966 - p.y));
  float emit = .05 + .12 * edge(gl);
#ifndef MODEL
  col = mix(col, uLampC * 1.2, smoothstep(.05, 0., ir) * step(.001, uOpen));
#endif
  gl_FragColor = vec4(applyFog(col * mix(.9, 1.03, uSelf), vWorld), emit);
}
`;

/* ------------------------------------------------------------------ ground */

export const GROUND_VERT = /* glsl */ `
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const GROUND_FRAG = /* glsl */ `
${COMMON}
varying vec3 vWorld;
uniform float uHall;
// the building as one box: does the ray from this point toward the sun pass through it, and how deeply
float boxShadow(vec3 P, vec3 S){
  vec3 bmin = vec3(-13.3, -1., -57.2), bmax = vec3(13.3, 13.6, .8);
  vec3 inv = 1. / S;
  vec3 t0 = (bmin - P) * inv, t1 = (bmax - P) * inv;
  vec3 tn = min(t0, t1), tf = max(t0, t1);
  float a = max(max(tn.x, tn.y), tn.z), b = min(min(tf.x, tf.y), tf.z);
  return smoothstep(0., 7., b - max(a, 0.));
}
void main(){
  vec3 P = vWorld;
  vec3 toCam = cameraPosition - P;
  float dist = length(toCam);
  vec3 V = toCam / dist;

  float n1 = fbm(P.xz * .06);
  float n2 = fbm(P.xz * .8 + 40.);
  float n3 = vnoise(P.xz * 13.);
  float wet = smoothstep(.36, .64, n1);                 // standing water in the low patches
  float L = .075 + .09 * n2 + .05 * n3 - .04 * wet;

  // lamp light: through the hero art onto the ground in front, and filling the hall behind
  vec3 Ld = uLampP - P;
  float dl = length(Ld);
  float pool = 0.;
  if (P.z > 0.) {
    float s = P.z / (P.z - uLampP.z);
    vec2 Q = P.xy + (uLampP.xy - P.xy) * s;
    pool = aperture(Q, .15 + P.z * .03) * uRaise * uOpen * 2.2 / (1. + dl * dl * .0016);
  } else {
    float inHall = 1. - smoothstep(9., 13., abs(P.x - 5.));
    pool = uHall * inHall * lampAt(P, vec3(0., 1., 0.)) * 1.1 / max(uLive, .001);
  }
  float warmL = pool * uLive;

  // the colour front lights the ground in front of it as it goes by
  float fw = smoothstep(-15.2, -12.5, uFrontX) * (1. - smoothstep(12., 13.4, uFrontX)) * uRaise;
  if (fw > .001 && P.z > 0.) { float fx = P.x - uFrontX; warmL += fw * 1.1 * exp(-fx * fx * .10 / (1. + P.z * .18)) * exp(-P.z * .13); }

  // the visitor's lamp
  vec3 Pp = uPtr.xyz - P;
  float ptr = uPtr.w * exp(-dot(Pp, Pp) * .009);
  L += ptr * .5 * (.92 + .16 * n2) + warmL * .5;

  // the low sun, and the shadow the building throws across its plot
  float shade = boxShadow(P + vec3(0., .02, 0.), sunVec());
  float sunL = uWarm * (1. - shade);
  L += sunL * (.12 + .05 * n2);

  // where things stand on it: under every pillar, along the side walls, round the plinth
  if (P.z < 1. && uHall > .02) {
    vec2 pil = vec2(min(min(abs(P.x + 2.), abs(P.x - 0.)) - 1., min(abs(P.x - 10.), abs(P.x - 12.)) - 1.), 0.);
    float px1 = min(min(abs(P.x + 3.), abs(P.x + 1.)), min(abs(P.x - 1.), min(abs(P.x - 9.), min(abs(P.x - 11.), abs(P.x - 13.)))));
    float pz1 = abs(mod(P.z + 2., 4.) - 2.);
    float inRow = step(P.z, -2.) * step(-42., P.z);
    float pd = length(max(vec2(px1, pz1) - .23, 0.));
    L *= 1. - uHall * inRow * (.55 * exp(-pd * 5.) + .25 * exp(-pd * 1.4)) ;
    vec2 pq = abs(P.xz - vec2(5., -50.)) - 1.15; float pl = length(max(pq, 0.));
    L *= 1. - uHall * (.6 * exp(-pl * 3.2) + .2 * exp(-pl * .9)) ;
    float sw = min(abs(P.x + 3.), abs(P.x - 13.)); L *= 1. - uHall * .4 * exp(-sw * 2.2) * step(P.z, -4.) * step(-56., P.z);
    L *= 1. - uHall * .5 * exp(-max(P.z + 56.1, 0.) * 1.1) * step(abs(P.x - 5.), 8.5);
    pil.x *= 0.;
  }

  // contact shadow along the foot of the wall
  float foot = exp(-abs(P.z - .4) * .5) * step(abs(P.x), 12.8) * uRaise;
  L *= 1. - .62 * foot;

  vec3 base = ramp(L);
  base *= mix(vec3(1.), mix(vec3(1.), uLampC, .55) * 1.2, clamp(warmL * 1.2, 0., 1.));
  base *= mix(vec3(1.), mix(vec3(1.), uLampC, .3) * 1.1, sunL);
  base += uLine * .035 * uWarm * shade;

  // the finished page throws its own colours on the ground in front of it
  float clad = smoothstep(-1.5, 1.5, uFrontX - P.x);
  if (P.z > .5 && P.z < 60.) {
    vec3 sp = texture2D(uPage, vec2(P.x / 24. + .5, clamp(.12 + P.z * .035, 0., .96)), 5.5).rgb;
    float wgt = uSelf * uRaise * clad * exp(-P.z * .06) * smoothstep(15., 11., abs(P.x)) * (1. - .55 * foot);
    base += sp * sp * wgt * .5 * (.7 + .5 * n2);
  }

  // rippled normal, flatter where wet
  vec2 gn = vec2(vnoise(P.xz * 3.1 + 7.) - .5, vnoise(P.xz * 3.1 + 91.) - .5) * mix(.2, .03, wet);
  vec3 N = normalize(vec3(gn.x, 1., gn.y));
  vec3 R = reflect(-V, N);
  float fres = .025 + .975 * pow(1. - max(dot(V, N), 0.), 5.);
  fres *= mix(.3, 1., wet);

  // what the wet ground mirrors: the sky, unless the page is in the way; then the page itself
  vec3 refl = skyColor(R);
  float lit = 0.;
  if (R.z < -1e-3 && P.z > 0.) {
    float s = -P.z / R.z;
    vec2 H = P.xy + R.xy * s;
    float onWall = step(abs(H.x), 12.) * step(0., H.y) * step(H.y, 15.) * uRaise;
    float cladH = smoothstep(-1., 1., uFrontX - H.x);
    vec3 pg = texture2D(uPage, pageUv(H), 1. + s * .12).rgb * (.2 + .85 * uSelf);
    vec3 wall = mix(ramp(.14), pg, cladH);
    float ap = aperture(H, .25 + s * .02) * uOpen;
    refl = mix(refl, mix(wall, lampColor() * uLive * 1.1, ap * uLive), onWall);
    lit = ap * onWall * uLive;
  }
  vec3 col = mix(base, refl, fres * mix(1., .7, uWarm));
  gl_FragColor = vec4(applyFog(col, P), lit * fres * .5);
}
`;

/* ------------------------------------------------------------------ chalk lines on the ground */

export const LINE_VERT = /* glsl */ `
${COMMON}
attribute vec3 aA;
attribute vec3 aB;
attribute vec4 aInfo;   // side (-1/1), along (0/1), order, group
uniform float uWidth;
uniform vec2 uRes;
varying float vSide;
varying float vAlong;
varying float vLen;
varying vec3 vWorld;
varying vec2 vInfo;
void main(){
  vec3 p = mix(aA, aB, aInfo.y);
  vec3 dir = normalize(aB - aA);
  vec3 nrm = normalize(vec3(-dir.z, 0., dir.x));
  float dist = length(cameraPosition - p);
  // world width that never drops under about 1.7 device pixels
  float px = dist * 2. * tan(radians(20.)) / uRes.y;
  float w = max(uWidth, px * 1.7);
  vec3 wp = p + nrm * aInfo.x * w;
  wp.y += .012 + .0001 * dist;
  vSide = aInfo.x;
  vAlong = aInfo.y;
  vLen = length(aB - aA);
  vWorld = wp;
  vInfo = aInfo.zw;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
}
`;

export const LINE_FRAG = /* glsl */ `
${COMMON}
uniform float uDrawOn;
uniform float uDistrict;
varying float vSide;
varying float vAlong;
varying float vLen;
varying vec3 vWorld;
varying vec2 vInfo;
void main(){
  float group = vInfo.y;
  float edge = 1. - smoothstep(.45, 1., abs(vSide));
  float along = vAlong * vLen;
  float dash = 1.;
  if (group > .5 && group < 1.5) dash = step(.42, fract(along * .55));   // construction lines are dashed
  float show = group < 2.5 ? smoothstep(0., .03, uDrawOn * 1.5 - vInfo.x * .5 - vAlong * .12) : smoothstep(0., 26., uDistrict * 330. - length(vWorld.xz - vec2(5., -10.)));
  float chalk = .55 + .45 * vnoise(vWorld.xz * 6.);
  vec3 Pl = uPtr.xyz - vWorld;
  float pl = uPtr.w * exp(-dot(Pl, Pl) * .01);
  float a = edge * dash * show * chalk * (group < 2.5 ? .65 + .6 * pl : 1.);
  // the plot itself is chalk; everything measured but not built is chalk-line blue
  float strength = group < .5 ? 1. : (group < 1.5 ? .7 : (group < 2.5 ? .95 : .62));
  if (a * strength < .004) discard;
  vec3 col = group < .5 ? uChalk : mix(uLine, uChalk, group > 2.5 ? .3 : .12) * 1.1;
  float dist = length(cameraPosition - vWorld);
  float fog = exp(-dist * uFog * .55);
  gl_FragColor = vec4(mix(skyColor(normalize(vec3(vWorld.x - cameraPosition.x, 0., vWorld.z - cameraPosition.z))), col, fog), a * strength * mix(.25, 1., fog));
}
`;

/* ------------------------------------------------------------------ paint on the ground */

export const TYPE_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const TYPE_FRAG = /* glsl */ `
${COMMON}
uniform sampler2D uMap;
uniform float uShow;
uniform vec3 uTint;
uniform float uBright;
uniform float uWipe;    // 1: the paint goes down from left to right instead of fading in
uniform float uLit;     // a day that has been reached is lit in the lamp's color
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  float m = texture2D(uMap, vUv).r;
  // road paint: worn in broad patches and finely pitted, so it stays sharp up close
  float wear = .82 + .18 * smoothstep(.2, .7, fbm(vWorld.xz * 1.3));
  float pit = step(.1, vnoise(vWorld.xz * 34.));
  float a = smoothstep(.35, .65, m) * uShow * wear * mix(.6, 1., pit);
  // paint seen almost edge on would smear into stripes: it is let go before that, and its mip level is what filters it on the way
  vec3 tv = cameraPosition - vWorld;
  float graze = tv.y / length(tv);
  a *= smoothstep(.085, .15, graze);
  if (uWipe > .5) a = smoothstep(.35, .65, m) * wear * mix(.6, 1., pit) * smoothstep(.085, .15, graze) * smoothstep(0., .05, uShow * 1.1 - vUv.x - .05 * vnoise(vWorld.xz * 2.));
  if (a < .01) discard;
  vec3 Pp = uPtr.xyz - vWorld;
  float ptr = uPtr.w * exp(-dot(Pp, Pp) * .03);
  vec3 col = mix(uTint, uLampC, uLit * .85) * (uBright * (1. + .55 * uLit) + .16 * uWarm + .6 * ptr);
  col += uTint * lampColor() * lampAt(vWorld, vec3(0., 1., 0.)) * .5;
  gl_FragColor = vec4(applyFog(col, vWorld), a * .95);
}
`;

/* ------------------------------------------------------------------ sky */

export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}
`;

export const SKY_FRAG = /* glsl */ `
${COMMON}
varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  // long flat cloud bands near the horizon: dark at night, lit from below at dawn
  float band = fbm(vec2(atan(d.z, d.x) * 3., d.y * 30.));
  float m = smoothstep(.46, .7, band) * exp(-abs(d.y - .05) * 9.);
  float az = pow(max(dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz)), 0.), 3.);
  vec3 lit = mix(mix(uNight, uLine, .4) * .7, mix(uStake, uLampC, .3), az);
  c = mix(c * (1. - .22 * m), mix(c, lit, .55), m * uWarm);
  gl_FragColor = vec4(c, 0.);
}
`;

/* ------------------------------------------------------------------ light shaft */

export const SHAFT_VERT = /* glsl */ `
attribute float aT;
varying float vT;
varying vec3 vWorld;
void main(){
  vT = aT;
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const SHAFT_FRAG = /* glsl */ `
${COMMON}
varying float vT;
varying vec3 vWorld;
void main(){
  float n = fbm(vec2(vWorld.x * .35 + uTime * .05, vWorld.y * .5 - uTime * .03) + vWorld.z * .2);
  float a = (1. - vT) * (1. - vT) * (.35 + .65 * n) * uLive * uRaise * uOpen * .1;
  float dist = length(cameraPosition - vWorld);
  a *= exp(-dist * uFog * 1.2) * smoothstep(1., 6., dist);
  gl_FragColor = vec4(lampColor() * a, a * .5);
}
`;

/* ------------------------------------------------------------------ post */

export const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

export const BRIGHT_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform vec2 uTexel;
varying vec2 vUv;
vec3 tap(vec2 o){ vec4 c = texture2D(tScene, vUv + o * uTexel); return c.rgb * c.a; }
void main(){
  vec3 c = tap(vec2(-1., -1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1., 1.));
  gl_FragColor = vec4(c * .25, 1.);
}
`;

export const BLUR_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tMap;
uniform vec2 uDir;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tMap, vUv).rgb * .2270270;
  c += (texture2D(tMap, vUv + uDir * 1.3846154).rgb + texture2D(tMap, vUv - uDir * 1.3846154).rgb) * .3162162;
  c += (texture2D(tMap, vUv + uDir * 3.2307692).rgb + texture2D(tMap, vUv - uDir * 3.2307692).rgb) * .0702703;
  gl_FragColor = vec4(c, 1.);
}
`;

export const FINAL_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform sampler2D tRoom;
uniform vec4 uCam;      // near, far, projection scale, aspect
uniform float uAo;
uniform sampler2D tBloomA;
uniform sampler2D tBloomB;
uniform float uBloom;
uniform float uChroma;
uniform float uGrain;
uniform float uTime;
uniform float uReveal;
uniform float uDoor;    // 0 the page, 1 the library
uniform float uFlat;    // 1 inside a site: its picture is shown as it is, without this page's grade
uniform vec3 uRim;      // chalk
uniform vec4 uScrim;    // left, right, bottom, top
uniform vec3 uShade;    // colour the scrim falls to
uniform vec2 uRes;
varying vec2 vUv;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float lin(vec2 uv){
  float z = texture2D(tDepth, uv).x * 2. - 1.;
  return 2. * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x));
}
// Contact shading from depth alone. For each pair of opposite taps, the depth a flat surface would have at the
// centre is the harmonic mean of the pair; a centre that sits behind that is in a crease or under an overhang.
float contact(){
  float z0 = lin(vUv);
  if (z0 > 150.) return 1.;
  float e0 = .015 + z0 * z0 * .00003;
  float rot = hash(gl_FragCoord.xy) * 3.14159;   // fixed per pixel: a still frame stays still
  float occ = 0.;
  for (int i = 0; i < 4; i++) {
    float a = rot + float(i) * .7854;
    float rad = (i < 2 ? .9 : .4) * uCam.z / z0;
    vec2 o = vec2(cos(a) / uCam.w, sin(a)) * clamp(rad, .0025, .07);
    float za = lin(vUv + o), zb = lin(vUv - o);
    float pred = 2. * za * zb / (za + zb);
    float d = z0 - pred;
    occ += smoothstep(e0, e0 + .3, d) * (1. - smoothstep(.9, 2.6, d));
  }
  return 1. - occ * .25 * (1. - smoothstep(60., 150., z0));
}
void main(){
  vec2 c = vUv - .5;
  float r2 = dot(c, c);
  vec3 col = vec3(0.);
  if (uDoor < .999) {
    vec2 off = c * r2 * uChroma * .03;
    if (uChroma > .0005) {
      col.r = texture2D(tScene, vUv + off).r;
      col.g = texture2D(tScene, vUv).g;
      col.b = texture2D(tScene, vUv - off).b;
    } else {
      col = texture2D(tScene, vUv).rgb;
    }
    // contact shading, held back on bright surfaces where its grain would read as dirt
    if (uAo > .01) col *= mix(1., contact(), uAo * (1. - .95 * smoothstep(.16, .42, dot(col, vec3(.333)))));
    if (uBloom > .001) {
      vec3 b = texture2D(tBloomA, vUv).rgb * .6 + texture2D(tBloomB, vUv).rgb * .9;
      col += b * uBloom;
    }
    // reading zones: the grade falls toward the base colour where type will sit
    float s = uScrim.x * smoothstep(.6, .0, vUv.x) + uScrim.y * smoothstep(.4, 1., vUv.x)
            + uScrim.z * smoothstep(.6, .0, vUv.y) + uScrim.w * smoothstep(.55, 1., vUv.y);
    col = mix(col, uShade, clamp(s, 0., .94));
    // the header always sits on a slightly quieter strip
    col *= 1. - .42 * smoothstep(.84, 1., vUv.y);
  }
  if (uDoor > .001) {
    // the doorway: a chalk frame draws itself, then grows past the edges of the screen
    float draw = smoothstep(0., .3, uDoor);
    float g = smoothstep(.24, 1., uDoor);
    float aspect = uRes.x / uRes.y;
    vec2 q = (vUv - vec2(.5, .46 + .04 * g)) * vec2(aspect, 1.);
    vec2 h0 = vec2(.125, .27);
    float smax = max(.6 / h0.y, .6 * aspect / h0.x);
    vec2 hs = h0 * pow(smax, g);
    vec2 dd = abs(q) - hs;
    float inside = step(max(dd.x, dd.y), 0.);
    float e = abs(max(dd.x, dd.y));
    float px = 1.6 / uRes.y;
    float t = dd.x > dd.y ? (q.y + hs.y) / (2. * hs.y) * .7 : (q.y > 0. ? .7 + (1. - abs(q.x) / hs.x) * .3 : 0.);
    float rim = (1. - smoothstep(px, px * 2.4, e)) * step(t, draw * 1.02) * (1. - smoothstep(.5, .9, g));
    vec3 room = texture2D(tRoom, vUv).rgb;
    col *= 1. - .5 * g * (1. - inside);
    col = mix(col, room, inside * smoothstep(.1, .32, uDoor));
    col = mix(col, uRim, rim);
  }
  col *= 1. - r2 * .55 * (1. - uFlat);
  col *= uReveal;
  float gr = hash(vUv * uRes + fract(uTime) * 311.7) - .5;
  col += gr * uGrain * (1. - uFlat) * (.6 + .4 * (1. - dot(col, vec3(.333))));
  gl_FragColor = vec4(col, 1.);
}
`;
