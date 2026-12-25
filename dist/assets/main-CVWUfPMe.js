const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./World-BUrR29Tl.js","./three-CFVXQNgS.js","./lenis-WpS1GccK.js","./rolldown-runtime-P3Pd_6ND.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-P3Pd_6ND.js";import{t as o}from"./preload-helper-CkLWmDx6.js";import{n as O,r as k,t as i}from"./gsap--t3NYeMn.js";import{r as a,t}from"./lenis-WpS1GccK.js";import{$ as s,A as c,B as l,E as u,H as d,K as f,N as p,P as m,T as h,W as g,_t as _,g as v,gt as y,k as b,m as x,nt as S,rt as C,s as ee,vt as w}from"./three-CFVXQNgS.js";var T=.05,te=.74,E=(e,t)=>Array.from(e.querySelectorAll(t)),D=(e,t,n,r=.26)=>{let i=E(t,`.roll__s`);i.length&&e.fromTo(i,{yPercent:(e,t)=>Number(t.dataset.k)*100},{yPercent:0,duration:r,ease:`power3.out`,stagger:r*.12},n)},ne=[(e,t)=>{t.fromTo(E(e,`.b0__h`),{scale:1,opacity:1,transformOrigin:`0% 100%`},{scale:1.09,opacity:0,duration:.4,ease:`power2.in`},.42),t.fromTo(E(e,`.b0__label, .b0__rule`),{opacity:1},{opacity:0,duration:.2,ease:`none`},.42)},(e,t)=>{let n=new i(E(e,`.display`),{type:`lines`});t.fromTo(n.lines,{rotationX:-92,opacity:0,transformOrigin:`50% 100%`,transformPerspective:900},{rotationX:0,opacity:1,duration:.2,stagger:{each:.035,from:`end`},ease:`power3.out`},T),t.fromTo(E(e,`.body`),{opacity:0,y:24},{opacity:1,y:0,duration:.16,stagger:.05,ease:`power3.out`},.15000000000000002),t.to(E(e,`.b1__copy`),{x:-90,opacity:0,duration:.2,ease:`power2.in`},te)},(e,t)=>{let n=window.matchMedia(`(min-width: 768px)`).matches,r=new i(E(e,`.display`),{type:`words`});t.fromTo(E(e,`.label`),{opacity:0},{opacity:1,duration:.08,ease:`none`},.02),t.fromTo(r.words,{x:70,opacity:0},{x:0,opacity:1,duration:.14,stagger:.012,ease:`power3.out`},.03),t.fromTo(E(e,`.steps__line`),n?{scaleX:0}:{scaleY:0},{...n?{scaleX:1}:{scaleY:1},duration:.44,ease:`none`},.16),E(e,`.steps li`).forEach((e,n)=>{let r=.16+n*.1;t.fromTo(e,{opacity:0},{opacity:1,duration:.05,ease:`none`},r),D(t,e,r,.1),t.fromTo(E(e,`span:not([class])`),{x:26,opacity:0},{x:0,opacity:1,duration:.09,ease:`power3.out`},r+.02)}),t.to(E(e,`.b2__head, .steps`),{y:-60,opacity:0,duration:.12,stagger:.02,ease:`power2.in`},.86)},(e,t)=>{let n=E(e,`.b3__copy`);t.fromTo(n,{scale:.5,opacity:0,transformOrigin:`0% 50%`},{scale:1,opacity:1,duration:.26,ease:`power3.out`},.07),t.to(n,{scale:1.5,opacity:0,duration:.2,ease:`power2.in`},te)},(e,t)=>{t.fromTo(E(e,`.b4__label`),{opacity:0},{opacity:1,duration:.1,ease:`none`},T),t.fromTo(E(e,`.price`),{opacity:0},{opacity:1,duration:.06,ease:`none`},T),D(t,e,T,.22),t.fromTo(E(e,`.b4__unit .lead`),{opacity:0,x:-20},{opacity:1,x:0,duration:.1,ease:`power3.out`},.22),t.fromTo(E(e,`.b4__rule`),{scaleX:0},{scaleX:1,duration:.16,ease:`power3.out`},.24),t.to(E(e,`.price, .b4__unit, .b4__label`),{y:-110,opacity:0,duration:.14,stagger:.015,ease:`power2.in`},.82)},(e,t)=>{let n=new i(E(e,`.b5__h`),{type:`lines`,mask:`lines`});t.fromTo(n.lines,{yPercent:105},{yPercent:0,duration:.14,stagger:.03,ease:`power3.out`},T),t.fromTo(E(e,`.stage__ui`),{opacity:0},{opacity:1,duration:.1,ease:`none`},.16),E(e,`.incl li`).forEach((e,n)=>{let r=.16+n*.085;t.fromTo(E(e,`i`),{scaleX:0},{scaleX:1,duration:.06,ease:`power3.out`},r),t.fromTo(E(e,`span`),{opacity:0,x:14},{opacity:1,x:0,duration:.08,ease:`power3.out`},r+.01)}),t.to(E(e,`.b5__copy, .stage__ui`),{y:70,opacity:0,duration:.12,ease:`power2.in`},.86)},(e,t)=>{let n=E(e,`.b6__copy`);t.fromTo(n,{rotationY:-42,x:80,opacity:0,transformOrigin:`100% 50%`,transformPerspective:1100},{rotationY:0,x:0,opacity:1,duration:.24,ease:`power3.out`},T),D(t,e,.15000000000000002,.22),t.to(n,{rotationY:36,x:-80,opacity:0,duration:.2,ease:`power2.in`},te)},(e,t)=>{t.fromTo(E(e,`.display`),{scale:1.4,opacity:0,transformOrigin:`0% 100%`},{scale:1,opacity:1,duration:.26,ease:`power3.out`},T),t.fromTo(E(e,`.b7__lead`),{opacity:0},{opacity:1,duration:.14,stagger:.08,ease:`none`},.13),t.to(E(e,`.b7__copy`),{scale:1.22,opacity:0,transformOrigin:`0% 100%`,duration:.2,ease:`power2.in`},te)},(e,t)=>{let n=new i(E(e,`.display`),{type:`lines`,mask:`lines`});t.fromTo(E(e,`.b8__say`),{opacity:0},{opacity:1,duration:.14,ease:`none`},.16999999999999998),t.fromTo(n.lines,{yPercent:-110},{yPercent:0,duration:.22,stagger:.04,ease:`power3.out`},T),t.fromTo(E(e,`.email, .style-line`),{y:-46,opacity:0},{y:0,opacity:1,duration:.22,ease:`power3.out`},.15000000000000002),t.fromTo(E(e,`.b8__act > *`),{y:-22,opacity:0},{y:0,opacity:1,duration:.18,stagger:.04,ease:`power3.out`},.25)}],n=new URL(`atrium-w-CYJfMWhg.webp`,import.meta.url).href,r=new URL(`brass-w-CfP0w7wb.webp`,import.meta.url).href,re=new URL(`kiln-w-mCpMZ27k.webp`,import.meta.url).href,ie=new URL(`orchard-w-DJlbr9Th.webp`,import.meta.url).href,ae=new URL(`signal-w-BS4hPnSa.webp`,import.meta.url).href,A=new URL(`tideline-w-CDczq9xd.webp`,import.meta.url).href,j=new URL(`atrium-t-CemVPAnL.webp`,import.meta.url).href,oe=new URL(`brass-t-CMNgDslm.webp`,import.meta.url).href,se=new URL(`kiln-t-BZ-CuoVJ.webp`,import.meta.url).href,ce=new URL(`orchard-t-BeKwOv0Q.webp`,import.meta.url).href,M=new URL(`signal-t-BhK6RIhk.webp`,import.meta.url).href,N=new URL(`tideline-t-5S5aL0ID.webp`,import.meta.url).href,le=new URL(`atrium-t1-DD18czj0.webp`,import.meta.url).href,ue=new URL(`atrium-t2-BqQUzeRk.webp`,import.meta.url).href,de=new URL(`atrium-t3-BlIDy2HL.webp`,import.meta.url).href,P=new URL(`atrium-t4-t0nEf-vI.webp`,import.meta.url).href,F=new URL(`atrium-w1-DCdhZBTk.webp`,import.meta.url).href,I=new URL(`atrium-w2-BXXqiFGt.webp`,import.meta.url).href,L=new URL(`atrium-w3-DvRl5Mle.webp`,import.meta.url).href,et=new URL(`atrium-w4-nBLQdEnP.webp`,import.meta.url).href,tt=new URL(`brass-t1-Ck-rQe5Q.webp`,import.meta.url).href,R=new URL(`brass-w1-DYOHhsK-.webp`,import.meta.url).href,nt=new URL(`kiln-t1-XqNwJ5mU.webp`,import.meta.url).href,rt=new URL(`kiln-t2-B69saZtP.webp`,import.meta.url).href,it=new URL(`kiln-t3-jk-Q2Aae.webp`,import.meta.url).href,at=new URL(`kiln-w1-CZ2kJ7nh.webp`,import.meta.url).href,ot=new URL(`kiln-w2-BH56lXcM.webp`,import.meta.url).href,z=new URL(`kiln-w3-CPK-Lq8r.webp`,import.meta.url).href,st=new URL(`tideline-t1-BSHpJR8-.webp`,import.meta.url).href,ct=new URL(`tideline-t2-DqgOFROO.webp`,import.meta.url).href,lt=new URL(`tideline-t3-Vm1B6qBn.webp`,import.meta.url).href,ut=new URL(`tideline-w1-wIb33P10.webp`,import.meta.url).href,dt=new URL(`tideline-w2-CATT-A67.webp`,import.meta.url).href,en=new URL(`tideline-w3-DJZGChrh.webp`,import.meta.url).href,tn=new URL(`nonprofits-133-Bst7OnhO.webp`,import.meta.url).href,nn=new URL(`nonprofits-160-Ccr69sGx.webp`,import.meta.url).href,rn=new URL(`nonprofits-178-CZapjIsH.webp`,import.meta.url).href,an=new URL(`nonprofits-213-CyBogOWU.webp`,import.meta.url).href,on=new URL(`nonprofits-216-B4vP_t1Z.webp`,import.meta.url).href,sn=new URL(`nonprofits-46-o4xbUzL5.webp`,import.meta.url).href,cn=new URL(`nonprofits-56-5U1Q7u6g.webp`,import.meta.url).href,B=new URL(`nonprofits-75-KPszt5yV.webp`,import.meta.url).href,ln=e=>e*e*(3-2*e),V=e=>Math.max(0,Math.min(1,e)),H=(e,t,n)=>{let r=V((n-e)/(t-e));return r*r*(3-2*r)},un=(e,t,n)=>e+(t-e)*n,U=(e,t)=>e.querySelector(t),W=(e,t)=>Array.from(e.querySelectorAll(t)),dn=e({SHELVES:()=>er,art:()=>cr,pitch:()=>sr,site:()=>lr}),er=[{y:-.36,wide:1},{y:-.1,wide:1},{y:.02,wide:1},{y:-.02,wide:1}],tr=1.5,nr=[{sec:0,x:-.62,tx:-.38,scale:1.02,ts:.56,shape:2,glaze:.62,col:0,z:-.52},{sec:0,x:.42,tx:.03,scale:1.12,ts:.92,shape:0,glaze:.86,col:0,z:-.66,tz:-.8},{sec:0,x:1.52,tx:.42,scale:1.18,ts:.6,shape:1,glaze:.74,col:0,z:-.58},{sec:1,x:.78,tx:.05,scale:1.27,ts:.98,shape:1,glaze:.95,col:0,z:-.66},{sec:2,x:-1.5,tx:-.3,scale:.98,ts:.74,shape:3,glaze:.8,col:2,z:-.5},{sec:2,x:-.7,tx:.24,scale:1,ts:.76,shape:3,glaze:.7,col:0,z:-.62},{sec:2,x:.55,tx:9,scale:1.08,ts:.6,shape:2,glaze:.9,col:2,z:-.6},{sec:2,x:1.72,tx:9,scale:.8,ts:.6,shape:0,glaze:.55,col:2,z:-.7},{sec:3,x:1,tx:.2,scale:1.3,ts:1,shape:4,glaze:.95,col:1,z:-.62}],rr=e=>new Float32Array(e*4),ir=rr(9),ar=rr(9),or=rr(4),sr=e=>2*e*tr,cr={frag:`
#define NV 9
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
`,cost:1.7,state(e){let t=e.aspect<1.2,n=sr(e.aspect),r=e.p*3*n,i=t?1:Math.min(1.12,e.aspect/1.6);return nr.forEach((r,a)=>{let o=r.sec*n,s=(e.ptr[0]??0)*.35+(e.still?0:Math.sin(e.t*.12+a)*.05);ir.set([o+(t?r.tx:r.x*i),er[r.sec].y*tr,t?r.ts:r.scale,r.shape],a*4),ar.set([r.glaze*(.82+.3*H(-.32,.3,e.p-r.sec/3)),s+a*1.9,r.col,t?r.tz??r.z:r.z],a*4)}),er.forEach((e,r)=>{let i=t?.05:.09;or.set([r===0?-9:r*n-n/2+i,r===3?3*n+9:r*n+n/2-i,e.y*tr,0],r*4)}),{uCam:[r,.62,6],uTgt:[r,.62,0],uLens:[6/tr,6,0],uShift:[0,-.62/tr],uV:{stride:4,data:ir},uG:{stride:4,data:ar},uShelf:{stride:4,data:or},uRed:un(2.66,2.34,H(.68,.98,e.p))*n,uPress:[e.extra.pi??-1,e.extra.pa??0,e.extra.py??0,e.extra.pr??0]}}},lr={key:`kiln`,name:`Kiln`,html:`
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
<p class="ki-foot">Sample design by Hudmeta</p>`,arrive:2.7,lean:.03,mount(e,t){let n=U(e,`.ki-track`),r=U(e,`.ki-nav`),i=W(e,`.ki-nav a`),a=U(e,`.ki-h`),o=U(e,`.ki-hint`),s=U(e,`.ki-foot`),c=U(e,`[data-scroll]`),l=-1,u=0,d=0,f=0,p=!1,m=0,h=1.6,g=0,_=0,v=0,y=0;document.documentElement.classList.contains(`no-gl`)&&(o.hidden=!0);let b=(t,n)=>{let r=h<1.2,i=sr(h),a=r?1:Math.min(1.12,h/1.6),o=(t/e.clientWidth*2-1)*h*tr+y*3*i,s=(1-n/e.clientHeight*2)*tr,c=-1,g=1e9;if(nr.forEach((e,t)=>{let n=r?e.ts:e.scale,l=e.sec*i+(r?e.tx:e.x*a),u=[1.52,1.02,.46,.5,.95][e.shape]*n,d=er[e.sec].y*tr+u,f=Math.abs(o-l)/(.6*n);f<1&&s>er[e.sec].y*tr-.05&&s<d+.08&&f<g&&(g=f,c=t)}),c<0)return;let _=nr[c],v=r?_.ts:_.scale,b=_.sec*i+(r?_.tx:_.x*a);l=c,f=.02,p=!0,m++,u=Math.asin(Math.max(-.92,Math.min(.92,(o-b)/(.52*v))))+(ir[0]*0+ar[c*4+1]||0),d=Math.max(.12,Math.min(1.45,(s-er[_.sec].y*tr)/v))};c.addEventListener(`pointerdown`,e=>{e.target.closest(`a,button`)||b(e.clientX,e.clientY)});let x=()=>{p=!1};return window.addEventListener(`pointerup`,x),window.addEventListener(`pointercancel`,x),{update(e){h=e.vw/e.vh,y=e.p,n.style.transform=`translate3d(${(-e.p*3*100).toFixed(4)}vw,0,0)`;let c=e.p*3,b=Math.min(2,Math.floor(c)),x=H(.32,.68,c-b),S=un(er[b].y,er[b+1].y,x);r.style.transform=`translateY(${((.5-S*.5)*e.vh).toFixed(1)}px)`;let C=(e.p-g)/Math.max(e.dt,.004);g=e.p;let ee=Math.min(e.dt,.033);v+=((Math.max(-1,Math.min(1,C*3))*22-_)*50-v*3.4)*ee,_+=v*ee,t||i.forEach((e,t)=>{e.style.transform=`rotate(${(_*(.7+t*.12)*(h<1.2?.4:1)).toFixed(2)}deg)`}),i.forEach((e,t)=>{Math.round(c)===t?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)});let w=e.arr,T=w<0?1-H(.55,1,1+w):H(.62,.95,w),te=t?0:H(.14,.3,Math.abs(c-Math.round(c)));r.style.opacity=(T*(1-te)).toFixed(3),r.style.pointerEvents=te>.6?`none`:``,a.style.clipPath=w>=1||t?``:w<0?`inset(0 -5% ${(H(.5,.95,1+w)*110).toFixed(1)}% -5%)`:`inset(-10% -5% ${((1-H(.45,.86,w))*115).toFixed(1)}% -5%)`;let E=(1-H(.02,.1,e.p))*e.inside*(w<0?0:T)*(m>1?0:1);o.style.opacity=E.toFixed(3);let D=H(.93,1,e.p);return s.style.opacity=D.toFixed(3),s.style.visibility=D<.02?`hidden`:``,l>=0&&(f=p||f<.35?Math.min(1.05,f+e.dt*(.75-f*.4)):Math.min(1.05,f+e.dt*.12*(1.05-f))),{pi:l,pa:u,py:d,pr:V(f)}}}}},ur=e({art:()=>ni,site:()=>ii,wave:()=>ei}),dr=e=>.02+5.2*V(e/.62)**1.25,ei=(e,t,n)=>e+.013*Math.sin(t*2.1+n*.9)+.007*Math.sin(t*5.3-n*1.35)+.003*Math.sin(t*13+n*2.1),ti=(e,t)=>dr(e.p)+t+(e=>e>=1?0:e<0?1.5*H(0,1,1+e):1.5*Math.exp(-e*4.6)*Math.cos(e*7.2)*(1-H(.8,1,e)))(e.arr),ni={frag:`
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
`,cost:1.15,state(e){let t=e.aspect<1.2;return{uCam:[0,0,0],uTgt:[0,un(.02,-.06,e.p),-1],uLens:[t?1.6:1.75,6,0],uShift:[0,-.31-.02*e.p],uLine:ti(e,e.extra.pull??0),uDeep:3.95*H(0,1,e.p)*.6+3.95*e.p*.4,uBuoyX:t?.98:2.75,uTall:un(1,1.7,H(.3,.64,e.p))}}},ri=`
<div class="td-in">
  <section class="td-s" style="--at:0"><p class="td-h">Come at low water. Stay until it turns.</p><p class="td-p td-r td-first">A few rooms on a slow coast.</p></section>
  <section class="td-s" style="--at:1"><div class="td-l td-b"><p class="td-t">Down here the day loses its edges.</p><p class="td-p">Swim before breakfast. Nobody is waiting.</p></div></section>
  <section class="td-s" style="--at:2"><div class="td-l td-m td-b"><p class="td-t">Everything leans with the current.</p><p class="td-p">Give it an afternoon and you will too.</p></div></section>
  <section class="td-s" style="--at:3"><div class="td-r td-b"><p class="td-t">Rest a while on the bottom.</p><p class="td-p">Then come up slowly.</p></div></section>
