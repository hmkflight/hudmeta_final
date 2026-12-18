import{C as e,D as t,E as n,O as r,S as i,T as a,_ as o,a as s,b as c,c as l,d as u,f as d,g as f,h as p,i as m,l as h,m as g,n as _,o as v,p as y,r as b,s as x,t as S,u as C,v as w,w as T,x as E,y as D}from"./three-DdEbm-Zm.js";var O=`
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
const vec3 SLOT = vec3(10.2, 8., -55.4);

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
`,k=`
${O}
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
  vData = aData;
  vGrow = e;
  vClad = uFront.z > .5 ? smoothstep(-.5, .5, (uFront.x - ic.x) / uFront.y) : uClad;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,A=`
${O}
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
  // unlit kinds: chalk stakes (4), the flag (5)
  if (kind > 3.5 && kind < 5.5 && !gridLayer) {
    vec3 c = kind < 4.5 ? uChalk * (.55 + .3 * rnd) : uStake;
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
    col = tex * mix(lit, 1.03, self);
    col *= mix(.6, 1., front);                         // sides sit back
    col *= mix(.8, 1., gy);
    col += fres * skyColor(reflect(-V, N)) * .12;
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
    L *= mix(.5, 1., gy);
#ifndef GROW_Y
    float crev = smoothstep(0., .55, (vLocal.z + .5) * vSize.z);
    L *= mix(.45, 1., max(crev, step(.5, an.z)));
#endif
    // fine board-marked grit, stretched along the long axis of each face
    vec3 gp = vWorld * vec3(3., 14., 3.) + vWorld.zxy * vec3(11., 2., 9.);
    float grit = vnoise(gp.xy + gp.z) * .35 + vnoise(vWorld.xy * 47. + vWorld.zx * 31.) * .65;
    L *= .9 + .2 * grit;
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
  vec3 outc = fill > .5 ? solid : mix(ghost > .5 ? draft : wire, wire, line * drawn);
  gl_FragColor = vec4(applyFog(outc, vWorld), fill > .5 ? emit : 0.);
}
`,ee=`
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
`,te=`
${O}
uniform float uArtT;
varying vec2 vUv;
varying vec3 vWorld;
varying float vPx;
float edge(float d){ return clamp(.5 - d / max(fwidth(d), 1e-5), 0., 1.); }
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
  vec2 c = vec2(.6 * AS, .44);
  float r = length(p - c);
  float ang = atan(p.y - c.y, p.x - c.x);
  vec3 col = uLine;
  // rays turning in the sky
  float rays = step(.5, fract(ang * 9. / 6.28318 + t * .012));
  col = mix(col, mix(uLine, uChalk, .13), rays * edge(.52 - r));
  float br = .008 * sin(t * .5);
  col = mix(col, mix(uLine, uChalk, .16), edge(r - (.52 + br)));
  col = mix(col, uChalk, edge(r - (.44 + br * .8)));
  col = mix(col, uLine, edge(r - (.38 + br * .6)));
  col = mix(col, uStake, edge(r - (.31 - br * .5)));
  col = mix(col, uLampC, edge(r - (.225 - br)));
  // two hills
  float h2 = .27 + .05 * sin(p.x * 2.1 + 4. + t * .03) + .02 * sin(p.x * 6.3);
  col = mix(col, mix(uNight, uLine, .35), edge(p.y - h2));
  float h1 = .2 + .06 * sin(p.x * 2.9 + 1.) + .03 * sin(p.x * 7.6 + t * .05);
  col = mix(col, uNight, edge(p.y - h1));
  // a row of small lit windows on the near hill: somebody is open
  vec2 w = vec2(fract(p.x * 9.) - .5, p.y - (h1 - .06));
  float win = edge(max(abs(w.x) - .12, abs(w.y) - .012)) * step(.62, hash11(floor(p.x * 9.) + 3.));
  col = mix(col, uLampC, win);
  col *= .96 + .08 * hash21(floor(gl_FragCoord.xy * .75));
  float emit = .1;
#ifndef MODEL
  col = mix(col, uLampC * 1.2, smoothstep(.05, 0., ir) * step(.001, uOpen));
