import{$ as te,A,B as sr,D as ei,H as i,K as a,N as o,P as s,S as c,T as l,W as u,Z as d,_t as f,a as p,ct as m,d as h,gt as g,ht as _,i as v,j,k as b,m as x,n as S,nt as C,o as w,rt as T,s as E,ut as D,vt as O}from"./three-CFVXQNgS.js";import{r as k}from"./lenis-WpS1GccK.js";import{t as ee}from"./main-CVWUfPMe.js";var e=`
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
`,U=`
${e}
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
`,y=`
${e}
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
`,ne=`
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
`,re=`
${e}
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
`,ie=`
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ae=`
${e}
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
`,oe=`
${e}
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
`,se=`
${e}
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
`,ce=`
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,le=`
${e}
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
`,ue=`
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}
`,de=`
${e}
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
`,et=`
attribute float aT;
varying float vT;
varying vec3 vWorld;
void main(){
  vT = aT;
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,tt=`
${e}
varying float vT;
varying vec3 vWorld;
void main(){
  float n = fbm(vec2(vWorld.x * .35 + uTime * .05, vWorld.y * .5 - uTime * .03) + vWorld.z * .2);
  float a = (1. - vT) * (1. - vT) * (.35 + .65 * n) * uLive * uRaise * uOpen * .1;
  float dist = length(cameraPosition - vWorld);
  a *= exp(-dist * uFog * 1.2) * smoothstep(1., 6., dist);
  gl_FragColor = vec4(lampColor() * a, a * .5);
}
`,nt=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`,rt=`
precision highp float;
uniform sampler2D tScene;
uniform vec2 uTexel;
varying vec2 vUv;
vec3 tap(vec2 o){ vec4 c = texture2D(tScene, vUv + o * uTexel); return c.rgb * c.a; }
void main(){
  vec3 c = tap(vec2(-1., -1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1., 1.));
  gl_FragColor = vec4(c * .25, 1.);
}
`,it=`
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
`,at=`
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
`,M={STRUCT:0,PANEL:1,PAGE:2,EMIT:3,CHALK:4,FLAG:5,SHEET:6,BOARD:7},N={BOARD:0,FOOT:1.2,ROWS:2.2,ART:3.2,HEAD:4.2,NAV:5.2},P={foot:[0,.95],rows:[.95,5.3],hero:[5.3,13.5],nav:[13.5,15]},F=[5.5,11.5,5.8,13],I={logo:[.3,2.75,13.98,14.52],sample:[3.05,5.15,13.98,14.52],link1:[6.2,6.95,14.12,14.4],link2:[7.15,7.9,14.12,14.4],link3:[8.1,8.85,14.12,14.4],link4:[9.05,9.8,14.12,14.4],cta:[10.25,11.7,13.9,14.6],kicker:[.3,3.4,12.55,12.95],h1a:[.3,3.55,10.75,12.35],h1b:[.3,4.75,9.1,10.7],h1c:[.3,5,7.45,9.05],para:[.3,4.4,6.45,7.2],btn:[.3,2.3,5.55,6.2],caption:[5.5,9,5.38,5.72],tile:[.3,3.5,1.3,5],colHead:[3.9,6.85,4.05,5],colPara:[3.9,6.85,2.45,3.85],colLink:[3.9,5.45,1.5,2],tall:[7.25,9.45,1.3,5],row1:[9.85,11.7,3.9,5],row2:[9.85,11.7,2.6,3.7],row3:[9.85,11.7,1.3,2.4],fWord:[.3,2.6,.26,.7],fLinks:[8.2,11.7,.32,.64]},L=M,R=N,z=[[[0,5.5,0,15],-.3,L.BOARD,R.BOARD],[[11.5,12,0,15],-.3,L.BOARD,R.BOARD],[[5.5,11.5,13,15],-.3,L.BOARD,R.BOARD],[[5.5,11.5,0,5.8],-.3,L.BOARD,R.BOARD],[[0,12,P.nav[0],P.nav[1]],.2,L.PAGE,R.NAV],[[0,5.22,P.hero[0],P.hero[1]],.2,L.PAGE,R.HEAD],[[0,12,P.rows[0],P.rows[1]],.2,L.PAGE,R.ROWS],[[0,12,P.foot[0],P.foot[1]],.26,L.PAGE,R.FOOT],[[5.22,5.5,5.3,13.5],.62,L.PAGE,R.ART],[[11.5,12,5.3,13.5],.62,L.PAGE,R.ART],[[5.5,11.5,13,13.5],.62,L.PAGE,R.ART],[[5.5,11.5,5.3,5.8],.62,L.PAGE,R.ART],[I.sample,.56,L.PAGE,R.NAV],[I.logo,.42,L.PAGE,R.NAV],[I.link1,.3,L.PAGE,R.NAV],[I.link2,.3,L.PAGE,R.NAV],[I.link3,.3,L.PAGE,R.NAV],[I.link4,.3,L.PAGE,R.NAV],[I.cta,.7,L.PAGE,R.NAV],[I.kicker,.3,L.PAGE,R.HEAD],[I.h1a,.36,L.PAGE,R.HEAD],[I.h1b,.36,L.PAGE,R.HEAD],[I.h1c,.36,L.PAGE,R.HEAD],[I.para,.32,L.PAGE,R.HEAD],[I.btn,.66,L.PAGE,R.HEAD],[I.tile,.8,L.PAGE,R.ROWS],[I.colHead,.4,L.PAGE,R.ROWS],[I.colPara,.3,L.PAGE,R.ROWS],[I.colLink,.44,L.PAGE,R.ROWS],[I.tall,.95,L.PAGE,R.ROWS],[I.row1,.52,L.PAGE,R.ROWS],[I.row2,.42,L.PAGE,R.ROWS],[I.row3,.34,L.PAGE,R.ROWS],[I.fWord,.42,L.PAGE,R.FOOT],[I.fLinks,.38,L.PAGE,R.FOOT]],ot=7;function B(){return((ot=ot*16807%0x7fffffff)-1)/0x7ffffffe}var st=([[e,t,n,r],i,a,o])=>{let s=(e-6)*2,c=(t-6)*2,l=(s+c)/2,u=(n+r)/2;return{x:s,y:n,z:i<0?i:0,w:c-s,h:r-n,d:Math.abs(i),kind:a,order:Math.min(1,(l+12)/24*.55+(1-u/15)*.4+B()*.05),rand:B(),layer:o}};function ct(){return z.map(st)}function lt(){return z.filter(e=>e[2]===L.PAGE&&e[1]>.27).map(e=>[e[0],e[1]])}function ut(){return z.filter(e=>e[2]===L.PAGE).map(e=>e[0])}var V={x0:30,x1:62,z0:-10,z1:14},H=`"Archivo", sans-serif`,dt=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`,en=`
precision highp float;
uniform vec2 uRes;
uniform float uAspect;
uniform float uT;       // seconds, held in still mode
uniform float uArr;     // 0 blank moment, 1 settled; negative while the frame is being entered
uniform vec3 uEye;
uniform vec3 uCam;      // camera position
uniform vec3 uTgt;      // what it looks at
uniform vec3 uLens;     // focal (half-height units), distance of the window plane, spare
uniform vec2 uShift;    // sideways and upward lens shift
uniform float uSteps;   // march budget, 0.5 to 1
varying vec2 vUv;
const float PI = 3.14159265;
float sat(float x){ return clamp(x, 0., 1.); }
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.1; a *= .5; } return s; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 screen(){ return (vUv * 2. - 1.) * vec2(uAspect, 1.); }
void siteRay(vec2 q, out vec3 ro, out vec3 rd){
  vec3 f = normalize(uTgt - uCam);
  vec3 r = normalize(cross(f, vec3(0., 1., 0.)));
  vec3 u = cross(r, f);
  float F = uLens.x, D = uLens.y, s = D / F;
  vec3 P = uCam + f * D + s * ((q.x + uShift.x) * r + (q.y + uShift.y) * u);
  ro = uCam + s * (uEye.x * r + uEye.y * u) - f * D * (uEye.z - 1.);
  rd = normalize(P - ro);
}
vec3 toLin(vec3 c){ return c * c; }
vec3 toDisp(vec3 c){ return sqrt(max(c, 0.)); }
`,tn=class{constructor(){k(this,`ema`,16.7),k(this,`refresh`,16.7),k(this,`slowMs`,0),k(this,`fastMs`,0),k(this,`upWait`,1e4),k(this,`lastUp`,-1e9),k(this,`clock`,0)}step(e,t,n){if(e>250)return t;this.clock+=e,this.ema+=(e-this.ema)*(1-Math.exp(-e/200)),this.refresh=Math.max(6.9,Math.min(this.refresh,this.ema));let r=this.ema>=31&&this.ema<=36;return this.slowMs=this.ema>20&&!r?this.slowMs+e:0,this.fastMs=this.ema<this.refresh*1.15?this.fastMs+e:0,this.slowMs>(this.ema>40?400:900)&&t>0?(this.clock-this.lastUp<8e3&&(this.upWait=Math.min(this.upWait*4,6e5)),this.slowMs=0,this.ema=this.refresh,t-1):this.fastMs>this.upWait&&t<n?(this.fastMs=0,this.lastUp=this.clock,t+1):t}},t=`
vec3 bicubic(sampler2D m, vec2 uv, vec2 res){
  vec2 p = uv * res - .5, f = fract(p); p -= f;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, o12 = w2 / w12;
  vec2 t0 = (p - .5) / res, t3 = (p + 2.5) / res, t12 = (p + .5 + o12) / res;
  vec3 c = texture2D(m, vec2(t12.x, t0.y)).rgb * w12.x * w0.y + texture2D(m, vec2(t0.x, t12.y)).rgb * w0.x * w12.y
    + texture2D(m, vec2(t12.x, t12.y)).rgb * w12.x * w12.y + texture2D(m, vec2(t3.x, t12.y)).rgb * w3.x * w12.y + texture2D(m, vec2(t12.x, t3.y)).rgb * w12.x * w3.y;
  float w = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return max(c / w, 0.);
}
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec3 clean(sampler2D m, vec2 uv, vec2 res){
  vec2 px = 1. / res;
  float nw = lum(texture2D(m, uv + vec2(-1., 1.) * px).rgb), ne = lum(texture2D(m, uv + px).rgb);
  float sw = lum(texture2D(m, uv - px).rgb), se = lum(texture2D(m, uv + vec2(1., -1.) * px).rgb);
  vec3 c = bicubic(m, uv, res);
  float mc = lum(c), lo = min(mc, min(min(nw, ne), min(sw, se))), hi = max(mc, max(max(nw, ne), max(sw, se)));
  if (hi - lo < .055) return c;
  vec2 d = vec2(sw + se - nw - ne, nw + sw - ne - se) * vec2(-1., 1.);
  float r = 1. / (min(abs(d.x), abs(d.y)) + (nw + ne + sw + se) * .03 + .008);
  d = clamp(d * r, -6., 6.) * px;
  vec3 a = .5 * (texture2D(m, uv + d * -.1667).rgb + texture2D(m, uv + d * .1667).rgb);
  vec3 b = a * .5 + .25 * (texture2D(m, uv - d * .5).rgb + texture2D(m, uv + d * .5).rgb);
  float lb = lum(b);
  return lb < lo || lb > hi ? a : b;
}
`,nn=`
precision highp float;
uniform sampler2D tA;
uniform sampler2D tB;
uniform vec2 uResA;
uniform vec2 uResB;
uniform float uHop;     // 0: only A. up to 1: B has opened to the full view
uniform float uGrow;    // size of B's opening, in screens
uniform float uPush;    // how far the camera has moved into A
uniform float uAspect;
uniform vec3 uRim;
varying vec2 vUv;
${t}
void main(){
  vec3 col = vec3(0.);
  vec2 c = vUv - .5;
  vec2 h = vec2(uGrow * .5);
  vec2 d = (abs(c) - h) * vec2(uAspect, 1.);
  float o = max(d.x, d.y);
  if (uHop < .001 || o > 0.) col = clean(tA, .5 + c / (1. + uPush), uResA);
  if (uHop > .001) {
    if (o <= 0.) col = clean(tB, .5 + c / uGrow, uResB);
    else {
      // the frame: a dark lip with one chalk edge, thicker as it comes closer, and the shade it throws on what is behind it
      float w = .016 * (.35 + uGrow * 1.4);
      col *= 1. - .55 * exp(-max(o - w, 0.) * 9.) * smoothstep(0., .15, uHop);
      col = mix(col, vec3(.035, .06, .07), step(o, w));
      col = mix(col, uRim, step(abs(o - w * .5), .0011));
    }
  }
  gl_FragColor = vec4(col, 1.);
}
`,rn=[28e4,55e4,1e6,175e4],an=class{constructor(e,t,n,r){k(this,`r`,void 0),k(this,`phone`,void 0),k(this,`built`,void 0),k(this,`rts`,[]),k(this,`cur`,0),k(this,`geo`,new a(2,2)),k(this,`cam`,new i(-1,1,1,-1,0,1)),k(this,`out`,void 0),k(this,`outScene`,new C),k(this,`w`,2),k(this,`h`,2),k(this,`outAspect`,1.6),k(this,`pace`,new tn),k(this,`tier`,void 0),k(this,`live`,-1),k(this,`held`,-1),k(this,`lock`,null),k(this,`eye`,new g(0,0,1)),this.r=e,this.phone=n,this.tier=n?1:2,this.built=t.map(e=>({art:e,mat:null,state:`cold`,uniforms:{},scene:new C,camera:this.cam,geo:null})),this.out=new T({vertexShader:dt,fragmentShader:nn,depthTest:!1,depthWrite:!1,uniforms:{tA:{value:null},tB:{value:null},uResA:{value:new _(1,1)},uResB:{value:new _(1,1)},uHop:{value:0},uGrow:{value:0},uPush:{value:0},uAspect:{value:1},uRim:{value:r}}});let o=new s(this.geo,this.out);o.frustumCulled=!1,this.outScene.add(o)}get texture(){return this.live>=0&&this.rts[this.cur]?this.rts[this.cur].texture:null}get size(){return[this.w,this.h]}ready(e){return this.built[e]?.state===`ready`}resize(e,t,n=!1){this.outAspect=e/t;let r=this.live>=0?this.built[this.live].art.cost??1:1,i=Math.min(window.devicePixelRatio||1,this.phone?1.5:2),a=Math.min(i,Math.sqrt(rn[this.tier]/r/(e*t))),o=Math.max(8,Math.round(e*a)),s=Math.max(8,Math.round(t*a));(n||o!==this.w||s!==this.h)&&(this.w=o,this.h=s,this.rts.forEach((e,t)=>{(this.held<0||t===this.cur)&&e.setSize(o,s)}))}target(e){for(;this.rts.length<=e;){let e=new O(this.w,this.h,{depthBuffer:!0});e.texture.minFilter=b,e.texture.magFilter=b,e.texture.generateMipmaps=!1,this.rts.push(e)}let t=this.rts[e];return(this.held<0||e===this.cur)&&(t.width!==this.w||t.height!==this.h)&&t.setSize(this.w,this.h),t}async compile(e,t){if(!this.r.extensions.has(`KHR_parallel_shader_compile`))this.r.compile(e,t);else try{await this.r.compileAsync(e,t)}catch{}}async warm(e){let t=this.built[e];if(!t||t.state!==`cold`)return;if(t.state=`warming`,t.art.build){let e=t.geo=t.art.build();t.scene=e.scene,t.camera=e.camera,e.set({p:0,arr:1,t:0,aspect:1.6,ptr:[0,0],still:!0,extra:{}},[0,0,1],64,40),await this.compile(e.scene,e.camera),t.state===`warming`&&(t.state=`ready`);return}t.uniforms={uRes:{value:new _(1,1)},uAspect:{value:1.6},uT:{value:0},uArr:{value:1},uEye:{value:this.eye},uSteps:{value:1},uCam:{value:new g},uTgt:{value:new g(0,0,-1)},uLens:{value:new g(2,10,0)},uShift:{value:new _}},this.apply(t,t.art.state({p:0,arr:1,t:0,aspect:1.6,ptr:[0,0],still:!0,extra:{}})),t.mat=new T({vertexShader:dt,fragmentShader:en+t.art.frag,uniforms:t.uniforms,depthTest:!1,depthWrite:!1});let n=new s(this.geo,t.mat);n.frustumCulled=!1,t.scene.add(n),await this.compile(t.scene,t.camera),t.state===`warming`&&(t.state=`ready`)}apply(e,t){for(let[n,r]of Object.entries(t)){let t=e.uniforms[n];typeof r==`number`?t?t.value=r:e.uniforms[n]={value:r}:`stride`in r?t?t.value.set(r.data):e.uniforms[n]={value:new Float32Array(r.data)}:t?t.value.fromArray(r):e.uniforms[n]={value:r.length===2?new _(...r):r.length===3?new g(...r):new f(...r)}}}draw(e,t,n,r){let i=this.built[e];if(!i||i.state!==`ready`)return!1;this.live!==e&&(this.live=e,this.resize(innerWidth,this.cssH(),!0));let a=this.lock??this.pace.step(r,this.tier,this.phone?2:3);if(a!==this.tier&&(this.tier=a,this.resize(innerWidth,this.cssH())),i.geo)return i.geo.set(t,n,this.w,this.h),i.geo.before?.(this.r),this.r.setRenderTarget(this.target(this.cur)),this.r.clear(),this.r.render(i.scene,i.camera),this.r.setRenderTarget(null),!0;this.eye.set(...n),this.apply(i,i.art.state(t));let o=i.uniforms;return o.uRes.value.set(this.w,this.h),o.uAspect.value=t.aspect,o.uT.value=t.t,o.uArr.value=t.arr,o.uSteps.value=[.5,.7,.85,1][this.tier],this.r.setRenderTarget(this.target(this.cur)),this.r.render(i.scene,i.camera),this.r.setRenderTarget(null),!0}cssH(){return innerWidth/this.outAspect}hold(){this.held=this.live,this.cur=1-this.cur,this.live=-1}release(){this.held=-1}present(e,t,n,r,i){let a=this.out.uniforms,o=e>0&&this.held>=0,s=o?this.target(1-this.cur):this.target(this.cur);a.tA.value=s.texture,a.uResA.value.set(s.width,s.height),a.tB.value=o?this.texture??r:null,a.uResB.value.set(...this.texture?this.size:i),a.uHop.value=o?e:0,a.uGrow.value=t,a.uPush.value=n,a.uAspect.value=this.outAspect,this.r.setRenderTarget(null),this.r.render(this.outScene,this.cam)}park(){this.rts.forEach(e=>e.dispose()),this.rts.length=0,this.live=-1,this.held=-1,this.cur=0}reset(){this.park(),this.built.forEach(e=>{e.mat?.dispose(),e.mat=null,e.state=`cold`,e.geo?.dispose(),e.geo?(e.geo=null,e.scene=new C,e.camera=this.cam):e.scene.clear()})}dispose(){this.reset(),this.out.dispose(),this.geo.dispose()}},W=[{name:`Kiln`,key:[.5,.68,.6]},{name:`Tideline`,key:[.44,.6,.66]},{name:`Signal`,key:[.95,.72,.1]},{name:`Atrium`,key:[.88,.86,.8]},{name:`Orchard`,key:[1,.58,.68]},{name:`Brass`,key:[.62,.42,.22]},{name:`Nonprofits`,key:[.58,.84,.72]}],G=W.length,K=2.6,q=2.94,on=36,sn=58,J=.17,cn=`
varying vec2 vUv;
varying vec3 vW;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`,ln=`
precision highp float;
uniform sampler2D uStill;
uniform sampler2D uLive;
uniform vec2 uRes;
uniform float uHasStill;
uniform float uMix;      // still picture to live one
uniform float uFocus;
uniform float uIn;       // 1 once the frame has filled the view
uniform vec3 uKey;
uniform vec3 uNight;
varying vec2 vUv;
${t}
void main(){
  vec3 s = mix(uKey * .35, texture2D(uStill, vUv).rgb, uHasStill);
  vec3 c = uMix > .001 ? mix(s, clean(uLive, vUv, uRes), uMix) : s;
  // the frame's lip shades the picture along its top and sides, until the visitor is through it
  vec2 e = min(vUv, 1. - vUv) * vec2(1.6, 1.);
  float sh = smoothstep(0., .05, min(e.x, 1. - vUv.y));
  c *= mix(mix(.62, 1., sh), 1., uIn);
  float g = dot(c, vec3(.3, .59, .11));
  c = mix(mix(vec3(g), c, .6) * .2 + uNight * .3, c, uFocus);
  gl_FragColor = vec4(c, 1.);
}
`,un=`
attribute float aWho;
varying vec3 vW;
varying vec3 vN;
varying vec3 vP;
varying float vWho;
varying vec3 vS;
void main(){
  vec4 w = instanceMatrix * vec4(position, 1.);
  vW = w.xyz; vN = normal; vP = position; vWho = aWho;
  vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,dn=`
precision highp float;
uniform vec3 uNight; uniform vec3 uSlate; uniform vec3 uChalk;
uniform vec3 uKey[${G}];
uniform float uFoc[${G}];
varying vec3 vW; varying vec3 vN; varying vec3 vP; varying float vWho; varying vec3 vS;
void main(){
  int k = int(vWho + .5);
  float f = 0.; vec3 key = vec3(0.);
  for (int i = 0; i < ${G}; i++) if (i == k) { f = uFoc[i]; key = uKey[i]; }
  // edges broken by a small chamfer that catches the light from above
  vec3 d = (.5 - abs(vP)) * vS;
  vec3 an = abs(vN);
  float e = min(min(an.x > .5 ? 9. : d.x, an.y > .5 ? 9. : d.y), an.z > .5 ? 9. : d.z);
  float ch = 1. - smoothstep(.012, .012 + max(fwidth(e) * 1.5, .004), e);
  float up = max(vN.y, 0.), front = max(vN.z, 0.);
  vec3 c = mix(uNight, uSlate, .28 + .5 * up + .22 * front);
  c += uChalk * ch * (.10 + .42 * f) * (.35 + .65 * smoothstep(0., 6., vW.y));
  // inner faces take the colour of the picture beside them
  float inner = (1. - an.z) * smoothstep(.3, .0, vW.z);
  c += key * inner * (.06 + .34 * f);
  gl_FragColor = vec4(c, 1.);
}
`,er=`
varying vec3 vWorld;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
`,tr=`
precision highp float;
uniform vec3 uNight; uniform vec3 uSlate; uniform vec3 uChalk;
uniform vec3 uKey[${G}];
uniform float uFoc[${G}];
uniform sampler2D uPic;
uniform vec4 uRow;      // spacing, half width of a frame, x of the picture being mirrored, whether there is one
varying vec3 vWorld;
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), f.x), f.y); }
void main(){
  vec3 P = vWorld;
  vec3 V = normalize(cameraPosition - P);
  float dist = length(cameraPosition - P);
  // sealed boards running away from the frames
  float bx = P.x / .62;
  float id = floor(bx);
  float gap = smoothstep(.0, .02 + fwidth(bx), fract(bx)) * smoothstep(1., .98 - fwidth(bx), fract(bx));
  float grain = vnoise(vec2(P.x * 34., P.z * 1.7 + id * 9.));
  vec3 col = mix(uNight * .6, uSlate * .62, .22 + .22 * hash21(vec2(id, 3.)) + .16 * grain) * mix(.55, 1., gap);
  vec3 n = normalize(vec3((grain - .5) * .035, 1., (vnoise(P.xz * 2.3) - .5) * .02));
  vec3 R = reflect(-V, n);
  float fres = .05 + .95 * pow(1. - max(V.y, 0.), 4.);
  if (P.z > 0. && R.z < -1e-3) {
    vec3 H = P + R * (-P.z / R.z);
    for (int i = 0; i < ${G}; i++) {
      float px = (float(i) - ${((G-1)/2).toFixed(1)}) * uRow.x;
      float m = smoothstep(uRow.y + .35, uRow.y - .35, abs(H.x - px)) * smoothstep(.1, .7, H.y) * smoothstep(${6.04.toFixed(2)}, ${5.04.toFixed(2)}, H.y);
      vec3 pic = uKey[i];
      if (uRow.w > .5 && abs(px - uRow.z) < .5) pic = texture2D(uPic, vec2((H.x - px) / uRow.y * .5 + .5, (H.y - ${.33999999999999986.toFixed(2)}) / ${(K*2).toFixed(2)}), 4.5).rgb;
      col += pic * m * fres * (.14 + .75 * uFoc[i]) * exp(-P.z * .07) * mix(.7, 1., gap);
    }
  }
  for (int i = 0; i < ${G}; i++) {
    float px = (float(i) - ${((G-1)/2).toFixed(1)}) * uRow.x;
    vec2 dv = vec2(max(abs(P.x - px) - uRow.y * .7, 0.), P.z) * vec2(.8, .55);
    float g = exp(-dot(dv, dv));
    col += uKey[i] * g * (.03 + .24 * uFoc[i]) * smoothstep(-.1, .5, P.z);
    // where the frame meets the floor
    float cx = max(abs(P.x - px) - uRow.y - .1, 0.);
    col *= 1. - .75 * exp(-cx * 7.) * exp(-abs(P.z - .06) * 5.);
  }
  col = mix(col, uNight * .5, 1. - exp(-dist * .02));
  gl_FragColor = vec4(col, 1.);
}
`,nr=`
precision highp float;
uniform sampler2D uMap;
uniform vec3 uChalk;
uniform float uOn;
varying vec2 vUv;
void main(){ float m = smoothstep(.35, .65, texture2D(uMap, vUv).r); if (m < .02) discard; gl_FragColor = vec4(uChalk * (.2 + .6 * uOn), m); }
`,rr=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},ir=class{constructor(e,t,n,r,i,c){k(this,`phone`,void 0),k(this,`aniso`,void 0),k(this,`scene`,new C),k(this,`camera`,new u(on,1,.2,400)),k(this,`index`,0),k(this,`still`,!1),k(this,`frozen`,!1),k(this,`eye`,[0,0,1]),k(this,`pics`,[]),k(this,`mats`,[]),k(this,`marks`,[]),k(this,`markMats`,[]),k(this,`bars`,void 0),k(this,`barMat`,void 0),k(this,`floor`,void 0),k(this,`stills`,Array.from({length:G},()=>null)),k(this,`foc`,W.map((e,t)=>+!t)),k(this,`spacing`,14),k(this,`halfW`,K*1.6),k(this,`x`,0),k(this,`from`,0),k(this,`go`,1),k(this,`ptr`,new _),k(this,`lean`,new _),k(this,`look`,new g),k(this,`m`,new o),k(this,`v`,new f),k(this,`disposables`,[]),k(this,`aspect`,0),k(this,`between`,[.078,.72]),this.phone=i,this.aniso=c;let d=new a(1,1),p=new v(1,1,1);this.disposables.push(d,p);let m={value:W.map(e=>new g(...e.key))},h={value:this.foc};W.forEach((t,o)=>{let l=new T({vertexShader:cn,fragmentShader:ln,uniforms:{uStill:{value:null},uLive:{value:null},uRes:{value:new _(1,1)},uHasStill:{value:0},uMix:{value:0},uFocus:{value:+(o===0)},uIn:{value:0},uKey:{value:new g(...t.key)},uNight:{value:e}}}),u=new s(d,l);this.scene.add(u),this.pics.push(u),this.mats.push(l),this.disposables.push(l);let f=document.createElement(`canvas`),p=i?96:160,m=f.getContext(`2d`),h=String(o+1);m.font=`900 ${p}px "${r}"`,f.width=Math.ceil(m.measureText(h).width)+12,f.height=Math.ceil(p*.86),m.fillStyle=`#000`,m.fillRect(0,0,f.width,f.height),m.font=`900 ${p}px "${r}"`,m.fillStyle=`#fff`,m.fillText(h,6,p*.79);let v=new E(f);v.format=te,v.minFilter=A,v.magFilter=b,v.anisotropy=c;let j=new a(.9*f.width/f.height,.9);j.rotateX(-Math.PI/2);let x=new T({vertexShader:cn,fragmentShader:nr,uniforms:{uMap:{value:v},uChalk:{value:n},uOn:{value:0}},transparent:!0,depthWrite:!1,side:2}),S=new s(j,x);this.scene.add(S),this.marks.push(S),this.markMats.push(x),this.disposables.push(v,j,x)}),this.barMat=new T({vertexShader:un,fragmentShader:dn,uniforms:{uNight:{value:e},uSlate:{value:t},uChalk:{value:n},uKey:m,uFoc:h}}),this.bars=new ei(p,this.barMat,G*5);let j=new Float32Array(G*5);for(let e=0;e<G*5;e++)j[e]=Math.floor(e/5);p.setAttribute(`aWho`,new l(j,1)),this.bars.frustumCulled=!1,this.scene.add(this.bars),this.disposables.push(this.barMat,this.bars);let x=new a(400,200);x.rotateX(-Math.PI/2),this.floor=new T({vertexShader:er,fragmentShader:tr,uniforms:{uNight:{value:e},uSlate:{value:t},uChalk:{value:n},uKey:m,uFoc:h,uPic:{value:null},uRow:{value:new f(14,4,0,0)}}});let S=new s(x,this.floor);S.position.set(0,0,60),S.renderOrder=-1,this.scene.add(S),this.disposables.push(x,this.floor),this.layout(1.6)}setStill(e,t){let n=new D(t);n.colorSpace=``,n.generateMipmaps=!0,n.minFilter=A,n.magFilter=b,n.anisotropy=Math.min(8,this.aniso),n.needsUpdate=!0,this.stills[e]=n,this.mats[e].uniforms.uStill.value=n,this.mats[e].uniforms.uHasStill.value=1,this.disposables.push(n)}stillOf(e){return this.stills[e]}px(e){return(e-(G-1)/2)*this.spacing}layout(e){if(Math.abs(e-this.aspect)<.001)return;this.aspect=e,this.halfW=K*e,this.spacing=e<1.2?this.halfW*2+1.35:this.halfW*2+Math.max(5.2,this.halfW*.9);let t=this.halfW,n=this.m;for(let e=0;e<G;e++){let r=this.px(e);this.pics[e].position.set(r,q,0),this.pics[e].scale.set(t*2,K*2,1);let i=(t,r,i,a,o,s,c)=>this.bars.setMatrixAt(e*5+t,n.makeScale(r,i,a).setPosition(o,s,c));i(0,t*2+J*2,J,.34,r,5.625,.17-.02),i(1,t*2+J*2,J,.34,r,.33999999999999986-J/2,.17-.02),i(2,J,K*2,.34,r-t-J/2,q,.17-.02),i(3,J,K*2,.34,r+t+J/2,q,.17-.02),i(4,t*1.5,.17,.5,r,.085,.17-.02),this.marks[e].position.set(r-t+.35,.02,1.35)}this.bars.instanceMatrix.needsUpdate=!0,this.x=this.px(this.index),this.go=1}focus(e,t=!1){let n=Math.max(0,Math.min(G-1,e));n!==this.index&&(this.from=this.x,this.go=0),this.index=n,(t||this.still)&&(this.x=this.px(n),this.go=1,this.foc.forEach((e,t)=>{this.foc[t]=+(t===n)}))}focusOf(e){return this.foc[e]}setPointer(e,t){this.ptr.set(e,t)}setLive(e,t,n,r){this.mats.forEach((i,a)=>{let o=a===this.index&&!!e;o&&(i.uniforms.uLive.value=e,i.uniforms.uRes.value.set(t,n));let s=+!!o,c=i.uniforms.uMix;c.value=o&&(this.still||this.frozen)?1:o?Math.min(s,c.value+r/.35):0})}update(e,t,n,r){this.layout(r);let i=r<1.2,a=this.px(this.index);if(this.go<1){this.go=Math.min(1,this.go+e/.8);let t=this.go,n=t<.5?4*t*t*t:1-(-2*t+2)**3/2;this.x=this.from+(a-this.from)*n}else this.x=a;this.foc.forEach((t,n)=>{this.foc[n]=t+(+(n===this.index)-t)*(1-Math.exp(-e*(this.still?60:5)))}),this.mats.forEach((e,t)=>{e.uniforms.uFocus.value=this.foc[t],e.uniforms.uIn.value=t===this.index?rr(.35,.95,n):0}),this.marks.forEach(e=>{e.visible=!i}),this.markMats.forEach((e,t)=>{e.uniforms.uOn.value=this.foc[t]*(1-rr(0,.4,n))});let o=this.floor.uniforms.uRow.value,s=this.stills[this.index];o.set(this.spacing,this.halfW,a,+!!s),this.floor.uniforms.uPic.value=s;let c=t*t*(3-2*t),[l,u]=this.between,d=u-l-.074,f=i?Math.max(.3,Math.min(.575,d)):.6,p=f**(1-n),m=on+22*n,h=K/(p*Math.tan(m*Math.PI/360)),g=K/Math.tan(sn*Math.PI/360),_=1-c,v=1-Math.exp(-e*5);this.lean.x+=(this.ptr.x-this.lean.x)*v,this.lean.y+=(this.ptr.y-this.lean.y)*v;let j=(this.still||this.frozen&&this.ptr.lengthSq()===0?0:1)*c*(1-n),b=this.x-15*_+this.lean.x*1*j,x=q+.5*_+this.lean.y*.55*j,S=h+17*_;this.camera.position.set(b,x,S),this.look.set(this.x+9*_,q,0),this.camera.aspect=r,this.camera.fov=m,this.camera.lookAt(this.look),this.camera.updateProjectionMatrix();let C=i?0:1-f-.082,w=i?1-2*(l+.022+Math.min(.03,(d-f)/2)+f/2):1-f-.23,T=1-rr(0,1,n);this.camera.projectionMatrix.elements[8]=C*c*T,this.camera.projectionMatrix.elements[9]=-w*c*T,this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(),this.camera.updateMatrixWorld();let E=this.px(this.index);this.eye[0]=(b-E)/K*.16,this.eye[1]=(x-q)/K*.16,this.eye[2]=(S/g)**.42}matrix(e,t,n){let r=this.m.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse).elements,i=this.px(e)-this.halfW,a=this.halfW*2/t,o=-5.2/n,s=(e,i,a)=>(this.v.set(r[0]*e+r[4]*i+r[12]*a,r[1]*e+r[5]*i+r[13]*a,0,r[3]*e+r[7]*i+r[15]*a),[(this.v.x+this.v.w)*.5*t,(this.v.w-this.v.y)*.5*n,this.v.w]),c=s(a,0,0),l=s(0,o,0),u=s(i,5.54,1),d=1/u[2],f=e=>(e*d).toPrecision(9);return`matrix3d(${f(c[0])},${f(c[1])},0,${f(c[2])},${f(l[0])},${f(l[1])},0,${f(l[2])},0,0,1,0,${f(u[0])},${f(u[1])},0,1)`}dispose(){this.disposables.forEach(e=>e.dispose())}},ar=(e,t)=>{switch(e){case`inOut`:return t<.5?2*t*t:1-(-2*t+2)**2/2;case`in`:return t*t;case`out`:return 1-(1-t)*(1-t);default:return t}},Y=[{t:0,p:[-18,20.5,39.5],l:[1.5,0,-7],fov:33,shift:[.54,.44],hold:!0,pp:{p:[-10,30,34],l:[0,0,-8],fov:44,shift:[0,.34]}},{t:.55,p:[-16,18,35],l:[1.5,.4,-7],fov:33,shift:[.54,.44],pp:{p:[-9,27,31],l:[0,.4,-8],fov:44,shift:[0,.34]}},{t:1.14,p:[-15.5,1.7,26],l:[0,8.2,0],fov:40,ease:`inOut`,shift:[.5,0],pp:{p:[-9,1.7,40],l:[-1,7.4,0],fov:52,shift:[0,.22]}},{t:1.58,p:[-14.6,1.8,24.6],l:[0,8.4,0],fov:40,shift:[.5,0],pp:{p:[-8.4,1.8,38.6],l:[-1,7.6,0],fov:52,shift:[0,.22]}},{t:2.06,p:[-9.5,3.2,35],l:[-5.5,7.6,0],fov:40,ease:`inOut`,shift:[0,.255],pp:{p:[-12,2.4,40],l:[-6,7.6,0],fov:56,shift:[0,.4]}},{t:2.66,p:[7,3.2,35],l:[2.4,7.6,0],fov:40,shift:[0,.255],pp:{p:[6,2.4,40],l:[2,7.6,0],fov:56,shift:[0,.4]}},{t:2.86,p:[5,8.6,17],l:[5,9.3,0],fov:42,ease:`inOut`},{t:3.02,p:[5,9,2.5],l:[5,8.8,-20],fov:50,ease:`in`},{t:3.16,p:[5,5.4,-3.2],l:[5,1.6,-24],fov:52,ease:`out`,shift:[0,-.16],pp:{p:[5,8.5,-1.5],l:[5,0,-19],fov:70,shift:[0,.26]}},{t:3.62,p:[5,4.6,-11.5],l:[5,1.8,-34],fov:52,shift:[0,-.16],pp:{p:[5,8,-9.5],l:[5,0,-27],fov:70,shift:[0,.26]}},{t:4.1,p:[5,5.6,-43.5],l:[5,7.6,-56],fov:62,ease:`inOut`,pp:{p:[6.5,7.4,-44.5],l:[8.4,10.5,-56],fov:74,shift:[0,.34]}},{t:4.62,p:[5,5.6,-33],l:[5,7.6,-56],fov:33,pp:{p:[6.5,7.4,-35],l:[8.4,10.5,-56],fov:46,shift:[0,.34]}},{t:5.12,p:[2.1,3.7,-41.2],l:[5,3.1,-50],fov:34,ease:`inOut`,hold:!0,shift:[.22,.02],pp:{p:[4.4,3.4,-38.5],l:[5,2.8,-50],fov:46,shift:[0,.44]}},{t:5.62,p:[2.1,3.7,-41.2],l:[5,3.1,-50],fov:34,hold:!0,shift:[.22,.02],pp:{p:[4.4,3.4,-38.5],l:[5,2.8,-50],fov:46,shift:[0,.44]}},{t:5.86,p:[3,23,-2],l:[5,4,-46],fov:40,ease:`inOut`},{t:6.12,p:[-70,10,-4],l:[4,5,-20],fov:38,ease:`in`,shift:[-.44,-.3],pp:{p:[-100,14,-6],fov:54,shift:[0,.3]}},{t:6.36,p:[-50,8,48],l:[2,5,-18],fov:38,ease:`none`,shift:[-.44,-.3],pp:{p:[-80,12,74],fov:54,shift:[0,.3]}},{t:6.62,p:[-20,10,74],l:[0,5,-14],fov:38,ease:`out`,shift:[-.44,-.3],pp:{p:[-36,14,106],fov:54,shift:[0,.3]}},{t:7.12,p:[92,46,112],l:[20,0,-12],fov:34,ease:`inOut`,shift:[-.1,.2],pp:{p:[110,110,190],l:[26,0,-8],fov:44,shift:[0,.14]}},{t:7.6,p:[96,50,120],l:[22,0,-10],fov:34,shift:[-.1,.2],pp:{p:[116,118,200],l:[28,0,-6],fov:44,shift:[0,.14]}},{t:8.14,p:[48,6.4,21],l:[39,5.2,-12],fov:54,ease:`inOut`,hold:!0,shift:[0,0],pp:{p:[46.5,13,46],l:[46,2,0],fov:61,shift:[0,.42]}},{t:9,p:[47.7,6.8,20.2],l:[39,5.5,-12],fov:54,shift:[0,0],pp:{p:[46.3,13.4,45],l:[46,2.3,0],fov:61,shift:[0,.42]}}],X=(e,t)=>{let n={p:e.p,l:e.l,fov:e.fov,shift:e.shift??[0,0]};if(t<=0||!e.pp)return t>0?{p:n.p,l:n.l,fov:n.fov+14*t,shift:[n.shift[0]*(1-t),n.shift[1]+.22*t]}:n;let r=e.pp,i=(e,n)=>e+(n-e)*t,a=(e,t)=>t?[i(e[0],t[0]),i(e[1],t[1]),i(e[2],t[2])]:e,o=r.shift??n.shift;return{p:a(n.p,r.p),l:a(n.l,r.l),fov:i(n.fov,r.fov??n.fov+14),shift:[i(n.shift[0],o[0]),i(n.shift[1],o[1])]}},or=(e,t,n,r,i)=>{let a=i*i,o=a*i;return(2*o-3*a+1)*e+(o-2*a+i)*n+(-2*o+3*a)*t+(o-a)*r},n=e=>t=>{if(t<=e[0][0])return e[0][1];let n=e.length;if(t>=e[n-1][0])return e[n-1][1];let r=0;for(;t>e[r+1][0];)r++;let[i,a]=e[r],[o,s,c]=e[r+1];return a+(s-a)*ar(c??`inOut`,(t-i)/(o-i))},Z={raise:n([[.5,0],[1.12,1]]),build:n([[.42,0],[1.2,1]]),front:n([[1.66,-15.5,`none`],[1.78,-12.6,`none`],[2.06,-8,`none`],[2.62,13.5,`none`]]),hall:n([[1.95,0],[2.7,1,`out`]]),live:n([[2.46,0],[2.68,1]]),warm:n([[5.62,0],[6.16,1]]),self:n([[1.74,.1],[2.1,.45],[2.62,.62],[5.6,.62],[6.2,.82]]),open:n([[2.6,0],[2.84,1],[5.7,1],[5.86,0]]),explode:n([[4.9,0],[5.3,.62,`out`]]),fog:n([[0,.006],[.5,.006],[1.1,.014],[5.7,.014],[6.2,.0042],[7.1,.0022],[7.7,.0022],[8.2,.005]]),district:n([[6.4,0],[7.2,1,`none`]]),yours:n([[6.72,0],[7.14,1,`none`]]),stakes:n([[5.7,1],[5.95,0]]),day:(e,t)=>Q(3.02+t*.17,3.12+t*.17,e),flag:n([[6.72,0],[7.08,1]]),ghost:n([[.5,0],[1,1]]),paint:n([[1.6,0],[2,1]]),chroma:n([[2.8,0],[3.03,1,`in`],[3.2,0,`out`]])},cr=[[.86,0,.5,0],[.82,0,0,0],[0,0,.9,0],[.5,0,0,.85],[.25,0,.1,0],[.66,0,0,0],[0,.5,0,.5],[.5,0,.5,0],[.5,0,0,.5]],Q=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function lr(e){let t=Math.min(8,Math.max(0,Math.floor(e))),n=e-t;return(t===0?1:Q(0,.14,n))*(t===8?1:1-Q(.6,.74,n))}var $=[[0,0],[.25,0],[.5,0],[.4,0],[.45,0],[.2,0],[-.16,.1],[.25,0],[0,-.45]],ur=[[.86,0,.3,0],[.86,0,0,0],[.9,0,0,0],[.86,0,0,0],[.7,0,0,0],[.8,0,0,0],[0,.8,0,0],[.8,0,.3,0],[.5,0,0,.6]],dr=e=>{let t=e.trim().replace(`#`,``),n=parseInt(t.length===3?t.split(``).map(e=>e+e).join(``):t,16);return new g((n>>16&255)/255,(n>>8&255)/255,(n&255)/255)},r=class e{constructor(e){k(this,`renderer`,void 0),k(this,`scene`,new C),k(this,`camera`,new u(35,1,.3,2400)),k(this,`phone`,void 0),k(this,`ready`,!1),k(this,`shared`,void 0),k(this,`hinge`,new c),k(this,`facadeMat`,void 0),k(this,`worldMat`,void 0),k(this,`modelMat`,void 0),k(this,`model`,new c),k(this,`lineMat`,void 0),k(this,`paintMats`,[]),k(this,`yoursMat`,void 0),k(this,`lintelMat`,[]),k(this,`groundMat`,void 0),k(this,`flagMat`,void 0),k(this,`stakeMat`,void 0),k(this,`yourStakeMat`,void 0),k(this,`sampleShare`,0),k(this,`chipPx`,0),k(this,`artMats`,[]),k(this,`pageTex`,void 0),k(this,`boardTex`,void 0),k(this,`tokens`,void 0),k(this,`room`,void 0),k(this,`portal`,0),k(this,`push`,0),k(this,`hop`,0),k(this,`grow`,0),k(this,`stage`,void 0),k(this,`site`,null),k(this,`rawMs`,16.7),k(this,`rtRoom`,void 0),k(this,`targets`,[]),k(this,`textures`,[]),k(this,`built`,!1),k(this,`bufW`,-1),k(this,`bufH`,-1),k(this,`lost`,!1),k(this,`onLost`,null),k(this,`onRestored`,null),k(this,`roomClear`,new h),k(this,`disposables`,[]),k(this,`rtScene`,void 0),k(this,`rtA`,void 0),k(this,`rtB`,void 0),k(this,`rtC`,void 0),k(this,`rtD`,void 0),k(this,`quadScene`,new C),k(this,`quadCam`,new i(-1,1,1,-1,0,1)),k(this,`quad`,void 0),k(this,`brightMat`,void 0),k(this,`blurMat`,void 0),k(this,`finalMat`,void 0),k(this,`T`,0),k(this,`cam`,{p:[0,0,0],l:[0,0,0],fov:35,shift:[0,0]}),k(this,`look`,new g),k(this,`width`,1),k(this,`height`,1),k(this,`dpr`,1),k(this,`quality`,3),k(this,`lockQuality`,null),k(this,`pace`,new tn),k(this,`time`,0),k(this,`intro`,0),k(this,`introGo`,!1),k(this,`ptrTarget`,new _(0,0)),k(this,`ptr`,new _(0,0)),k(this,`ptrVel`,new _(0,0)),k(this,`lampPos`,new g(0,2,8)),k(this,`lampGoal`,new g(0,2,8)),k(this,`ptrActive`,0),k(this,`ray`,new d),k(this,`tmp`,new g),k(this,`tmp2`,new g),k(this,`scrimV`,[0,0,0,0]),k(this,`tmpShift`,[0,0]),k(this,`scrimS`,[0,0,0,0]),k(this,`spin`,.66),k(this,`freeze`,!1),k(this,`spinVel`,0),k(this,`lastDragAt`,0),k(this,`tilt`,.12),k(this,`tiltVel`,0),k(this,`explodeUser`,null),k(this,`dragging`,!1),k(this,`keepAlpha`,{transparent:!0,depthWrite:!1,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201}),this.phone=e.phone,this.lockQuality=e.lockQuality??null,this.renderer=new S({canvas:e.canvas,antialias:!1,alpha:!1,powerPreference:`high-performance`,stencil:!1,depth:!1}),this.renderer.outputColorSpace=j,this.renderer.autoClear=!1,this.renderer.setPixelRatio(1),this.renderer.debug.checkShaderErrors=!1,e.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.lost=!0,this.onLost?.()}),e.canvas.addEventListener(`webglcontextrestored`,()=>{this.lost=!1,this.built&&(this.disposeTargets(),this.makeTargets(Math.max(2,this.bufW),Math.max(2,this.bufH)),this.stage.reset()),this.onRestored?.()}),this.quality=this.lockQuality===null?this.phone?2:3:this.lockQuality;let t=getComputedStyle(document.documentElement),n=e=>t.getPropertyValue(e).trim(),r=e=>dr(n(e));this.tokens={night:n(`--night`),slate:n(`--slate`),dust:n(`--dust`),chalk:n(`--chalk`),line:n(`--line`),lamp:n(`--lamp`),stake:n(`--stake`)},this.shared={uNight:{value:r(`--night`)},uSlate:{value:r(`--slate`)},uDust:{value:r(`--dust`)},uChalk:{value:r(`--chalk`)},uLine:{value:r(`--line`)},uLampC:{value:r(`--lamp`)},uStake:{value:r(`--stake`)},uWarm:{value:0},uTime:{value:0},uFog:{value:.016},uLive:{value:0},uRaise:{value:0},uSelf:{value:0},uFrontX:{value:-20},uOpen:{value:0},uLampP:{value:new g(5,17,-12)},uPtr:{value:new f(0,2,8,0)},uSunDir:{value:new g(.375,0,-.927).normalize()},uPage:{value:null},uRelief:{value:null}};let a=this.shared.uNight.value;this.roomClear.setRGB(a.x*.5,a.y*.5,a.z*.5),this.renderer.setClearColor(0,1)}build(e){this.buildTextures(),this.buildSky(),this.buildGround(),this.buildFacade(),this.buildWorldBlocks(),this.buildLines(),this.buildType(e),this.buildModel(),this.phone||this.buildShaft(),this.buildPost(),this.scene.add(this.hinge);let t=this.shared;this.room=new ir(t.uNight.value,t.uSlate.value,t.uChalk.value,e,this.phone,this.renderer.capabilities.getMaxAnisotropy()),this.stage=new an(this.renderer,ee,this.phone,t.uChalk.value),this.lockQuality!==null&&(this.stage.lock=this.lockQuality,this.stage.tier=this.lockQuality),this.built=!0,this.bufW=-1,this.applySize()}buildTextures(){let e=this.renderer.capabilities.maxTextureSize,t=Math.min(this.phone||(window.devicePixelRatio||1)<=1.25?2048:4096,e),n=e=>{let t=new E(e);return t.colorSpace=``,t.generateMipmaps=!0,t.minFilter=A,t.magFilter=b,t.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy()),this.disposables.push(t),this.textures.push(t),t};this.pageTex=n(function(e,t){let n=Math.round(t*15/24),r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`),a=t/24,o=e=>e/12*t,s=e=>n-e/15*n,c=([e,t,n,r])=>({x:o(e),y:s(r),w:o(t)-o(e),h:s(n)-s(r)}),l=(e,t)=>{let n=c(e);i.fillStyle=t,i.fillRect(n.x,n.y,n.w,n.h)},u=(e,t,n=`normal`)=>{i.font=`${e} ${n} ${Math.round(t*a)}px ${H}`},d=(e,t,n)=>{let r=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),i=r(e),a=r(t);return`rgb(${i.map((e,t)=>Math.round(e+(a[t]-e)*n)).join(`,`)})`},f=(e,t,n,r,o,s={})=>{let l=c(t),d=r;u(n,d,s.stretch),i.letterSpacing=`${(s.track??0)*d*a}px`;let f=i.measureText(e).width;f>l.w&&(d*=l.w/f,u(n,d,s.stretch),i.letterSpacing=`${(s.track??0)*d*a}px`),i.fillStyle=o,i.textAlign=s.align??`left`,i.textBaseline=`alphabetic`;let p=s.align===`center`?l.x+l.w/2:s.align===`right`?l.x+l.w:l.x;i.fillText(e,p,l.y+l.h*(s.base??.8)),i.letterSpacing=`0px`},p=e.chalk,m=e.night,h=d(e.chalk,e.night,.07);i.fillStyle=p,i.fillRect(0,0,t,n),l([0,12,P.nav[0],P.nav[0]+.035],d(e.chalk,e.night,.2)),f(`Pindle & Wren`,I.logo,800,.5,m,{stretch:`expanded`,track:-.02}),l(I.sample,e.stake),f(`SAMPLE SITE`,[I.sample[0]+.14,I.sample[1]-.14,I.sample[2],I.sample[3]],800,.3,m,{align:`center`,track:.06,base:.69}),[`Shop`,`Story`,`Visit`,`Notes`].forEach((e,t)=>f(e,[I.link1,I.link2,I.link3,I.link4][t],500,.25,m,{align:`center`,base:.82})),l(I.cta,e.stake),f(`Open today`,[I.cta[0]+.12,I.cta[1]-.12,I.cta[2],I.cta[3]],700,.26,p,{align:`center`,base:.64});let g=c(I.kicker);i.fillStyle=e.line,i.fillRect(g.x,g.y+g.h*.32,.22*a,.22*a),f(`A GOOD PLACE, OPEN DAILY`,[I.kicker[0]+.2,I.kicker[1],I.kicker[2],I.kicker[3]],600,.21,e.line,{track:.12,base:.72}),f(`Made`,I.h1a,900,1.72,m,{stretch:`expanded`,track:-.035,base:.93}),f(`slowly,`,I.h1b,900,1.72,m,{stretch:`expanded`,track:-.035,base:.93}),f(`nearby.`,I.h1c,900,1.72,e.stake,{stretch:`expanded`,track:-.035,base:.93});let _=I.para;f(`Good things, made with care,`,[_[0],_[1],(_[2]+_[3])/2,_[3]],400,.27,d(e.night,e.chalk,.22),{base:.78}),f(`a short walk from your door.`,[_[0],_[1],_[2],(_[2]+_[3])/2],400,.27,d(e.night,e.chalk,.22),{base:.78}),l(I.btn,m),f(`See what’s on`,[I.btn[0]+.14,I.btn[1]-.14,I.btn[2],I.btn[3]],700,.25,p,{align:`center`,base:.64}),f(`Find us`,[I.btn[1]+.25,I.btn[1]+1.1,I.btn[2],I.btn[3]],600,.25,m,{base:.64});{let e=c([I.btn[1]+.25,I.btn[1]+.86,I.btn[2]+.12,I.btn[2]+.15]);i.fillStyle=m,i.fillRect(e.x,e.y,e.w,Math.max(2,e.h))}{let t=c(F);i.save(),i.beginPath(),i.rect(t.x,t.y,t.w,t.h),i.clip(),i.fillStyle=e.line,i.fillRect(t.x,t.y,t.w,t.h),i.fillStyle=e.chalk;for(let n=0;n<12;n++)i.fillStyle=n%2?e.chalk:e.stake,i.fillRect(t.x+t.w*n/12,t.y+t.h*.12,t.w/12+1,t.h*.34);i.fillStyle=d(e.line,e.night,.45),i.fillRect(t.x,t.y+t.h*.46,t.w,t.h*.1),i.fillStyle=e.lamp,i.fillRect(t.x+t.w*.1,t.y+t.h*.56,t.w*.44,t.h*.3),i.fillRect(t.x+t.w*.66,t.y+t.h*.54,t.w*.2,t.h*.46),i.restore()}f(`No. 01 / Morning`,I.caption,500,.2,d(e.night,e.chalk,.3),{track:.06,base:.74}),f(`01 / 04`,[10.2,11.5,I.caption[2],I.caption[3]],500,.2,d(e.night,e.chalk,.3),{align:`right`,track:.06,base:.74}),l([0,12,P.rows[0],P.rows[1]],h);{let t=c(I.tile);i.save(),i.beginPath(),i.rect(t.x,t.y,t.w,t.h),i.clip(),i.fillStyle=e.lamp,i.fillRect(t.x,t.y,t.w,t.h),i.fillStyle=e.line,i.beginPath(),i.arc(t.x,t.y+t.h,t.h*.86,0,Math.PI*2),i.fill(),i.fillStyle=e.stake,i.beginPath(),i.arc(t.x+t.w,t.y,t.h*.5,0,Math.PI*2),i.fill(),i.fillStyle=m;for(let e=0;e<7;e++)i.fillRect(t.x+t.w*.56+e*t.w*.062,t.y+t.h*.56,t.w*.028,t.h*.44);i.fillStyle=p,i.beginPath(),i.arc(t.x+t.w*.3,t.y+t.h*.66,t.h*.11,0,Math.PI*2),i.fill(),i.restore()}let v=I.colHead;f(`Three things,`,[v[0],v[1],(v[2]+v[3])/2,v[3]],800,.4,m,{stretch:`expanded`,track:-.02,base:.8}),f(`done properly.`,[v[0],v[1],v[2],(v[2]+v[3])/2],800,.4,m,{stretch:`expanded`,track:-.02,base:.8});let j=I.colPara,b=(j[3]-j[2])/3;[`One room. One counter.`,`One long table by the window.`,`Come as you are.`].forEach((t,n)=>f(t,[j[0],j[1],j[3]-b*(n+1),j[3]-b*n],400,.25,d(e.night,e.chalk,.25),{base:.74})),f(`More about us`,I.colLink,700,.25,e.line,{base:.66});{let t=c([I.colLink[0],I.colLink[0]+.98,I.colLink[2]+.06,I.colLink[2]+.09]);i.fillStyle=e.line,i.fillRect(t.x,t.y,t.w,Math.max(2,t.h))}l(I.tall,e.stake),f(`7`,[I.tall[0]+.14,I.tall[1]-.1,I.tall[2]+1,I.tall[3]-.1],900,2.5,p,{stretch:`expanded`,base:.9}),f(`days a week`,[I.tall[0]+.14,I.tall[1]-.1,I.tall[2]+.25,I.tall[2]+.75],600,.26,p,{base:.7});let x=[[I.row1,e.lamp,m,`Mon to Fri`,`7 to 6`],[I.row2,p,m,`Saturday`,`8 to 4`],[I.row3,m,p,`Sunday`,`8 to 2`]];for(let[e,t,n,r,i]of x)l(e,t),f(r.toUpperCase(),[e[0]+.12,e[1]-.1,(e[2]+e[3])/2,e[3]-.1],600,.17,n,{track:.1,base:.7}),f(i,[e[0]+.12,e[1]-.1,e[2]+.1,(e[2]+e[3])/2+.08],800,.42,n,{stretch:`expanded`,track:-.02,base:.76});return l([0,12,P.foot[0],P.foot[1]],m),f(`Pindle & Wren`,I.fWord,800,.4,p,{stretch:`expanded`,track:-.02,base:.78}),f(`Sample site      Visit      Hours      Hello`,I.fLinks,500,.2,d(e.chalk,e.night,.25),{align:`right`,base:.72}),r}(this.tokens,t)),this.boardTex=n(function(e){let t=Math.round(e*15/24),n=document.createElement(`canvas`);n.width=e,n.height=t;let r=n.getContext(`2d`),i=e/24,a=t=>t/12*e,o=e=>t-e/15*t;r.fillStyle=`#000`,r.fillRect(0,0,e,t),r.globalCompositeOperation=`lighter`,r.strokeStyle=`#ff0000`,r.fillStyle=`#ff0000`,r.lineWidth=Math.max(1.5,i*.022),r.globalAlpha=.3;for(let e=0;e<=12;e++)r.beginPath(),r.moveTo(a(e),0),r.lineTo(a(e),t),r.stroke();r.globalAlpha=1,r.lineWidth=Math.max(2,i*.035);for(let[e,t,n,i]of[...ut(),F])r.strokeRect(a(e),o(i),a(t)-a(e),o(n)-o(i));return r.beginPath(),r.moveTo(a(F[0]),o(F[2])),r.lineTo(a(F[1]),o(F[3])),r.moveTo(a(F[0]),o(F[3])),r.lineTo(a(F[1]),o(F[2])),r.stroke(),r.font=`600 ${Math.round(.22*i)}px ${H}`,r.textBaseline=`alphabetic`,r.fillText(`PINDLE & WREN / LAYOUT / 12 COLUMNS`,a(5.6),o(13.15)),r.fillStyle=`#00ff00`,r.textAlign=`center`,r.font=`800 expanded ${Math.round(1.7*i)}px ${H}`,r.fillText(`Pindle & Wren`,e/2,t*.5),r.font=`500 ${Math.round(.42*i)}px ${H}`,r.letterSpacing=`${.06*i}px`,r.fillText(`SAMPLE SITE. BUILT BY HUDMETA.`,e/2,t*.62),r.fillRect(e*.3,t*.69,e*.4,Math.max(2,i*.03)),r.font=`500 ${Math.round(.3*i)}px ${H}`,r.fillText(`NOT A CLIENT. ONE PAGE, SIX LAYERS.`,e/2,t*.76),n}(Math.min(2048,e))),this.shared.uPage.value=this.pageTex,this.shared.uRelief.value=n(function(e){let t=document.createElement(`canvas`);t.width=e,t.height=640;let n=t.getContext(`2d`),r=e/24;n.fillStyle=`#fff`,n.fillRect(0,0,e,640);let i=(t,i,a,o,s)=>{n.shadowColor=`rgba(0,0,0,${s})`,n.shadowBlur=i*r,n.shadowOffsetX=2048+a*r,n.shadowOffsetY=o*r,n.fillStyle=`#000`,n.fillRect(t[0]/12*e-2048,640-t[3]/15*640,(t[1]-t[0])/12*e,(t[3]-t[2])/15*640)};for(let[e,t]of lt())i(e,t*1.5,t*.42,t*.62,.42),i(e,.09,0,.02,.55);return t}(1024))}artPlane(e){let t=new a(12,7.2);t.translate(5,9.4,0);let n=this.mat(ne,re,{uZ:{value:.14},uArtT:{value:0}},{side:2,defines:e?{MODEL:``}:{}}),r=new s(t,n);return r.frustumCulled=!1,this.artMats.push(n),this.disposables.push(t),r}mat(e,t,n,r={}){let i=new T({vertexShader:e,fragmentShader:t,uniforms:{...this.shared,...n},...r});return this.disposables.push(i),i}buildSky(){let e=new m(1,24,12),t=this.mat(ue,de,{},{side:1,depthTest:!0,depthWrite:!1}),n=new s(e,t);n.frustumCulled=!1,n.renderOrder=6,this.scene.add(n),this.disposables.push(e)}buildGround(){let e=new a(5e3,5e3);e.rotateX(-Math.PI/2),this.groundMat=this.mat(ie,ae,{uHall:{value:0}},{polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:8});let t=new s(e,this.groundMat);t.renderOrder=5,this.scene.add(t),this.disposables.push(e)}instanced(e,t,n){let r=new v(1,1,1);n?r.translate(0,.5,0):r.translate(0,0,.5);let i=new ei(r,t,e.length),a=new Float32Array(e.length*3),s=new Float32Array(e.length*4),c=new o;return e.forEach((e,t)=>{n?c.makeScale(e.w,e.h,e.d).setPosition(e.x,e.y,e.z):c.makeScale(e.w,e.h,e.d).setPosition(e.x+e.w/2,e.y+e.h/2,e.z),i.setMatrixAt(t,c),a.set([e.w,e.h,e.d],t*3),s.set([e.order,e.kind,e.rand,e.layer],t*4)}),r.setAttribute(`aSize`,new l(a,3)),r.setAttribute(`aData`,new l(s,4)),i.frustumCulled=!1,this.disposables.push(r),i}blockUniforms(){return{uBuild:{value:0},uClad:{value:0},uFront:{value:new g(-20,2.4,0)},uExplode:{value:0},uDrawOn:{value:0},uLineW:{value:.75},uGhost:{value:0},uBoard:{value:this.boardTex}}}buildFacade(){this.facadeMat=this.mat(U,y,this.blockUniforms(),{side:2}),this.facadeMat.uniforms.uFront.value.z=1,this.hinge.add(this.instanced(ct(),this.facadeMat,!1)),this.hinge.add(this.artPlane(!1))}buildWorldBlocks(){let e=[],t=(t,n,r,i,a,o,s,c,l=B())=>e.push({x:t,y:n,z:r,w:i,h:a,d:o,kind:s,order:c,rand:l,layer:0}),n=this.phone?[-3,1,9,13]:[-3,-1,1,9,11,13];for(let e of n)for(let n=-4;n>=-40;n-=4)t(e,0,n,.46,12.6,.46,M.STRUCT,(-n-4)/60);for(let e of n)t(e,12.6,-29.2,.5,.7,54.4,M.STRUCT,.62+B()*.1);for(let e=-4;e>=-56;e-=this.phone?8:4)t(5,13.299999999999999,e,16.8,.5,.42,M.PANEL,.7+-e/56*.25);let r=[9.2,5.4,11.2,7,3.6,10.4,6.2,11.6,4.6,8.4,11.9,6.8,9.6];for(let e=0;e<13;e++){let n=-6-e*4;t(-3,0,n,.26,r[e],3.5,e%3==1?M.PANEL:M.SHEET,.3+e*.04),t(13,0,n,.26,r[(e+5)%13],3.5,e%4==2?M.PANEL:M.SHEET,.32+e*.04)}t(5,0,-56.6,17,16.5,1,M.SHEET,.7),t(5,11.22,-56.05,14.4,.36,.12,M.EMIT,.9),t(5,0,-50,2.3,1.5,2.3,M.PANEL,.85),this.worldMat=this.mat(U,y,this.blockUniforms(),{defines:{GROW_Y:``}}),this.worldMat.uniforms.uClad.value=1,this.worldMat.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(e,this.worldMat,!0));let i=[],a=[],o=(e,t,n=1.25,r=.13,a=i)=>a.push({x:e,y:0,z:t,w:r,h:n,d:r,kind:M.CHALK,order:0,rand:B(),layer:0});for(let[e,t]of[[-17,6],[17,6],[-17,-21],[17,-21],[0,6],[-17,-7.5],[17,-7.5]])o(e,t);for(let[e,t]of[[-20.5,17.5],[-21.5,2],[19,13]])o(e,t,3.4,.11);for(let[e,t]of[[-8.6,31.9],[-3.7,24.7]])o(e,t,1.25);let s=V;for(let[e,t]of[[s.x0,s.z0],[s.x1,s.z0],[s.x0,s.z1],[s.x1,s.z1]])o(e,t,1.5,.2,a);let c=this.stakeMat=this.mat(U,y,this.blockUniforms(),{defines:{GROW_Y:``}});c.uniforms.uBuild.value=1,c.uniforms.uClad.value=1,c.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(i,c,!0)),this.yourStakeMat=this.mat(U,y,this.blockUniforms(),{defines:{GROW_Y:``}}),this.yourStakeMat.uniforms.uClad.value=1,this.yourStakeMat.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(a,this.yourStakeMat,!0));let l=[{x:54.4,y:0,z:-.95,w:.11,h:9.5,d:.11,kind:M.CHALK,order:0,rand:.6,layer:0},{x:55.78,y:7.82,z:-.95,w:2.6,h:1.6,d:.05,kind:M.FLAG,order:.55,rand:.5,layer:0}];this.flagMat=this.mat(U,y,this.blockUniforms(),{defines:{GROW_Y:``}}),this.flagMat.uniforms.uClad.value=1,this.flagMat.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(l,this.flagMat,!0))}buildLines(){let e=[...function(){let e=[];((t,n,r,i,a,o)=>{e.push({a:[t,n],b:[r,n],order:a,group:o}),e.push({a:[r,n],b:[r,i],order:.05,group:o}),e.push({a:[r,i],b:[t,i],order:.1,group:o}),e.push({a:[t,i],b:[t,n],order:.15,group:o})})(-17,6,17,-21,0,0),e.push({a:[-12,-64],b:[-12,46],order:.2,group:1}),e.push({a:[12,-64],b:[12,46],order:.25,group:1}),e.push({a:[-80,0],b:[80,0],order:.3,group:1}),e.push({a:[-80,-15],b:[80,-15],order:.35,group:1}),e.push({a:[-12,2.2],b:[12,2.2],order:.5,group:2});for(let t=0;t<=12;t++){let n=-12+t*2,r=t%6==0;e.push({a:[n,2.2-(r?.7:.35)],b:[n,2.2+(r?.7:.35)],order:.5+t*.03,group:2})}e.push({a:[-14.2,0],b:[-14.2,-15],order:.6,group:2});for(let t=0;t<=5;t++)e.push({a:[-14.6,-t*3],b:[-13.8,-t*3],order:.62+t*.03,group:2});return e}(),...function(e){let t=[],n=(e,n,r,i)=>{t.push({a:[e,n],b:[r,n],order:0,group:3}),t.push({a:[r,n],b:[r,i],order:0,group:3}),t.push({a:[r,i],b:[e,i],order:0,group:3}),t.push({a:[e,i],b:[e,n],order:0,group:3})},r=(e,t,n,r)=>t>-22&&e<22&&r>-66&&n<12,i=V;n(i.x0,i.z0,i.x1,i.z1);let a=0;for(let o of[-150,-112,-74,-36,24,62,100,138]){let s=-230+B()*20;for(;s<230&&a<e;){let e=24+B()*22,c=22+B()*9,l=s,u=s+e,d=o,f=o+c;if(s+=e+6+(B()<.18?16:0),!r(l,u,d,f)&&!(u>i.x0-4&&l<i.x1+4&&f>i.z0-4&&d<i.z1+4)){if(n(l,d,u,f),B()<.55){let n=l+3,r=e-6;t.push({a:[n,f-3],b:[n+r,f-3],order:0,group:3});let i=n+r*(.35+B()*.3);t.push({a:[i,d+3],b:[i,f-3-2],order:0,group:3}),B()<.6&&t.push({a:[n,d+c*.45],b:[i,d+c*.45],order:0,group:3})}a++}}}return t}(this.phone?46:90)],t=e.length,n=new Float32Array(t*4*3),r=new Float32Array(t*4*3),i=new Float32Array(t*4*4),a=new Float32Array(t*4*3),o=new Uint32Array(t*6);e.forEach((e,t)=>{for(let a=0;a<4;a++){let o=t*4+a;n.set([e.a[0],0,e.a[1]],o*3),r.set([e.b[0],0,e.b[1]],o*3),i.set([a%2==0?-1:1,a<2?0:1,e.order,e.group],o*4)}o.set([t*4,t*4+2,t*4+1,t*4+1,t*4+2,t*4+3],t*6)});let c=new w;c.setAttribute(`position`,new p(a,3)),c.setAttribute(`aA`,new p(n,3)),c.setAttribute(`aB`,new p(r,3)),c.setAttribute(`aInfo`,new p(i,4)),c.setIndex(new p(o,1)),this.lineMat=this.mat(oe,se,{uWidth:{value:.045},uRes:{value:new _(1,1)},uDrawOn:{value:0},uDistrict:{value:0}},{...this.keepAlpha,side:2});let l=new s(c,this.lineMat);l.frustumCulled=!1,l.renderOrder=2,this.scene.add(l),this.disposables.push(c)}textTexture(e,t,n=900){let r=this.phone?360:720,i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`${n} ${r}px "${t}"`;a.font=o,i.width=Math.ceil(a.measureText(e).width)+24,i.height=Math.ceil(r*.86),a.fillStyle=`#000`,a.fillRect(0,0,i.width,i.height),a.font=o,a.fillStyle=`#fff`,a.textBaseline=`alphabetic`,a.fillText(e,12,r*.79);let s=new E(i);return s.format=te,s.generateMipmaps=!0,s.minFilter=A,s.magFilter=b,s.anisotropy=this.renderer.capabilities.getMaxAnisotropy(),this.disposables.push(s),this.textures.push(s),{tex:s,aspect:i.width/i.height}}buildType(e){let t=this.shared,n=(t,n,r,i,o,c,l=0)=>{let{tex:u,aspect:d}=this.textTexture(t,e),f=new a(i*d,i);f.rotateX(-Math.PI/2);let p=this.mat(ce,le,{uMap:{value:u},uShow:{value:0},uTint:{value:o},uBright:{value:c},uWipe:{value:0},uLit:{value:0}},{...this.keepAlpha,side:2}),m=new s(f,p);return m.position.set(n,.02,r),m.rotation.y=l,m.renderOrder=1,this.scene.add(m),this.disposables.push(f),p},r=V;this.yoursMat=n(`YOURS`,(r.x0+r.x1)/2,(r.z0+r.z1)/2-.5,this.phone?8:13.5,t.uStake.value,.95,-.16),this.yoursMat.uniforms.uWipe.value=1,[`MON`,`TUE`,`WED`,`THU`,`FRI`].forEach((e,r)=>this.lintelMat.push(n(e,5,-14.6-r*6.1,3.7,r===4?t.uLampC.value:t.uChalk.value,r===4?.62:.5)))}buildModel(){this.modelMat=this.mat(U,y,this.blockUniforms(),{side:2,defines:{EXPLODE:``}});let t=this.modelMat.uniforms;t.uBuild.value=1,t.uClad.value=1,t.uDrawOn.value=1,t.uLineW.value=.45;let n=[...ct(),st([[5.5,11.5,5.8,13],-.3,L.BOARD,R.BOARD])].map(t=>({...t,layer:t.layer*e.SPREAD})),r=this.instanced(n,this.modelMat,!1);r.position.set(0,-7.5,0);let i=this.artPlane(!0);i.position.set(0,-7.5,0);let a=new c;a.add(r,i),a.scale.setScalar(.17),this.model.add(a),this.model.position.set(5,3,-50),this.scene.add(this.model)}buildShaft(){let e=this.shared.uLampP.value,t=[[-1,5.8],[11,5.8],[11,13],[-1,13]].map(([e,t])=>new g(e,t,.3)),n=t.map(t=>{let n=e.y/(e.y-t.y);return new g(e.x+(t.x-e.x)*n,0,e.z+(t.z-e.z)*n)}),r=[],i=[],a=[];for(let e=0;e<4;e++){let o=(e+1)%4,s=e*4;for(let[a,s]of[[t[e],0],[t[o],0],[n[e],1],[n[o],1]])r.push(a.x,a.y,a.z),i.push(s);a.push(s,s+1,s+2,s+1,s+3,s+2)}let o=new w;o.setAttribute(`position`,new p(new Float32Array(r),3)),o.setAttribute(`aT`,new p(new Float32Array(i),1)),o.setIndex(a);let c=this.mat(et,tt,{},{transparent:!0,depthWrite:!1,side:2,blending:2}),l=new s(o,c);l.renderOrder=9,l.frustumCulled=!1,this.scene.add(l),this.disposables.push(o)}buildPost(){let e=new a(2,2),t=(e,t)=>{let n=new T({vertexShader:nt,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1});return this.disposables.push(n),n};this.brightMat=t(rt,{tScene:{value:null},uTexel:{value:new _}}),this.blurMat=t(it,{tMap:{value:null},uDir:{value:new _}}),this.finalMat=t(at,{tScene:{value:null},tBloomA:{value:null},tBloomB:{value:null},uBloom:{value:1},uChroma:{value:0},uGrain:{value:.05},uTime:{value:0},uReveal:{value:0},uScrim:{value:new f},uShade:{value:new g},uRes:{value:new _(1,1)},tDepth:{value:null},uCam:{value:new f(.3,2400,1,1)},uAo:{value:0},tRoom:{value:null},uDoor:{value:0},uFlat:{value:0},uRim:{value:this.shared.uChalk.value}}),this.quad=new s(e,this.finalMat),this.quad.frustumCulled=!1,this.quadScene.add(this.quad),this.disposables.push(e)}makeTargets(e,t){let n=(e,t,n,r=0)=>{let i=new O(e,t,{depthBuffer:n,samples:r});return i.texture.minFilter=b,i.texture.magFilter=b,i.texture.generateMipmaps=!1,this.targets.push(i),i};if(this.rtScene=n(e,t,!0,this.phone||(window.devicePixelRatio||1)>1.25?0:4),!this.phone){let n=new x(e,t);n.minFilter=sr,n.magFilter=sr,this.rtScene.depthTexture=n}let r=n=>[Math.max(2,Math.round(e/n)),Math.max(2,Math.round(t/n))];this.rtA=n(...r(4),!1),this.rtB=n(...r(4),!1),this.rtC=n(...r(8),!1),this.rtD=n(...r(8),!1),this.rtRoom=n(e,t,!0),this.lineMat.uniforms.uRes.value.set(e,t),this.finalMat.uniforms.uRes.value.set(e,t);let i=this.finalMat.uniforms;i.tScene.value=null,i.tDepth.value=null,i.tBloomA.value=null,i.tBloomB.value=null,i.tRoom.value=null}disposeTargets(){this.targets.forEach(e=>{e.depthTexture?.dispose(),e.dispose()}),this.targets.length=0}async warm(){let e=()=>new Promise(e=>requestAnimationFrame(()=>e()));for(let t of this.textures){if(this.lost)break;this.renderer.initTexture(t),await e()}if(this.renderer.extensions.has(`KHR_parallel_shader_compile`))try{await this.renderer.compileAsync(this.scene,this.camera)}catch{}else this.renderer.compile(this.scene,this.camera);for(let e of[this.brightMat,this.blurMat,this.finalMat])this.quad.material=e,this.renderer.compile(this.quadScene,this.quadCam);await e(),this.warmDraw(this.scene,this.camera,this.rtA),await e(),this.ready=!0}warmDraw(e,t,n){if(this.lost)return;let r=this.model.visible;this.model.visible=!0;let i=[];e.traverse(e=>{e.frustumCulled&&(e.frustumCulled=!1,i.push(e))}),this.renderer.setRenderTarget(n),this.renderer.render(e,t),this.renderer.setRenderTarget(null),i.forEach(e=>{e.frustumCulled=!0}),this.model.visible=r}resize(e,t){(e!==this.width||t!==this.height)&&(this.width=e,this.height=t,this.applySize())}applySize(){let e=this.phone?1.5:2,t=[.7,1,1.5,2][this.quality];this.dpr=Math.min(window.devicePixelRatio||1,e,t);let n=Math.max(2,Math.round(this.width*this.dpr)),r=Math.max(2,Math.round(this.height*this.dpr));this.camera.aspect=this.width/this.height,this.stage?.resize(this.width,this.height),(n!==this.bufW||r!==this.bufH)&&(this.bufW=n,this.bufH=r,this.renderer.setSize(n,r,!1),this.built&&(this.disposeTargets(),this.makeTargets(n,r)))}get size(){return[this.width,this.height]}setQuality(e,t=!1){this.quality=Math.max(0,Math.min(3,e)),t&&(this.lockQuality=this.quality,this.stage.lock=this.quality),this.applySize()}adapt(e){if(this.lockQuality!==null||this.time<2||this.portal>0)return;let t=this.pace.step(e,this.quality,this.phone?2:3);t!==this.quality&&this.setQuality(t)}setPointer(e,t){this.room?.setPointer(e,t),this.ptrTarget.set(e,t),this.ptrActive=1}startIntro(){this.introGo=!0}skipIntro(){this.introGo=!0,this.intro=1}dragModel(e,t){let n=performance.now(),r=Math.max(.008,Math.min(.1,(n-this.lastDragAt)/1e3));this.lastDragAt=n;let i=e*.011;this.spin+=i,this.spinVel+=(i/r-this.spinVel)*.5,this.tilt=Math.max(-.22,Math.min(.3,this.tilt+t*.006))}endDrag(){performance.now()-this.lastDragAt>80&&(this.spinVel=0),this.spinVel=Math.max(-9,Math.min(9,this.spinVel)),this.dragging=!1}update(t,n,r,i=n){if(!this.ready||this.lost)return;this.T=t,this.time+=n,this.adapt(i*1e3),this.introGo&&this.intro<1&&(this.intro=Math.min(1,this.intro+n/1.7));let a=1-(1-this.intro)**3,o=this.shared,s=Math.max(0,Math.min(1,(1.05-this.width/this.height)/.3)),c=Z.raise(t);o.uTime.value=this.time,o.uWarm.value=Z.warm(t),o.uFog.value=Z.fog(t),o.uLive.value=Z.live(t),o.uRaise.value=c,o.uSelf.value=Z.self(t),o.uFrontX.value=Z.front(t),o.uOpen.value=Z.open(t),this.hinge.rotation.x=-(1-c)*Math.PI/2,this.hinge.position.y=.08*(1-c);let l=this.facadeMat.uniforms;l.uDrawOn.value=a,l.uBuild.value=Z.build(t),l.uFront.value.x=Z.front(t),l.uGhost.value=Z.ghost(t),this.worldMat.uniforms.uBuild.value=Z.hall(t),this.flagMat.uniforms.uBuild.value=Z.flag(t),this.groundMat.uniforms.uHall.value=Z.hall(t),this.lineMat.uniforms.uDrawOn.value=a,this.lineMat.uniforms.uDistrict.value=Z.district(t);let u=Z.paint(t);this.paintMats.forEach(e=>{e.uniforms.uShow.value=u}),this.yoursMat.uniforms.uShow.value=Z.yours(t),this.stakeMat.uniforms.uBuild.value=Z.stakes(t),this.yourStakeMat.uniforms.uBuild.value=Z.flag(t);let d=Z.hall(t);this.lintelMat.forEach((e,n)=>{e.uniforms.uShow.value=Math.max(0,Math.min(1,d*3-1.4-n*.12)),e.uniforms.uLit.value=Z.day(t,n)}),this.dragging||(this.spin+=this.spinVel*n,this.spinVel*=.94**(n*60),this.tilt+=(.1-this.tilt)*Math.min(1,n*1.2));let f=this.freeze?0:Math.sin(this.time*.35)*.16;this.model.rotation.set(this.tilt,this.spin+f,0);let p=this.explodeUser??Z.explode(t);this.modelMat.uniforms.uExplode.value=p;let m=this.freeze?20:this.time;this.artMats[0].uniforms.uArtT.value=m,this.artMats[1].uniforms.uArtT.value=m,this.artMats[1].uniforms.uZ.value=N.ART*e.SPREAD*p+.14,this.model.visible=t>2.6&&t<6.4,function(e,t,n){let r=Y.length,i=Math.min(Math.max(e,Y[0].t),Y[r-1].t),a=0;for(;a<r-2&&i>Y[a+1].t;)a++;let o=Y[a],s=Y[a+1],c=Y[Math.max(a-1,0)],l=Y[Math.min(a+2,r-1)],u=X(o,t),d=X(s,t),f=X(c,t),p=X(l,t),m=s.t-o.t,h=ar(s.ease,(i-o.t)/m),g=s.ease&&s.ease!==`none`;for(let e=0;e<3;e++)for(let t of[`p`,`l`]){let i=o.hold||a===0?0:(d[t][e]-f[t][e])/(s.t-c.t)*m,_=s.hold||a===r-2?0:(p[t][e]-u[t][e])/(l.t-o.t)*m;g&&(i*=.5,_*=.5),n[t][e]=or(u[t][e],d[t][e],i,_,h)}return n.fov=u.fov+(d.fov-u.fov)*h,n.shift[0]=u.shift[0]+(d.shift[0]-u.shift[0])*h,n.shift[1]=u.shift[1]+(d.shift[1]-u.shift[1])*h,n}(t,s,this.cam);let h=this.cam,g=this.width/this.height,_=g>=1.05?Math.max(0,Math.min(1,(800-this.height)/80)):0,v=1+Math.max(0,Math.min(.3,(1.9-g)/1.5));_>0&&(function(e,t){let n=Math.min(8,Math.max(0,Math.floor(e))),r=Math.min(8,n+1),i=Q(.7,1,e-n);t[0]=$[n][0]+($[r][0]-$[n][0])*i,t[1]=$[n][1]+($[r][1]-$[n][1])*i}(t,this.tmpShift),h.shift[0]+=this.tmpShift[0]*_*v,h.shift[1]+=this.tmpShift[1]*_),this.camera.position.set(h.p[0],h.p[1],h.p[2]),this.look.set(h.l[0],h.l[1],h.l[2]),this.ptrVel.x+=((this.ptrTarget.x-this.ptr.x)*38-this.ptrVel.x*9)*n,this.ptrVel.y+=((this.ptrTarget.y-this.ptr.y)*38-this.ptrVel.y*9)*n,this.ptr.x+=this.ptrVel.x*n,this.ptr.y+=this.ptrVel.y*n,this.camera.lookAt(this.look),this.camera.updateMatrixWorld();let j=Math.min(1.4,this.camera.position.distanceTo(this.look)*.035);if(this.tmp.setFromMatrixColumn(this.camera.matrixWorld,0).multiplyScalar(-this.ptr.x*j),this.tmp2.setFromMatrixColumn(this.camera.matrixWorld,1).multiplyScalar(-this.ptr.y*j*.6),this.camera.position.add(this.tmp).add(this.tmp2),this.portal>0){let e=this.portal*this.portal;this.tmp.subVectors(this.look,this.camera.position).normalize(),this.camera.position.addScaledVector(this.tmp,e*5)}this.camera.position.y+=(1-a)*1.6*(t<1),this.camera.lookAt(this.look),this.camera.fov=h.fov,this.camera.near=t<1.2?1.2:.3,this.camera.updateProjectionMatrix(),this.camera.projectionMatrix.elements[8]=-h.shift[0],this.camera.projectionMatrix.elements[9]+=-h.shift[1],this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(),this.camera.updateMatrixWorld(),this.measureSample(t);let b=this.ptrActive<.5;this.tmp.set(b?.3:this.ptrTarget.x,b?.16:this.ptrTarget.y,.5).unproject(this.camera).sub(this.camera.position).normalize(),this.ray.set(this.camera.position,this.tmp);let x=1/0,S=this.tmp2;if(c>.9&&this.tmp.z<-.05&&this.camera.position.z>1.6){let e=(1-this.camera.position.z)/this.tmp.z;e>0&&e<x&&(x=e)}if(this.tmp.y<-.02){let e=(.4-this.camera.position.y)/this.tmp.y;e>0&&e<x&&(x=e)}(!Number.isFinite(x)||x>500)&&(x=26),S.copy(this.camera.position).addScaledVector(this.tmp,x-.8),this.lampGoal.copy(S);let C=o.uPtr.value,w=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},T=1-w(6.4,6.6,t)+w(7.8,8,t),E=(b?t<1.7?.8:.3:.95)*T;this.freeze&&b?(this.lampPos.copy(this.lampGoal),C.w=E):(this.lampPos.lerp(this.lampGoal,1-.004**n),C.w+=(E-C.w)*Math.min(1,n*3)),C.set(this.lampPos.x,this.lampPos.y,this.lampPos.z,C.w);let D=this.finalMat.uniforms;D.uTime.value=this.time,D.uCam.value.set(this.camera.near,this.camera.far,.5/Math.tan(h.fov*Math.PI/360),this.camera.aspect),D.uAo.value=!this.phone&&this.quality>=3?.6:0,D.uReveal.value=.02+.98*a,D.uChroma.value=this.quality>=2?Math.min(1,Z.chroma(t)*.7+Math.min(r,2)*.3):0;let O=D.uScrim.value;if(s>.5)O.set(0,0,(t>8.1?.55:.8)*(.25+.75*lr(t)),0);else{if(function(e,t){let n=Math.min(8,Math.max(0,Math.floor(e))),r=lr(e);for(let e=0;e<4;e++)t[e]=cr[n][e]*r}(t,this.scrimV),_>0){{let e=this.scrimS,n=Math.min(8,Math.max(0,Math.floor(t))),r=lr(t);for(let t=0;t<4;t++)e[t]=ur[n][t]*r}for(let e=0;e<4;e++)this.scrimV[e]+=(this.scrimS[e]-this.scrimV[e])*_}O.set(this.scrimV[0],this.scrimV[1],this.scrimV[2],this.scrimV[3])}let k=o.uWarm.value;D.uShade.value.copy(o.uNight.value).multiplyScalar(.55-.1*k),D.uDoor.value=this.portal,D.uFlat.value=this.push*this.push,this.rawMs=i*1e3,this.portal>0&&this.room.update(n,this.portal,this.push,this.width/this.height)}render(){if(!this.ready||this.lost)return;let e=this.renderer,t=this.portal,n=this.finalMat.uniforms;if(t>.001){let r=this.site,i=this.stage,a=this.room.eye;if(r){let e=this.push*this.push,t=this.hop>0&&i.held>=0,n=t?1+.8*(1-this.hop):a[2];i.draw(r.index,r.frame,t?[r.lean[0]*this.hop,r.lean[1]*this.hop,n]:[a[0]*(1-e)+r.lean[0]*e,a[1]*(1-e)+r.lean[1]*e,n],this.rawMs)}let o=i.held>=0?this.hop:0;if(t>.999&&this.push>.9995&&(o>0||r&&i.live===r.index)){let e=r?this.room.stillOf(r.index):null,t=e?.image;i.present(o,this.grow,.35*o,e,[t?.naturalWidth||1,t?.naturalHeight||1]);return}this.room.setLive(i.live===this.room.index?i.texture:null,i.size[0],i.size[1],this.rawMs/1e3),e.setRenderTarget(this.rtRoom),e.setClearColor(this.roomClear,1),e.clear(),e.render(this.room.scene,this.room.camera),e.setClearColor(0,1),n.tRoom.value=this.rtRoom.texture}else n.tRoom.value=null;if(t<.999){if(e.setRenderTarget(this.rtScene),e.clear(),e.render(this.scene,this.camera),this.quality>=1){let e=this.quality>=2&&!this.phone;this.pass(this.brightMat,this.rtA,e=>{e.tScene.value=this.rtScene.texture,e.uTexel.value.set(1/this.rtScene.width,1/this.rtScene.height)}),this.pass(this.blurMat,this.rtB,e=>{e.tMap.value=this.rtA.texture,e.uDir.value.set(1/this.rtA.width,0)}),this.pass(this.blurMat,this.rtA,e=>{e.tMap.value=this.rtB.texture,e.uDir.value.set(0,1/this.rtA.height)}),e&&(this.pass(this.blurMat,this.rtC,e=>{e.tMap.value=this.rtA.texture,e.uDir.value.set(1.5/this.rtC.width,0)}),this.pass(this.blurMat,this.rtD,e=>{e.tMap.value=this.rtC.texture,e.uDir.value.set(0,1.5/this.rtC.height)}),this.pass(this.blurMat,this.rtC,e=>{e.tMap.value=this.rtD.texture,e.uDir.value.set(2.5/this.rtC.width,0)}),this.pass(this.blurMat,this.rtD,e=>{e.tMap.value=this.rtC.texture,e.uDir.value.set(0,2.5/this.rtC.height)})),n.tBloomA.value=this.rtA.texture,n.tBloomB.value=e?this.rtD.texture:this.rtA.texture,n.uBloom.value=e?.9:.6}else n.tBloomA.value=null,n.tBloomB.value=null,n.uBloom.value=0;n.tScene.value=this.rtScene.texture,n.tDepth.value=this.rtScene.depthTexture??null}else n.tScene.value=null,n.tDepth.value=null,n.tBloomA.value=null,n.tBloomB.value=null;this.quad.material=this.finalMat,e.setRenderTarget(null),e.render(this.quadScene,this.quadCam)}measureSample(t){let n=t>3.6&&t<5.84,r=n?this.model.children[0].children[0]:this.hinge;n?this.model.updateMatrixWorld():this.hinge.updateMatrixWorld();let i=(e,t,n)=>(this.tmp.set(e,t,n).applyMatrix4(r.matrixWorld).project(this.camera),this.tmp.z>1?null:[this.tmp.x*.5+.5,this.tmp.y*.5+.5]),a=i(-12,7.5,0),o=i(12,7.5,0),s=a?Math.max(0,Math.min(1,a[0])):0,c=o?Math.max(0,Math.min(1,o[0])):1,l=!a&&!o;this.sampleShare=l?0:Math.abs(c-s)*(n?1.6:1);let[u,d,f,p]=I.sample,m=n?N.NAV*e.SPREAD*(this.explodeUser??Z.explode(t)):0,h=i((u-6)*2,(f+p)/2,m+.5),g=i((d-6)*2,(f+p)/2,m+.5),_=h&&g&&h[0]>0&&g[0]<1&&h[1]>0&&h[1]<.93&&g[0]>h[0];this.chipPx=_?(g[0]-h[0])*this.width:0,(t>3.05&&t<3.6||!n&&this.camera.position.z<.5)&&(this.sampleShare=0)}warmRoom(){this.ready&&!this.lost&&(this.renderer.compile(this.room.scene,this.room.camera),this.renderer.initRenderTarget(this.rtRoom),this.warmDraw(this.room.scene,this.room.camera,this.rtA))}pass(e,t,n){n(e.uniforms),this.quad.material=e,this.renderer.setRenderTarget(t),this.renderer.render(this.quadScene,this.quadCam)}dispose(){this.disposeTargets(),this.disposables.forEach(e=>e.dispose()),this.room?.dispose(),this.stage?.dispose(),this.renderer.dispose()}};k(r,`SPREAD`,1.7);export{r as World};