</div>`,ii={key:`tideline`,name:`Tideline`,html:`
<div class="site__scroll" data-scroll>
  <div class="td-tall">
    <i data-stop="0"></i><i data-stop=".3333"></i><i data-stop=".6667"></i><i data-stop="1"></i>
    <div class="td-pin">
      <div class="td-w td-air">${ri.replace(`<p class="td-h">Come at low water. Stay until it turns.</p>`,`<h3 class="td-h" tabindex="-1">Come at low water. Stay until it turns.</h3>`).replace(/<p class="td-t">(.*?)<\/p>/g,`<h4 class="td-t">$1</h4>`)}</div>
      <div class="td-w td-sea" aria-hidden="true">${ri}</div>
    </div>
  </div>
</div>

<p class="td-word"><a href="#library/tideline" data-go="0">Tideline</a></p>
<nav class="td-nav" aria-label="Depth"><i class="td-mark" aria-hidden="true"></i>
  <a href="#library/tideline" data-go="0">Air</a><a href="#library/tideline" data-go="1">Swim</a><a href="#library/tideline" data-go="2">Weed</a><a href="#library/tideline" data-go="3">Bed</a>
</nav>
<div class="td-grip" role="slider" tabindex="0" aria-label="Waterline" aria-orientation="vertical" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"><i aria-hidden="true"></i><span>Pull the water</span></div>
<div class="td-end"><a class="td-up" href="#library/tideline" data-go="0">Back to the surface</a><p>Sample design by Hudmeta</p></div>`,arrive:2.8,lean:.04,mount(e,t){let n=U(e,`.td-air`),r=U(e,`.td-sea`),i=W(e,`.td-in`),a=U(e,`.td-word`),o=W(e,`.td-nav a`),s=U(e,`.td-mark`),c=U(e,`.td-grip`),l=U(e,`.td-end`),u=U(e,`.td-nav`),d=0,f=0,p=0,m=!1,h=0,g=0;c.addEventListener(`pointerdown`,e=>{m=!0,c.classList.add(`by-hand`),c.setPointerCapture(e.pointerId),e.preventDefault(),c.focus({preventScroll:!0})}),c.addEventListener(`pointermove`,t=>{if(!m)return;let n=e.clientHeight;d=Math.max(-.8,Math.min(.9,1-t.clientY/n*2-dr(0)))});let _=()=>{m=!1};return c.addEventListener(`pointerup`,_),c.addEventListener(`pointercancel`,_),c.addEventListener(`blur`,()=>c.classList.remove(`by-hand`)),c.addEventListener(`keydown`,e=>{c.classList.remove(`by-hand`);let t=e.key===`ArrowUp`?.12:e.key===`ArrowDown`?-.12:0;t&&(e.preventDefault(),d=Math.max(-.8,Math.min(.9,d+t)))}),{update(e){Math.abs(e.y-h)>e.vh*.2&&!m&&(h=e.y,d=0);let _=Math.min(e.dt,.033);p+=((d-f)*46-p*(m?13:6.5))*_,f+=p*_,t&&(f=d),g=ti(e,f);let v=e.vw/e.vh,y=e.t,b=[];for(let t=0;t<=28;t++){let n=t/28;b.push(`${(n*100).toFixed(2)}% ${((.5-ei(g,(n*2-1)*v,y)*.5)*e.vh).toFixed(1)}px`)}let x=b.join(`,`);n.style.clipPath=g<-1.1?``:`polygon(0% 0%,100% 0%,${[...b].reverse().join(`,`)})`,r.style.clipPath=`polygon(${x},100% 100%,0% 100%)`,n.style.visibility=g>1.06?`hidden`:``,i.forEach(t=>{t.style.transform=`translate3d(0,${-e.y}px,0)`});let S=t=>{let n=t.offsetTop+t.offsetHeight/2+(t.parentElement===u?u.offsetTop-u.offsetHeight/2:0);return(.5-g*.5)*e.vh<n};a.classList.toggle(`wet`,S(a));let C=v<1.2&&!t?H(.34,.38,e.p)*(1-H(.88,.96,e.p)):0;a.style.opacity=C?(1-C).toFixed(3):``,a.style.pointerEvents=C>.5?`none`:``;let ee=.355*e.vh;o.forEach(e=>e.classList.toggle(`wet`,S(e)||e.offsetTop+e.offsetHeight/2+u.offsetTop-u.offsetHeight/2>ee));let w=Math.round(e.p*3);o.forEach((e,t)=>{t===w?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)});let T=o[0],te=o[3];s.style.transform=`translateY(${(T.offsetTop+T.offsetHeight/2+(te.offsetTop-T.offsetTop)*e.p).toFixed(1)}px)`;let E=(1-H(.03,.09,e.p))*(e.arr<0?0:H(.6,.9,e.arr))*e.inside;c.style.transform=`translateY(${((.5-g*.5)*e.vh).toFixed(1)}px)`,c.style.opacity=E.toFixed(3),c.style.visibility=E<.05?`hidden`:``,c.setAttribute(`aria-valuenow`,String(Math.round(d*100)));let D=H(.9,.99,e.p);return l.style.opacity=D.toFixed(3),l.style.visibility=D<.02?`hidden`:``,{pull:f}}}}},ai=e({BLOCKS:()=>ta,art:()=>oa,blockOf:()=>ra,site:()=>ca}),oi=`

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
`,si=[1,.831,0],ci=[.894,0,.169],li=[0,.278,.733],ui=[1,1,1],di=[.043,.043,.043],ea=[[si,di,0],[li,ui,1],[ci,ui,3],[ui,ci,2],[si,di,4]],ta=[{word:`LOUD`,ground:si,ink:di,box:[.06,-.12,1.13]},{word:`NEAR`,ground:ci,ink:ui,box:[-.06,.16,1.14]},{word:`LATE`,ground:li,ink:si,box:[.1,-.1,1.15]},{word:`DARK`,ground:di,ink:ci,box:[-.05,.2,1.14]}],na=new y(-.4,.52,.76).normalize(),ra=e=>Math.min(4,Math.max(0,Math.round(e*4))),ia=e=>e<1.2?[[-.37,.9],[-.31,-1.3]]:[[-e*.62,.92],[e*.12,-1.3]],aa=e=>e?{H:.2,gap:.016}:{H:.4,gap:.03},oa={frag:``,state:()=>({}),cost:.7,build:function(){let e=new S,t=new g(30,1,.1,40),n=new d(-3,3,2.4,-2.4,.1,12),r=[],i=new f(1,1,110,56);r.push(i);let a=new w(1024,1024,{depthBuffer:!0});a.depthTexture=new x(1024,1024),a.depthTexture.minFilter=l,a.depthTexture.magFilter=l,r.push(a,a.depthTexture);let o=new p,u={value:0},h={value:0},v={value:0},T=new Map,te=(e,t)=>{let n=e+(t?`t`:`w`),i=T.get(n);if(i)return i;let a=ta[e],o=t?1024:2048,l=t?1500:640,u=document.createElement(`canvas`);u.width=o,u.height=l;let d=u.getContext(`2d`),f=new ee(u);f.format=s,f.generateMipmaps=!0,f.minFilter=c,f.magFilter=b,f.anisotropy=8,r.push(f);let p=()=>{d.setTransform(1,0,0,1,0,0),d.fillStyle=`#000`,d.fillRect(0,0,o,l),d.fillStyle=`#fff`,d.font=`600px "Dela Gothic One"`,d.textAlign=`center`;let e=t?[a.word.slice(0,2),a.word.slice(2)]:[a.word],n=l/e.length;e.forEach((e,t)=>{let r=d.measureText(e),i=r.actualBoundingBoxAscent||440;d.setTransform((o-38)/r.width,0,0,n*.93/i,o/2,n*(t+.965)),d.fillText(e,0,0)}),f.needsUpdate=!0};return p(),document.fonts.load(`600px "Dela Gothic One"`,a.word).then(p).catch(()=>{}),T.set(n,f),f},E=(t,n,s,c)=>{let l={uT:u,uWind:h,uAt:{value:new _},uSize:{value:new _(1,1,0,0)},uPull:{value:new y},uSheet:{value:+!!t},uShadowM:{value:o},uA:{value:new y(...n)},uB:{value:new y(...s)},uMark:{value:c},uWord:{value:new y},uType:{value:null},uTypeBox:{value:new _(0,0,1,1)},uShadow:{value:a.depthTexture},uSun:{value:na},uFlash:v},d=new C({vertexShader:oi,fragmentShader:`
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
`,uniforms:l,side:2}),f=new C({vertexShader:oi,fragmentShader:`void main(){ gl_FragColor = vec4(1.); }`,uniforms:l,side:2}),p=new m(i,d);return p.frustumCulled=!1,e.add(p),r.push(d,f),{mesh:p,m:d,d:f,u:l}},D=ea.map(([e,t,n])=>E(!1,e,t,n)),ne=E(!0,si,di,0),O=new C({vertexShader:`
uniform vec4 uL; varying vec2 vU;
void main(){ vec2 a = uL.xy, b = uL.zw, d = normalize(b - a); vec2 p = mix(a, b, uv.y) + vec2(-d.y, d.x) * (uv.x - .5) * .026; vU = vec2(uv.x, uv.y * length(b - a)); gl_Position = projectionMatrix * viewMatrix * vec4(p, -.02, 1.); }
`,fragmentShader:`
precision highp float; varying vec2 vU;
void main(){ float s = fract(vU.y * 26. + vU.x * 1.4); float r = 1. - abs(vU.x * 2. - 1.); gl_FragColor = vec4(mix(vec3(.18, .18, .19), vec3(.62, .62, .6), r * (.45 + .55 * smoothstep(0., .5, s))), 1.); }
`,uniforms:{uL:{value:new _}},side:2}),k=new f(1,1),re=new m(k,O);re.frustumCulled=!1,e.add(re),r.push(O,k);let ie=new C({vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., .9999, 1.); }`,fragmentShader:`varying vec2 vUv; void main(){ gl_FragColor = vec4(mix(vec3(.93, .95, .97), vec3(1.), smoothstep(0., .6, vUv.y)), 1.); }`,depthWrite:!1}),ae=new f(1,1),A=new m(ae,ie);A.frustumCulled=!1,A.renderOrder=-1,e.add(A),r.push(ie,ae);let j=5;return{scene:e,camera:t,set(e,n){let r=e.aspect,i=r<1.2,a=ra(e.p);u.value=e.t,h.value=V(e.extra.wind??0);let o=3.4*n[2];t.position.set(n[0],n[1],o),t.rotation.set(0,0,0);let s=.1/o;t.projectionMatrix.makePerspective((-r-n[0])*s,(r-n[0])*s,(1-n[1])*s,(-1-n[1])*s,.1,40),t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),t.updateMatrixWorld();let c=a===0;if(j=c?5:2,re.visible=c,ne.mesh.visible=!c,A.visible=c,c){let[t,n]=ia(r);O.uniforms.uL.value.set(t[0],t[1],n[0],n[1]);let a=Math.hypot(n[0]-t[0],n[1]-t[1]),o=(n[0]-t[0])/a,s=(n[1]-t[1])/a,{H:c,gap:l}=aa(i);D.forEach((n,r)=>{let a=e.arr>=0?V((e.arr-r*.13)/.36):V(1-(1+e.arr-(4-r)*.12)/.4),u=a>=1?1:1-(1-a)**3+Math.sin(a*Math.PI*3)*.035*(1-a),d=.02+r*(c+l)+(1-u)*3.6,f=(i?[.8,.94,.86,.98,.9]:[1.72,1.9,1.78,1.96,1.8])[r];n.u.uAt.value.set(t[0]+o*d,t[1]+s*d,(r%2?.16:-.14)+r*.03,u),n.u.uSize.value.set(f,c*-s*1.12,r*1.9,o/-s*c*-s*1.12);let p=+((e.extra.who??-1)===r);n.u.uPull.value.set((e.extra.px??0)*p,(e.extra.py??0)*p,(e.extra.pz??0)*p),n.mesh.visible=a>.001})}else{let t=ta[a-1],n=ne.u;n.uA.value.fromArray(t.ground),n.uWord.value.fromArray(t.ink),n.uType.value=te(a-1,i),D.forEach((e,t)=>{e.mesh.visible=!1,e.u.uPull.value.set(0,0,0),e.u.uSize.value.set(1.9,.62,t*2.3+a,.2),e.u.uAt.value.set(-r*(t?.1:1.05)+.25*a-1,(t?-.35:.95)+1,1.7,1)});let o=r*2*1.5;n.uSize.value.set(o,3.1,a*2.3,0),n.uAt.value.set(0,0,0,1);let s=r*2*(i?1.12:t.box[2]);n.uTypeBox.value.set(i?0:t.box[0]*r*.5,i?[.02,.12,-.1,.12][a-1]:t.box[1],s,i?s*1.18:s*.3125*1.12),n.uPull.value.set(e.extra.px??0,e.extra.py??0,e.extra.pz??0)}},before(t){n.position.copy(na).multiplyScalar(6),n.lookAt(0,0,0),n.updateMatrixWorld(),n.updateProjectionMatrix(),o.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse);let r=D.map(e=>e.mesh.visible),i=ne.mesh.visible,s=re.visible,c=A.visible;D.forEach((e,t)=>{e.mesh.material=e.d,e.u.uShadow.value=null,e.mesh.visible=t<j&&(j<5||r[t])}),ne.mesh.visible=!1,ne.u.uShadow.value=null,re.visible=!1,A.visible=!1,t.setRenderTarget(a),t.clear(),t.render(e,n),D.forEach(e=>{e.mesh.material=e.m,e.u.uShadow.value=a.depthTexture}),D.forEach((e,t)=>{e.mesh.visible=r[t]}),ne.mesh.visible=i,ne.u.uShadow.value=a.depthTexture,re.visible=s,A.visible=c},dispose(){r.forEach(e=>e.dispose())}}}},sa=e=>`<svg viewBox="0 0 60 40" aria-hidden="true">${e}</svg>`,ca={key:`signal`,name:`Signal`,html:`
<div class="site__scroll" data-scroll>
  <section class="si-s si-0" data-stop="0"><h3 class="si-h" tabindex="-1">Be there by dark.</h3><p class="si-l">One night on the harbor wall. Bring a coat and somebody loud.</p></section>
  <section class="si-s si-1" data-stop=".25"><h4 class="si-w">Loud</h4><p class="si-l">You will hear it before you see it.</p></section>
  <section class="si-s si-2" data-stop=".5"><h4 class="si-w">Near</h4><p class="si-l">Follow the flags down to the water. They are hard to miss.</p></section>
  <section class="si-s si-3" data-stop=".75"><h4 class="si-w">Late</h4><p class="si-l">It starts when the light goes and stops when you do.</p></section>
  <section class="si-s si-4" data-stop="1"><h4 class="si-w">Dark</h4><p class="si-l">This is the part you came for.</p><p class="si-foot"><b>Signal</b> Sample design by Hudmeta</p></section>
</div>
<nav class="si-nav" aria-label="Signal">
  <a href="#library/signal" data-go="1">LOUD_FLAG<span>Loud</span></a><a href="#library/signal" data-go="2">NEAR_FLAG<span>Near</span></a><a href="#library/signal" data-go="3">LATE_FLAG<span>Late</span></a><a href="#library/signal" data-go="4">DARK_FLAG<span>Dark</span></a>
</nav>`.replace(`LOUD_FLAG`,sa(`<path fill="#FFD400" d="M0 0h60v40H0z"/><path fill="#0B0B0B" d="M30 0h30v20H30zM0 20h30v20H0z"/>`)).replace(`NEAR_FLAG`,sa(`<path fill="#E4002B" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="9" d="M0 0l60 40M60 0L0 40"/>`)).replace(`LATE_FLAG`,sa(`<path fill="#0047BB" d="M0 0h60v40H0z"/><path fill="#fff" d="M18 12h24v16H18z"/>`)).replace(`DARK_FLAG`,sa(`<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#E4002B" d="M30 0h30v40H30z"/>`)),arrive:1.7,lean:.05,mount(e,t){let n=W(e,`.si-nav a`),r=U(e,`.si-nav`),i=W(e,`.si-s`),a=U(e,`.si-h`),o=U(e,`.si-0 .si-l`),s=U(e,`[data-scroll]`),c=document.documentElement.classList.contains(`no-gl`),l=1.6,u=0,d=-1,f=!1,p=0,m=0,h=0,g=0,_=0,v=0,y=[0,0,0],b=[0,0,0],x=[0,0,0],S=t=>[(t.clientX/e.clientWidth*2-1)*l,1-t.clientY/e.clientHeight*2];s.addEventListener(`pointerdown`,e=>{if(e.target.closest(`a,button`))return;let[t,n]=S(e);if(u===0){let[e,t]=ia(l),{H:r,gap:i}=aa(l<1.2),a=(e[1]-t[1])/Math.hypot(t[0]-e[0],t[1]-e[1]);d=Math.max(0,Math.min(4,Math.floor((e[1]-n-.03)/((r+i)*a))))}else d=9,x[0]=y[0]=t,x[1]=y[1]=n;f=!0,p=t,m=n,h=y[0],g=y[1]}),s.addEventListener(`pointermove`,e=>{if(!f)return;let[t,n]=S(e);u===0?(x[0]=Math.max(-1.1,Math.min(.7,h+(t-p))),x[1]=Math.max(-.8,Math.min(.8,g+(n-m))),x[2]=.45):(x[0]=t,x[1]=n)});let C=()=>{f=!1};return window.addEventListener(`pointerup`,C),window.addEventListener(`pointercancel`,C),{update(s){l=s.vw/s.vh;let p=ra(s.p);p!==u&&(u=p,d=-1,f=!1,y.fill(0),b.fill(0),x.fill(0),_=1);let m=Math.min(s.dt,.033);u===0?f||x.fill(0):x[2]=f?.55:0;for(let e=0;e<3;e++)u!==0&&e<2?y[e]=x[e]:(b[e]+=((x[e]-y[e])*(f?160:210)-b[e]*(f?20:7))*m,y[e]+=b[e]*m);let h=Math.abs(s.y-v)/Math.max(s.dt,.004)/s.vh;v=s.y,_+=(V(h*.5)-_)*(1-Math.exp(-s.dt/(h*.5>_?.06:.7))),c||i.forEach((e,t)=>{e.classList.toggle(`on`,t===p)}),e.dataset.block=String(p),n.forEach((e,t)=>{t+1===p?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)});let g=s.arr,S=t?1:g<0?g>-.75?0:1:+(g>.72);return a.style.visibility=o.style.visibility=S?``:`hidden`,n.forEach((e,n)=>{e.style.visibility=t||(g<0?g<-.8+n*.05:g>.74+n*.06)?``:`hidden`}),r.dataset.on=String(S),{wind:t?0:_,who:d,px:y[0],py:y[1],pz:y[2]}}}}},la=e({art:()=>da,site:()=>eo}),ua=function(e){return t=>{let n=0;for(;n<e.length-2&&t>e[n+1][0];)n++;let r=e[n],i=e[n+1],a=ln(Math.max(0,Math.min(1,(t-r[0])/(i[0]-r[0]))));return r.slice(1).map((e,t)=>e.map((e,n)=>e+(i[t+1][n]-e)*a))}}([[0,[.86,.135,.36,0,0],[.6,1.9,5.6],[.6,1.9,-13],[.2],[2.3,.24]],[.25,[.55,.4,.14,0,0],[-1.7,1.8,2.6],[.6,1.8,-13],[.2],[.4,.22]],[.5,[.35,1.38,0,0,0],[2.7,5.7,5.2],[2.7,5.7,-13],[-.36],[2,-.42]],[.75,[.66,.34,.62,.1,.2],[1.6,2.2,-.6],[4.4,2.2,-13],[.16],[1.75,.2]],[1,[1.02,.1,1,1.15,1],[1.3,1.9,5],[1.3,1.9,-13],[.2],[2.3,.24]]]),da={frag:`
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
`,state(e){let[t,n,r,i,a]=ua(e.p),o=t[0]+(e.extra.sun??0)*.9,s=Math.max(.06,t[1]+(e.extra.lift??0)*.5),c=t[2],l=e.aspect<1.2;l&&(n[0]+=a[0],r[0]+=a[0]);let u=[-Math.cos(s)*Math.cos(o),Math.sin(s),Math.cos(s)*Math.sin(o)],d=(e,t)=>e+(t-e)*c;return{uCam:n,uTgt:r,uLens:[l?1.72:2.36,17,0],uShift:[0,l?a[1]:i[0]],uSun:u,uSunC:[d(1.05,1.2),d(.98,.7),d(.86,.36)],uSky:[d(.74,.72),d(.825,.72),d(.885,.8)],uDoorA:t[3],uEve:t[4]}}},eo={key:`atrium`,name:`Atrium`,html:`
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
</nav>`,arrive:2.6,lean:.05,mount(e,t){let n=W(e,`.at-v`),r=U(e,`.at-nav`),i=U(e,`.at-plan`),a=U(e,`.at-word`),o=e.querySelector(`.r`),s=e.querySelector(`.c`),c=U(e,`.at-sun input`),l=U(e,`.at-sun`);s.innerHTML=[-13.2,-9.1,-5,-.9,3.2].map(e=>`<circle cx="-6.2" cy="${e+.35}" r=".42"/>`).join(``);let u=e=>{r.setAttribute(`aria-expanded`,String(e)),r.textContent=e?`Close`:`Plan`,i.classList.toggle(`is-open`,e),i.toggleAttribute(`inert`,!e)};r.addEventListener(`click`,()=>u(r.getAttribute(`aria-expanded`)!==`true`)),i.addEventListener(`click`,()=>u(!1)),e.addEventListener(`keydown`,e=>{e.key===`Escape`&&r.getAttribute(`aria-expanded`)===`true`&&(e.stopPropagation(),u(!1),r.focus())});let d=0,f=0,p=0,m=0,h=!1,g=0,_=U(e,`[data-scroll]`);_.addEventListener(`pointerdown`,e=>{e.target.closest(`a,button`)||(h=!0,m=e.clientX)}),_.addEventListener(`pointermove`,e=>{h&&(d=Math.max(-1,Math.min(1,d+(e.clientX-m)/innerWidth*1.7)),m=e.clientX,c.value=String(Math.round(d*100)))});let v=()=>{h=!1};return _.addEventListener(`pointerup`,v),_.addEventListener(`pointercancel`,v),_.addEventListener(`pointerleave`,v),c.addEventListener(`input`,()=>{d=Number(c.value)/100}),{update(e){Math.abs(e.y-g)>e.vh*.35&&(g=e.y,h||(d=0,c.value=`0`)),p+=((d-f)*60-p*13)*Math.min(e.dt,.033),f+=p*Math.min(e.dt,.033),t&&(f=d);let i=Math.abs(e.arr);t||n.forEach((t,n)=>{let r=((e,t,n,r)=>1-H(n,n+r,Math.abs(e-t)))(e.p,n*.25,n===0?.035:.06,.07)*(n===0?H(.5,.95,i):1);t.style.opacity=r.toFixed(3),t.style.visibility=r<.01?`hidden`:``,t.style.pointerEvents=r<.5?`none`:``});let s=H(.72,1,i);r.style.opacity=s.toFixed(3),a.style.opacity=(s*(e.vw/e.vh<1.2&&!t?1-H(.02,.08,e.p):1)).toFixed(3),l.style.opacity=(s*e.inside*(1-H(.88,.96,e.p))).toFixed(3);let[u]=ua(e.p);return o.setAttribute(`transform`,`translate(1.2 -4) rotate(${(-90+(u[0]+f*.9)*180/Math.PI*-1).toFixed(1)})`),{sun:f}}}}},to=e({art:()=>lo,site:()=>es}),no=26,ro=`
precision highp float;
uniform vec4 uF[${no}];   // x, y, radius, kind
uniform float uAspect;
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
`,io=`
${ro}
varying vec2 vP; varying vec4 vF; varying vec4 vR; varying vec2 vW;
const vec3 L = vec3(-.48, .70, .53);
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - r; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float gM;   // 0 skin, 1 stem, 2 leaf
vec3 tip(vec3 p){ // each one leans its own way toward the viewer
  p.xy = rot(-vR.x) * p.xy;
  p.yz = rot(.42 + .5 * (fract(vR.y * 7.3) - .4)) * p.yz;
  p.xz = rot(vR.y * 6.28) * p.xz;
  return p;
}
float leaf(vec3 p, vec3 at, float a, float s){
  p -= at; p.xz = rot(a) * p.xz; p /= s;
  p.y -= .22 * sin(clamp(p.x, 0., 1.) * 2.6);
  float w = .30 * sin(3.1416 * pow(clamp(p.x, 0.001, 1.), .72));
  float d = max(abs(p.z) - w, max(-p.x, p.x - 1.));
  p.y += abs(p.z) * -.35;
  return max(d, abs(p.y) - .018) * s * .6;
}
float map(vec3 p){
  vec3 q = tip(p);
  float k = vF.w, d, st = 9., lf = 9.;
  if (k < .5) { // pear
    d = smin(length(q - vec3(0., -.22, 0.)) - .80, length((q - vec3(.03, .52, 0.)) * vec3(1., .86, 1.)) - .42, .55);
    d += .05 * exp(-pow(length(q.xz) / .12, 2.)) * smoothstep(.7, .95, q.y);
    st = min(cap(q, vec3(.03, .88, 0.), vec3(.07, 1.12, .02), .035), cap(q, vec3(.07, 1.12, .02), vec3(.17, 1.3, .05), .042));
    if (vR.y > .45) lf = leaf(q, vec3(.06, 1.05, 0.), 2.4, .72);
  } else if (k < 1.5) { // plum
    d = length(q * vec3(1., .95, 1.)) - .95;
    d += .085 * exp(-pow(q.x / .10, 2.)) * smoothstep(-.4, .7, q.z + q.y * .4);
    d += .16 * exp(-pow(length(q.xz) / .16, 2.)) * step(0., q.y);
    st = cap(q, vec3(0., .82, 0.), vec3(.06, 1.2, .03), .032);
    if (vR.y > .6) lf = leaf(q, vec3(.02, 1.0, 0.), 1.1, .8);
  } else if (k < 2.5) { // lemon
    vec3 e = q.yxz; float ax = abs(e.x);
    float r = .74 * sqrt(max(1. - pow(min(ax / .98, 1.), 2.4), 0.)) + .13 * exp(-pow((ax - .98) / .16, 2.));
    d = (length(e.yz) - r) * .62; d = max(d, ax - 1.16);
    if (vR.y > .55) { st = cap(q, vec3(0., 1.08, 0.), vec3(.03, 1.26, 0.), .04); lf = leaf(q, vec3(0., 1.15, 0.), .6, .95); }
  } else { // tomato
    float a = atan(q.z, q.x);
    float top = smoothstep(.1, .9, abs(q.y));
    float R = .98 + .035 * cos(a * 5.) * top + .02 * cos(a * 3. + 1.) * top;
    d = length(q * vec3(1., 1.22, 1.)) - R;
    d += .22 * exp(-pow(length(q.xz) / .24, 2.)) * step(0., q.y);
    d *= .8;
    // the star of the calyx lies along the shoulder
    float rr = length(q.xz), sec = abs(mod(a + 3.1416, 1.2566) - .6283);
    float wid = .13 * (1. - rr / .62) * smoothstep(0., .12, rr) + .03;
    float yy = q.y - (.70 - .30 * rr * rr + .06 * sin(rr * 9.));
    lf = max(max(rr * (.6283 - sec) * 0. + rr * sin(sec) - wid, rr - .60), abs(yy) - .022) * .55;
    st = cap(q, vec3(0., .62, 0.), vec3(.07, .98, .03), .042);
  }
  gM = 0.;
  if (st < d) { d = st; gM = 1.; }
  if (lf < d) { d = lf; gM = 2.; }
  return d;
}
void main(){
  float z = 1.6, d = 9., md = 9.;
  bool hit = false; vec3 p;
  for (int i = 0; i < 44; i++) {
    p = vec3(vP, z); d = map(p); md = min(md, d);
    if (d < .004) { hit = true; break; }
    z -= d; if (z < -1.5) break;
  }
  float px = fwidth(vP.x) * 1.2;
  if (!hit && md > px) discard;
  if (!hit) p = vec3(vP, 0.);
  float m = gM; map(p); m = hit ? gM : m;
  vec2 e = vec2(1., -1.) * .006;
  vec3 n = normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
  if (n.z < .02) n = normalize(vec3(n.xy, .02));
  vec3 q = tip(p); float k = vF.w, sd = vR.y;
  vec3 skin, deep; float wax = 1., rough = 0.;
  if (k < .5) {
    float bl = smoothstep(.1, .75, vn(q.xy * 1.3 + sd * 9.) * .6 + .4 * (q.x * .5 + .5));
    skin = mix(vec3(.72, .78, .30), vec3(.93, .74, .34), .5 + .5 * sin(q.y * 1.4 + sd * 5.)); skin = mix(skin, vec3(.88, .38, .22), bl * .55 * step(.35, sd));
    skin *= 1. - .22 * smoothstep(.80, .92, vn(q.xy * 34. + q.z * 20.)); deep = vec3(.95, .86, .45); wax = .7;
  } else if (k < 1.5) {
    skin = mix(vec3(.28, .07, .22), vec3(.52, .10, .24), vn(q.xy * 1.6 + sd * 20.)); deep = vec3(.75, .16, .22);
    float bloom = smoothstep(.25, .8, vn(q.xz * 2.4 + sd * 7.) * .7 + .3 * vn(q.xy * 9.)); skin = mix(skin, vec3(.56, .46, .66), bloom * .42); wax = .75; rough = bloom;
  } else if (k < 2.5) {
    skin = mix(vec3(1., .84, .20), vec3(.97, .90, .42), vn(q.xy * 2. + sd)); deep = vec3(1., .92, .45); wax = .8;
    float pit = vn(q.xy * 17. + q.z * 13.) + .5 * vn(q.yz * 31.); n = normalize(n + (vec3(vn(q.xy * 17. + q.z * 13. + 3.), vn(q.yz * 17. + 11.), pit * .5) - .55) * .13);
    skin = mix(skin, vec3(.62, .72, .24), .5 * smoothstep(.8, 1.1, abs(q.y)));
  } else {
    skin = mix(vec3(.94, .22, .14), vec3(.98, .36, .16), vn(q.xz * 1.7 + sd * 11.) * .7); deep = vec3(1., .34, .14);
    skin = mix(skin, vec3(.96, .56, .22), .35 * smoothstep(.45, .8, q.y));
  }
  if (m > .5 && m < 1.5) { skin = vec3(.36, .28, .14); deep = skin; wax = .1; }
  if (m > 1.5) { float v = abs(fract(q.x * 5. + q.z * 5.) - .5); skin = mix(vec3(.12, .48, .23), vec3(.26, .60, .26), v); deep = vec3(.45, .75, .25); wax = .45; }
  // what the neighbours keep out, and the color they send back
  vec3 wp = vec3(vW, p.z * vF.z); float occ = 1.; vec3 spill = vec3(0.); float shd = 1.;
  for (int i = 0; i < ${no}; i++) {
    vec3 c = vec3(uF[i].xy, 0.); float R = uF[i].z;
    vec3 to = c - wp; float dd = length(to);
    if (dd > .75 || length(uF[i].xy - vF.xy) < .001) continue;
    float cs = max(dot(n, to / dd), 0.);
    float f = clamp(R * R / (dd * dd), 0., 1.);
    occ *= 1. - .85 * f * (cs * .75 + .25) * smoothstep(1.5 * R, .95 * R, dd - R * .12);
    float ko = uF[i].w; vec3 kc = ko < .5 ? vec3(.85, .75, .35) : ko < 1.5 ? vec3(.45, .12, .25) : ko < 2.5 ? vec3(1., .85, .3) : vec3(.95, .25, .15);
    spill += kc * f * cs * .22;
    // its shadow
    float b = dot(to, L); if (b > 0.) { float h = length(to - L * b); shd *= mix(1., smoothstep(R * .62, R * 1.15, h), .72); }
  }
  float nl = dot(n, L);
  float wrap = clamp((nl + .42) / 1.42, 0., 1.);
  float dif = mix(wrap * wrap, max(nl, 0.), .35);
  vec3 col = skin * (dif * 1.05 * shd * vec3(1., .985, .95) + vec3(1., .86, .88) * (.34 + .16 * n.y) * occ);
  // light that has been inside the flesh comes out warm around the edge of the shadow
  float sss = smoothstep(.45, -.1, nl) * smoothstep(-.75, -.05, nl);
  col += deep * skin * sss * .42 * mix(.5, 1., shd) * (m > .5 ? .3 : 1.);
  col += skin * spill * occ;
  float fr = pow(1. - clamp(n.z, 0., 1.), 3.2);
  col += mix(vec3(1., .80, .84), skin, .25) * fr * .42 * occ;
  // a tall soft window, and a smaller one behind it
  vec3 r = reflect(vec3(0., 0., -1.), n);
  vec2 w = vec2(dot(r, normalize(vec3(.80, .35, .40))), dot(r, normalize(vec3(-.1, .75, -.62))));
  float win = smoothstep(.27, .15, abs(w.x + .02)) * smoothstep(.31, .17, abs(w.y - .30)) * step(0., dot(r, L));
  col += vec3(1., .99, .97) * win * wax * .72 * mix(.35, 1., shd) * (1. - .5 * rough);
  col += vec3(1.) * pow(max(dot(r, L), 0.), 14.) * .12 * wax * shd;
  col *= mix(.72, 1., occ);
  col = mix(col, 1. - exp(-(col - .75) / .25) * .25, step(.75, col));
  float a = hit ? 1. : 1. - smoothstep(0., px, md);
  gl_FragColor = vec4(col, a);
}
`,ao=`
${ro}
uniform vec4 uView;
varying vec2 vUv;
void main(){
  vec2 p = (vUv * 2. - 1.) * vec2(uAspect, 1.) / uView.z;
  vec3 c = vec3(1., .722, .796);
  c *= 1.02 - .05 * length(p - vec2(-.5, .5)) + .015 * vn(p * 3.);
  // soft shadows on the painted wall just behind
  float s = 1., t = 1.;
  for (int i = 0; i < ${no}; i++) {
    float R = uF[i].z; vec2 o = p - uF[i].xy - vec2(.38, -.46) * R;
    s *= 1. - .50 * exp(-pow(length(o) / (R * 1.02), 4.));
    t *= 1. - .22 * exp(-dot(o, o) / (R * R * 2.6));
  }
  c = mix(vec3(.80, .30, .44), c, .35 + .65 * s * t);
  gl_FragColor = vec4(c, 1.);
}
`,oo=e=>()=>((e=e*16807%0x7fffffff)-1)/0x7ffffffe,G=new class{constructor(){a(this,`b`,[]),a(this,`segs`,[]),a(this,`floor`,!0),a(this,`A`,1.6),a(this,`scale`,1),a(this,`grab`,-1),a(this,`gx`,0),a(this,`gy`,0),a(this,`r`,oo(4242));let e=[3,0,2,1,3,2,0,1,3,1,2,0,1,3,0,2,1,3,2,1,0,3,1,2,3,0],t=[.172,.112,.135,.158];for(let n=0;n<no;n++){let r=e[n];this.b.push({x:0,y:9,px:0,py:9,a:0,w:0,r:t[r]*(.9+this.r()*.24),k:r,s:this.r(),m:1})}}spawn(e,t=1,n=0){e.x=(this.r()*2-1)*(this.A-e.r)*t,e.y=1.15+e.r+n+this.r()*1.7,e.px=e.x+(this.r()-.5)*.012,e.py=e.y+.02,e.a=this.r()*6.28,e.w=(this.r()-.5)*3}reset(e){this.A=e,this.scale=e<1.2?.6:Math.min(1.1,.75+e*.18),this.r=oo(4242),this.b.forEach((t,n)=>{this.spawn(t,.9),e<1.2&&n%4==1&&this.sink(t)})}sink(e){e.y=-.62+this.r()*.2,e.py=e.y,e.px=e.x}pour(){this.b.forEach((e,t)=>{e.x=this.A*.62+(this.r()-.5)*.35,e.y=1.1+t*.075,e.px=e.x+.022+this.r()*.018,e.py=e.y+.008,e.w=this.r()*8-2})}step(e){let t=e/3,n=-3.4*t*t,r=this.scale;for(let e=0;e<3;e++){for(let e of this.b){let r=(e.x-e.px)*.9992,i=(e.y-e.py)*.9992;e.px=e.x,e.py=e.y,e.x+=r,e.y+=i+n,e.a+=e.w*t}if(this.grab>=0){let e=this.b[this.grab],t=(this.gx-e.x)*.22,n=(this.gy-e.y)*.22;e.x+=t,e.y+=n}for(let e=0;e<3;e++)for(let e=0;e<no;e++){let n=this.b[e],i=n.r*r;for(let a=e+1;a<no;a++){let e=this.b[a],o=e.r*r,s=e.x-n.x,c=e.y-n.y,l=(i+o)*.965,u=s*s+c*c;if(u>=l*l||u<1e-9)continue;let d=Math.sqrt(u),f=(l-d)/d,p=o*o/(i*i+o*o),m=1-p,h=s*f,g=c*f;n.x-=h*p,n.y-=g*p,e.x+=h*m,e.y+=g*m;let _=-c/d,v=s/d,y=(n.x-n.px-(e.x-e.px))*_+(n.y-n.py-(e.y-e.py))*v,b=y*.06;n.x-=b*_,n.y-=b*v,e.x+=b*_,e.y+=b*v,n.w+=(y/t/i-n.w)*.02,e.w+=(y/t/o-e.w)*.02}let a=(e,r,a)=>{n.x+=e*a,n.y+=r*a;let o=n.x-n.px,s=n.y-n.py,c=o*e+s*r,l=-r,u=o*l+s*e,d=c<-.004?-c*.28:0;n.px=n.x-(l*u*.985+e*d),n.py=n.y-(e*u*.985+r*d),n.w+=(-u/t/i*-1-n.w)*.25};for(let e of this.segs){let t=e.bx-e.ax,r=e.by-e.ay,o=t*t+r*r,s=V(((n.x-e.ax)*t+(n.y-e.ay)*r)/o),c=e.ax+t*s,l=e.ay+r*s,u=n.x-c,d=n.y-l,f=Math.hypot(u,d)||1e-6,p=-r/Math.sqrt(o),m=t/Math.sqrt(o),h=u*p+d*m;f<i&&h>-i*.35&&(h>=0?a(u/f,d/f,i-f):a(p,m,i-h))}this.floor&&n.y<-1+i&&a(0,1,-1+i-n.y),n.x<-this.A+i&&(n.x=-this.A+i,n.w*=.9),n.x>this.A-i&&(n.x=this.A-i,n.w*=.9)}for(let e of this.b){let n=e.x-e.px,r=e.y-e.py,i=Math.hypot(n,r),a=7*t;i>a&&(e.px=e.x-n/i*a,e.py=e.y-r/i*a),e.w=Math.max(-14,Math.min(14,e.w))}}}settle(e=420){for(let t=0;t<e;t++)this.step(1/60);this.b.forEach(e=>{e.px=e.x,e.py=e.y,e.w*=.2})}},so=new Float32Array(104),co=new Float32Array(104),lo={frag:``,state:()=>({}),cost:1,build:function(){let e=new S,t=new d(-1,1,1,-1,0,1),n=[],r={value:so},i={value:new _(0,0,1,1.6)},a={value:1.6},o=new f(1,1),s=new C({vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }`,fragmentShader:ao,uniforms:{uF:r,uView:i,uAspect:a},depthTest:!1,depthWrite:!1}),c=new m(o,s);c.frustumCulled=!1,c.renderOrder=0,e.add(c);let l=new u;l.index=o.index,l.setAttribute(`position`,o.getAttribute(`position`)),l.setAttribute(`uv`,o.getAttribute(`uv`)),l.instanceCount=no;let p=new h(new Float32Array(104),4),g=new h(new Float32Array(104),4);p.setUsage(v),g.setUsage(v),l.setAttribute(`aF`,p),l.setAttribute(`aR`,g);let y=new C({vertexShader:`
attribute vec4 aF;       // x, y, radius, kind
attribute vec4 aR;       // angle, seed, depth, spare
uniform vec4 uView;      // eye x, eye y, scale, aspect
varying vec2 vP; varying vec4 vF; varying vec4 vR; varying vec2 vW;
void main(){
  vP = position.xy * 2. * 1.75;
  vF = aF; vR = aR;
  vec2 c = aF.xy;
  vW = c + vP * aF.z;
  vec2 s = (vW - uView.xy * aR.z * .5) * uView.z;
  gl_Position = vec4(s.x / uView.w, s.y, 0., 1.);
}
`,fragmentShader:io,uniforms:{uF:r,uView:i,uAspect:a},transparent:!0,depthTest:!1,depthWrite:!1}),b=new m(l,y);return b.frustumCulled=!1,b.renderOrder=1,e.add(b),n.push(o,s,l,y),{scene:e,camera:t,set(e,t){a.value=e.aspect,i.value.set(t[0],t[1],1/(1+(t[2]-1)*.16),e.aspect),p.array.set(so),g.array.set(co),p.needsUpdate=!0,g.needsUpdate=!0},dispose(){n.forEach(e=>e.dispose())}}}},uo={"or-arch":[[0,.3],[.015,.19],[.05,.095],[.115,.03],[.215,0],[.785,0],[.885,.03],[.95,.095],[.985,.19],[1,.3]],"or-oval":[[0,.5],[.03,.33],[.12,.17],[.26,.055],[.42,.007],[.58,.007],[.74,.055],[.88,.17],[.97,.33],[1,.5]],"or-rib":[[0,.24],[.064,.23],[.066,0],[.934,0],[.936,.23],[1,.24]],"or-tick":[[0,0],[1,0]]},es={key:`orchard`,name:`Orchard`,html:`
<div class="site__scroll" data-scroll>
  <section class="or-s or-1" data-stop="0"><div class="or-l or-arch" style="--t:-4deg"><svg viewBox="0 0 640 430" preserveAspectRatio="none" aria-hidden="true"><path fill="#1E7A3C" d="M0 430V122C0 46 58 0 140 0h360c82 0 140 46 140 122v308z"/><path fill="none" stroke="#FFE08A" stroke-width="5" d="M18 412V126C18 58 68 18 144 18h352c76 0 126 40 126 108v286z"/></svg><h3 class="or-h" tabindex="-1">Picked this <span>morning.</span> <span>Gone by four.</span></h3></div>
    <p class="or-l or-dot" style="--t:9deg"><svg viewBox="0 0 200 200" aria-hidden="true"><path fill="#F0402B" d="M100 0l17 14 21-8 11 19 23 1 4 22 22 9-4 22 18 14-12 19 8 21-19 12-1 23-22 4-9 22-22-4-14 18-19-12-21 8-12-19-23-1-4-22-22-9 4-22L0 118l12-19-8-21 19-12 1-23 22-4 9-22 22 4z"/></svg><span>Roll one my way</span></p></section>
  <section class="or-s or-2" data-stop=".3333"><div class="or-l or-oval" style="--t:5deg"><svg viewBox="0 0 700 400" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="350" cy="200" rx="350" ry="200" fill="#FFE08A"/><ellipse cx="350" cy="200" rx="330" ry="182" fill="none" stroke="#F0402B" stroke-width="6"/></svg><h4 class="or-t">Take the bruised one.</h4></div>
    <p class="or-l or-slip" style="--t:-6deg">That is where the sugar went. Anyone who grows them will tell you.</p></section>
  <section class="or-s or-3" data-stop=".6667"><div class="or-l or-rib" style="--t:-5deg"><svg viewBox="0 0 900 260" preserveAspectRatio="none" aria-hidden="true"><path fill="#A32416" d="M0 60h110v200H0l46-100zM900 60H790v200h110l-46-100z"/><path fill="#F0402B" d="M58 0h784v214H58z"/><path fill="none" stroke="#FFE08A" stroke-width="5" d="M76 16h748v182H76z"/></svg><h4 class="or-t">Bring a bag.</h4></div>
    <p class="or-l or-slip or-slip2" style="--t:4deg">Bring two if the plums are in.</p></section>
  <section class="or-s or-4" data-stop="1"><div class="or-l or-tick" style="--t:3deg"><svg viewBox="0 0 760 360" preserveAspectRatio="none" aria-hidden="true"><path fill="#2A1020" d="M0 0h760v130a50 50 0 000 100v130H0V230a50 50 0 000-100z"/><path fill="none" stroke="#FFB8CB" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round" d="M560 20v320"/></svg><h4 class="or-t">Come back Saturday.</h4><p class="or-stub">Same corner, new fruit.</p></div>
    <a class="or-l or-go" style="--t:-3deg" href="#library/orchard" data-go="0">Tip the crate again</a><p class="or-foot">Sample design by Hudmeta</p></section>
</div>
<svg class="or-crate" viewBox="0 0 440 320" aria-hidden="true"><defs>
  <linearGradient id="orW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0C68A"/><stop offset=".55" stop-color="#DDA65C"/><stop offset="1" stop-color="#B87B38"/></linearGradient>
  <linearGradient id="orP" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D89C50"/><stop offset=".5" stop-color="#C0843C"/><stop offset="1" stop-color="#8E5A26"/></linearGradient>
  <linearGradient id="orI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2010"/><stop offset="1" stop-color="#6A3F1D"/></linearGradient>
  <radialGradient id="orF" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#FF9A6E"/><stop offset=".35" stop-color="#F0402B"/><stop offset="1" stop-color="#A81F14"/></radialGradient></defs>
  <path fill="url(#orI)" d="M8 6h424v306H8z"/>
  <g fill="url(#orW)"><path d="M4 12h432v80H4z"/><path d="M4 114h432v84H4z"/><path d="M4 220h432v84H4z"/></g>
  <g fill="none" stroke="#9C642A" stroke-opacity=".5" stroke-width="1.6"><path d="M40 34c90-9 150 11 230 2s120-6 166 1M4 66c80 8 190-8 270 0s110 6 162-1M4 140c100-8 170 9 250 3s130-7 182 2M4 176c70 9 200-9 290 1s96 4 142-2M4 246c96-9 160 10 246 3s120-7 186 1M4 284c84 7 180-8 266 0s112 5 166-1"/></g>
  <g fill="#FFE3B4" fill-opacity=".55"><path d="M4 12h432v3H4zM4 114h432v3H4zM4 220h432v3H4z"/></g>
  <path fill="url(#orP)" d="M0 0h40v320H0zM400 0h40v320h-40z"/><path fill="#FFE3B4" fill-opacity=".4" d="M0 0h3v320H0zM400 0h3v320h-3z"/>
  <g fill="#4A2C12"><circle cx="20" cy="34" r="4"/><circle cx="20" cy="70" r="4"/><circle cx="20" cy="138" r="4"/><circle cx="20" cy="176" r="4"/><circle cx="20" cy="244" r="4"/><circle cx="20" cy="282" r="4"/><circle cx="420" cy="34" r="4"/><circle cx="420" cy="70" r="4"/><circle cx="420" cy="138" r="4"/><circle cx="420" cy="176" r="4"/><circle cx="420" cy="244" r="4"/><circle cx="420" cy="282" r="4"/></g>
  <path fill="#1E7A3C" d="M100 58h240v204H100z"/><path fill="none" stroke="#FFE08A" stroke-width="5" d="M112 70h216v180H112z"/>
  <path fill="url(#orF)" d="M220 116c44-14 80 14 80 58 0 38-32 62-80 62s-80-24-80-62c0-44 36-72 80-58z"/><path fill="#fff" fill-opacity=".55" d="M170 140c10-10 26-14 34-10-14 4-26 14-32 28-6-4-6-12-2-18z"/><path fill="#8FD06A" d="M220 118c-22 8-40 4-52-10 20-4 34-2 46 4-2-14 0-24 8-32 6 10 8 20 4 32 14-8 30-10 46-4-12 14-30 18-52 10z"/></svg>
<nav class="or-nav" aria-label="Orchard">
  <a class="or-word" style="--t:-4deg" href="#library/orchard" data-go="0">Orchard</a><a style="--t:3deg;--c:#FFE08A;--i:#2A1020" href="#library/orchard" data-go="1">Ripe</a><a style="--t:-3deg;--c:#F0402B;--i:#2A1020" href="#library/orchard" data-go="2">Bag</a><a style="--t:4deg;--c:#2A1020;--i:#FFE08A" href="#library/orchard" data-go="3">Saturday</a>
</nav>`,arrive:2.6,lean:.03,mount(e,t){let n=U(e,`[data-scroll]`),r=U(e,`.or-crate`),i=U(e,`.or-nav`),a=W(e,`.or-nav a`),o=W(e,`.or-s`).map(e=>{let t=e.querySelector(`.or-l`);return{n:t,pts:uo[Object.keys(uo).find(e=>t.classList.contains(e))],sec:e,t:parseFloat(t.style.getPropertyValue(`--t`))*Math.PI/180}}),s=W(e,`.or-l`),c=-1,l=0,u=0,d=1,f=!1,p=!1,m=(e,t)=>{let{n,pts:r,sec:i,t:a}=o[e],s=n.offsetWidth,c=n.offsetHeight,l=n.offsetLeft+s/2,u=i.offsetTop+n.offsetTop+c/2-t.y,d=Math.cos(a),f=Math.sin(a),p=r.map(([e,n])=>{let r=(e-.5)*s,i=(n-.5)*c;return[((l+r*d-i*f)/t.vw*2-1)*(t.vw/t.vh),1-(u+r*f+i*d)/t.vh*2]});return p.slice(1).map((e,t)=>({ax:p[t][0],ay:p[t][1],bx:e[0],by:e[1]}))},h=t=>[(t.clientX/e.clientWidth*2-1)*(e.clientWidth/e.clientHeight),1-t.clientY/e.clientHeight*2];n.addEventListener(`pointerdown`,e=>{if(e.target.closest(`a,button`))return;let[t,n]=h(e),r=-1,i=1e9;G.b.forEach((e,a)=>{let o=Math.hypot(e.x-t,e.y-n)/(e.r*G.scale);o<1.35&&o<i&&(i=o,r=a)}),G.grab=r,G.gx=t,G.gy=n,f=r>=0}),n.addEventListener(`pointermove`,e=>{let[t,n]=h(e);f&&(G.gx=t,G.gy=n)});let g=()=>{f=!1,G.grab=-1};window.addEventListener(`pointerup`,g),window.addEventListener(`pointercancel`,g);let _=t||new URLSearchParams(location.search).has(`shot`);return{update(e){let n=e.vw/e.vh,o=Math.round(e.p*3);if((!p||Math.abs(n-u)>.02)&&(p=!0,u=n,G.reset(n),c=o,l=0,G.floor=!0,G.segs=m(o,e),G.settle()),o!==c&&(c=o,_?(G.reset(n),G.floor=!0,G.segs=m(o,e),G.settle()):l=.62),_&&e.arr!==d){if(G.reset(n),G.floor=!0,G.segs=m(o,e),e.arr>0&&e.arr<1){G.pour();for(let t=0;t<e.arr*156;t++)G.step(1/60)}else if(G.settle(),e.arr<0&&e.arr>-1){G.floor=!1,G.segs=[];for(let t=0;t<(1+e.arr)*57;t++)G.step(1/60)}d=e.arr}e.arr<0?l=.2:_||(d<0||d<=0&&e.arr>0)&&(G.pour(),l=0),d=e.arr;let h=+(e.arr>0&&e.arr<.62);if(r.style.visibility=h?`visible`:`hidden`,h){let t=H(0,.16,e.arr),n=H(.42,.6,e.arr),i=1-H(0,.07,e.arr);r.style.transform=`translate(${(n*60).toFixed(1)}%,${(-n*130-i*115).toFixed(1)}%) rotate(${(-128*t+60*n).toFixed(1)}deg)`}if(l=Math.max(0,l-e.dt),G.floor=l<=0,G.segs=l>0||Math.abs(e.arr)<.02||e.arr>0&&e.arr<.33?[]:m(c,e),!_){if(G.step(Math.min(e.dt,.025)),e.arr>=0)for(let e of G.b)e.y<-1.3-e.r&&G.spawn(e,.72)}else if(f)for(let e=0;e<4;e++)G.step(1/60);G.b.forEach((e,t)=>{so.set([e.x,e.y,e.r*G.scale,e.k],t*4),co.set([e.a,e.s,.5+.5*e.s,0],t*4)}),s.forEach((n,r)=>{if(t||e.arr>=1||e.arr<=-1){n.style.scale=``,n.style.translate=``,n.style.visibility=``;return}if(e.arr<0){let t=H(.04+r%3*.05,.8,1+e.arr);n.style.scale=``,n.style.translate=`0 ${(t*t*135).toFixed(1)}vh`,n.style.visibility=t>.99?`hidden`:``;return}let i=V((e.arr-.3-r%2*.1)/.13);n.style.translate=``,n.style.visibility=i>0?``:`hidden`,n.style.scale=i>=1?``:(1+.3*(1-i)*(1-i)-.05*Math.sin(Math.PI*i)).toFixed(3)});let g=t||e.arr>=1||e.arr<=-1?1:e.arr<0?1-H(.05,.4,1+e.arr):H(.6,.8,e.arr);return i.style.transform=g>=1?``:`translateY(${((1-g)*170).toFixed(0)}%)`,a.forEach((e,t)=>{t===c&&t>0?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)}),{}}}}},ts=e({art:()=>os,horn:()=>ns,site:()=>ss,valveAt:()=>rs}),ns=e=>{if(e<1.2){let t=e-.31;return{tall:!0,r:.052,y0:.4,start:t-.02,end:.06,mouth:[-.09,.4,.62,.215],bottom:-6.12,bends:[[t,-.255,.22,.87],[-t,-1.73,.22,1.2],[t,-3.37,.22,1.2],[-t,-5.01,.22,1.2]]}}let t=Math.min(1,e/1.6),n=e-.98,r=-(e-1.28);return{tall:!1,r:.085,y0:.2,start:e-.7,end:.42,mouth:[.24*t,.08,.62,.43],bottom:-6.14,bends:[[e-.7,-.36,.56,0],[r,-1.74,.8,.04],[n,-3.38,.8,.04],[r,-5.02,.8,.04]]}},rs=e=>e<1.2?[-e+.1,-.7,.135,.052]:e>1.98?[-e+.2,-.66,.3,.085]:[-e+.13,-.7,.155,.066],is=.9125,as=new Float32Array(16),os={frag:`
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
`,cost:1.7,state(e){let t=ns(e.aspect),n=-(e.extra.y??e.p*(1-t.bottom-2));t.bends.forEach((e,t)=>as.set(e,t*4));let r=rs(e.aspect);return{uCam:[0,n,3.2],uTgt:[0,n,0],uLens:[3.2,3.2,0],uShift:[0,0],uB:{stride:4,data:as},uTube:[t.r,t.y0,t.start,t.end],uMouth:t.mouth,uValve:[e.extra.bare?-99:r[0]*is,r[1]*is,r[2]*is,r[3]*is],uDown:[e.extra.d0??0,e.extra.d1??0,e.extra.d2??0],uGlow:[e.extra.gs??0,e.extra.ga??0]}}},ss={key:`brass`,name:`Brass`,html:`
<div class="site__scroll" data-scroll><div class="br-page">
  <i data-stop="0"></i><i data-stop=".25"></i><i data-stop=".5"></i><i data-stop=".8"></i><i data-stop="1"></i>
  <section class="br-s br-0"><h3 class="br-h" tabindex="-1"><span>Doors</span> <span>at eight.</span> <span>Loud</span> <span>by <em>nine.</em></span></h3></section>
  <section class="br-s br-1"><h4 class="br-t">Something <em>slow</em> to begin.</h4><p class="br-p">The first hour is for talking. Nobody tunes up until the ice has settled.</p></section>
  <section class="br-s br-2"><h4 class="br-t">Stand near the <em>bell.</em></h4><p class="br-p">It is louder there, and warmer. You can feel the low notes in the floor.</p></section>
  <section class="br-s br-3"><h4 class="br-t">The last one is <em>quiet.</em></h4><p class="br-p">They turn the pink light down and play it to whoever is left.<a class="br-a" href="#library/brass" data-go="0">From the top</a></p></section>
  <footer class="br-foot"><p>Sample design by Hudmeta</p></footer>
</div></div>
<p class="br-word"><a href="#library/brass" data-go="0">Brass</a></p>
<nav class="br-nav" aria-label="Brass"><a href="#library/brass" data-go="1">First</a><a href="#library/brass" data-go="2">Floor</a><a href="#library/brass" data-go="3">Last</a></nav>`,arrive:2.6,lean:.045,mount(e,t){let n=U(e,`.br-page`),r=W(e,`.br-s`),i=W(e,`[data-stop]`),a=U(e,`.br-foot`),o=U(e,`.br-h`),s=U(e,`.br-nav`),c=W(e,`.br-nav a`),l=U(e,`.br-word`),u=+!!new URLSearchParams(location.search).has(`bare`),d=[0,0,0],f=[!1,!1,!1],p=0,m=0,h=-9,g=0,_=0,v=r.slice(1).map(e=>{let t=U(e,`.br-t`),n=t.textContent;t.setAttribute(`aria-label`,n),t.setAttribute(`role`,`heading`),t.setAttribute(`aria-level`,`4`);let r=[];return t.childNodes.forEach(e=>{let t=e.nodeType===1;for(let n of e.textContent){let e=document.createElement(`span`);e.textContent=n===` `?`\xA0`:n,n===` `&&(e.dataset.sp=`1`),e.setAttribute(`aria-hidden`,`true`),t&&(e.className=`it`),r.push(e)}}),t.replaceChildren(...r),r}),y=(e,t)=>{let s=e/t,l=ns(s),u=t/2,d=e=>(e+s)*u,f=e=>(1-e)*u;n.style.height=`${(1-l.bottom)*u}px`;let p=(1-l.bottom-2)*u;i.forEach((e,n)=>{let r=n===0?0:n===4?p:Math.max(0,Math.min(p,f(l.bends[n][1])-t*(l.tall?.47:.53)));e.dataset.stop=(r/p).toFixed(4),e.style.top=`${r}px`}),l.bends.forEach((n,i)=>{if(i===0)return;let a=r[i],[o,c,p,m]=n,h=c+p+m/2-l.r,g=c-p-m/2+l.r,_=i%2==1;a.style.top=`${f(h)}px`,a.style.height=`${(h-g)*u}px`;let y=U(a,`.br-p`),b=U(a,`.br-t`);if(v[i-1].forEach(e=>{e.dataset.sp&&(e.textContent=l.tall?` `:`\xA0`)}),l.tall){b.style.fontSize=``,v[i-1].forEach(e=>{e.style.transform=``}),y.style.cssText=``,a.style.left=`${d(_?o-p+l.r:-s)+(_?20:22)}px`,a.style.width=`${(_?s-(o-p+l.r):o+p-l.r+s)*u-42}px`;return}a.style.left=`0px`,a.style.width=`100%`;let x=Math.min(e*.062,t*.105),S=(p-l.r-.055)*u-x*.74,C=d(o),ee=(l.r-p-m/2+(h-g)/2+(c-(h+g)/2))*0+(h-c)*u;b.style.fontSize=`${x}px`;let w=v[i-1].map(e=>e.offsetWidth-x*.012),T=w.reduce((e,t)=>e+t,0),te=Math.PI/2*S,E=ee-S,D=m/2*u,ne=_?-Math.min(te*.86,T*.5):-(T-Math.min(te*.82,T*.42));v[i-1].forEach((e,t)=>{let n=ne+w[t]/2,r,i,a;if(ne+=w[t],_?n>=0:n<=0)r=C+n,i=E-D,a=0;else{let e=n/S;r=C+Math.sin(e)*S,i=ee-D-Math.cos(e)*S,a=e}e.style.transform=`translate(${(r-e.offsetWidth/2).toFixed(1)}px,${(i-x*.98).toFixed(1)}px) rotate(${a.toFixed(4)}rad)`}),y.style.top=`${(ee-S*.28).toFixed(0)}px`,_?(y.style.left=`${C+S*.02}px`,y.style.right=``):(y.style.right=`${e-C+S*.02}px`,y.style.left=``)}),a.style.top=`${l.tall?f(l.bends[3][1]-l.bends[3][2]-l.bends[3][3]/2)-128:(1-l.bottom)*u-46}px`;let m=rs(s);c.forEach((e,t)=>{let n=Math.min(64,m[2]*u);e.style.width=`${n}px`,e.style.left=`${d(m[0]+t*m[2])-n/2}px`,e.style.top=`${f(m[1])-44}px`,e.style.height=`${(1+m[1])*u+40}px`}),o.style.setProperty(`--hx`,`${d((l.tall,-s))}px`),l.tall?r[0].style.top=`${f(.05)}px`:r[0].style.top=``},b=e=>{_=1,h=0,g=1,f[e]=!0,window.setTimeout(()=>{f[e]=!1},260)};return c.forEach((e,t)=>{e.addEventListener(`pointerdown`,()=>b(t)),e.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&b(t)})}),document.fonts.load(`60px "Bodoni Moda"`).then(()=>document.fonts.load(`italic 60px "Bodoni Moda"`)).then(()=>{p=0}).catch(()=>{}),{update(e){(e.vw!==p||e.vh!==m)&&(p=e.vw,m=e.vh,y(p,m));let n=Math.min(e.dt,.033),r=Number(i[1].dataset.stop),a=Number(i[2].dataset.stop),v=Number(i[3].dataset.stop),b=e.p>(a+v)/2?3:e.p>(r+a)/2?2:+(e.p>r/2);for(let e=0;e<3;e++)d[e]+=((f[e]?1:b===e+1?.45:0)-d[e])*(1-Math.exp(-n*22));c.forEach((e,t)=>{b===t+1?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)}),_&&(h+=e.dt*7.5,g=1-H(13,17,h),h>17&&(_=0,g=0));let x=e.arr,S=t?1:x<0?1-H(.25,.6,1+x):H(.62,.9,x);return o.style.opacity=s.style.opacity=S.toFixed(3),l.style.opacity=(S*(e.vw/e.vh<1.2&&!t?1-H(.01,.05,e.p):1)).toFixed(3),{bare:u,y:e.y/(e.vh/2),d0:d[0],d1:d[1],d2:d[2],gs:h,ga:t?0:g*V(h*2)}}}}},cs=[dn,ur,ai,la,to,ts],ls=cs.map(e=>e.art),us=cs.map(e=>e.site),ds=Object.assign({"./stills/atrium-w.webp":n,"./stills/brass-w.webp":r,"./stills/kiln-w.webp":re,"./stills/orchard-w.webp":ie,"./stills/signal-w.webp":ae,"./stills/tideline-w.webp":A}),ec=Object.assign({"./stills/atrium-t.webp":j,"./stills/brass-t.webp":oe,"./stills/kiln-t.webp":se,"./stills/orchard-t.webp":ce,"./stills/signal-t.webp":M,"./stills/tideline-t.webp":N}),tc=Object.assign({"./stills/atrium-t1.webp":le,"./stills/atrium-t2.webp":ue,"./stills/atrium-t3.webp":de,"./stills/atrium-t4.webp":P,"./stills/atrium-w1.webp":F,"./stills/atrium-w2.webp":I,"./stills/atrium-w3.webp":L,"./stills/atrium-w4.webp":et,"./stills/brass-t1.webp":tt,"./stills/brass-w1.webp":R,"./stills/kiln-t1.webp":nt,"./stills/kiln-t2.webp":rt,"./stills/kiln-t3.webp":it,"./stills/kiln-w1.webp":at,"./stills/kiln-w2.webp":ot,"./stills/kiln-w3.webp":z,"./stills/tideline-t1.webp":st,"./stills/tideline-t2.webp":ct,"./stills/tideline-t3.webp":lt,"./stills/tideline-w1.webp":ut,"./stills/tideline-w2.webp":dt,"./stills/tideline-w3.webp":en}),nc=Object.assign({"./stills/nonprofits-133.webp":tn,"./stills/nonprofits-160.webp":nn,"./stills/nonprofits-178.webp":rn,"./stills/nonprofits-213.webp":an,"./stills/nonprofits-216.webp":on,"./stills/nonprofits-46.webp":sn,"./stills/nonprofits-56.webp":cn,"./stills/nonprofits-75.webp":B}),rc=(e,t)=>typeof e==`string`?Array.from(e.replace(/\s+/g,` `).trim()).filter(e=>!/^[\ud800-\udfff]$/.test(e)).slice(0,t).join(``):``,ic=e=>{if(!e||typeof e!=`object`)return null;let t={title:rc(e.title,40),org:rc(e.org,90),kind:rc(e.kind,40),colors:rc(e.colors,40)};return t.title||t.org?t:null},K=us.length,ac=K+1;k.registerPlugin(O,i);var q=document.documentElement,oc=new URLSearchParams(location.search),sc=oc.has(`shot`),cc=window.matchMedia(`(max-width: 899px), (pointer: coarse)`).matches,lc=(()=>{if(oc.has(`nogl`))return!1;try{return!!document.createElement(`canvas`).getContext(`webgl2`)}catch{return!1}})();lc||(q.classList.remove(`motion`),q.classList.add(`still`,`no-gl`));var J=q.classList.contains(`still`),uc=[1.1,1.4,2.4,1.3,1.95,2.85,1.5,1.4,1.3],dc=[0,.45,.76,.48,.5,.66,.5,.5,.62],Y=Array.from(document.querySelectorAll(`.beat`)).map(e=>({el:e,view:e.querySelector(`.view`),start:0,end:0})),el=()=>Math.max(1,document.documentElement.scrollHeight-window.innerHeight),tl=!1,nl=e=>{if(!tl)return 0;let t=Y.length;for(let n=0;n<t;n++){let r=Y[n],i=n<t-1?Y[n+1].start:el();if(e<i||n===t-1)return e<=r.end?n+.7*Math.max(0,(e-r.start)/Math.max(1,r.end-r.start)):n+.7+.3*Math.min(1,(e-r.end)/Math.max(1,i-r.end))}return 0},rl=e=>{let t=Math.min(Y.length-1,Math.max(0,Math.floor(e))),n=e-t,r=Y[t],i=t<Y.length-1?Y[t+1].start:el();return n<=.7?r.start+n/.7*(r.end-r.start):r.end+(n-.7)/.3*(i-r.end)},il=e=>J?Y[e].el.offsetTop:Y[e].start+dc[e]*(Y[e].end-Y[e].start),X=null,al=!1,ol=0,sl=function(e){let t=document.querySelector(`.menu-btn`),n=document.querySelector(`.menu`),r=t.querySelector(`.menu-btn__t`),i=Array.from(document.querySelectorAll(`main, .ftr, .rail, .skip`)),a=a=>{n.classList.toggle(`is-open`,a),t.setAttribute(`aria-expanded`,String(a)),n.setAttribute(`aria-hidden`,String(!a)),n.toggleAttribute(`inert`,!a),i.forEach(e=>e.toggleAttribute(`inert`,a)),r.textContent=a?`Close`:`Menu`,e(a)};return n.toggleAttribute(`inert`,!0),t.addEventListener(`click`,()=>a(t.getAttribute(`aria-expanded`)!==`true`)),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&t.getAttribute(`aria-expanded`)===`true`&&(a(!1),t.focus())}),window.addEventListener(`resize`,()=>{window.innerWidth>=900&&t.getAttribute(`aria-expanded`)===`true`&&a(!1)}),()=>a(!1)}(e=>{e?X?.stop():X?.start(),window.clearTimeout(ol),e?ol=window.setTimeout(()=>{al=!0},560):al=!1});(function(){let e=document.querySelector(`#copy`),t=document.querySelector(`#email`);if(!e||!t)return;let n=e.querySelector(`span`),r=0,i=()=>{try{let e=document.createRange();e.selectNodeContents(t);let n=window.getSelection();n?.removeAllRanges(),n?.addRange(e)}catch{}};e.addEventListener(`click`,async()=>{let e=t.textContent.trim(),a=!1,o=document.featurePolicy;if(o?o.allowsFeature(`clipboard-write`):navigator.clipboard)try{await navigator.clipboard.writeText(e),a=!0}catch{a=!1}if(!a){i();try{a=document.execCommand(`copy`)}catch{a=!1}if(a)try{window.getSelection()?.removeAllRanges()}catch{}}n.textContent=a?`Copied`:`Selected`,window.clearTimeout(r),r=window.setTimeout(()=>{n.textContent=n.dataset.idle??`Copy address`},2200)})})();var cl=function(){let e=window.matchMedia(`(hover: hover) and (pointer: fine)`).matches,t=document.querySelector(`.ptr`);if(!e||!t)return()=>{};let n=t.querySelector(`.ptr__x`),r=t.querySelector(`.ptr__o`),i=r.querySelector(`b`),a=-100,o=-100,s=-100,c=-100,l=!1;return t.classList.add(`is-off`),window.addEventListener(`pointermove`,e=>{if(e.pointerType!==`mouse`)return;a=e.clientX,o=e.clientY,l||(l=!0,s=a,c=o,document.documentElement.classList.add(`has-ptr`),t.classList.remove(`is-off`)),n.style.transform=`translate3d(${a}px,${o}px,0)`;let r=e.target,u=r?.closest?.(`[data-cursor]`),d=r?.matches?.(`input`),f=r?.closest?.(`a,button,input,.email`);t.classList.toggle(`is-drag`,!!u&&!d),t.classList.toggle(`is-link`,!!f),u&&(i.dataset.t=u.dataset.cursor??``)},{passive:!0}),window.addEventListener(`pointerdown`,()=>t.classList.add(`is-down`)),window.addEventListener(`pointerup`,()=>t.classList.remove(`is-down`)),document.addEventListener(`pointerleave`,()=>t.classList.add(`is-off`)),document.addEventListener(`pointerenter`,()=>{l&&t.classList.remove(`is-off`)}),e=>{if(!l)return;let t=1-4e-4**e;s+=(a-s)*t,c+=(o-c)*t,r.style.transform=`translate3d(${s.toFixed(1)}px,${c.toFixed(1)}px,0)`}}();document.querySelectorAll(`.roll`).forEach(e=>function(e){let t=e.dataset.roll??e.textContent??``;e.textContent=``,e.setAttribute(`role`,`img`),e.setAttribute(`aria-label`,t);let n=[],r=0;for(let i of t)if(/\d/.test(i)){let t=document.createElement(`span`);t.className=`roll__c`;let a=document.createElement(`span`);a.className=`roll__s`;let o=3+r%3,s=[];for(let e=0;e<o;e++)s.push(String((Number(i)+7*(e+1)+r*3)%10));a.dataset.pre=s.join(`
`),a.dataset.k=String(o),a.textContent=i,t.appendChild(a),t.setAttribute(`aria-hidden`,`true`),e.appendChild(t),n.push(a),r++}else{let t=document.createElement(`span`);t.textContent=i,t.setAttribute(`aria-hidden`,`true`),e.appendChild(t)}return n}(e));var ll=null,ul=e=>{X?X.scrollTo(e,{immediate:!0,force:!0}):window.scrollTo(0,e),O.update(),rd=!0},dl=(e,t=!1)=>{let n=il(e);if(X&&!t){let e=Math.abs(window.scrollY-n)/window.innerHeight;ll=n,X.scrollTo(n,{duration:Math.min(2.6,.9+e*.16),easing:e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,force:!0,lock:!1,onComplete:()=>{ll=null}})}else ll=null,ul(n)};window.addEventListener(`touchstart`,()=>{ll!==null&&X&&(ll=null,X.scrollTo(X.scroll,{immediate:!0,force:!0}))},{passive:!0}),window.addEventListener(`keydown`,e=>{let t=e.target;if(!X||X.isStopped||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||t.matches?.(`input, textarea, select`)||e.key===` `&&t.matches?.(`a, button`))return;let n=window.innerHeight,r=X.targetScroll,i=el(),a={PageDown:r+n*.875,PageUp:r-n*.875," ":r+(e.shiftKey?-n:n)*.875,ArrowDown:r+40,ArrowUp:r-40,Home:0,End:i}[e.key];a!==void 0&&(e.preventDefault(),ll=null,X.scrollTo(Math.max(0,Math.min(i,a)),{force:!0,lerp:.14}))}),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`a[href^="#"]`);if(!t)return;let n=t.getAttribute(`href`).slice(1),r=Y.findIndex(e=>e.el.id===n);if(r<0||t.closest(`.lib`))return;e.preventDefault(),sl();try{history.replaceState(null,``,`#`+n)}catch{}dl(r);let i=Y[r].el.querySelector(`h1, h2`);i&&(i.setAttribute(`tabindex`,`-1`),i.focus({preventScroll:!0}))}),document.addEventListener(`focusin`,e=>{if(J)return;let t=e.target;if(!t.matches?.(`:focus-visible`))return;let n=t.closest?.(`.beat`);if(!n)return;let r=Y.findIndex(e=>e.el===n),i=Y[r],a=window.scrollY;(a<i.start+.3*(i.end-i.start)||a>i.end)&&dl(r)});var eu=Array.from(document.querySelectorAll(`.rail i`)),tu=Array.from(document.querySelectorAll(`.nav a`)),nu=[``,`studio`,`process`,`process`,`price`,`price`,`care`,``,``],ru=-1,iu=e=>{let t=Math.min(8,Math.max(0,Math.floor(e+.2)));t!==ru&&(ru=t,eu.forEach((e,n)=>e.classList.toggle(`on`,n===t)),tu.forEach(e=>{e.getAttribute(`href`)===`#`+nu[t]?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)}))},au=null,ou=!1,su=()=>{let e=document.querySelector(`.b8__copy`),t=e?.parentElement;if(!e||!t)return!1;let n=getComputedStyle(t),r=e.offsetHeight+parseFloat(n.paddingTop)+12>window.innerHeight;return r!==ou&&(ou=r,q.classList.toggle(`b8-tall`,r),!0)},cu=null,lu=()=>{document.activeElement&&document.activeElement!==document.body&&(cu=document.activeElement)},uu=()=>{cu instanceof HTMLElement&&document.activeElement===document.body&&cu.focus({preventScroll:!0}),cu=null};O.addEventListener(`refreshInit`,lu),O.addEventListener(`refresh`,uu);var du=()=>{Y.forEach((e,t)=>{e.el.style.height=`${e.view.offsetHeight+Math.round(window.innerHeight*uc[t])}px`})},ed=()=>{lu(),au?.revert(),su(),au=k.context(()=>{Y.forEach((e,t)=>{let n=function(e,t){let n=k.timeline({paused:!0,defaults:{overwrite:!1}});return ne[e]?.(t,n),n.set({},{},1),n}(t,e.view);t===0&&du(),e.st=O.create({trigger:e.el,start:`top top`,end:()=>`+=`+Math.round(window.innerHeight*uc[t]),scrub:sc?!0:.25,animation:n,invalidateOnRefresh:!0,onRefresh:t=>{e.start=t.start,e.end=t.end}})})}),O.refresh(),Y.forEach(e=>{e.st&&(e.start=e.st.start,e.end=e.st.end)}),uu(),X?.resize(),tl=!0};J||((X=new t({autoRaf:!1,lerp:.11,wheelMultiplier:1,smoothWheel:!0,syncTouch:!1})).on(`scroll`,O.update),O.config({ignoreMobileResize:!0,autoRefreshEvents:`visibilitychange,DOMContentLoaded,load`}));var Z=null,td=0,nd=0,rd=!0,id=!1,ad=window.innerWidth,od=document.querySelector(`#world`),sd=()=>{let e=window.innerHeight*.5,t=0;return Y.forEach((n,r)=>{n.el.getBoundingClientRect().top<=e&&(t=r)}),t+[.3,.36,.5,.4,.5,.4,.3,.4,.4][t]},cd=()=>{let e=od.getBoundingClientRect();Z?.resize(Math.max(1,e.width),Math.max(1,e.height))};async function ld(){if(!lc)return;let{World:e}=await o(async()=>{let{World:e}=await import(`./World-BUrR29Tl.js`);return{World:e}},__vite__mapDeps([0,1,2,3]),import.meta.url);try{await Promise.race([document.fonts.load(`900 64px "Big Shoulders Display"`),new Promise(e=>setTimeout(e,2500))]);let t=oc.get(`q`),n=new e({canvas:od,phone:cc,lockQuality:t===null?void 0:Number(t)});n.build(`Big Shoulders Display`),Z=n,cd(),n.freeze=sc,n.room.still=J,n.room.frozen=sc,n.onLost=()=>{q.classList.remove(`gl`),q.classList.add(`no-gl`),Q.setDoor(+!!Q.isOpen())},n.onRestored=()=>{q.classList.remove(`no-gl`),q.classList.add(`gl`),Q.setDoor(+!!Q.isOpen()),rd=!0},await n.warm(),J||sc?n.skipIntro():n.startIntro(),rd=!0,Q.worldReady(),n.lost||q.classList.add(`gl`),window.setTimeout(()=>Z?.warmRoom(),sc?0:2500)}catch{Z=null,q.classList.remove(`motion`,`gl`),q.classList.add(`still`,`no-gl`),au?.revert(),au=null,Y.forEach(e=>{e.el.style.height=``}),Y.forEach(e=>{e.st=void 0,e.start=e.end=e.el.offsetTop}),X?.resize()}}var Q=function(e){let t=function(e){let t=null,n=null,r=!1,i=0,a=!1,o=``,s=``,c=``,l=[],u=[],d=document.createElement(`i`);d.style.cssText=`position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)`;let f=()=>{if(!r)return;document.body.appendChild(d);let e=getComputedStyle(d);p({hm:`edge`,at:[e.paddingTop,e.paddingRight,e.paddingBottom,e.paddingLeft].map(parseFloat)}),d.remove()};window.addEventListener(`resize`,f);let p=e=>n?.contentWindow?.postMessage(e,`*`);window.addEventListener(`message`,i=>{if(!n||i.source!==n.contentWindow)return;let a=i.data;a&&typeof a==`object`&&(a.hm===`ready`&&r?(f(),s&&(p({hm:`go`,box:o}),p({hm:`arrive`,back:s}))):a.hm===`ready`?(r=!0,f(),c&&p({hm:`label`,back:c}),t&&window.setTimeout(()=>{t.style.background=``},300),n.dataset.box!==void 0&&(p({hm:`go`,box:n.dataset.box}),delete n.dataset.box),n.classList.add(`is-up`),l.forEach(e=>e()),l=[]):a.hm===`rested`?(u.forEach(e=>e()),u=[]):a.hm===`at`?(o=/^[a-z]+$/.test(String(a.box))?String(a.box):``,e.at(o)):a.hm===`title`?e.title(rc(a.title,90)):a.hm===`leave`?e.leave():a.hm===`start`&&e.start(ic(a.pick)))});let m=(e,t)=>new Promise(n=>{e.push(n),window.setTimeout(n,t)}),h={table:`#F4B41A`,quilt:`#F29BB0`,well:`#F2D3A2`,weather:`#8DB7E8`,flock:`#F26B43`,strings:`#5C1F3E`,book:`#8CC987`,windows:`#16264A`},g=e=>{t&&(t.style.background=h[e]??``,n=document.createElement(`iframe`),i=performance.now(),r=!1,n.name=`hudmeta`,n.title=`Website concepts for nonprofits`,n.className=`row-page`,n.src=`./nonprofits/index.html${e?`#${e}`:``}`,t.appendChild(n))},_={update:()=>({})};return{site:{key:`nonprofits`,name:`Nonprofits`,arrive:.5,lean:0,html:`<h3 class="lib__said" tabindex="-1">Nonprofits</h3><div data-scroll hidden></div>`,mount:e=>(t=e,_)},load:()=>{n||g(``)},hint:()=>{if(a)return;a=!0;let e=`./nonprofits/index.html`;fetch(e).then(e=>e.text()).then(t=>{new DOMParser().parseFromString(t,`text/html`).querySelectorAll(`link[rel=modulepreload], link[rel=stylesheet], link[rel=preload], script[src]`).forEach(t=>{let n=document.createElement(`link`);n.rel=`prefetch`,n.href=new URL(t.getAttribute(`href`)??t.getAttribute(`src`),new URL(e,document.baseURI)).href,t.getAttribute(`as`)===`font`&&(n.as=`font`,n.crossOrigin=`anonymous`),document.head.appendChild(n)})}).catch(()=>{a=!1})},to:e=>{o=e,n&&!r&&performance.now()-i>6e3&&(n.remove(),n=null),n?p({hm:`go`,box:e}):g(e),n&&!r&&(n.dataset.box=e)},ready:()=>r,whenReady:e=>r?Promise.resolve():m(l,e),label:e=>{c=e,p({hm:`label`,back:e})},veil:()=>p({hm:`veil`}),arrive:(e,t)=>{s=e,p({hm:`arrive`,back:e,all:t}),n?.focus({preventScroll:!0})},rest:e=>{if(s=o=``,!r)return Promise.resolve();let t=m(u,e);return p({hm:`rest`}),t},end:()=>{if(s=o=``,!n)return;let e=n;p({hm:`end`}),n=null,r=!1,l=[],u=[],e.inert=!0,window.setTimeout(()=>e.remove(),60)},frame:()=>n}}({at:e=>{M!==`site`||N!==K||a||c||(r=e,en(`#nonprofits`+(e?`/`+e:``)))},leave:()=>{M===`site`&&N===K&&lr()},start:e=>{M===`site`&&N===K&&(er(e),rr(!1,!0))},title:e=>{m=e,ln()}}),n=[...us,t.site],r=``,i=`library`,a=!1,o=0,s=!1,c=!1,l=!1,u=null,d=window.matchMedia(`(prefers-reduced-motion: reduce)`),f=()=>e.still||d.matches,p=document.title,m=``,h=document.documentElement,g=document.querySelector(`.lib`),_=e=>g.querySelector(e),v=Array.from(g.querySelectorAll(`.lib__item`)),y=_(`.lib__h`),b=_(`.lib__pos b`),x=_(`.lib__said`),S=_(`.lib__close`),C=_(`.lib__note`),ee=_(`.lib__ui`),w=Array.from(g.querySelectorAll(`.lib__step`)),T=_(`.sbar`),te=_(`.sbar__to`),E=_(`.sbar__name`),D=_(`.sbar__pick`),ne=Array.from(g.querySelectorAll(`.sbar__step`)),O=_(`.lib__hit`),re=document.querySelector(`#style-line`),ie=Array.from(document.querySelectorAll(`.hdr, main, .ftr, .skip`)),ae=_(`.lib__sites`),A=()=>e.still||!e.world(),j=n.map((t,n)=>{let r=document.createElement(`article`);r.className=`site s-${t.key}`,r.dataset.site=t.key,r.setAttribute(`aria-label`,`${t.name}${n===K?`, eight website concepts`:`, a sample site`}`),r.hidden=!0,r.inert=!0,r.innerHTML=`<div class="site__still" aria-hidden="true"></div>${t.html}`,ae.appendChild(r);let i=t.mount(r,e.still||h.classList.contains(`no-gl`)),a=r.querySelector(`[data-scroll]`),o=Array.from(r.querySelectorAll(`[data-stop]`));return r.addEventListener(`focusin`,e=>{let t=e.target;if(M!==`site`||!t.matches(`:focus-visible`))return;let r=o.findIndex(e=>e.contains(t));r>=0&&!A()&&Math.abs(Number(o[r].dataset.stop)-se(n))>.05&&ce(n,r)}),{def:t,el:r,run:i,scroll:a,stops:o,y:0,shown:!1,css:``}}),oe=e=>Math.max(1,j[e].scroll.scrollHeight-j[e].scroll.clientHeight),se=e=>j[e].scroll.scrollTop/oe(e),ce=(t,n)=>{let r=j[t],i=r.stops[Math.max(0,Math.min(r.stops.length-1,n))],a=A()?i.offsetTop:Number(i.dataset.stop)*oe(t);r.scroll.scrollTo({top:a,behavior:e.still||e.capture?`auto`:`smooth`})},M=`closed`,N=0,le=-1,ue=``,de=null,P={v:0},F={v:0},I={v:1},L={v:0},et={v:1},tt=-1,R=null,nt=null,rt=0,it={},at=[0,0],ot=[0,0];window.addEventListener(`pointermove`,e=>{ot[0]=e.clientX/innerWidth*2-1,ot[1]=1-e.clientY/innerHeight*2},{passive:!0});let z=()=>M!==`closed`,st=!1,ct=!1,lt=null,ut=e=>e||location.pathname+location.search,dt=()=>{let e=history.state?.hm;return typeof e==`number`?e:0},en=(e,t=!1)=>{if(!st)try{location.hash!==e&&history.pushState({hm:t?0:dt()+1,rm:nn},``,ut(e))}catch{}},tn=e=>{if(!st)try{history.replaceState(history.state,``,ut(e))}catch{}},nn=0,rn=(e,t=0)=>{if(st)return;let n=dt()-t;n>0?(lt={to:e,at:performance.now()},history.go(-n)):location.hash!==e&&tn(e)},an=e=>{let t=st;st=!0;try{return e()}finally{st=t}},on=()=>{ct&&(ct=!1,window.setTimeout(ia))},sn=(t,n)=>{window.clearTimeout(rt);let r=()=>{let n=e.world();n&&z()&&n.stage.warm(t)};n?rt=window.setTimeout(r,n):r()},cn=t=>{P.v=t;let n=e.world();n&&(n.portal=t);let r=Math.min(1,Math.max(0,(t-.82)/.16));g.style.opacity=n?String(r*r*(3-2*r)):`1`},B=()=>{let e=M===`site`,t=M===`room`&&!s&&!a;ee.inert=!t,O.hidden=!t;let r=e||M===`hop`||M===`in`&&F.v>=1;T.hidden=!r||N===K,g.classList.toggle(`in-site`,M!==`room`&&M!==`closed`),g.classList.toggle(`at-site`,r),h.classList.toggle(`site-open`,M!==`room`&&M!==`closed`),j.forEach((t,n)=>{t.el.inert=!(e&&n===N),t.el.setAttribute(`aria-hidden`,String(!(e&&n===N)))}),E.textContent=n[M===`hop`&&tt>=0?tt:N].name,ne[0].setAttribute(`aria-disabled`,String(N===0)),ne[1].setAttribute(`aria-disabled`,String(N>=K-1)),U(),ln()},ln=()=>{let e=N===K&&!a&&(M===`site`||M===`in`||s);document.title=e?m||`Nonprofit website concepts by Hudmeta`:p,e?(g.removeAttribute(`aria-labelledby`),g.setAttribute(`aria-label`,`Nonprofit website concepts`)):(g.removeAttribute(`aria-label`),g.setAttribute(`aria-labelledby`,y.id))},V=(r,i=!1)=>{let o=document.activeElement,s=o instanceof HTMLElement&&o.closest(`.lib__item`)?o.classList.contains(`lib__pick`)?`.lib__pick`:`.lib__enter`:``;N=Math.max(0,Math.min(ac-1,r)),v.forEach((e,t)=>e.classList.toggle(`is-focus`,t===N)),b.textContent=String(N+1),x.textContent=`${n[N].name}, ${N+1} of ${ac}`,w[0].setAttribute(`aria-disabled`,String(N===0)),w[1].setAttribute(`aria-disabled`,String(N===ac-1)),O.setAttribute(`aria-label`,`Enter ${n[N].name}`),s&&v[N].querySelector(s)?.focus({preventScroll:!0}),e.world()?.room.focus(N,i),z()&&sn(N,i||e.capture?0:220),window.clearTimeout(H),N>=K-1&&z()&&e.world()&&(H=window.setTimeout(()=>{N>=K-1&&M===`room`&&!a&&(t.label(`Library`),t.load())},N===K?260:800))},H=0,un=()=>{let t=e.world(),n=v[N].querySelector(`.lib__name`);if(!t||!z()||!n||innerWidth/innerHeight>=1.2)return;let r=t.size[1]||innerHeight,i=ee.getBoundingClientRect().bottom-parseFloat(getComputedStyle(ee).paddingBottom),a=Math.max(...v.map(e=>{let t=e.style.cssText;e.classList.contains(`is-focus`)||(e.style.cssText=`display:flex;flex-direction:column;visibility:hidden;position:absolute;left:0;right:0`);let n=[...e.children].filter(e=>e.offsetHeight),r=n[0],i=n[n.length-1],a=r?i.offsetTop+i.offsetHeight-r.offsetTop:0;return e.style.cssText=t,a})),o=_(`.lib__foot`).offsetHeight,s=parseFloat(getComputedStyle(v[N]).paddingBottom);t.room.between=[_(`.lib__bar`).offsetHeight/r,(i-o-s-a)/r]},U=()=>{v.forEach((e,t)=>{let n=e.querySelector(`.lib__pick`);n&&(n.setAttribute(`aria-pressed`,String(t===le)),n.querySelector(`span`).textContent=t===le?`Picked`:`Pick this style`)});let e=le===N;D.setAttribute(`aria-pressed`,String(e)),D.setAttribute(`aria-label`,`Pick ${n[N].name}`),D.querySelector(`span`).textContent=e?`Picked`:`Pick this style`;let t=le>=0?us[le].name:``,r=de;C.hidden=!t,g.classList.toggle(`has-pick`,!!t),T.classList.toggle(`is-picked`,e),C.querySelector(`b`).textContent=t,re&&(re.hidden=!t&&!r,re.querySelector(`.label`).textContent=r&&!r.title?`For`:r?`Concept`:`Style`,re.querySelector(`b`).textContent=r?r.title||r.org:t,re.querySelector(`.style-line__for`).textContent=r&&r.title&&r.org?`For ${r.org}`:``);let i=r?`A website for ${r.org||`our nonprofit`}${r.title?` (${r.title})`:``}`:t?`A new website (${t} style)`:`A new website`,a=`Hi Hudson,

${r&&r.title&&r.org?`We are ${r.org}. We are interested in a website based on ${r.title}.`:r&&r.title?`We are interested in a website based on ${r.title}.`:r?`We are ${r.org}, and we are interested in a website. We have not picked a concept yet.`:t?`I would like a website in the ${t} style.`:`I would like a website.`}
${r?.kind?`Kind of cause: ${r.kind}
`:``}${r?.colors?`Colors: ${r.colors}
`:``}
What we do:
What people should be able to do on the site:
Our current website, if there is one:
${r?`Our donation service, if there is one:
`:``}
Thank you,
`,o=`mailto:hudsonmyung63@gmail.com?subject=${encodeURIComponent(i)}&body=${encodeURIComponent(a)}`;document.querySelectorAll(`a[href^="mailto:"]`).forEach(e=>e.setAttribute(`href`,o))},W=e=>{de=e;try{e?sessionStorage.setItem(`hudmeta-pick`,JSON.stringify(e)):sessionStorage.removeItem(`hudmeta-pick`)}catch{}},dn=e=>{le=le===e?-1:e,W(null),U()},er=e=>{e&&(W(e),le=-1),U()},tr=t=>{let n=innerWidth/innerHeight<1.2;j.forEach((r,i)=>{if(t!==void 0&&i!==t)return;let a=r.def.key===`nonprofits`?(e=>Object.entries(nc).map(([t,n])=>({u:n,d:Math.abs(Math.log(Number(/-(\d+)\./.exec(t)?.[1]??160)/100/e))})).sort((e,t)=>e.d-t.d)[0]?.u)(innerWidth/innerHeight):((e,t)=>(t?ec:ds)[`./stills/${e}-${t?`t`:`w`}.webp`])(r.def.key,n);if(!a||r.el.dataset.still)return;r.el.dataset.still=`1`,r.el.style.setProperty(`--still`,`url("${a}")`),v[j.indexOf(r)].style.setProperty(`--still`,`url("${a}")`),e.world()||((e,t)=>[1,2,3,4].map(n=>tc[`./stills/${e}-${t?`t`:`w`}${n}.webp`]).filter(Boolean))(r.def.key,n).forEach((e,t)=>r.el.style.setProperty(`--still${t+1}`,`url("${e}")`));let o=new Image;o.crossOrigin=`anonymous`,o.src=a,o.decode().then(()=>{let t=j.indexOf(r),n=()=>{let r=e.world();r?r.room.setStill(t,o):z()&&window.setTimeout(n,400)};n()}).catch(()=>{})})},nr=(t=N,n=!1)=>{z()?M===`room`&&V(t):(M=`room`,e.closeMenu(),e.stopScroll(),!n&&!f()&&e.world()&&(P.v=0,cn(0)),g.hidden=!1,h.classList.add(`lib-open`),ie.forEach(e=>e.setAttribute(`inert`,``)),F.v=0,L.v=0,I.v=1,tr(i===`page`&&t===K?K:void 0),B(),V(t,!0),/^#(library|nonprofits)/.test(location.hash)||(ue=location.hash),st||(i===`library`?(nn=dt()+1,en(`#library`),nn=dt()):en(`#nonprofits`)),R?.kill(),nt?.kill(),un(),n||f()||!e.world()?cn(1):nt=k.to(P,{v:1,duration:i===`page`?1.55:1.9,ease:`power2.inOut`,onUpdate:()=>cn(P.v)}),s?(g.focus({preventScroll:!0}),x.textContent=`Opening the nonprofit concepts`):y.getClientRects().length?y.focus({preventScroll:!0}):S.focus({preventScroll:!0}))},rr=(n=!1,d=!1,p=null)=>{if(!z()||a)return;a=!0,o++;let _=M===`in`;ir(!0),N===K&&M===`site`&&t.veil();let v=()=>{g.classList.remove(`is-passing`,`is-late`,`is-back`),a=s=c=l=!1,i=`library`,r=m=``,t.end(),M=`closed`,F.v=0,L.v=0,tt=-1;let n=e.world();n&&(n.push=0,n.hop=0,n.site=null,n.stage.park()),j.forEach(e=>{e.el.hidden=!0,e.shown=!1,e.scroll.scrollTop=0,e.y=0}),B(),g.hidden=!0,h.classList.remove(`lib-open`,`site-open`,`lib-leaving`),ie.forEach(e=>e.removeAttribute(`inert`)),e.startScroll();let o=[u,document.querySelector(N===K?`.nav__np`:`.nav__lib`),document.querySelector(`.menu-btn`)],f=p??(d?document.querySelector(`#h8`):o.find(e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!==`hidden`));u=null,d&&f?.setAttribute(`tabindex`,`-1`),f?.focus({preventScroll:!0}),on()};d&&e.goToStart(),d?en(`#start`,!0):rn(ue),R?.kill(),nt?.kill(),B(),n||f()||!e.world()?(cn(0),v()):nt=k.to(P,{v:0,duration:Math.max(.5,1.3*P.v),ease:_?`power1.out`:`power2.inOut`,onUpdate:()=>{cn(P.v),P.v<.05&&h.classList.add(`lib-leaving`)},onComplete:v})},ir=e=>{let t=document.querySelector(`#world`);t&&(t.style.visibility=e?``:`hidden`)},ar=()=>M===`site`&&N===K&&!a&&F.v>=1&&t.ready(),or=()=>{if(z()){M===`room`&&dr(K);return}if(i=`page`,r=``,A()||f()){nr(K),dr(K);return}s=!0,g.classList.add(`is-passing`),nr(K),t.label(`Hudmeta`),t.to(``);let e=++o;R=k.delayedCall(1.2,()=>sr(e,350))},sr=(e,n)=>{t.whenReady(n).then(()=>{o!==e||M!==`room`||N!==K||a||(s=!1,M=`in`,t.label(i===`page`?`Hudmeta`:`Library`),B(),R=k.timeline({onComplete:ur}).fromTo(F,{v:0},{v:1,duration:1.3,ease:`sine.inOut`}))})},cr=()=>{o++,R?.kill(),s=l=!1,r=``,g.classList.remove(`is-passing`),B(),v[K].querySelector(`.lib__enter`)?.focus({preventScroll:!0}),x.textContent=`Library, Nonprofits, ${ac} of ${ac}`},lr=(e=!1)=>{i===`page`?rr(e):ni(e)},ur=()=>{M=`site`,s=!1,nt?.kill(),cn(1),g.classList.remove(`is-passing`),F.v=1,I.v=1,L.v=0,B();let n=j[N];if(n.el.hidden=!1,n.el.querySelector(`h3`)?.focus({preventScroll:!0}),x.textContent=`${n.def.name}, a sample site`,N===K){e.world()?.stage.park(),oi(K,``,1),ui(0),x.textContent=t.ready()?`Nonprofits, eight website concepts`:`Still loading the nonprofit concepts`;let n=o,r=l;l=!1;let s=()=>M===`site`&&N===K&&!a&&o===n;te.textContent=i===`page`?`page`:`library`,_(`.sbar__back`).setAttribute(`aria-label`,`Back to the ${te.textContent}`);let c=window.setTimeout(()=>{s()&&!t.ready()&&(g.classList.add(`is-late`),T.hidden=!1,E.textContent=`Loading the concepts`,window.setTimeout(()=>{s()&&!t.ready()&&(E.textContent=x.textContent=`The concepts are not loading here`)},9e3))},600);t.whenReady(12e4).then(()=>{window.clearTimeout(c),s()&&t.ready()&&(g.classList.remove(`is-late`),T.hidden=!0,x.textContent=`Nonprofits, eight website concepts`,ir(A()),t.arrive(i===`page`?`Hudmeta`:`Library`,r))}),on()}else A()||window.setTimeout(()=>{M===`site`&&sn(Math.min(ac-1,N+1),0)},2200),on()},dr=(i,c=!1)=>{M!==`room`||a||s&&!c||(i!==N&&V(i,!0),N===K?(t.to(r),en(`#nonprofits`+(r?`/`+r:``))):en(`#library/`+n[N].key),j[N].scroll.scrollTop=0,j[N].y=0,R?.kill(),c||f()||!e.world()?(o++,ur()):(P.v<1&&(nt?.kill(),nt=k.to(P,{v:1,duration:.45,ease:`power1.out`,onUpdate:()=>cn(P.v)})),N===K?(s=!0,B(),g.focus({preventScroll:!0}),x.textContent=`Opening the nonprofit concepts`,sr(++o,300)):(M=`in`,B(),I.v=-1,R=k.timeline({onComplete:ur}).fromTo(F,{v:0},{v:1,duration:1.7,ease:`power2.inOut`},0).to(I,{v:0,duration:.9,ease:`power1.in`},.6).to(I,{v:1,duration:n[N].arrive,ease:`none`},1.5).call(()=>{T.hidden=!1,g.classList.add(`at-site`)},void 0,1.75))))},ei=()=>{let e=j[N];M=`room`,F.v=0,I.v=1,et.v=1,c=!1,g.classList.remove(`is-passing`,`is-back`),e.scroll.scrollTop=0,e.scroll.style.scrollSnapType=``,tr(),B(),v[N].querySelector(`.lib__enter`)?.focus({preventScroll:!0}),x.textContent=`Library, ${e.def.name}, ${N+1} of ${ac}`,on()},ti=()=>{if(M!==`in`||a)return;if(N===K&&i===`page`){rr();return}rn(`#library`,nn),o++,R?.kill(),r=``,l=!1;let e=Math.max(.4,1.45*F.v);M=`out`,B(),R=k.timeline({onComplete:ei}).to(F,{v:0,duration:e,ease:`power2.out`},0).to(I,{v:I.v<0?-1:1,duration:e,ease:`none`},0)},ni=(t=!1)=>{if(M!==`site`||a)return;if(N===K){ri(t);return}rn(`#library`,nn);let n=j[N];if(R?.kill(),t||f()||!e.world()){ei();return}M=`out`,B(),n.scroll.style.scrollSnapType=`none`;let r=n.scroll.scrollTop>8;et.v=1,R=k.timeline({onComplete:ei}).fromTo(F,{v:1},{v:0,duration:1.45,ease:`power2.inOut`},.1),r&&R.to(et,{v:0,duration:.26,ease:`power1.out`},0).call(()=>{n.scroll.scrollTop=0,n.y=0},void 0,.28).to(et,{v:1,duration:.4,ease:`power1.in`},.62)},ri=e=>{if(c&&!e)return;rn(`#library`,nn),r=``,i=`library`;let n=++o;R?.kill(),ir(!0),e||A()?(t.rest(0),ei()):(c=!0,g.focus({preventScroll:!0}),t.rest(1500).then(()=>{o===n&&M===`site`&&(f()?ei():(M=`out`,B(),R=k.timeline({onComplete:ei}).fromTo(F,{v:1},{v:0,duration:1.45,ease:`power2.inOut`},.05).call(()=>{g.classList.add(`is-back`)},void 0,1.15)))}))},ii=(t,r=!1)=>{let i=N+t;if(M!==`site`||i<0||i>=K)return;tn(`#library/`+n[i].key);let a=()=>{let t=e.world(),n=j[N];n.el.hidden=!0,n.shown=!1,n.scroll.scrollTop=0,n.y=0,n.el.style.transform=``,n.el.style.opacity=``,tt=-1,L.v=0,t?.stage.release(),V(i,!0)};j[i].scroll.scrollTop=0,j[i].y=0,R?.kill(),r||f()||!e.world()?(a(),ur()):(M=`hop`,tt=i,e.world().stage.hold(),sn(i,0),B(),I.v=-1,R=k.timeline({onComplete:ur}).fromTo(L,{v:0},{v:1,duration:1.7,ease:`power1.inOut`},0).to(I,{v:0,duration:.85,ease:`power1.in`},.85).call(()=>{M=`in`,F.v=1,a(),B()},void 0,1.7).to(I,{v:1,duration:n[i].arrive,ease:`none`},1.7))},ai=e=>{if(e<.2){let t=1-e/.2;return .2*(1-t*t*t)}let t=(e-.2)/.8;return .2*5**(t*t*(3-2*t))},oi=(e,t,n)=>{let r=j[e];r.el.hidden&&(r.el.hidden=!1),r.css!==t&&(r.css=t,r.el.style.transform=t);let i=n>.995?``:n.toFixed(3);r.el.style.opacity!==i&&(r.el.style.opacity=i)},si=e=>{let t=j[e];t.el.hidden||(t.el.hidden=!0,t.shown=!1)},ci=(t,r)=>{if(M===`closed`)return;let i=e.world(),o=innerWidth,s=i?i.size[0]:innerWidth,c=i?i.size[1]:innerHeight,l=1-Math.exp(-t/.35);it.ptr?(at[0]=it.ptr[0],at[1]=it.ptr[1]):(at[0]+=(ot[0]-at[0])*l,at[1]+=(ot[1]-at[1])*l);let u=M===`hop`?tt:N,d=it.t??(e.still||e.capture?4:r),f=M===`room`?0:M===`hop`?L.v:Math.max(0,Math.min(1,(F.v-.6)/.4)),p=((n,r,i)=>{let a=j[n];a.el.hidden&&(a.el.hidden=!1);let s=a.scroll.scrollTop,c=oe(n);a.y=e.still||e.capture||Math.abs(s-a.y)<.2?s:a.y+(s-a.y)*(1-Math.exp(-t/.11));let l=a.y/c;if(A()){let e=a.scroll.scrollTop+a.scroll.clientHeight*.5;l=0,a.stops.forEach((t,n)=>{t.offsetTop<=e&&(l=Number(t.dataset.stop),a.el.dataset.at=String(n))})}let u=a.run.update({p:l,y:a.y,max:c,vh:a.scroll.clientHeight||innerHeight,vw:o,arr:r,dt:t,t:d,ptr:at,inside:i,still:e.still});return{p:l,extra:u}})(u,I.v,f);if(i){let t=n[u].lean??.05,r=+!e.still;i.push=F.v,i.hop=M===`hop`?L.v:0,i.grow=ai(L.v),i.site=P.v<.98||u===K?null:{index:u,lean:[at[0]*t*r,at[1]*t*.6*r],frame:{p:p.p,arr:I.v,t:d,aspect:s/c,ptr:at,still:e.still,extra:p.extra}}}if(M===`site`)a&&N===K&&i||oi(N,``,1),j.forEach((e,t)=>{t!==N&&si(t)});else if(M===`hop`){let e=i.grow,t=1+.35*L.v;oi(N,`translate(${(1-t)*s/2}px,${(1-t)*c/2}px) scale(${t.toFixed(5)})`,Math.max(0,1-L.v*7)),oi(tt,`translate(${(1-e)*s/2}px,${(1-e)*c/2}px) scale(${e.toFixed(5)})`,1),j[tt].el.style.zIndex=`2`,j[N].el.style.zIndex=`1`}else i||j.forEach((e,t)=>si(t))},li=``,ui=e=>{let t=e.toFixed(2);t!==li&&(li=t,j[K].el.style.setProperty(`--lip`,t))},di=()=>{let t=e.world();if(!t||M===`closed`||M===`hop`)return;let n=t.size[0],r=t.size[1];if(ui(M===`site`&&!a?0:1-Math.min(1,Math.max(0,(F.v-.6)/.4))),M===`site`)a&&N===K&&oi(K,t.room.matrix(K,n,r),1);else if(j.forEach((i,a)=>{let o=t.room.focusOf(a);!(Math.abs(a-N)<=1)&&o<.02?si(a):(!i.shown&&a!==N&&(i.shown=!0,i.el.hidden=!1,i.run.update({p:0,y:0,max:1,vh:r,vw:n,arr:1,dt:.016,t:4,ptr:[0,0],inside:0,still:e.still})),oi(a,t.room.matrix(a,n,r),Math.max(.16,o)*(M===`out`&&a===N?et.v:1)))}),!O.hidden){let e=j[N].el.getBoundingClientRect();O.style.transform=`translate(${e.left.toFixed(1)}px,${e.top.toFixed(1)}px)`,O.style.width=e.width.toFixed(1)+`px`,O.style.height=e.height.toFixed(1)+`px`}};document.addEventListener(`click`,t=>{let n=t.target,r=n.closest?.(`a[href="#library"], a[data-row]`);if(r){if(r.dataset.row!==void 0&&(t.ctrlKey||t.metaKey||t.shiftKey||t.altKey)||(t.preventDefault(),z()))return;u=r,r.dataset.row===void 0?(i=`library`,nr(N===K?0:N)):(e.closeMenu(),or());return}if(!z())return;let a=n.closest(`[data-go]`);if(a&&M===`site`)t.preventDefault(),ce(N,Number(a.dataset.go));else if(n.closest(`.site a`))t.preventDefault();else if(!n.closest(`.sbar__own`)){if(n.closest(`.lib__close`))rr();else if(n.closest(`.lib__go`))t.preventDefault(),rr(!1,!0);else if(n.closest(`.sbar__back`))N===K?lr():ni();else if(n.closest(`.sbar__pick`))dn(N);else if(n.closest(`.sbar__step`)){let e=n.closest(`.sbar__step`);e.getAttribute(`aria-disabled`)!==`true`&&ii(Number(e.dataset.step))}else if(n.closest(`.lib__step`)){let e=n.closest(`.lib__step`);e.getAttribute(`aria-disabled`)!==`true`&&V(N+Number(e.dataset.step))}else n.closest(`.lib__all`)?(l=!0,dr(K)):n.closest(`.lib__pick`)?dn(v.indexOf(n.closest(`.lib__item`))):n.closest(`.lib__enter`)?dr(v.indexOf(n.closest(`.lib__item`))):n.closest(`.lib__hit`)&&dr(N)}}),window.addEventListener(`keydown`,t=>{if(z()){if(t.key===`Escape`){if(t.preventDefault(),a)return;M===`room`?s&&i===`library`?(rn(`#library`,nn),cr()):rr():M===`in`?ti():N===K?lr():ni()}else if(M!==`site`||N!==K){if(M===`site`){let n=t.target,r=j[N].scroll.clientHeight,i=oe(N),a=j[N].scroll.scrollTop;if(t.defaultPrevented||t.altKey||t.ctrlKey||t.metaKey||n.matches?.(`input, [role=slider]`)||t.key===` `&&n.matches?.(`a, button`))return;let o={PageDown:a+r*.85,PageUp:a-r*.85," ":a+(t.shiftKey?-r:r)*.85,ArrowDown:a+r*.14,ArrowUp:a-r*.14,Home:0,End:i}[t.key];if(o===void 0)return;t.preventDefault(),j[N].scroll.scrollTo({top:Math.max(0,Math.min(i,o)),behavior:t.repeat||e.still?`auto`:`smooth`})}else M!==`room`||s||a||t.target.matches?.(`input`)||(t.key===`ArrowRight`?V(N+1):t.key===`ArrowLeft`&&V(N-1))}}}),window.addEventListener(`resize`,()=>{window.setTimeout(un,60)}),document.fonts.ready.then(un);for(let e of[`pointerover`,`focusin`,`touchstart`])document.addEventListener(e,e=>{e.target.closest?.(`a[data-row]`)&&t.hint()},{passive:!0});g.addEventListener(`wheel`,e=>{M!==`site`||N===K||e.ctrlKey||e.target.closest(`[data-scroll], input`)||(j[N].scroll.scrollTop+=e.deltaMode===1?e.deltaY*32:e.deltaY)},{passive:!0});let ea=0,ta=0;g.addEventListener(`touchstart`,e=>{ea=e.touches[0].clientX,ta=e.touches[0].clientY},{passive:!0}),g.addEventListener(`touchend`,e=>{if(M!==`room`||s||a)return;let t=e.changedTouches[0].clientX-ea,n=e.changedTouches[0].clientY-ta;Math.abs(t)>44&&Math.abs(t)>Math.abs(n)*1.4&&V(N+(t<0?1:-1))},{passive:!0});let na=/^#(?:nonprofits|library\/nonprofits)(?:\/([a-z]+))?\/?$/i,ra=(e,n)=>an(()=>{let a=history.state?.rm;nn=typeof a==`number`?Math.min(a,dt()):dt();let o=na.exec(e);if(o){let e=(o[1]??``).toLowerCase();if(M===`site`&&N===K)return r=e,t.to(e),!0;if(M===`closed`){if(ue=``,!n&&!e)return or(),!0;i=`page`,g.classList.add(`is-passing`),nr(K,!0)}return M===`site`&&ni(!0),M===`room`&&(r=e,V(K,!0),dr(K,!0)),!0}let c=/^#library(?:\/([a-z]+))?\/?$/i.exec(e);if(!c)return!1;let l=us.findIndex(e=>e.key===c[1]?.toLowerCase());return l<0?M===`closed`?(i=`library`,nr(N,n)):M===`site`?(i=`library`,ni(n)):s&&cr():(M===`closed`&&(i=`library`,nr(l,!0)),M===`site`&&l!==N&&ni(!0),M===`room`&&(V(l,!0),dr(l,!0))),!0}),ia=()=>{let t=location.hash;a||c||M===`out`||M===`hop`||M===`in`&&/^#(library\/|nonprofits)/i.test(t)?ct=!0:an(()=>{if(M===`in`&&t===`#library`){i=`library`,ti();return}if(M!==`in`&&ra(t,!1))return;let n=z()&&t===ue?null:e.land(t);z()&&(ue=t,rr(!1,!1,n))})};window.addEventListener(`popstate`,()=>{let e=lt;lt=null,e&&performance.now()-e.at<1500?location.hash!==e.to&&tn(e.to):ia()});try{de=ic(JSON.parse(sessionStorage.getItem(`hudmeta-pick`)??`null`))}catch{}return U(),{setDoor:cn,open:nr,close:rr,focus:V,enter:dr,leave:ni,hop:ii,pick:dn,isOpen:z,fromHash:ra,covers:ar,tick:(e,t)=>{ci(e,t)},worldReady:()=>{z()&&(un(),cn(1),e.world()?.room.focus(N,!0),sn(N,0))},probe:t=>{if(R?.kill(),t.t!==void 0&&(it.t=t.t),t.ptr&&(it.ptr=t.ptr),t.push!==void 0&&(F.v=t.push,M=t.push>=1?`site`:`in`,t.push<=0&&(M=`room`),B(),t.push>0&&t.push<1&&(T.hidden=!0)),t.arr!==void 0&&(I.v=t.arr),t.hop!==void 0&&(M!==`hop`&&(tt=N+1,M=`hop`,e.world().stage.hold(),e.world().stage.warm(tt),B()),L.v=t.hop),t.y!==void 0){let e=j[N];e.scroll.scrollTop=t.y*oe(N),e.y=e.scroll.scrollTop}},state:()=>({mode:M,index:N,push:F.v,arr:I.v,y:j[N].scroll.scrollTop,max:oe(N),ready:N===K?t.ready()||M===`room`:e.world()?.stage.ready(M===`hop`?tt:N)??!0,box:r,closing:a,from:i}),hang:di}}({world:()=>Z&&Z.ready&&!Z.lost?Z:null,still:J,capture:sc,stopScroll:()=>{ll!==null&&(ul(ll),ll=null),X?.stop(),q.style.overflow=`hidden`},startScroll:()=>{q.style.overflow=``,X?.start()},goToStart:()=>{dl(8,!0),rd=!0},closeMenu:()=>sl(),land:e=>{let t=Y.findIndex(t=>t.el.id===e.slice(1));if(t<0)return null;window.setTimeout(()=>{dl(t,!0)},0);let n=Y[t].el.querySelector(`h1, h2`);if(n?.setAttribute(`tabindex`,`-1`),Q.isOpen()||n?.focus({preventScroll:!0}),n){let e=performance.now()+6e3,t=()=>window.setTimeout(()=>{let r=document.activeElement;performance.now()>e?n.removeEventListener(`blur`,t):r&&r!==document.body&&r.tagName!==`IFRAME`||n.focus({preventScroll:!0})},120);n.addEventListener(`blur`,t)}return n}}),ud=0,dd=0,ef=0,tf=document.querySelector(`.ftr`),nf=document.querySelector(`.b8__copy`),rf=!1,af=!1,of=1,sf=null;k.ticker.add(e=>{let t=Math.max(.001,e-ud),n=Math.min(.1,t);if(ud=e,id||Q.covers())return;X?.raf(e*1e3);let r=window.scrollY;td=J?sd():sf??nl(r);let i=nd;if(rd||J?(nd=td,rd=!1):nd+=(td-nd)*(1-Math.exp(-n/.16)),iu(nd),tf){let e=tf.getBoundingClientRect().top<48;e!==rf&&(rf=e,q.classList.toggle(`on-paper`,e))}let a=!!Z?.ready&&nd>1.9&&Z.sampleShare>.24&&Z.chipPx<(af?92:82)&&!(innerWidth<innerHeight&&Math.abs(nd-4.36)<.3);if(a!==af&&(af=a,q.classList.toggle(`show-tag`,a)),nf&&tl&&!J){let e=ou?1:1-Math.min(1,Math.max(0,(r-Y[8].end)/(.07*window.innerHeight)));e!==of&&(of=e,nf.style.opacity=e===1?``:e.toFixed(3),nf.style.pointerEvents=e<.2?`none`:``)}cl(n),sc&&Z?.ready&&ef<=0||(Q.tick(n,e),Z&&Z.ready&&!al&&!Q.covers()&&(Z.update(nd,n,Math.abs(nd-i)/n,t),Q.hang(),Z.render(),dd++,ef>0&&ef--))}),window.addEventListener(`pagehide`,e=>{e.persisted||(Z?.dispose(),Z=null,au?.revert(),X?.destroy())}),document.addEventListener(`visibilitychange`,()=>{(id=document.hidden)||(ud=k.ticker.time)}),window.addEventListener(`pointermove`,e=>{Z?.setPointer(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight*2-1))},{passive:!0}),window.addEventListener(`touchmove`,e=>{let t=e.touches[0];t&&Z?.setPointer(t.clientX/window.innerWidth*2-1,-(t.clientY/window.innerHeight*2-1))},{passive:!0});var cf=document.querySelector(`.stage`),lf=document.querySelector(`#scrub`);if(cf){let e=!1,t=0,n=0;cf.addEventListener(`pointerdown`,r=>{r.target.closest(`.stage__ui`)||(e=!0,t=r.clientX,n=r.clientY,Z&&(Z.dragging=!0),cf.setPointerCapture(r.pointerId))}),cf.addEventListener(`pointermove`,r=>{e&&Z&&(Z.dragModel(r.clientX-t,r.clientY-n),t=r.clientX,n=r.clientY)});let r=()=>{e=!1,Z?.endDrag()};cf.addEventListener(`pointerup`,r),cf.addEventListener(`pointercancel`,r)}lf?.addEventListener(`input`,()=>{Z&&(Z.explodeUser=Number(lf.value)/100)});var uf=0,df=0,ep=window.innerHeight,tp=window.matchMedia(`(pointer: coarse)`).matches,np=(e,t)=>{t?ed():(du(),O.refresh(),Y.forEach(e=>{e.st&&(e.start=e.st.start,e.end=e.st.end)}),X?.resize()),ul(rl(e))};nf&&new ResizeObserver(()=>{tl&&!J&&sf===null&&su()&&np(nl(window.scrollY),!0)}).observe(nf),window.addEventListener(`resize`,()=>{if(uf||(uf=requestAnimationFrame(()=>{uf=0,cd()})),J||!tl)return;if(Q.covers()){window.clearTimeout(df);let e=()=>{Q.covers()?df=window.setTimeout(e,200):window.dispatchEvent(new Event(`resize`))};df=window.setTimeout(e,200);return}let e=Math.abs(window.innerWidth-ad),t=Math.abs(window.innerHeight-ep);e<=2&&(t<=2||tp&&t<140)||(sf===null&&(sf=td),window.clearTimeout(df),df=window.setTimeout(()=>{let e=sf??td,t=Math.abs(window.innerWidth-ad)>2;ad=window.innerWidth,ep=window.innerHeight,np(e,t),sf=null},180))});var rp=Promise.race([document.fonts.ready,new Promise(e=>setTimeout(e,1800))]),ip=!1;for(let e of[`wheel`,`touchstart`,`keydown`,`pointerdown`])window.addEventListener(e,()=>{ip=!0},{once:!0,passive:!0});var ap=(e=!1)=>{let t=Y.findIndex(e=>e.el.id===location.hash.slice(1));t<=0||J||ip||Q.isOpen()||(e||[Y[t].start,il(t)].some(e=>Math.abs(e-window.scrollY)<6))&&dl(t,!0)};(async()=>{let e=performance.getEntriesByType(`paint`).some(e=>e.name===`first-contentful-paint`);(function(e){let t=document.querySelectorAll(`.b0__h .li`),n=document.querySelectorAll(`.b0__label, .hdr > *, .rail`),r=document.querySelectorAll(`.b0__rule`),i=document.querySelectorAll(`.mark__svg rect`);e||(k.fromTo(t,{yPercent:108},{yPercent:0,duration:1.15,ease:`expo.out`,stagger:.09,delay:.12}),k.fromTo(n,{opacity:0},{opacity:1,duration:.7,ease:`none`,stagger:.06,delay:.5,clearProps:`opacity`}),k.fromTo(r,{scaleX:0},{scaleX:1,duration:.9,ease:`expo.out`,delay:.7}),k.fromTo(i,{scaleX:(e,t)=>+!t.classList.contains(`dx`),scaleY:(e,t)=>+!t.classList.contains(`dy`),transformOrigin:(e,t)=>t.classList.contains(`dy--b`)?`50% 100%`:t.classList.contains(`dx--r`)?`100% 50%`:`0% 0%`},{scaleX:1,scaleY:1,duration:.7,ease:`expo.out`,stagger:.05,delay:.3,clearProps:`transform`}))})(J||sc||e),J||(ed(),rd=!0,ap(!0),document.readyState!==`complete`&&window.addEventListener(`load`,()=>requestAnimationFrame(()=>ap()),{once:!0})),Q.fromHash(location.hash,!0),requestAnimationFrame(()=>setTimeout(()=>{ld()},0));let t=document.fonts.status===`loaded`;await rp,!J&&!t&&np(nl(window.scrollY),!0),ap()})();var op=e=>new Promise(t=>{let n=dd+e;ef=Math.max(ef,e);let r=performance.now(),i=()=>{dd>=n||!Z||performance.now()-r>2e4?t():requestAnimationFrame(i)};i()}),$=window;$.__seek=async e=>{let t=Math.round(Math.max(0,Math.min(1,e))*el());X?X.scrollTo(t,{immediate:!0,force:!0}):window.scrollTo(0,t),O.update(),Y.forEach(e=>{if(!e.st?.animation)return;let t=e.st.getTween?.();t&&typeof t.progress==`function`&&t.progress(1),e.st.animation.progress(e.st.progress)}),rd=!0,await op(3)},$.__seekT=e=>$.__seek(rl(e)/el()),$.__info=()=>({max:el(),still:J,hasGL:lc,ready:!!Z?.ready,lost:!!Z?.lost,buffer:[od.width,od.height],T:nd,quality:Z?.quality,sample:{share:Z?.sampleShare??0,chip:Z?.chipPx??0},beats:Y.map((e,t)=>({id:e.el.id,start:e.start,end:e.end,rest:il(t)}))}),$.__quality=e=>Z?.setQuality(e,!0),$.__pointer=(e,t)=>Z?.setPointer(e,t),$.__explode=e=>{Z&&(Z.explodeUser=e)},$.__spin=e=>{Z&&(Z.spin=e,Z.spinVel=0)},$.__settle=op,$.__library=async(e,t=0)=>{if(e){if(Q.open(t,!0),Q.state().mode===`site`&&Q.leave(!0),Q.focus(t),await sp(),await op(sc?3:4),sc)for(let e=0;e<14;e++)await op(1)}else Q.close(!0),await op(4)},$.__speed=e=>{k.globalTimeline.timeScale(e)},$.__door=async e=>{Q.setDoor(e),await op(3)};var sp=async()=>{let e=performance.now();for(;Z&&!Q.state().ready&&performance.now()-e<6e4;)await new Promise(e=>setTimeout(e,30))};$.__site=async(e,t={})=>{Q.isOpen()||Q.open(e,!0),(Q.state().index!==e||Q.state().mode!==`site`)&&(Q.state().mode===`site`&&Q.leave(!0),Q.focus(e),Q.enter(e,!0)),await sp(),Q.probe({push:1,arr:1,y:0,...t}),await sp(),await op(2)},$.__lib=()=>({...Q.state(),gl:Z?{geo:Z.renderer.info.memory.geometries,tex:Z.renderer.info.memory.textures,prog:Z.renderer.info.programs?.length}:null,tier:Z?.stage.tier,art:Z?.stage.size});export{ls as t};