#endif
  gl_FragColor = vec4(applyFog(col * mix(.9, 1.03, uSelf), vWorld), emit);
}
`,ne=`
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,re=`
${O}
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

  // the visitor's lamp
  vec3 Pp = uPtr.xyz - P;
  float ptr = uPtr.w * exp(-dot(Pp, Pp) * .009);
  L += ptr * .5 * (.92 + .16 * n2) + warmL * .5;

  // the low sun, and the shadow the building throws across its plot
  float shade = boxShadow(P + vec3(0., .02, 0.), sunVec());
  float sunL = uWarm * (1. - shade);
  L += sunL * (.12 + .05 * n2);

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
`,ie=`
${O}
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
`,ae=`
${O}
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
  float show = group < 2.5 ? smoothstep(0., .03, uDrawOn * 1.5 - vInfo.x * .5 - vAlong * .12) : uDistrict;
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
`,oe=`
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,se=`
${O}
uniform sampler2D uMap;
uniform float uShow;
uniform vec3 uTint;
uniform float uBright;
varying vec2 vUv;
varying vec3 vWorld;
void main(){
  float m = texture2D(uMap, vUv).r;
  // road paint: worn in broad patches and finely pitted, so it stays sharp up close
  float wear = .82 + .18 * smoothstep(.2, .7, fbm(vWorld.xz * 1.3));
  float pit = step(.1, vnoise(vWorld.xz * 34.));
  float a = smoothstep(.35, .65, m) * uShow * wear * mix(.6, 1., pit);
  if (a < .01) discard;
  vec3 Pp = uPtr.xyz - vWorld;
  float ptr = uPtr.w * exp(-dot(Pp, Pp) * .03);
  vec3 col = uTint * (uBright + .16 * uWarm + .6 * ptr);
  col += uTint * lampColor() * lampAt(vWorld, vec3(0., 1., 0.)) * .5;
  gl_FragColor = vec4(applyFog(col, vWorld), a * .95);
}
`,ce=`
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}
`,le=`
${O}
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
`,ue=`
attribute float aT;
varying float vT;
varying vec3 vWorld;
void main(){
  vT = aT;
  vec4 wp = modelMatrix * vec4(position, 1.);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,de=`
${O}
varying float vT;
varying vec3 vWorld;
void main(){
  float n = fbm(vec2(vWorld.x * .35 + uTime * .05, vWorld.y * .5 - uTime * .03) + vWorld.z * .2);
  float a = (1. - vT) * (1. - vT) * (.35 + .65 * n) * uLive * uRaise * uOpen * .1;
  float dist = length(cameraPosition - vWorld);
  a *= exp(-dist * uFog * 1.2) * smoothstep(1., 6., dist);
  gl_FragColor = vec4(lampColor() * a, a * .5);
}
`,et=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`,tt=`
precision highp float;
uniform sampler2D tScene;
uniform vec2 uTexel;
varying vec2 vUv;
vec3 tap(vec2 o){ vec4 c = texture2D(tScene, vUv + o * uTexel); return c.rgb * c.a; }
void main(){
  vec3 c = tap(vec2(-1., -1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1., 1.));
  gl_FragColor = vec4(c * .25, 1.);
}
`,nt=`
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
`,rt=`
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
    if (uAo > .01) col *= mix(1., contact(), uAo * (1. - .75 * smoothstep(.3, .75, dot(col, vec3(.333)))));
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
  col *= 1. - r2 * .55;
  col *= uReveal;
  float gr = hash(vUv * uRes + fract(uTime) * 311.7) - .5;
  col += gr * uGrain * (.6 + .4 * (1. - dot(col, vec3(.333))));
  gl_FragColor = vec4(col, 1.);
}
`,j={STRUCT:0,PANEL:1,PAGE:2,EMIT:3,CHALK:4,FLAG:5,SHEET:6,BOARD:7},M={BOARD:0,GRID:1,FOOT:2,ROWS:3,ART:4,HEAD:5,NAV:6},N={foot:[0,.95],rows:[.95,5.3],hero:[5.3,13.5],nav:[13.5,15]},P=[5.5,11.5,5.8,13],F={logo:[.3,2.75,13.98,14.52],sample:[3.05,5.15,13.98,14.52],link1:[6.2,6.95,14.12,14.4],link2:[7.15,7.9,14.12,14.4],link3:[8.1,8.85,14.12,14.4],link4:[9.05,9.8,14.12,14.4],cta:[10.25,11.7,13.9,14.6],kicker:[.3,3.4,12.55,12.95],h1a:[.3,3.55,10.75,12.35],h1b:[.3,4.75,9.1,10.7],h1c:[.3,5,7.45,9.05],para:[.3,4.4,6.45,7.2],btn:[.3,2.3,5.55,6.2],caption:[5.5,9,5.38,5.72],tile:[.3,3.5,1.3,5],colHead:[3.9,6.85,4.05,5],colPara:[3.9,6.85,2.45,3.85],colLink:[3.9,5.45,1.5,2],tall:[7.25,9.45,1.3,5],row1:[9.85,11.7,3.9,5],row2:[9.85,11.7,2.6,3.7],row3:[9.85,11.7,1.3,2.4],fWord:[.3,2.6,.26,.7],fLinks:[8.2,11.7,.32,.64]},I=j,L=M,R=F,z=[[[0,5.5,0,15],-.3,I.BOARD,L.BOARD],[[11.5,12,0,15],-.3,I.BOARD,L.BOARD],[[5.5,11.5,13,15],-.3,I.BOARD,L.BOARD],[[5.5,11.5,0,5.8],-.3,I.BOARD,L.BOARD],[[0,12,N.nav[0],N.nav[1]],.2,I.PAGE,L.NAV],[[0,5.22,N.hero[0],N.hero[1]],.2,I.PAGE,L.HEAD],[[0,12,N.rows[0],N.rows[1]],.2,I.PAGE,L.ROWS],[[0,12,N.foot[0],N.foot[1]],.26,I.PAGE,L.FOOT],[[5.22,5.5,5.3,13.5],.62,I.PAGE,L.ART],[[11.5,12,5.3,13.5],.62,I.PAGE,L.ART],[[5.5,11.5,13,13.5],.62,I.PAGE,L.ART],[[5.5,11.5,5.3,5.8],.62,I.PAGE,L.ART],[R.sample,.56,I.PAGE,L.NAV],[R.logo,.42,I.PAGE,L.NAV],[R.link1,.3,I.PAGE,L.NAV],[R.link2,.3,I.PAGE,L.NAV],[R.link3,.3,I.PAGE,L.NAV],[R.link4,.3,I.PAGE,L.NAV],[R.cta,.7,I.PAGE,L.NAV],[R.kicker,.3,I.PAGE,L.HEAD],[R.h1a,.62,I.PAGE,L.HEAD],[R.h1b,.62,I.PAGE,L.HEAD],[R.h1c,.62,I.PAGE,L.HEAD],[R.para,.32,I.PAGE,L.HEAD],[R.btn,.66,I.PAGE,L.HEAD],[R.tile,.8,I.PAGE,L.ROWS],[R.colHead,.4,I.PAGE,L.ROWS],[R.colPara,.3,I.PAGE,L.ROWS],[R.colLink,.44,I.PAGE,L.ROWS],[R.tall,.95,I.PAGE,L.ROWS],[R.row1,.52,I.PAGE,L.ROWS],[R.row2,.42,I.PAGE,L.ROWS],[R.row3,.34,I.PAGE,L.ROWS],[R.fWord,.42,I.PAGE,L.FOOT],[R.fLinks,.38,I.PAGE,L.FOOT]],it=7;function B(){return((it=it*16807%0x7fffffff)-1)/0x7ffffffe}var at=([[e,t,n,r],i,a,o])=>{let s=(e-6)*2,c=(t-6)*2,l=(s+c)/2,u=(n+r)/2;return{x:s,y:n,z:i<0?i:0,w:c-s,h:r-n,d:Math.abs(i),kind:a,order:Math.min(1,(l+12)/24*.55+(1-u/15)*.4+B()*.05),rand:B(),layer:o}};function ot(){return z.map(at)}function st(){let e=[at([[5.5,11.5,5.8,13],-.3,I.BOARD,L.BOARD])];for(let t=0;t<12;t++)e.push({x:(t-6)*2+.16,y:0,z:0,w:1.68,h:15,d:.05,kind:I.CHALK,order:t/12,rand:.4,layer:L.GRID});return e}function ct(){return z.filter(e=>e[2]===I.PAGE).map(e=>e[0])}function lt(){let e=[];((t,n,r,i,a,o)=>{e.push({a:[t,n],b:[r,n],order:a,group:o}),e.push({a:[r,n],b:[r,i],order:.05,group:o}),e.push({a:[r,i],b:[t,i],order:.1,group:o}),e.push({a:[t,i],b:[t,n],order:.15,group:o})})(-17,6,17,-21,0,0),e.push({a:[-12,-64],b:[-12,46],order:.2,group:1}),e.push({a:[12,-64],b:[12,46],order:.25,group:1}),e.push({a:[-80,0],b:[80,0],order:.3,group:1}),e.push({a:[-80,-15],b:[80,-15],order:.35,group:1}),e.push({a:[-12,2.2],b:[12,2.2],order:.5,group:2});for(let t=0;t<=12;t++){let n=-12+t*2,r=t%6==0;e.push({a:[n,2.2-(r?.7:.35)],b:[n,2.2+(r?.7:.35)],order:.5+t*.03,group:2})}e.push({a:[-14.2,0],b:[-14.2,-15],order:.6,group:2});for(let t=0;t<=5;t++)e.push({a:[-14.6,-t*3],b:[-13.8,-t*3],order:.62+t*.03,group:2});return e}var V={x0:30,x1:62,z0:-10,z1:14};function ut(e){let t=[],n=(e,n,r,i)=>{t.push({a:[e,n],b:[r,n],order:0,group:3}),t.push({a:[r,n],b:[r,i],order:0,group:3}),t.push({a:[r,i],b:[e,i],order:0,group:3}),t.push({a:[e,i],b:[e,n],order:0,group:3})},r=(e,t,n,r)=>t>-22&&e<22&&r>-66&&n<12,i=V;n(i.x0,i.z0,i.x1,i.z1);let a=0;for(let o of[-150,-112,-74,-36,24,62,100,138]){let s=-230+B()*20;for(;s<230&&a<e;){let e=24+B()*22,c=22+B()*9,l=s,u=s+e,d=o,f=o+c;if(s+=e+6+(B()<.18?16:0),!r(l,u,d,f)&&!(u>i.x0-4&&l<i.x1+4&&f>i.z0-4&&d<i.z1+4)){if(n(l,d,u,f),B()<.55){let n=l+3,r=e-6;t.push({a:[n,f-3],b:[n+r,f-3],order:0,group:3});let i=n+r*(.35+B()*.3);t.push({a:[i,d+3],b:[i,f-3-2],order:0,group:3}),B()<.6&&t.push({a:[n,d+c*.45],b:[i,d+c*.45],order:0,group:3})}a++}}}return t}var H=`"Archivo", sans-serif`;function dt(e,t){let n=Math.round(t*15/24),r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`),a=t/24,o=e=>e/12*t,s=e=>n-e/15*n,c=([e,t,n,r])=>({x:o(e),y:s(r),w:o(t)-o(e),h:s(n)-s(r)}),l=(e,t)=>{let n=c(e);i.fillStyle=t,i.fillRect(n.x,n.y,n.w,n.h)},u=(e,t,n=`normal`)=>{i.font=`${e} ${n} ${Math.round(t*a)}px ${H}`},d=(e,t,n)=>{let r=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),i=r(e),a=r(t);return`rgb(${i.map((e,t)=>Math.round(e+(a[t]-e)*n)).join(`,`)})`},f=(e,t,n,r,o,s={})=>{let l=c(t),d=r;u(n,d,s.stretch),i.letterSpacing=`${(s.track??0)*d*a}px`;let f=i.measureText(e).width;f>l.w&&(d*=l.w/f,u(n,d,s.stretch),i.letterSpacing=`${(s.track??0)*d*a}px`),i.fillStyle=o,i.textAlign=s.align??`left`,i.textBaseline=`alphabetic`;let p=s.align===`center`?l.x+l.w/2:s.align===`right`?l.x+l.w:l.x;i.fillText(e,p,l.y+l.h*(s.base??.8)),i.letterSpacing=`0px`},p=e.chalk,m=e.night,h=d(e.chalk,e.night,.07);i.fillStyle=p,i.fillRect(0,0,t,n),l([0,12,N.nav[0],N.nav[0]+.035],d(e.chalk,e.night,.2)),f(`Pindle & Wren`,F.logo,800,.5,m,{stretch:`expanded`,track:-.02}),l(F.sample,e.stake),f(`SAMPLE SITE`,[F.sample[0]+.14,F.sample[1]-.14,F.sample[2],F.sample[3]],800,.3,m,{align:`center`,track:.06,base:.69}),[`Shop`,`Story`,`Visit`,`Notes`].forEach((e,t)=>f(e,[F.link1,F.link2,F.link3,F.link4][t],500,.25,m,{align:`center`,base:.82})),l(F.cta,e.stake),f(`Open today`,[F.cta[0]+.12,F.cta[1]-.12,F.cta[2],F.cta[3]],700,.26,p,{align:`center`,base:.64});let g=c(F.kicker);i.fillStyle=e.line,i.fillRect(g.x,g.y+g.h*.32,.22*a,.22*a),f(`A GOOD PLACE, OPEN DAILY`,[F.kicker[0]+.2,F.kicker[1],F.kicker[2],F.kicker[3]],600,.21,e.line,{track:.12,base:.72}),f(`Made`,F.h1a,900,1.72,m,{stretch:`expanded`,track:-.035,base:.93}),f(`slowly,`,F.h1b,900,1.72,m,{stretch:`expanded`,track:-.035,base:.93}),f(`nearby.`,F.h1c,900,1.72,e.stake,{stretch:`expanded`,track:-.035,base:.93});let _=F.para;f(`Good things, made with care,`,[_[0],_[1],(_[2]+_[3])/2,_[3]],400,.27,d(e.night,e.chalk,.22),{base:.78}),f(`a short walk from your door.`,[_[0],_[1],_[2],(_[2]+_[3])/2],400,.27,d(e.night,e.chalk,.22),{base:.78}),l(F.btn,m),f(`See what’s on`,[F.btn[0]+.14,F.btn[1]-.14,F.btn[2],F.btn[3]],700,.25,p,{align:`center`,base:.64}),f(`Find us`,[F.btn[1]+.25,F.btn[1]+1.1,F.btn[2],F.btn[3]],600,.25,m,{base:.64});{let e=c([F.btn[1]+.25,F.btn[1]+.86,F.btn[2]+.12,F.btn[2]+.15]);i.fillStyle=m,i.fillRect(e.x,e.y,e.w,Math.max(2,e.h))}{let t=c(P);i.save(),i.beginPath(),i.rect(t.x,t.y,t.w,t.h),i.clip(),i.fillStyle=e.line,i.fillRect(t.x,t.y,t.w,t.h);let n=t.x+t.w*.6,r=t.y+t.h*.56,a=t.h,o=[[.52,d(e.line,e.chalk,.16)],[.44,e.chalk],[.38,e.line],[.31,e.stake],[.225,e.lamp]];for(let[e,t]of o)i.fillStyle=t,i.beginPath(),i.arc(n,r,a*e,0,Math.PI*2),i.fill();i.fillStyle=m,i.beginPath(),i.moveTo(t.x,t.y+t.h);for(let e=0;e<=40;e++){let n=t.x+t.w*e/40;i.lineTo(n,t.y+t.h*(.8-.06*Math.sin(e*.23+1)-.03*Math.sin(e*.61)))}i.lineTo(t.x+t.w,t.y+t.h),i.fill(),i.restore()}f(`No. 01 / Morning`,F.caption,500,.2,d(e.night,e.chalk,.3),{track:.06,base:.74}),f(`01 / 04`,[10.2,11.5,F.caption[2],F.caption[3]],500,.2,d(e.night,e.chalk,.3),{align:`right`,track:.06,base:.74}),l([0,12,N.rows[0],N.rows[1]],h);{let t=c(F.tile);i.save(),i.beginPath(),i.rect(t.x,t.y,t.w,t.h),i.clip(),i.fillStyle=e.lamp,i.fillRect(t.x,t.y,t.w,t.h),i.fillStyle=e.line,i.beginPath(),i.arc(t.x,t.y+t.h,t.h*.86,0,Math.PI*2),i.fill(),i.fillStyle=e.stake,i.beginPath(),i.arc(t.x+t.w,t.y,t.h*.5,0,Math.PI*2),i.fill(),i.fillStyle=m;for(let e=0;e<7;e++)i.fillRect(t.x+t.w*.56+e*t.w*.062,t.y+t.h*.56,t.w*.028,t.h*.44);i.fillStyle=p,i.beginPath(),i.arc(t.x+t.w*.3,t.y+t.h*.66,t.h*.11,0,Math.PI*2),i.fill(),i.restore()}let v=F.colHead;f(`Three things,`,[v[0],v[1],(v[2]+v[3])/2,v[3]],800,.4,m,{stretch:`expanded`,track:-.02,base:.8}),f(`done properly.`,[v[0],v[1],v[2],(v[2]+v[3])/2],800,.4,m,{stretch:`expanded`,track:-.02,base:.8});let y=F.colPara,b=(y[3]-y[2])/3;[`One room. One counter.`,`One long table by the window.`,`Come as you are.`].forEach((t,n)=>f(t,[y[0],y[1],y[3]-b*(n+1),y[3]-b*n],400,.25,d(e.night,e.chalk,.25),{base:.74})),f(`More about us`,F.colLink,700,.25,e.line,{base:.66});{let t=c([F.colLink[0],F.colLink[0]+.98,F.colLink[2]+.06,F.colLink[2]+.09]);i.fillStyle=e.line,i.fillRect(t.x,t.y,t.w,Math.max(2,t.h))}l(F.tall,e.stake),f(`7`,[F.tall[0]+.14,F.tall[1]-.1,F.tall[2]+1,F.tall[3]-.1],900,2.5,p,{stretch:`expanded`,base:.9}),f(`days a week`,[F.tall[0]+.14,F.tall[1]-.1,F.tall[2]+.25,F.tall[2]+.75],600,.26,p,{base:.7});let x=[[F.row1,e.lamp,m,`Mon to Fri`,`7 to 6`],[F.row2,p,m,`Saturday`,`8 to 4`],[F.row3,m,p,`Sunday`,`8 to 2`]];for(let[e,t,n,r,i]of x)l(e,t),f(r.toUpperCase(),[e[0]+.12,e[1]-.1,(e[2]+e[3])/2,e[3]-.1],600,.17,n,{track:.1,base:.7}),f(i,[e[0]+.12,e[1]-.1,e[2]+.1,(e[2]+e[3])/2+.08],800,.42,n,{stretch:`expanded`,track:-.02,base:.76});return l([0,12,N.foot[0],N.foot[1]],m),f(`Pindle & Wren`,F.fWord,800,.4,p,{stretch:`expanded`,track:-.02,base:.78}),f(`Sample site      Visit      Hours      Hello`,F.fLinks,500,.2,d(e.chalk,e.night,.25),{align:`right`,base:.72}),r}function en(e){let t=Math.round(e*15/24),n=document.createElement(`canvas`);n.width=e,n.height=t;let r=n.getContext(`2d`),i=e/24,a=t=>t/12*e,o=e=>t-e/15*t;r.fillStyle=`#000`,r.fillRect(0,0,e,t),r.globalCompositeOperation=`lighter`,r.strokeStyle=`#ff0000`,r.fillStyle=`#ff0000`,r.lineWidth=Math.max(1.5,i*.022),r.globalAlpha=.3;for(let e=0;e<=12;e++)r.beginPath(),r.moveTo(a(e),0),r.lineTo(a(e),t),r.stroke();r.globalAlpha=1,r.lineWidth=Math.max(2,i*.035);for(let[e,t,n,i]of[...ct(),P])r.strokeRect(a(e),o(i),a(t)-a(e),o(n)-o(i));return r.beginPath(),r.moveTo(a(P[0]),o(P[2])),r.lineTo(a(P[1]),o(P[3])),r.moveTo(a(P[0]),o(P[3])),r.lineTo(a(P[1]),o(P[2])),r.stroke(),r.font=`600 ${Math.round(.22*i)}px ${H}`,r.textBaseline=`alphabetic`,r.fillText(`PINDLE & WREN / LAYOUT / 12 COLUMNS`,a(5.6),o(13.15)),r.fillStyle=`#00ff00`,r.textAlign=`center`,r.font=`800 expanded ${Math.round(1.7*i)}px ${H}`,r.fillText(`Pindle & Wren`,e/2,t*.5),r.font=`500 ${Math.round(.42*i)}px ${H}`,r.letterSpacing=`${.06*i}px`,r.fillText(`SAMPLE SITE. BUILT BY HUDMETA.`,e/2,t*.62),r.fillRect(e*.3,t*.69,e*.4,Math.max(2,i*.03)),r.font=`500 ${Math.round(.3*i)}px ${H}`,r.fillText(`NOT A CLIENT. ONE PAGE, SEVEN LAYERS.`,e/2,t*.76),n}var U=[{name:`Kiln`,key:[.78,.33,.22]},{name:`Tideline`,key:[.17,.74,.7]},{name:`Signal`,key:[1,.9,0]},{name:`Atrium`,key:[.9,.88,.83]},{name:`Orchard`,key:[.94,.28,.24]},{name:`Brass`,key:[.79,.64,.3]}],W=11.5,tn=3,G=3.55,K=e=>(e-2.5)*W,nn=`
varying vec2 vP;
void main(){
  vP = position.xy / ${tn.toFixed(1)};
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.);
}
`,rn=`
precision highp float;
uniform vec3 uPanel;
uniform vec3 uNight;
uniform vec3 uChalk;
uniform float uT;
uniform float uFocus;
varying vec2 vP;
vec3 cam;
float fill(float d){ return clamp(.5 - d / max(fwidth(d), 1e-5), 0., 1.); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
// where the view ray through this fragment lands on a plane D panel-units behind the glass
vec2 L(float D){ return vP + (vP - cam.xy) * (D / cam.z); }
`,an=[`
  vec3 CHAR = vec3(.16, .105, .085), CLAY = vec3(.78, .33, .22), CREAM = vec3(.95, .89, .8), OCHRE = vec3(.89, .63, .22);
  vec2 q = L(2.4);
  float pulse = .5 + .5 * sin(uT * .7);
  vec3 col = mix(CHAR, CLAY * .45, smoothstep(-1., 1., q.y));
  float disc = length(q - vec2(0., -.12)) - (.3 + .03 * pulse);
  col = mix(col, mix(OCHRE, CREAM, .2 + .5 * pulse), fill(disc));
  col += OCHRE * .35 * exp(-max(disc, 0.) * 5.) * (.6 + .4 * pulse);
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    vec2 a = L(1.9 - fk * .42);
    a.x += sin(a.y * 7. + uT * 1.3 + fk) * .006 * (4. - fk);
    float w = .2 + fk * .095;
    float top = -.08 + fk * .13;
    float d = a.y > top ? length(a - vec2(0., top)) - w : abs(a.x) - w;
    d = max(d, (-.62 - fk * .075) - a.y);
    vec3 tone = k == 0 ? CLAY * .5 : k == 1 ? CLAY * .8 : k == 2 ? OCHRE * .9 : k == 3 ? CLAY : CREAM;
    tone *= 1. - .3 * exp(-max(d, 0.) * 9.);
    col = mix(col, tone, fill(-d));
  }`,`
  vec3 DEEP = vec3(.05, .15, .27), SEA = vec3(.1, .42, .6), TEAL = vec3(.17, .74, .7), FOAM = vec3(.93, .97, .95), CORAL = vec3(1., .47, .34);
  vec2 s = L(2.6);
  vec3 col = mix(FOAM, mix(FOAM, TEAL, .38), smoothstep(-.2, 1., s.y));
  col = mix(col, CORAL, fill(length(s - vec2(.2, .16)) - .27));
  for (int k = 0; k < 7; k++) {
    float fk = float(k);
    vec2 a = L(2.2 - fk * .33);
    float dirn = mod(fk, 2.) < .5 ? 1. : -1.;
    float e = -fk * .15 + .04 * sin(a.x * (4. + fk * .7) + uT * (.45 + .1 * fk) * dirn + fk * 1.7) + .018 * sin(a.x * 11. - uT * .8 * dirn + fk);
    vec3 tone = mix(TEAL, DEEP, fk / 6.);
    if (k == 1) tone = SEA;
    if (k == 3) tone = mix(SEA, DEEP, .45);
    float d = a.y - e;
    col = mix(col, tone, fill(d));
    col = mix(col, FOAM, fill(abs(d + .009) - .006) * (.9 - fk * .08));
  }`,`
  vec3 Y = vec3(1., .9, 0.), K = vec3(.07), W = vec3(1.), R = vec3(1., .23, .19);
  float st = floor(uT * 1.4), fr = fract(uT * 1.4);
  float sn = st + smoothstep(0., .16, fr);
  vec3 col = Y;
  vec2 a = L(1.6);
  col = mix(col, R, fill(max(abs(a.x + .55) - .4, abs(a.y - .72) - .34)));
  vec2 b = L(.9);
  float stripes = step(.5, fract((b.x + b.y) * 3.2 - sn * .25));
  col = mix(col, mix(Y, K, stripes), fill(b.y + .42));
  col = mix(col, K, fill(abs(b.y + .42) - .012));
  vec2 c = L(.4) - vec2(.08, .2);
  col = mix(col, K, fill(length(c) - .5));
  float ang = sn * .785398;
  vec2 rc = vec2(c.x * cos(ang) + c.y * sin(ang), -c.x * sin(ang) + c.y * cos(ang));
  col = mix(col, W, fill(max(abs(rc.x) - .4, abs(rc.y) - .075)));
  float ma = -sn * 1.5708;
  col = mix(col, R, fill(length(c - .5 * vec2(cos(ma), sin(ma))) - .075));`,`
  vec3 STONE = vec3(.9, .88, .83), WHITE = vec3(.98, .98, .96), SAGE = vec3(.55, .65, .53), INK = vec3(.17, .19, .17), SHADE = vec3(.72, .7, .65);
  float sweep = sin(uT * .16);
  float sl = .55 + .5 * sweep;
  vec2 w = L(2.4);
  float hz = -.3;
  vec3 col = w.y > hz ? WHITE : STONE;
  col = mix(col, SAGE, fill(max(abs(w.x - .12) - .16, max(hz - w.y, w.y - .34))));
  if (w.y > hz) col = mix(col * .9, col, fill(abs((w.x - .1) - w.y * sl + .3 * sweep) - .32));
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    vec2 a = L(1.7 - fk * .62);
    float per = .5 + fk * .14, cw = .045 + fk * .018;
    float fy = hz - .1 - fk * .2;
    float cx = (fract(a.x / per + .5) - .5) * per;
    float sx = (fract((a.x + (fy - a.y) * sl * 1.6) / per + .5) - .5) * per;
    col = mix(col, mix(col, SAGE * .55 + SHADE * .3, .55), fill(abs(sx) - cw) * fill(a.y - fy));
    vec3 tone = mix(SHADE, WHITE, .35 + fk * .3);
    tone = mix(tone * .86, tone, step(0., cx * sign(sweep + .001)));
    col = mix(col, tone, fill(abs(cx) - cw) * fill(fy - a.y));
  }
  col = mix(col, INK, fill(abs(w.y - hz) - .004) * .5);`,`
  vec3 LEAF = vec3(.12, .64, .36), TOM = vec3(.94, .28, .24), BUT = vec3(1., .85, .42), SKY = vec3(.49, .78, .95), CREAM = vec3(1., .96, .89);
  vec2 g = L(.5) / .354 + vec2(0., .5);
  vec2 id = floor(g), f = fract(g) - .5;
  float r = hash21(id + 7.), r2 = hash21(id + 31.), r3 = hash21(id + 53.);
  float tt = uT * .55 + r * 5.;
  float x = clamp((fract(tt) - .55) / .45, 0., 1.);
  float e = x <= 0. ? 0. : 1. + 2.70158 * pow(x - 1., 3.) + 1.70158 * pow(x - 1., 2.);
  float ang = (floor(tt) + e) * 1.5708 * (r2 < .5 ? 1. : -1.);
  vec2 q = vec2(f.x * cos(ang) + f.y * sin(ang), -f.x * sin(ang) + f.y * cos(ang));
  vec3 bg = r2 < .33 ? CREAM : r2 < .66 ? BUT : SKY;
  vec3 fg = r < .25 ? TOM : r < .5 ? LEAF : r < .75 ? (r2 >= .66 ? CREAM : SKY) : (r2 >= .33 && r2 < .66 ? TOM : BUT);
  float d = r3 < .25 ? length(f) - (.34 + .05 * sin(e * 3.14159))
          : r3 < .5 ? max(length(q + .5) - .92, max(abs(q.x), abs(q.y)) - .5)
          : r3 < .75 ? max(length(q) - .42, q.y)
          : max(abs(q.x), abs(q.y)) - .3;
  vec3 col = mix(bg, fg, fill(d));`,`
  vec3 K = vec3(.035, .04, .04), B = vec3(.79, .64, .3), IV = vec3(.93, .9, .84), G = vec3(.06, .2, .16);
  vec3 col = mix(G, K, smoothstep(.1, 1.2, length(L(2.2))));
  float acc = 0.;
  for (int k = 0; k < 6; k++) {
    float fk = float(k);
    vec2 a = L(1.8 - fk * .3);
    float r = length(a), ang = atan(a.y, a.x) + uT * .07 * (mod(fk, 2.) < .5 ? 1. : -1.) * (1. + fk * .25);
    float R = .16 + fk * .125;
    float ln = fill(abs(r - R) - .0028);
    if (k == 3) ln *= step(fract(ang * 3. / 6.28318), .62);
    float ta = abs(fract(ang * 12. * (fk + 1.) / 6.28318 + .5) - .5);
    acc += ln * (.9 - fk * .08) + (1. - smoothstep(.05, .1, ta)) * fill(abs(r - (R + .016)) - .014) * .7;
  }
  col = mix(col, B, clamp(acc, 0., 1.));
  vec2 c = L(1.);
  col = mix(col, IV, (fill(abs(c.x) - .0018) + fill(abs(c.y) - .0018)) * .22 * step(length(c), .9));
  col = mix(col, B, fill(length(c) - .035));
  vec2 dp = c - .41 * vec2(cos(uT * .33), sin(uT * .33));
  col = mix(col, IV, fill(length(dp) - .022));
  col += B * .25 * exp(-length(dp) * 14.);`],on=e=>`
${rn}
void main(){
  cam = (cameraPosition - uPanel) / ${tn.toFixed(1)};
  cam.z = max(cam.z, .4);
  ${an[e]}
  // the board the sample is mounted on: a chalk keyline, then dark
  vec2 o2 = abs(vP) - vec2(.7071, 1.);
  float o = max(o2.x, o2.y);
  col *= 1. - .35 * smoothstep(-.12, 0., o) * step(o, 0.) * .5;
  if (o > 0.) col = mix(uNight * 1.6, uChalk, fill(abs(o - .045) - .006) * (.35 + .65 * uFocus));
  col *= mix(.26, 1., uFocus);
  gl_FragColor = vec4(col, 1.);
}
`,sn=`
varying vec3 vWorld;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
`,cn=`
precision highp float;
uniform vec3 uNight;
uniform vec3 uSlate;
uniform vec3 uChalk;
uniform vec3 uKey[6];
uniform float uFoc[6];
varying vec3 vWorld;
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec3 P = vWorld;
  vec3 V = normalize(cameraPosition - P);
  float dist = length(cameraPosition - P);
  vec3 col = mix(uNight * .55, uSlate * .5, .25 + .2 * hash21(floor(P.xz * 9.)));
  // long boards
  col *= .92 + .08 * step(.04, fract(P.x / 1.2));
  // a polished floor: each sample shows up in it as a soft block of its own colour
  vec3 R = reflect(-V, vec3(0., 1., 0.));
  float fres = .06 + .94 * pow(1. - max(V.y, 0.), 4.);
  if (P.z > 0. && R.z < -1e-3) {
    float s = -P.z / R.z;
    vec3 H = P + R * s;
    for (int i = 0; i < 6; i++) {
      float px = (float(i) - 2.5) * ${W.toFixed(1)};
      float m = smoothstep(2.6, 1.9, abs(H.x - px)) * smoothstep(.2, .7, H.y) * smoothstep(7.2, 6.3, H.y);
      col += uKey[i] * m * fres * (.22 + .5 * uFoc[i]) * exp(-P.z * .08);
    }
  }
  // glow at the foot of each sample, and the chalk line they stand on
  for (int i = 0; i < 6; i++) {
    float px = (float(i) - 2.5) * ${W.toFixed(1)};
    vec2 dv = vec2(P.x - px, P.z) * vec2(.36, 1.);
    col += uKey[i] * exp(-dot(dv, dv) * .55) * (.05 + .2 * uFoc[i]);
  }
  col = mix(col, uChalk * .7, (1. - smoothstep(.02, .045, abs(P.z - .9))) * .55);
  col = mix(col, uNight * .5, 1. - exp(-dist * .018));
  gl_FragColor = vec4(col, 1.);
}
`,ln=`
precision highp float;
uniform sampler2D uMap;
uniform vec3 uChalk;
uniform float uOn;
varying vec2 vUv;
void main(){ float m = smoothstep(.35, .65, texture2D(uMap, vUv).r); if (m < .02) discard; gl_FragColor = vec4(uChalk * (.3 + .6 * uOn), m); }
`,un=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }
`,dn=class{scene=new i;camera=new w(36,1,.3,400);index=0;mats=[];marks=[];floor;foc=[1,0,0,0,0,0];x=K(0);ptr=new a;look=new n;disposables=[];still=!1;frozen=!1;constructor(t,r,i,a,o,c){let l=new D(5.1426,6.9);this.disposables.push(l),U.forEach((r,f)=>{let m=new e({vertexShader:nn,fragmentShader:on(f),uniforms:{uPanel:{value:new n(K(f),G,0)},uNight:{value:t},uChalk:{value:i},uT:{value:2+f*1.7},uFocus:{value:+(f===0)}}}),h=new p(l,m);h.position.set(K(f),G,0),this.scene.add(h),this.mats.push(m),this.disposables.push(m);let g=document.createElement(`canvas`),_=o?96:160,v=g.getContext(`2d`);v.font=`900 ${_}px "${a}"`;let y=`0`+(f+1);g.width=Math.ceil(v.measureText(y).width)+12,g.height=Math.ceil(_*.86),v.fillStyle=`#000`,v.fillRect(0,0,g.width,g.height),v.font=`900 ${_}px "${a}"`,v.fillStyle=`#fff`,v.fillText(y,6,_*.79);let b=new s(g);b.format=E,b.minFilter=d,b.magFilter=u,b.anisotropy=c;let x=new D(1.1*g.width/g.height,1.1);x.rotateX(-Math.PI/2);let S=new e({vertexShader:un,fragmentShader:ln,uniforms:{uMap:{value:b},uChalk:{value:i},uOn:{value:0}},transparent:!0,depthWrite:!1,side:2}),C=new p(x,S);C.position.set(K(f)-1.5,.02,2),this.scene.add(C),this.marks.push(S),this.disposables.push(b,x,S)});let f=new D(400,200);f.rotateX(-Math.PI/2),this.floor=new e({vertexShader:sn,fragmentShader:cn,uniforms:{uNight:{value:t},uSlate:{value:r},uChalk:{value:i},uKey:{value:U.map(e=>new n(...e.key))},uFoc:{value:this.foc}}});let m=new p(f,this.floor);m.position.set(0,0,60),m.renderOrder=-1,this.scene.add(m),this.disposables.push(f,this.floor)}focus(e,t=!1){this.index=Math.max(0,Math.min(U.length-1,e)),(t||this.still)&&(this.x=K(this.index),this.foc.forEach((e,t)=>{this.foc[t]=+(t===this.index)}))}setPointer(e,t){this.ptr.set(e,t)}update(e,t,n){let r=n<1.2,i=1-Math.exp(-e*(this.still?60:4.4));this.x+=(K(this.index)-this.x)*i,this.foc.forEach((t,n)=>{this.foc[n]=t+(+(n===this.index)-t)*(1-Math.exp(-e*(this.still?60:5)))}),this.mats.forEach((n,r)=>{n.uniforms.uFocus.value=this.foc[r],r===this.index&&!this.still&&!this.frozen&&t>.98&&(n.uniforms.uT.value+=e)}),this.marks.forEach((e,t)=>{e.uniforms.uOn.value=this.foc[t]});let a=t*t*(3-2*t),o=r?18.5:13.4,s=this.x,c=r?3.9:3.5,l=s-15,u=o+16,d=+!this.still;this.camera.position.set(l+(s-l)*a+this.ptr.x*.9*d*a,c+.4*(1-a)+this.ptr.y*.5*d*a,u+(o-u)*a),this.look.set(s+(1-a)*9,G,0),this.camera.aspect=n,this.camera.fov=r?46:36,this.camera.lookAt(this.look),this.camera.updateProjectionMatrix(),this.camera.projectionMatrix.elements[8]=r?0:.44*a,this.camera.projectionMatrix.elements[9]+=r?-.46*a:-.06,this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(),this.camera.updateMatrixWorld()}dispose(){this.disposables.forEach(e=>e.dispose())}},er=(e,t)=>{switch(e){case`inOut`:return t<.5?2*t*t:1-(-2*t+2)**2/2;case`in`:return t*t;case`out`:return 1-(1-t)*(1-t);default:return t}},q=[{t:0,p:[-18,20.5,39.5],l:[1.5,0,-7],fov:33,shift:[.54,.44],hold:!0,pp:{p:[-10,30,34],l:[0,0,-8],fov:44,shift:[0,.34]}},{t:.55,p:[-16,18,35],l:[1.5,.4,-7],fov:33,shift:[.54,.44],pp:{p:[-9,27,31],l:[0,.4,-8],fov:44,shift:[0,.34]}},{t:1.14,p:[-15.5,1.7,26],l:[0,8.2,0],fov:40,ease:`inOut`,shift:[.5,0],pp:{p:[-9,1.7,40],l:[-1,7.4,0],fov:52,shift:[0,.22]}},{t:1.58,p:[-14.6,1.8,24.6],l:[0,8.4,0],fov:40,shift:[.5,0],pp:{p:[-8.4,1.8,38.6],l:[-1,7.6,0],fov:52,shift:[0,.22]}},{t:2.06,p:[-12,2.6,29.5],l:[-7,7.3,0],fov:40,ease:`inOut`,shift:[0,0],pp:{p:[-12,2.4,40],l:[-6,7.6,0],fov:56,shift:[0,.4]}},{t:2.66,p:[8,2.6,29.5],l:[3,7.3,0],fov:40,shift:[0,0],pp:{p:[6,2.4,40],l:[2,7.6,0],fov:56,shift:[0,.4]}},{t:2.86,p:[5,8.6,17],l:[5,9.3,0],fov:42,ease:`inOut`},{t:3.02,p:[5,9,2.5],l:[5,8.8,-20],fov:50,ease:`in`},{t:3.16,p:[5,5.4,-3.2],l:[5,1.6,-24],fov:52,ease:`out`,shift:[0,-.16],pp:{p:[5,8.5,-1.5],l:[5,0,-19],fov:70,shift:[0,.26]}},{t:3.62,p:[5,4.6,-11.5],l:[5,1.8,-34],fov:52,shift:[0,-.16],pp:{p:[5,8,-9.5],l:[5,0,-27],fov:70,shift:[0,.26]}},{t:4.1,p:[5,5.6,-43.5],l:[5,7.6,-56],fov:62,ease:`inOut`,pp:{p:[6.5,7.4,-44.5],l:[8.4,10.5,-56],fov:74,shift:[0,.34]}},{t:4.62,p:[5,5.6,-33],l:[5,7.6,-56],fov:33,pp:{p:[6.5,7.4,-35],l:[8.4,10.5,-56],fov:46,shift:[0,.34]}},{t:5.12,p:[2.1,3.7,-41.2],l:[5,3.1,-50],fov:34,ease:`inOut`,hold:!0,shift:[.22,.02],pp:{p:[4.4,3.4,-38.5],l:[5,2.8,-50],fov:46,shift:[0,.44]}},{t:5.62,p:[2.1,3.7,-41.2],l:[5,3.1,-50],fov:34,hold:!0,shift:[.22,.02],pp:{p:[4.4,3.4,-38.5],l:[5,2.8,-50],fov:46,shift:[0,.44]}},{t:5.86,p:[3,23,-2],l:[5,4,-46],fov:40,ease:`inOut`},{t:6.12,p:[-70,10,-4],l:[4,5,-20],fov:38,ease:`in`,shift:[-.44,-.3],pp:{p:[-100,14,-6],fov:54,shift:[0,.3]}},{t:6.36,p:[-50,8,48],l:[2,5,-18],fov:38,ease:`none`,shift:[-.44,-.3],pp:{p:[-80,12,74],fov:54,shift:[0,.3]}},{t:6.62,p:[-20,10,74],l:[0,5,-14],fov:38,ease:`out`,shift:[-.44,-.3],pp:{p:[-36,14,106],fov:54,shift:[0,.3]}},{t:7.12,p:[92,46,112],l:[20,0,-12],fov:34,ease:`inOut`,shift:[-.1,.2],pp:{p:[110,110,190],l:[26,0,-8],fov:44,shift:[0,.14]}},{t:7.6,p:[96,50,120],l:[22,0,-10],fov:34,shift:[-.1,.2],pp:{p:[116,118,200],l:[28,0,-6],fov:44,shift:[0,.14]}},{t:8.14,p:[48,6.4,21],l:[39,5.2,-12],fov:54,ease:`inOut`,hold:!0,shift:[0,0],pp:{p:[46.5,13,46],l:[46,2,0],fov:56,shift:[0,.42]}},{t:9,p:[47.7,6.8,20.2],l:[39,5.5,-12],fov:54,shift:[0,0],pp:{p:[46.3,13.4,45],l:[46,2.3,0],fov:56,shift:[0,.42]}}],J=(e,t)=>{let n={p:e.p,l:e.l,fov:e.fov,shift:e.shift??[0,0]};if(t<=0||!e.pp)return t>0?{p:n.p,l:n.l,fov:n.fov+14*t,shift:[n.shift[0]*(1-t),n.shift[1]+.22*t]}:n;let r=e.pp,i=(e,n)=>e+(n-e)*t,a=(e,t)=>t?[i(e[0],t[0]),i(e[1],t[1]),i(e[2],t[2])]:e,o=r.shift??n.shift;return{p:a(n.p,r.p),l:a(n.l,r.l),fov:i(n.fov,r.fov??n.fov+14),shift:[i(n.shift[0],o[0]),i(n.shift[1],o[1])]}},tr=(e,t,n,r,i)=>{let a=i*i,o=a*i;return(2*o-3*a+1)*e+(o-2*a+i)*n+(-2*o+3*a)*t+(o-a)*r};function nr(e,t,n){let r=q.length,i=Math.min(Math.max(e,q[0].t),q[r-1].t),a=0;for(;a<r-2&&i>q[a+1].t;)a++;let o=q[a],s=q[a+1],c=q[Math.max(a-1,0)],l=q[Math.min(a+2,r-1)],u=J(o,t),d=J(s,t),f=J(c,t),p=J(l,t),m=s.t-o.t,h=er(s.ease,(i-o.t)/m),g=s.ease&&s.ease!==`none`;for(let e=0;e<3;e++)for(let t of[`p`,`l`]){let i=o.hold||a===0?0:(d[t][e]-f[t][e])/(s.t-c.t)*m,_=s.hold||a===r-2?0:(p[t][e]-u[t][e])/(l.t-o.t)*m;g&&(i*=.5,_*=.5),n[t][e]=tr(u[t][e],d[t][e],i,_,h)}return n.fov=u.fov+(d.fov-u.fov)*h,n.shift[0]=u.shift[0]+(d.shift[0]-u.shift[0])*h,n.shift[1]=u.shift[1]+(d.shift[1]-u.shift[1])*h,n}var Y=e=>t=>{if(t<=e[0][0])return e[0][1];let n=e.length;if(t>=e[n-1][0])return e[n-1][1];let r=0;for(;t>e[r+1][0];)r++;let[i,a]=e[r],[o,s,c]=e[r+1];return a+(s-a)*er(c??`inOut`,(t-i)/(o-i))},X={raise:Y([[.5,0],[1.12,1]]),build:Y([[.42,0],[1.2,1]]),front:Y([[1.7,-15,`none`],[2.05,-13,`none`],[2.62,13.5,`none`]]),hall:Y([[1.95,0],[2.7,1,`out`]]),live:Y([[2.46,0],[2.68,1]]),warm:Y([[5.62,0],[6.16,1]]),self:Y([[2,0],[2.62,.62],[5.6,.62],[6.2,.82]]),open:Y([[2.6,0],[2.84,1],[5.7,1],[5.86,0]]),explode:Y([[4.9,0],[5.3,.62,`out`]]),fog:Y([[0,.006],[.5,.006],[1.1,.014],[5.7,.014],[6.2,.0042],[7.1,.0022],[7.7,.0022],[8.2,.005]]),district:Y([[5.8,0],[6.6,1]]),flag:Y([[6.72,0],[7.08,1]]),ghost:Y([[.5,0],[1,1]]),paint:Y([[1.6,0],[2,1]]),chroma:Y([[2.8,0],[3.03,1,`in`],[3.2,0,`out`]])},rr=[[.86,0,.5,0],[.82,0,0,0],[0,0,.86,0],[.5,0,0,.85],[.25,0,.1,0],[.66,0,0,0],[0,.5,0,.5],[.5,0,.5,0],[.5,0,0,.5]],Z=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Q(e){let t=Math.min(8,Math.max(0,Math.floor(e))),n=e-t;return(t===0?1:Z(0,.14,n))*(t===8?1:1-Z(.6,.74,n))}function ir(e,t){let n=Math.min(8,Math.max(0,Math.floor(e))),r=Q(e);for(let e=0;e<4;e++)t[e]=rr[n][e]*r}var ar=e=>(e>8.1?.55:.8)*(.25+.75*Q(e)),$=[[0,0],[.25,0],[.5,0],[.4,0],[.45,0],[.2,0],[-.16,.1],[.25,0],[0,-.45]];function or(e,t){let n=Math.min(8,Math.max(0,Math.floor(e))),r=Math.min(8,n+1),i=Z(.7,1,e-n);t[0]=$[n][0]+($[r][0]-$[n][0])*i,t[1]=$[n][1]+($[r][1]-$[n][1])*i}var sr=[[.86,0,.3,0],[.86,0,0,0],[.9,0,0,0],[.86,0,0,0],[.7,0,0,0],[.8,0,0,0],[0,.8,0,0],[.8,0,.3,0],[.5,0,0,.6]];function cr(e,t){let n=Math.min(8,Math.max(0,Math.floor(e))),r=Q(e);for(let e=0;e<4;e++)t[e]=sr[n][e]*r}var lr=e=>{let t=e.trim().replace(`#`,``),r=parseInt(t.length===3?t.split(``).map(e=>e+e).join(``):t,16);return new n((r>>16&255)/255,(r>>8&255)/255,(r&255)/255)},ur=class O{renderer;scene=new i;camera=new w(35,1,.3,2400);phone;ready=!1;shared;hinge=new l;facadeMat;worldMat;modelMat;model=new l;lineMat;paintMats=[];yoursMat;lintelMat=[];groundMat;flagMat;artMats=[];pageTex;boardTex;tokens;room;portal=0;rtRoom;targets=[];textures=[];built=!1;bufW=-1;bufH=-1;lost=!1;onLost=null;onRestored=null;roomClear=new v;disposables=[];rtScene;rtA;rtB;rtC;rtD;quadScene=new i;quadCam=new o(-1,1,1,-1,0,1);quad;brightMat;blurMat;finalMat;T=0;cam={p:[0,0,0],l:[0,0,0],fov:35,shift:[0,0]};look=new n;width=1;height=1;dpr=1;quality=3;lockQuality=null;frameEma=16.7;refreshMs=16.7;slowMs=0;fastMs=0;upWaitMs=1e4;lastUpAt=-1e9;time=0;intro=0;introGo=!1;ptrTarget=new a(0,0);ptr=new a(0,0);ptrVel=new a(0,0);lampPos=new n(0,2,8);lampGoal=new n(0,2,8);ptrActive=0;ray=new c;tmp=new n;tmp2=new n;scrimV=[0,0,0,0];tmpShift=[0,0];scrimS=[0,0,0,0];spin=.66;freeze=!1;spinVel=0;lastDragAt=0;tilt=.12;tiltVel=0;explodeUser=null;dragging=!1;constructor(e){this.phone=e.phone,this.lockQuality=e.lockQuality??null,this.renderer=new S({canvas:e.canvas,antialias:!1,alpha:!1,powerPreference:`high-performance`,stencil:!1,depth:!1}),this.renderer.outputColorSpace=y,this.renderer.autoClear=!1,this.renderer.setPixelRatio(1),this.renderer.debug.checkShaderErrors=!1,e.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.lost=!0,this.onLost?.()}),e.canvas.addEventListener(`webglcontextrestored`,()=>{this.lost=!1,this.built&&(this.disposeTargets(),this.makeTargets(Math.max(2,this.bufW),Math.max(2,this.bufH))),this.onRestored?.()}),this.quality=this.lockQuality===null?this.phone?2:3:this.lockQuality;let r=getComputedStyle(document.documentElement),i=e=>r.getPropertyValue(e).trim(),a=e=>lr(i(e));this.tokens={night:i(`--night`),slate:i(`--slate`),dust:i(`--dust`),chalk:i(`--chalk`),line:i(`--line`),lamp:i(`--lamp`),stake:i(`--stake`)},this.shared={uNight:{value:a(`--night`)},uSlate:{value:a(`--slate`)},uDust:{value:a(`--dust`)},uChalk:{value:a(`--chalk`)},uLine:{value:a(`--line`)},uLampC:{value:a(`--lamp`)},uStake:{value:a(`--stake`)},uWarm:{value:0},uTime:{value:0},uFog:{value:.016},uLive:{value:0},uRaise:{value:0},uSelf:{value:0},uFrontX:{value:-20},uOpen:{value:0},uLampP:{value:new n(5,17,-12)},uPtr:{value:new t(0,2,8,0)},uSunDir:{value:new n(.375,0,-.927).normalize()},uPage:{value:null}};let o=this.shared.uNight.value;this.roomClear.setRGB(o.x*.5,o.y*.5,o.z*.5),this.renderer.setClearColor(0,1)}build(e){this.buildTextures(),this.buildSky(),this.buildGround(),this.buildFacade(),this.buildWorldBlocks(),this.buildLines(),this.buildType(e),this.buildModel(),this.phone||this.buildShaft(),this.buildPost(),this.scene.add(this.hinge);let t=this.shared;this.room=new dn(t.uNight.value,t.uSlate.value,t.uChalk.value,e,this.phone,this.renderer.capabilities.getMaxAnisotropy()),this.built=!0,this.bufW=-1,this.applySize()}buildTextures(){let e=this.renderer.capabilities.maxTextureSize,t=Math.min(this.phone||(window.devicePixelRatio||1)<=1.25?2048:4096,e),n=e=>{let t=new s(e);return t.colorSpace=``,t.generateMipmaps=!0,t.minFilter=d,t.magFilter=u,t.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy()),this.disposables.push(t),this.textures.push(t),t};this.pageTex=n(dt(this.tokens,t)),this.boardTex=n(en(Math.min(2048,e))),this.shared.uPage.value=this.pageTex}artPlane(e){let t=new D(12,7.2);t.translate(5,9.4,0);let n=this.mat(ee,te,{uZ:{value:.14},uArtT:{value:0}},{side:2,defines:e?{MODEL:``}:{}}),r=new p(t,n);return r.frustumCulled=!1,this.artMats.push(n),this.disposables.push(t),r}mat(t,n,r,i={}){let a=new e({vertexShader:t,fragmentShader:n,uniforms:{...this.shared,...r},...i});return this.disposables.push(a),a}keepAlpha={transparent:!0,depthWrite:!1,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201};buildSky(){let e=new T(1,24,12),t=this.mat(ce,le,{},{side:1,depthTest:!0,depthWrite:!1}),n=new p(e,t);n.frustumCulled=!1,n.renderOrder=6,this.scene.add(n),this.disposables.push(e)}buildGround(){let e=new D(5e3,5e3);e.rotateX(-Math.PI/2),this.groundMat=this.mat(ne,re,{uHall:{value:0}},{polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:8});let t=new p(e,this.groundMat);t.renderOrder=5,this.scene.add(t),this.disposables.push(e)}instanced(e,t,n){let r=new _(1,1,1);n?r.translate(0,.5,0):r.translate(0,0,.5);let i=new C(r,t,e.length),a=new Float32Array(e.length*3),o=new Float32Array(e.length*4),s=new g;return e.forEach((e,t)=>{n?s.makeScale(e.w,e.h,e.d).setPosition(e.x,e.y,e.z):s.makeScale(e.w,e.h,e.d).setPosition(e.x+e.w/2,e.y+e.h/2,e.z),i.setMatrixAt(t,s),a.set([e.w,e.h,e.d],t*3),o.set([e.order,e.kind,e.rand,e.layer],t*4)}),r.setAttribute(`aSize`,new h(a,3)),r.setAttribute(`aData`,new h(o,4)),i.frustumCulled=!1,this.disposables.push(r),i}blockUniforms(){return{uBuild:{value:0},uClad:{value:0},uFront:{value:new n(-20,2.4,0)},uExplode:{value:0},uDrawOn:{value:0},uLineW:{value:.75},uGhost:{value:0},uBoard:{value:this.boardTex}}}buildFacade(){this.facadeMat=this.mat(k,A,this.blockUniforms(),{side:2}),this.facadeMat.uniforms.uFront.value.z=1,this.hinge.add(this.instanced(ot(),this.facadeMat,!1)),this.hinge.add(this.artPlane(!1))}buildWorldBlocks(){let e=[],t=(t,n,r,i,a,o,s,c,l=B())=>e.push({x:t,y:n,z:r,w:i,h:a,d:o,kind:s,order:c,rand:l,layer:0}),n=this.phone?[-3,1,9,13]:[-3,-1,1,9,11,13],r=12.6;for(let e of n)for(let n=-4;n>=-40;n-=4)t(e,0,n,.46,r,.46,j.STRUCT,(-n-4)/60);for(let e of n)t(e,r,-29.2,.5,.7,54.4,j.STRUCT,.62+B()*.1);for(let e=-4;e>=-56;e-=this.phone?8:4)t(5,13.299999999999999,e,16.8,.5,.42,j.PANEL,.7+-e/56*.25);let i=[9.2,5.4,11.2,7,3.6,10.4,6.2,11.6,4.6,8.4,11.9,6.8,9.6];for(let e=0;e<13;e++){let n=-6-e*4;t(-3,0,n,.26,i[e],3.5,e%3==1?j.PANEL:j.SHEET,.3+e*.04),t(13,0,n,.26,i[(e+5)%13],3.5,e%4==2?j.PANEL:j.SHEET,.32+e*.04)}t(5,0,-56.6,17,16.5,1,j.SHEET,.7),t(10.2,1.2,-56.05,.42,13.6,.12,j.EMIT,.9),t(5,0,-50,2.3,1.5,2.3,j.PANEL,.85),this.worldMat=this.mat(k,A,this.blockUniforms(),{defines:{GROW_Y:``}}),this.worldMat.uniforms.uClad.value=1,this.worldMat.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(e,this.worldMat,!0));let a=[],o=(e,t,n=1.25,r=.075)=>a.push({x:e,y:0,z:t,w:r,h:n,d:r,kind:j.CHALK,order:0,rand:B(),layer:0});for(let[e,t]of[[-17,6],[17,6],[-17,-21],[17,-21],[0,6],[-17,-7.5],[17,-7.5]])o(e,t);for(let[e,t]of[[-20.5,17.5],[-21.5,2],[19,13]])o(e,t,3.4);for(let[e,t]of[[-8.6,31.9],[-3.7,24.7]])o(e,t,1.25);let s=V;for(let[e,t]of[[s.x0,s.z0],[s.x1,s.z0],[s.x0,s.z1],[s.x1,s.z1]])o(e,t);let c=this.mat(k,A,this.blockUniforms(),{defines:{GROW_Y:``}});c.uniforms.uBuild.value=1,c.uniforms.uClad.value=1,c.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(a,c,!0));let l=[{x:54.4,y:0,z:-.95,w:.11,h:9.5,d:.11,kind:j.CHALK,order:0,rand:.6,layer:0},{x:55.78,y:7.82,z:-.95,w:2.6,h:1.6,d:.05,kind:j.FLAG,order:.55,rand:.5,layer:0}];this.flagMat=this.mat(k,A,this.blockUniforms(),{defines:{GROW_Y:``}}),this.flagMat.uniforms.uClad.value=1,this.flagMat.uniforms.uDrawOn.value=1,this.scene.add(this.instanced(l,this.flagMat,!0))}buildLines(){let e=[...lt(),...ut(this.phone?46:90)],t=e.length,n=new Float32Array(t*4*3),r=new Float32Array(t*4*3),i=new Float32Array(t*4*4),o=new Float32Array(t*4*3),s=new Uint32Array(t*6);e.forEach((e,t)=>{for(let a=0;a<4;a++){let o=t*4+a;n.set([e.a[0],0,e.a[1]],o*3),r.set([e.b[0],0,e.b[1]],o*3),i.set([a%2==0?-1:1,a<2?0:1,e.order,e.group],o*4)}s.set([t*4,t*4+2,t*4+1,t*4+1,t*4+2,t*4+3],t*6)});let c=new m;c.setAttribute(`position`,new b(o,3)),c.setAttribute(`aA`,new b(n,3)),c.setAttribute(`aB`,new b(r,3)),c.setAttribute(`aInfo`,new b(i,4)),c.setIndex(new b(s,1)),this.lineMat=this.mat(ie,ae,{uWidth:{value:.045},uRes:{value:new a(1,1)},uDrawOn:{value:0},uDistrict:{value:0}},{...this.keepAlpha,side:2});let l=new p(c,this.lineMat);l.frustumCulled=!1,l.renderOrder=2,this.scene.add(l),this.disposables.push(c)}textTexture(e,t,n=900){let r=this.phone?360:720,i=document.createElement(`canvas`),a=i.getContext(`2d`),o=`${n} ${r}px "${t}"`;a.font=o,i.width=Math.ceil(a.measureText(e).width)+24,i.height=Math.ceil(r*.86),a.fillStyle=`#000`,a.fillRect(0,0,i.width,i.height),a.font=o,a.fillStyle=`#fff`,a.textBaseline=`alphabetic`,a.fillText(e,12,r*.79);let c=new s(i);return c.format=E,c.generateMipmaps=!0,c.minFilter=d,c.magFilter=u,c.anisotropy=this.renderer.capabilities.getMaxAnisotropy(),this.disposables.push(c),this.textures.push(c),{tex:c,aspect:i.width/i.height}}buildType(e){let t=this.shared,n=(t,n,r,i,a,o,s=0)=>{let{tex:c,aspect:l}=this.textTexture(t,e),u=new D(i*l,i);u.rotateX(-Math.PI/2);let d=this.mat(oe,se,{uMap:{value:c},uShow:{value:0},uTint:{value:a},uBright:{value:o}},{...this.keepAlpha,side:2}),f=new p(u,d);return f.position.set(n,.02,r),f.rotation.y=s,f.renderOrder=1,this.scene.add(f),this.disposables.push(u),d},r=V;this.yoursMat=n(`YOURS`,(r.x0+r.x1)/2,(r.z0+r.z1)/2-.5,this.phone?8:13.5,t.uStake.value,.95,-.16),[`MON`,`TUE`,`WED`,`THU`,`FRI`].forEach((e,r)=>this.lintelMat.push(n(e,5,-14.6-r*6.1,3.7,r===4?t.uLampC.value:t.uChalk.value,r===4?.9:.5)))}buildModel(){this.modelMat=this.mat(k,A,this.blockUniforms(),{side:2,defines:{EXPLODE:``}});let e=this.modelMat.uniforms;e.uBuild.value=1,e.uClad.value=1,e.uDrawOn.value=1,e.uLineW.value=.45;let t=[...ot(),...st()].map(e=>({...e,layer:e.layer*O.SPREAD})),n=this.instanced(t,this.modelMat,!1);n.position.set(0,-7.5,0);let r=this.artPlane(!0);r.position.set(0,-7.5,0);let i=new l;i.add(n,r),i.scale.setScalar(.17),this.model.add(i),this.model.position.set(5,3,-50),this.scene.add(this.model)}static SPREAD=1.7;buildShaft(){let e=this.shared.uLampP.value,t=[[-1,5.8],[11,5.8],[11,13],[-1,13]].map(([e,t])=>new n(e,t,.3)),r=t.map(t=>{let r=e.y/(e.y-t.y);return new n(e.x+(t.x-e.x)*r,0,e.z+(t.z-e.z)*r)}),i=[],a=[],o=[];for(let e=0;e<4;e++){let n=(e+1)%4,s=e*4;for(let[o,s]of[[t[e],0],[t[n],0],[r[e],1],[r[n],1]])i.push(o.x,o.y,o.z),a.push(s);o.push(s,s+1,s+2,s+1,s+3,s+2)}let s=new m;s.setAttribute(`position`,new b(new Float32Array(i),3)),s.setAttribute(`aT`,new b(new Float32Array(a),1)),s.setIndex(o);let c=this.mat(ue,de,{},{transparent:!0,depthWrite:!1,side:2,blending:2}),l=new p(s,c);l.renderOrder=9,l.frustumCulled=!1,this.scene.add(l),this.disposables.push(s)}buildPost(){let r=new D(2,2),i=(t,n)=>{let r=new e({vertexShader:et,fragmentShader:t,uniforms:n,depthTest:!1,depthWrite:!1});return this.disposables.push(r),r};this.brightMat=i(tt,{tScene:{value:null},uTexel:{value:new a}}),this.blurMat=i(nt,{tMap:{value:null},uDir:{value:new a}}),this.finalMat=i(rt,{tScene:{value:null},tBloomA:{value:null},tBloomB:{value:null},uBloom:{value:1},uChroma:{value:0},uGrain:{value:.05},uTime:{value:0},uReveal:{value:0},uScrim:{value:new t},uShade:{value:new n},uRes:{value:new a(1,1)},tDepth:{value:null},uCam:{value:new t(.3,2400,1,1)},uAo:{value:0},tRoom:{value:null},uDoor:{value:0},uRim:{value:this.shared.uChalk.value}}),this.quad=new p(r,this.finalMat),this.quad.frustumCulled=!1,this.quadScene.add(this.quad),this.disposables.push(r)}makeTargets(e,t){let n=(e,t,n,i=0)=>{let a=new r(e,t,{depthBuffer:n,samples:i});return a.texture.minFilter=u,a.texture.magFilter=u,a.texture.generateMipmaps=!1,this.targets.push(a),a};if(this.rtScene=n(e,t,!0,this.phone||(window.devicePixelRatio||1)>1.25?0:4),!this.phone){let n=new x(e,t);n.minFilter=f,n.magFilter=f,this.rtScene.depthTexture=n}let i=n=>[Math.max(2,Math.round(e/n)),Math.max(2,Math.round(t/n))];this.rtA=n(...i(4),!1),this.rtB=n(...i(4),!1),this.rtC=n(...i(8),!1),this.rtD=n(...i(8),!1),this.rtRoom=n(e,t,!0),this.lineMat.uniforms.uRes.value.set(e,t),this.finalMat.uniforms.uRes.value.set(e,t);let a=this.finalMat.uniforms;a.tScene.value=null,a.tDepth.value=null,a.tBloomA.value=null,a.tBloomB.value=null,a.tRoom.value=null}disposeTargets(){this.targets.forEach(e=>{e.depthTexture?.dispose(),e.dispose()}),this.targets.length=0}async warm(){let e=()=>new Promise(e=>requestAnimationFrame(()=>e()));for(let t of this.textures){if(this.lost)break;this.renderer.initTexture(t),await e()}if(this.renderer.extensions.has(`KHR_parallel_shader_compile`))try{await this.renderer.compileAsync(this.scene,this.camera)}catch{}else this.renderer.compile(this.scene,this.camera);for(let e of[this.brightMat,this.blurMat,this.finalMat])this.quad.material=e,this.renderer.compile(this.quadScene,this.quadCam);await e(),this.warmDraw(this.scene,this.camera,this.rtA),await e(),this.ready=!0}warmDraw(e,t,n){if(this.lost)return;let r=this.model.visible;this.model.visible=!0;let i=[];e.traverse(e=>{e.frustumCulled&&(e.frustumCulled=!1,i.push(e))}),this.renderer.setRenderTarget(n),this.renderer.render(e,t),this.renderer.setRenderTarget(null),i.forEach(e=>{e.frustumCulled=!0}),this.model.visible=r}resize(e,t){(e!==this.width||t!==this.height)&&(this.width=e,this.height=t,this.applySize())}applySize(){let e=this.phone?1.5:2,t=[.7,1,1.5,2][this.quality];this.dpr=Math.min(window.devicePixelRatio||1,e,t);let n=Math.max(2,Math.round(this.width*this.dpr)),r=Math.max(2,Math.round(this.height*this.dpr));this.camera.aspect=this.width/this.height,(n!==this.bufW||r!==this.bufH)&&(this.bufW=n,this.bufH=r,this.renderer.setSize(n,r,!1),this.built&&(this.disposeTargets(),this.makeTargets(n,r)))}setQuality(e,t=!1){this.quality=Math.max(0,Math.min(3,e)),t&&(this.lockQuality=this.quality),this.applySize()}adapt(e){if(this.lockQuality!==null||e>250||this.time<2||this.portal>0)return;let t=1-Math.exp(-e/200);this.frameEma+=(e-this.frameEma)*t,this.refreshMs=Math.max(6.9,Math.min(this.refreshMs,this.frameEma));let n=this.frameEma>20,r=this.frameEma<this.refreshMs*1.15;this.slowMs=n?this.slowMs+e:0,this.fastMs=r?this.fastMs+e:0,this.slowMs>(this.frameEma>40?400:900)&&this.quality>0&&(this.time-this.lastUpAt<8&&(this.upWaitMs=Math.min(this.upWaitMs*4,6e5)),this.setQuality(this.quality-1),this.slowMs=0,this.frameEma=this.refreshMs),this.fastMs>this.upWaitMs&&this.quality<(this.phone?2:3)&&(this.setQuality(this.quality+1),this.fastMs=0,this.lastUpAt=this.time)}setPointer(e,t){this.room?.setPointer(e,t),this.ptrTarget.set(e,t),this.ptrActive=1}startIntro(){this.introGo=!0}skipIntro(){this.introGo=!0,this.intro=1}dragModel(e,t){let n=performance.now(),r=Math.max(.008,Math.min(.1,(n-this.lastDragAt)/1e3));this.lastDragAt=n;let i=e*.011;this.spin+=i,this.spinVel+=(i/r-this.spinVel)*.5,this.tilt=Math.max(-.22,Math.min(.3,this.tilt+t*.006))}endDrag(){performance.now()-this.lastDragAt>80&&(this.spinVel=0),this.spinVel=Math.max(-9,Math.min(9,this.spinVel)),this.dragging=!1}update(e,t,n,r=t){if(!this.ready||this.lost)return;this.T=e,this.time+=t,this.adapt(r*1e3),this.introGo&&this.intro<1&&(this.intro=Math.min(1,this.intro+t/1.7));let i=1-(1-this.intro)**3,a=this.shared,o=Math.max(0,Math.min(1,(1.05-this.width/this.height)/.3)),s=X.raise(e);a.uTime.value=this.time,a.uWarm.value=X.warm(e),a.uFog.value=X.fog(e),a.uLive.value=X.live(e),a.uRaise.value=s,a.uSelf.value=X.self(e),a.uFrontX.value=X.front(e),a.uOpen.value=X.open(e),this.hinge.rotation.x=-(1-s)*Math.PI/2,this.hinge.position.y=.08*(1-s);let c=this.facadeMat.uniforms;c.uDrawOn.value=i,c.uBuild.value=X.build(e),c.uFront.value.x=X.front(e),c.uGhost.value=X.ghost(e),this.worldMat.uniforms.uBuild.value=X.hall(e),this.flagMat.uniforms.uBuild.value=X.flag(e),this.groundMat.uniforms.uHall.value=X.hall(e),this.lineMat.uniforms.uDrawOn.value=i,this.lineMat.uniforms.uDistrict.value=X.district(e);let l=X.paint(e);this.paintMats.forEach(e=>{e.uniforms.uShow.value=l}),this.yoursMat.uniforms.uShow.value=X.district(e);let u=X.hall(e);this.lintelMat.forEach((e,t)=>{e.uniforms.uShow.value=Math.max(0,Math.min(1,u*3-1.4-t*.12))}),this.dragging||(this.spin+=this.spinVel*t,this.spinVel*=.94**(t*60),this.tilt+=(.1-this.tilt)*Math.min(1,t*1.2));let d=this.freeze?0:Math.sin(this.time*.35)*.16;this.model.rotation.set(this.tilt,this.spin+d,0);let f=this.explodeUser??X.explode(e);this.modelMat.uniforms.uExplode.value=f;let p=this.freeze?20:this.time;this.artMats[0].uniforms.uArtT.value=p,this.artMats[1].uniforms.uArtT.value=p,this.artMats[1].uniforms.uZ.value=M.ART*O.SPREAD*f+.14,this.model.visible=e>2.6&&e<6.4,nr(e,o,this.cam);let m=this.cam,h=this.width/this.height,g=h>=1.05?Math.max(0,Math.min(1,(800-this.height)/80)):0,_=1+Math.max(0,Math.min(.3,(1.9-h)/1.5));g>0&&(or(e,this.tmpShift),m.shift[0]+=this.tmpShift[0]*g*_,m.shift[1]+=this.tmpShift[1]*g),this.camera.position.set(m.p[0],m.p[1],m.p[2]),this.look.set(m.l[0],m.l[1],m.l[2]),this.ptrVel.x+=((this.ptrTarget.x-this.ptr.x)*38-this.ptrVel.x*9)*t,this.ptrVel.y+=((this.ptrTarget.y-this.ptr.y)*38-this.ptrVel.y*9)*t,this.ptr.x+=this.ptrVel.x*t,this.ptr.y+=this.ptrVel.y*t,this.camera.lookAt(this.look),this.camera.updateMatrixWorld();let v=Math.min(1.4,this.camera.position.distanceTo(this.look)*.035);if(this.tmp.setFromMatrixColumn(this.camera.matrixWorld,0).multiplyScalar(-this.ptr.x*v),this.tmp2.setFromMatrixColumn(this.camera.matrixWorld,1).multiplyScalar(-this.ptr.y*v*.6),this.camera.position.add(this.tmp).add(this.tmp2),this.portal>0){let e=this.portal*this.portal;this.tmp.subVectors(this.look,this.camera.position).normalize(),this.camera.position.addScaledVector(this.tmp,e*5)}this.camera.position.y+=(1-i)*1.6*(e<1),this.camera.lookAt(this.look),this.camera.fov=m.fov,this.camera.near=e<1.2?1.2:.3,this.camera.updateProjectionMatrix(),this.camera.projectionMatrix.elements[8]=-m.shift[0],this.camera.projectionMatrix.elements[9]+=-m.shift[1],this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(),this.camera.updateMatrixWorld();let y=this.ptrActive<.5;this.tmp.set(y?.3:this.ptrTarget.x,y?.16:this.ptrTarget.y,.5).unproject(this.camera).sub(this.camera.position).normalize(),this.ray.set(this.camera.position,this.tmp);let b=1/0,x=this.tmp2;if(s>.9&&this.tmp.z<-.05&&this.camera.position.z>1.6){let e=(1-this.camera.position.z)/this.tmp.z;e>0&&e<b&&(b=e)}if(this.tmp.y<-.02){let e=(.4-this.camera.position.y)/this.tmp.y;e>0&&e<b&&(b=e)}(!Number.isFinite(b)||b>500)&&(b=26),x.copy(this.camera.position).addScaledVector(this.tmp,b-.8),this.lampGoal.copy(x);let S=a.uPtr.value,C=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},w=1-C(6.4,6.6,e)+C(7.8,8,e),T=(y?e<1.7?.8:.3:.95)*w;this.freeze&&y?(this.lampPos.copy(this.lampGoal),S.w=T):(this.lampPos.lerp(this.lampGoal,1-.004**t),S.w+=(T-S.w)*Math.min(1,t*3)),S.set(this.lampPos.x,this.lampPos.y,this.lampPos.z,S.w);let E=this.finalMat.uniforms;E.uTime.value=this.time,E.uCam.value.set(this.camera.near,this.camera.far,.5/Math.tan(m.fov*Math.PI/360),this.camera.aspect),E.uAo.value=!this.phone&&this.quality>=3?.6:0,E.uReveal.value=.02+.98*i,E.uChroma.value=this.quality>=2?Math.min(1,X.chroma(e)*.7+Math.min(n,2)*.3):0;let D=E.uScrim.value;if(o>.5)D.set(0,0,ar(e),0);else{if(ir(e,this.scrimV),g>0){cr(e,this.scrimS);for(let e=0;e<4;e++)this.scrimV[e]+=(this.scrimS[e]-this.scrimV[e])*g}D.set(this.scrimV[0],this.scrimV[1],this.scrimV[2],this.scrimV[3])}let k=a.uWarm.value;E.uShade.value.copy(a.uNight.value).multiplyScalar(.55-.1*k),E.uDoor.value=this.portal,this.portal>0&&this.room.update(t,this.portal,this.width/this.height)}render(){if(!this.ready||this.lost)return;let e=this.renderer,t=this.portal,n=this.finalMat.uniforms;if(t>.001?(e.setRenderTarget(this.rtRoom),e.setClearColor(this.roomClear,1),e.clear(),e.render(this.room.scene,this.room.camera),e.setClearColor(0,1),n.tRoom.value=this.rtRoom.texture):n.tRoom.value=null,t<.999){if(e.setRenderTarget(this.rtScene),e.clear(),e.render(this.scene,this.camera),this.quality>=1){let e=this.quality>=2&&!this.phone;this.pass(this.brightMat,this.rtA,e=>{e.tScene.value=this.rtScene.texture,e.uTexel.value.set(1/this.rtScene.width,1/this.rtScene.height)}),this.pass(this.blurMat,this.rtB,e=>{e.tMap.value=this.rtA.texture,e.uDir.value.set(1/this.rtA.width,0)}),this.pass(this.blurMat,this.rtA,e=>{e.tMap.value=this.rtB.texture,e.uDir.value.set(0,1/this.rtA.height)}),e&&(this.pass(this.blurMat,this.rtC,e=>{e.tMap.value=this.rtA.texture,e.uDir.value.set(1.5/this.rtC.width,0)}),this.pass(this.blurMat,this.rtD,e=>{e.tMap.value=this.rtC.texture,e.uDir.value.set(0,1.5/this.rtC.height)}),this.pass(this.blurMat,this.rtC,e=>{e.tMap.value=this.rtD.texture,e.uDir.value.set(2.5/this.rtC.width,0)}),this.pass(this.blurMat,this.rtD,e=>{e.tMap.value=this.rtC.texture,e.uDir.value.set(0,2.5/this.rtC.height)})),n.tBloomA.value=this.rtA.texture,n.tBloomB.value=e?this.rtD.texture:this.rtA.texture,n.uBloom.value=e?.9:.6}else n.tBloomA.value=null,n.tBloomB.value=null,n.uBloom.value=0;n.tScene.value=this.rtScene.texture,n.tDepth.value=this.rtScene.depthTexture??null}else n.tScene.value=null,n.tDepth.value=null,n.tBloomA.value=null,n.tBloomB.value=null;this.quad.material=this.finalMat,e.setRenderTarget(null),e.render(this.quadScene,this.quadCam)}warmRoom(){this.ready&&!this.lost&&(this.renderer.compile(this.room.scene,this.room.camera),this.renderer.initRenderTarget(this.rtRoom),this.warmDraw(this.room.scene,this.room.camera,this.rtA))}pass(e,t,n){n(e.uniforms),this.quad.material=e,this.renderer.setRenderTarget(t),this.renderer.render(this.quadScene,this.quadCam)}dispose(){this.disposeTargets(),this.disposables.forEach(e=>e.dispose()),this.room?.dispose(),this.renderer.dispose()}};export{ur as World};