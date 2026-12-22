const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./World-C10HZGP2.js","./three-Yb00P8kA.js"])))=>i.map(i=>d[i]);
import{i as e,n as t,r as n,t as r}from"./motion-Bc1-855R.js";import{A as i,C as a,T as o,_ as s,a as c,b as l,c as u,d,g as f,j as p,k as m,m as h,p as g,s as _,u as v,v as y,w as b,x,y as S}from"./three-Yb00P8kA.js";var C=Object.defineProperty,w=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)C(n,r,{get:e[r],enumerable:!0});return t&1||C(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function T(e){let t=e.dataset.roll??e.textContent??``;e.textContent=``,e.setAttribute(`role`,`img`),e.setAttribute(`aria-label`,t);let n=[],r=0;for(let i of t)if(/\d/.test(i)){let t=document.createElement(`span`);t.className=`roll__c`;let a=document.createElement(`span`);a.className=`roll__s`;let o=3+r%3,s=[];for(let e=0;e<o;e++)s.push(String((Number(i)+7*(e+1)+r*3)%10));a.dataset.pre=s.join(`
`),a.dataset.k=String(o),a.textContent=i,t.appendChild(a),t.setAttribute(`aria-hidden`,`true`),e.appendChild(t),n.push(a),r++}else{let t=document.createElement(`span`);t.textContent=i,t.setAttribute(`aria-hidden`,`true`),e.appendChild(t)}return n}var E=.05,D=.74,O=(e,t)=>Array.from(e.querySelectorAll(t)),k=(e,t,n,r=.26)=>{let i=O(t,`.roll__s`);i.length&&e.fromTo(i,{yPercent:(e,t)=>Number(t.dataset.k)*100},{yPercent:0,duration:r,ease:`power3.out`,stagger:r*.12},n)},A=[(e,t)=>{t.fromTo(O(e,`.b0__h`),{scale:1,opacity:1,transformOrigin:`0% 100%`},{scale:1.09,opacity:0,duration:.4,ease:`power2.in`},.42),t.fromTo(O(e,`.b0__label, .b0__rule`),{opacity:1},{opacity:0,duration:.2,ease:`none`},.42)},(e,n)=>{let r=new t(O(e,`.display`),{type:`lines`});n.fromTo(r.lines,{rotationX:-92,opacity:0,transformOrigin:`50% 100%`,transformPerspective:900},{rotationX:0,opacity:1,duration:.2,stagger:{each:.035,from:`end`},ease:`power3.out`},E),n.fromTo(O(e,`.body`),{opacity:0,y:24},{opacity:1,y:0,duration:.16,stagger:.05,ease:`power3.out`},.15000000000000002),n.to(O(e,`.b1__copy`),{x:-90,opacity:0,duration:.2,ease:`power2.in`},D)},(e,n)=>{let r=window.matchMedia(`(min-width: 768px)`).matches,i=new t(O(e,`.display`),{type:`words`});n.fromTo(O(e,`.label`),{opacity:0},{opacity:1,duration:.08,ease:`none`},.02),n.fromTo(i.words,{x:70,opacity:0},{x:0,opacity:1,duration:.14,stagger:.012,ease:`power3.out`},.03),n.fromTo(O(e,`.steps__line`),r?{scaleX:0}:{scaleY:0},{...r?{scaleX:1}:{scaleY:1},duration:.44,ease:`none`},.16),O(e,`.steps li`).forEach((e,t)=>{let r=.16+t*.1;n.fromTo(e,{opacity:0},{opacity:1,duration:.05,ease:`none`},r),k(n,e,r,.1),n.fromTo(O(e,`span:not([class])`),{x:26,opacity:0},{x:0,opacity:1,duration:.09,ease:`power3.out`},r+.02)}),n.to(O(e,`.b2__head, .steps`),{y:-60,opacity:0,duration:.12,stagger:.02,ease:`power2.in`},.86)},(e,t)=>{let n=O(e,`.b3__copy`);t.fromTo(n,{scale:.5,opacity:0,transformOrigin:`0% 50%`},{scale:1,opacity:1,duration:.26,ease:`power3.out`},.07),t.to(n,{scale:1.5,opacity:0,duration:.2,ease:`power2.in`},D)},(e,t)=>{t.fromTo(O(e,`.b4__label`),{opacity:0},{opacity:1,duration:.1,ease:`none`},E),t.fromTo(O(e,`.price`),{opacity:0},{opacity:1,duration:.06,ease:`none`},E),k(t,e,E,.22),t.fromTo(O(e,`.b4__unit .lead`),{opacity:0,x:-20},{opacity:1,x:0,duration:.1,ease:`power3.out`},.22),t.fromTo(O(e,`.b4__rule`),{scaleX:0},{scaleX:1,duration:.16,ease:`power3.out`},.24),t.to(O(e,`.price, .b4__unit, .b4__label`),{y:-110,opacity:0,duration:.14,stagger:.015,ease:`power2.in`},.82)},(e,n)=>{let r=new t(O(e,`.b5__h`),{type:`lines`,mask:`lines`});n.fromTo(r.lines,{yPercent:105},{yPercent:0,duration:.14,stagger:.03,ease:`power3.out`},E),n.fromTo(O(e,`.stage__ui`),{opacity:0},{opacity:1,duration:.1,ease:`none`},.16),O(e,`.incl li`).forEach((e,t)=>{let r=.16+t*.085;n.fromTo(O(e,`i`),{scaleX:0},{scaleX:1,duration:.06,ease:`power3.out`},r),n.fromTo(O(e,`span`),{opacity:0,x:14},{opacity:1,x:0,duration:.08,ease:`power3.out`},r+.01)}),n.to(O(e,`.b5__copy, .stage__ui`),{y:70,opacity:0,duration:.12,ease:`power2.in`},.86)},(e,t)=>{let n=O(e,`.b6__copy`);t.fromTo(n,{rotationY:-42,x:80,opacity:0,transformOrigin:`100% 50%`,transformPerspective:1100},{rotationY:0,x:0,opacity:1,duration:.24,ease:`power3.out`},E),k(t,e,.15000000000000002,.22),t.to(n,{rotationY:36,x:-80,opacity:0,duration:.2,ease:`power2.in`},D)},(e,t)=>{t.fromTo(O(e,`.display`),{scale:1.4,opacity:0,transformOrigin:`0% 100%`},{scale:1,opacity:1,duration:.26,ease:`power3.out`},E),t.fromTo(O(e,`.b7__lead`),{opacity:0},{opacity:1,duration:.14,stagger:.08,ease:`none`},.13),t.to(O(e,`.b7__copy`),{scale:1.22,opacity:0,transformOrigin:`0% 100%`,duration:.2,ease:`power2.in`},D)},(e,n)=>{let r=new t(O(e,`.display`),{type:`lines`,mask:`lines`});n.fromTo(O(e,`.b8__say`),{opacity:0},{opacity:1,duration:.14,ease:`none`},.16999999999999998),n.fromTo(r.lines,{yPercent:-110},{yPercent:0,duration:.22,stagger:.04,ease:`power3.out`},E),n.fromTo(O(e,`.email, .style-line`),{y:-46,opacity:0},{y:0,opacity:1,duration:.22,ease:`power3.out`},.15000000000000002),n.fromTo(O(e,`.b8__act > *`),{y:-22,opacity:0},{y:0,opacity:1,duration:.18,stagger:.04,ease:`power3.out`},.25)}];function j(t){let n=document.querySelectorAll(`.b0__h .li`),r=document.querySelectorAll(`.b0__label, .hdr > *, .rail`),i=document.querySelectorAll(`.b0__rule`),a=document.querySelectorAll(`.mark__svg rect`);t||(e.fromTo(n,{yPercent:108},{yPercent:0,duration:1.15,ease:`expo.out`,stagger:.09,delay:.12}),e.fromTo(r,{opacity:0},{opacity:1,duration:.7,ease:`none`,stagger:.06,delay:.5,clearProps:`opacity`}),e.fromTo(i,{scaleX:0},{scaleX:1,duration:.9,ease:`expo.out`,delay:.7}),e.fromTo(a,{scaleX:(e,t)=>+!t.classList.contains(`dx`),scaleY:(e,t)=>+!t.classList.contains(`dy`),transformOrigin:(e,t)=>t.classList.contains(`dy--b`)?`50% 100%`:t.classList.contains(`dx--r`)?`100% 50%`:`0% 0%`},{scaleX:1,scaleY:1,duration:.7,ease:`expo.out`,stagger:.05,delay:.3,clearProps:`transform`}))}var M=new URL(`atrium-w-CYJfMWhg.webp`,import.meta.url).href,N=new URL(`brass-w-CfP0w7wb.webp`,import.meta.url).href,ee=new URL(`kiln-w-mCpMZ27k.webp`,import.meta.url).href,P=new URL(`orchard-w-DJlbr9Th.webp`,import.meta.url).href,F=new URL(`signal-w-BS4hPnSa.webp`,import.meta.url).href,te=new URL(`tideline-w-CDczq9xd.webp`,import.meta.url).href,ne=new URL(`atrium-t-CemVPAnL.webp`,import.meta.url).href,I=new URL(`brass-t-CMNgDslm.webp`,import.meta.url).href,re=new URL(`kiln-t-BZ-CuoVJ.webp`,import.meta.url).href,L=new URL(`orchard-t-BeKwOv0Q.webp`,import.meta.url).href,ie=new URL(`signal-t-BhK6RIhk.webp`,import.meta.url).href,ae=new URL(`tideline-t-5S5aL0ID.webp`,import.meta.url).href,oe=new URL(`atrium-t1-DD18czj0.webp`,import.meta.url).href,R=new URL(`atrium-t2-BqQUzeRk.webp`,import.meta.url).href,z=new URL(`atrium-t3-BlIDy2HL.webp`,import.meta.url).href,se=new URL(`atrium-t4-t0nEf-vI.webp`,import.meta.url).href,ce=new URL(`atrium-w1-DCdhZBTk.webp`,import.meta.url).href,le=new URL(`atrium-w2-BXXqiFGt.webp`,import.meta.url).href,ue=new URL(`atrium-w3-DvRl5Mle.webp`,import.meta.url).href,de=new URL(`atrium-w4-nBLQdEnP.webp`,import.meta.url).href,et=new URL(`brass-t1-Ck-rQe5Q.webp`,import.meta.url).href,tt=new URL(`brass-w1-DYOHhsK-.webp`,import.meta.url).href,nt=new URL(`kiln-t1-XqNwJ5mU.webp`,import.meta.url).href,rt=new URL(`kiln-t2-B69saZtP.webp`,import.meta.url).href,it=new URL(`kiln-t3-jk-Q2Aae.webp`,import.meta.url).href,at=new URL(`kiln-w1-CZ2kJ7nh.webp`,import.meta.url).href,ot=new URL(`kiln-w2-BH56lXcM.webp`,import.meta.url).href,st=new URL(`kiln-w3-CPK-Lq8r.webp`,import.meta.url).href,ct=new URL(`tideline-t1-BSHpJR8-.webp`,import.meta.url).href,lt=new URL(`tideline-t2-DqgOFROO.webp`,import.meta.url).href,ut=new URL(`tideline-t3-Vm1B6qBn.webp`,import.meta.url).href,dt=new URL(`tideline-w1-wIb33P10.webp`,import.meta.url).href,en=new URL(`tideline-w2-CATT-A67.webp`,import.meta.url).href,tn=new URL(`tideline-w3-DJZGChrh.webp`,import.meta.url).href,nn=e=>e*e*(3-2*e),B=e=>Math.max(0,Math.min(1,e)),V=(e,t,n)=>{let r=B((n-e)/(t-e));return r*r*(3-2*r)},rn=(e,t,n)=>e+(t-e)*n,H=(e,t)=>e.querySelector(t),U=(e,t)=>Array.from(e.querySelectorAll(t)),an=(e,t,n,r)=>1-V(n,n+r,Math.abs(e-t)),on=w({SHELVES:()=>sn,art:()=>nr,pitch:()=>tr,site:()=>rr}),sn=[{y:-.36,wide:1},{y:-.1,wide:1},{y:.02,wide:1},{y:-.02,wide:1}],W=1.5,cn=[{sec:0,x:-.62,tx:-.38,scale:1.02,ts:.56,shape:2,glaze:.62,col:0,z:-.52},{sec:0,x:.42,tx:.03,scale:1.12,ts:.92,shape:0,glaze:.86,col:0,z:-.66,tz:-.8},{sec:0,x:1.52,tx:.42,scale:1.18,ts:.6,shape:1,glaze:.74,col:0,z:-.58},{sec:1,x:.78,tx:.05,scale:1.27,ts:.98,shape:1,glaze:.95,col:0,z:-.66},{sec:2,x:-1.5,tx:-.3,scale:.98,ts:.74,shape:3,glaze:.8,col:2,z:-.5},{sec:2,x:-.7,tx:.24,scale:1,ts:.76,shape:3,glaze:.7,col:0,z:-.62},{sec:2,x:.55,tx:9,scale:1.08,ts:.6,shape:2,glaze:.9,col:2,z:-.6},{sec:2,x:1.72,tx:9,scale:.8,ts:.6,shape:0,glaze:.55,col:2,z:-.7},{sec:3,x:1,tx:.2,scale:1.3,ts:1,shape:4,glaze:.95,col:1,z:-.62}],ln=e=>new Float32Array(e*4),un=ln(9),dn=ln(9),er=ln(4),tr=e=>2*e*W,nr={frag:`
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
`,cost:1.7,state(e){let t=e.aspect<1.2,n=tr(e.aspect),r=e.p*3*n,i=t?1:Math.min(1.12,e.aspect/1.6);return cn.forEach((r,a)=>{let o=r.sec*n,s=(e.ptr[0]??0)*.35+(e.still?0:Math.sin(e.t*.12+a)*.05);un.set([o+(t?r.tx:r.x*i),sn[r.sec].y*W,t?r.ts:r.scale,r.shape],a*4),dn.set([r.glaze*(.82+.3*V(-.32,.3,e.p-r.sec/3)),s+a*1.9,r.col,t?r.tz??r.z:r.z],a*4)}),sn.forEach((e,r)=>{let i=t?.05:.09;er.set([r===0?-9:r*n-n/2+i,r===3?3*n+9:r*n+n/2-i,e.y*W,0],r*4)}),{uCam:[r,.62,6],uTgt:[r,.62,0],uLens:[6/W,6,0],uShift:[0,-.62/W],uV:{stride:4,data:un},uG:{stride:4,data:dn},uShelf:{stride:4,data:er},uRed:rn(2.66,2.34,V(.68,.98,e.p))*n,uPress:[e.extra.pi??-1,e.extra.pa??0,e.extra.py??0,e.extra.pr??0]}}},rr={key:`kiln`,name:`Kiln`,html:`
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
<p class="ki-foot">Sample design by Hudmeta</p>`,arrive:2.7,lean:.03,mount(e,t){let n=H(e,`.ki-track`),r=H(e,`.ki-nav`),i=U(e,`.ki-nav a`),a=H(e,`.ki-h`),o=H(e,`.ki-hint`),s=H(e,`.ki-foot`),c=H(e,`[data-scroll]`),l=-1,u=0,d=0,f=0,p=!1,m=0,h=1.6,g=0,_=0,v=0,y=0;document.documentElement.classList.contains(`no-gl`)&&(o.hidden=!0);let b=(t,n)=>{let r=h<1.2,i=tr(h),a=r?1:Math.min(1.12,h/1.6),o=(t/e.clientWidth*2-1)*h*W+y*3*i,s=(1-n/e.clientHeight*2)*W,c=-1,g=1e9;if(cn.forEach((e,t)=>{let n=r?e.ts:e.scale,l=e.sec*i+(r?e.tx:e.x*a),u=[1.52,1.02,.46,.5,.95][e.shape]*n,d=sn[e.sec].y*W+u,f=Math.abs(o-l)/(.6*n);f<1&&s>sn[e.sec].y*W-.05&&s<d+.08&&f<g&&(g=f,c=t)}),c<0)return;let _=cn[c],v=r?_.ts:_.scale,b=_.sec*i+(r?_.tx:_.x*a);l=c,f=.02,p=!0,m++,u=Math.asin(Math.max(-.92,Math.min(.92,(o-b)/(.52*v))))+(un[0]*0+dn[c*4+1]||0),d=Math.max(.12,Math.min(1.45,(s-sn[_.sec].y*W)/v))};c.addEventListener(`pointerdown`,e=>{e.target.closest(`a,button`)||b(e.clientX,e.clientY)});let x=()=>{p=!1};return window.addEventListener(`pointerup`,x),window.addEventListener(`pointercancel`,x),{update(e){h=e.vw/e.vh,y=e.p,n.style.transform=`translate3d(${(-e.p*3*100).toFixed(4)}vw,0,0)`;let c=e.p*3,b=Math.min(2,Math.floor(c)),x=V(.32,.68,c-b),S=rn(sn[b].y,sn[b+1].y,x);r.style.transform=`translateY(${((.5-S*.5)*e.vh).toFixed(1)}px)`;let C=(e.p-g)/Math.max(e.dt,.004);g=e.p;let w=Math.min(e.dt,.033);v+=((Math.max(-1,Math.min(1,C*3))*22-_)*50-v*3.4)*w,_+=v*w,t||i.forEach((e,t)=>{e.style.transform=`rotate(${(_*(.7+t*.12)*(h<1.2?.4:1)).toFixed(2)}deg)`}),i.forEach((e,t)=>{Math.round(c)===t?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)});let T=e.arr,E=T<0?1-V(.55,1,1+T):V(.62,.95,T),D=t?0:V(.14,.3,Math.abs(c-Math.round(c)));r.style.opacity=(E*(1-D)).toFixed(3),r.style.pointerEvents=D>.6?`none`:``,a.style.clipPath=T>=1||t?``:T<0?`inset(0 -5% ${(V(.5,.95,1+T)*110).toFixed(1)}% -5%)`:`inset(-10% -5% ${((1-V(.45,.86,T))*115).toFixed(1)}% -5%)`;let O=(1-V(.02,.1,e.p))*e.inside*(T<0?0:E)*(m>1?0:1);o.style.opacity=O.toFixed(3);let k=V(.93,1,e.p);return s.style.opacity=k.toFixed(3),s.style.visibility=k<.02?`hidden`:``,l>=0&&(f=p||f<.35?Math.min(1.05,f+e.dt*(.75-f*.4)):Math.min(1.05,f+e.dt*.12*(1.05-f))),{pi:l,pa:u,py:d,pr:B(f)}}}}},ir=w({art:()=>lr,site:()=>dr,wave:()=>or}),ar=e=>.02+5.2*B(e/.62)**1.25,or=(e,t,n)=>e+.013*Math.sin(t*2.1+n*.9)+.007*Math.sin(t*5.3-n*1.35)+.003*Math.sin(t*13+n*2.1),sr=e=>e>=1?0:e<0?1.5*V(0,1,1+e):1.5*Math.exp(-e*4.6)*Math.cos(e*7.2)*(1-V(.8,1,e)),cr=(e,t)=>ar(e.p)+t+sr(e.arr),lr={frag:`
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
`,cost:1.15,state(e){let t=e.aspect<1.2;return{uCam:[0,0,0],uTgt:[0,rn(.02,-.06,e.p),-1],uLens:[t?1.6:1.75,6,0],uShift:[0,-.31-.02*e.p],uLine:cr(e,e.extra.pull??0),uDeep:3.95*V(0,1,e.p)*.6+3.95*e.p*.4,uBuoyX:t?.98:2.75,uTall:rn(1,1.7,V(.3,.64,e.p))}}},ur=`
<div class="td-in">
  <section class="td-s" style="--at:0"><p class="td-h">Come at low water. Stay until it turns.</p><p class="td-p td-r td-first">A few rooms on a slow coast.</p></section>
  <section class="td-s" style="--at:1"><div class="td-l td-b"><p class="td-t">Down here the day loses its edges.</p><p class="td-p">Swim before breakfast. Nobody is waiting.</p></div></section>
  <section class="td-s" style="--at:2"><div class="td-l td-m td-b"><p class="td-t">Everything leans with the current.</p><p class="td-p">Give it an afternoon and you will too.</p></div></section>
  <section class="td-s" style="--at:3"><div class="td-r td-b"><p class="td-t">Rest a while on the bottom.</p><p class="td-p">Then come up slowly.</p></div></section>
</div>`,dr={key:`tideline`,name:`Tideline`,html:`
<div class="site__scroll" data-scroll>
  <div class="td-tall">
    <i data-stop="0"></i><i data-stop=".3333"></i><i data-stop=".6667"></i><i data-stop="1"></i>
    <div class="td-pin">
      <div class="td-w td-air">${ur.replace(`<p class="td-h">Come at low water. Stay until it turns.</p>`,`<h3 class="td-h" tabindex="-1">Come at low water. Stay until it turns.</h3>`).replace(/<p class="td-t">(.*?)<\/p>/g,`<h4 class="td-t">$1</h4>`)}</div>
      <div class="td-w td-sea" aria-hidden="true">${ur}</div>
    </div>
  </div>
</div>

<p class="td-word"><a href="#library/tideline" data-go="0">Tideline</a></p>
<nav class="td-nav" aria-label="Depth"><i class="td-mark" aria-hidden="true"></i>
  <a href="#library/tideline" data-go="0">Air</a><a href="#library/tideline" data-go="1">Swim</a><a href="#library/tideline" data-go="2">Weed</a><a href="#library/tideline" data-go="3">Bed</a>
</nav>
<div class="td-grip" role="slider" tabindex="0" aria-label="Waterline" aria-orientation="vertical" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"><i aria-hidden="true"></i><span>Pull the water</span></div>
<div class="td-end"><a class="td-up" href="#library/tideline" data-go="0">Back to the surface</a><p>Sample design by Hudmeta</p></div>`,arrive:2.8,lean:.04,mount(e,t){let n=H(e,`.td-air`),r=H(e,`.td-sea`),i=U(e,`.td-in`),a=H(e,`.td-word`),o=U(e,`.td-nav a`),s=H(e,`.td-mark`),c=H(e,`.td-grip`),l=H(e,`.td-end`),u=H(e,`.td-nav`),d=0,f=0,p=0,m=!1,h=0,g=0;c.addEventListener(`pointerdown`,e=>{m=!0,c.classList.add(`by-hand`),c.setPointerCapture(e.pointerId),e.preventDefault(),c.focus({preventScroll:!0})}),c.addEventListener(`pointermove`,t=>{if(!m)return;let n=e.clientHeight;d=Math.max(-.8,Math.min(.9,1-t.clientY/n*2-ar(0)))});let _=()=>{m=!1};return c.addEventListener(`pointerup`,_),c.addEventListener(`pointercancel`,_),c.addEventListener(`blur`,()=>c.classList.remove(`by-hand`)),c.addEventListener(`keydown`,e=>{c.classList.remove(`by-hand`);let t=e.key===`ArrowUp`?.12:e.key===`ArrowDown`?-.12:0;t&&(e.preventDefault(),d=Math.max(-.8,Math.min(.9,d+t)))}),{update(e){Math.abs(e.y-h)>e.vh*.2&&!m&&(h=e.y,d=0);let _=Math.min(e.dt,.033);p+=((d-f)*46-p*(m?13:6.5))*_,f+=p*_,t&&(f=d),g=cr(e,f);let v=e.vw/e.vh,y=e.t,b=[];for(let t=0;t<=28;t++){let n=t/28;b.push(`${(n*100).toFixed(2)}% ${((.5-or(g,(n*2-1)*v,y)*.5)*e.vh).toFixed(1)}px`)}let x=b.join(`,`);n.style.clipPath=g<-1.1?``:`polygon(0% 0%,100% 0%,${[...b].reverse().join(`,`)})`,r.style.clipPath=`polygon(${x},100% 100%,0% 100%)`,n.style.visibility=g>1.06?`hidden`:``,i.forEach(t=>{t.style.transform=`translate3d(0,${-e.y}px,0)`});let S=t=>{let n=t.offsetTop+t.offsetHeight/2+(t.parentElement===u?u.offsetTop-u.offsetHeight/2:0);return(.5-g*.5)*e.vh<n};a.classList.toggle(`wet`,S(a));let C=v<1.2&&!t?V(.42,.5,e.p)*(1-V(.88,.96,e.p)):0;a.style.opacity=C?(1-C).toFixed(3):``,a.style.pointerEvents=C>.5?`none`:``;let w=.355*e.vh;o.forEach(e=>e.classList.toggle(`wet`,S(e)||e.offsetTop+e.offsetHeight/2+u.offsetTop-u.offsetHeight/2>w));let T=Math.round(e.p*3);o.forEach((e,t)=>{t===T?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)});let E=o[0],D=o[3];s.style.transform=`translateY(${(E.offsetTop+E.offsetHeight/2+(D.offsetTop-E.offsetTop)*e.p).toFixed(1)}px)`;let O=(1-V(.03,.09,e.p))*(e.arr<0?0:V(.6,.9,e.arr))*e.inside;c.style.transform=`translateY(${((.5-g*.5)*e.vh).toFixed(1)}px)`,c.style.opacity=O.toFixed(3),c.style.visibility=O<.05?`hidden`:``,c.setAttribute(`aria-valuenow`,String(Math.round(d*100)));let k=V(.9,.99,e.p);return l.style.opacity=k.toFixed(3),l.style.visibility=k<.02?`hidden`:``,{pull:f}}}}},ei=w({BLOCKS:()=>ea,art:()=>aa,blockOf:()=>na,site:()=>sa}),ti=`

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
`,ni=`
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
`,ri=`void main(){ gl_FragColor = vec4(1.); }`,ii=`
uniform vec4 uL; varying vec2 vU;
void main(){ vec2 a = uL.xy, b = uL.zw, d = normalize(b - a); vec2 p = mix(a, b, uv.y) + vec2(-d.y, d.x) * (uv.x - .5) * .026; vU = vec2(uv.x, uv.y * length(b - a)); gl_Position = projectionMatrix * viewMatrix * vec4(p, -.02, 1.); }
`,ai=`
precision highp float; varying vec2 vU;
void main(){ float s = fract(vU.y * 26. + vU.x * 1.4); float r = 1. - abs(vU.x * 2. - 1.); gl_FragColor = vec4(mix(vec3(.18, .18, .19), vec3(.62, .62, .6), r * (.45 + .55 * smoothstep(0., .5, s))), 1.); }
`,oi=[1,.831,0],si=[.894,0,.169],ci=[0,.278,.733],li=[1,1,1],ui=[.043,.043,.043],di=[[oi,ui,0],[ci,li,1],[si,li,3],[li,si,2],[oi,ui,4]],ea=[{word:`LOUD`,ground:oi,ink:ui,box:[.06,-.12,1.13]},{word:`NEAR`,ground:si,ink:li,box:[-.06,.16,1.14]},{word:`LATE`,ground:ci,ink:oi,box:[.1,-.1,1.15]},{word:`DARK`,ground:ui,ink:si,box:[-.05,.2,1.14]}],ta=new m(-.4,.52,.76).normalize(),na=e=>Math.min(4,Math.max(0,Math.round(e*4))),ra=e=>e<1.2?[[-.37,.9],[-.31,-1.3]]:[[-e*.62,.92],[e*.12,-1.3]],ia=e=>e?{H:.2,gap:.016}:{H:.4,gap:.03},aa={frag:``,state:()=>({}),cost:.7,build:function(){let e=new b,t=new l(30,1,.1,40),n=new S(-3,3,2.4,-2.4,.1,12),r=[],u=new x(1,1,110,56);r.push(u);let d=new p(1024,1024,{depthBuffer:!0});d.depthTexture=new _(1024,1024),d.depthTexture.minFilter=y,d.depthTexture.magFilter=y,r.push(d,d.depthTexture);let v=new f,C={value:0},w={value:0},T={value:0},E=new Map,D=(e,t)=>{let n=e+(t?`t`:`w`),i=E.get(n);if(i)return i;let o=ea[e],s=t?1024:2048,l=t?1500:640,u=document.createElement(`canvas`);u.width=s,u.height=l;let d=u.getContext(`2d`),f=new c(u);f.format=a,f.generateMipmaps=!0,f.minFilter=h,f.magFilter=g,f.anisotropy=8,r.push(f);let p=()=>{d.setTransform(1,0,0,1,0,0),d.fillStyle=`#000`,d.fillRect(0,0,s,l),d.fillStyle=`#fff`,d.font=`600px "Dela Gothic One"`,d.textAlign=`center`;let e=t?[o.word.slice(0,2),o.word.slice(2)]:[o.word],n=l/e.length;e.forEach((e,t)=>{let r=d.measureText(e),i=r.actualBoundingBoxAscent||440;d.setTransform((s-38)/r.width,0,0,n*.93/i,s/2,n*(t+.965)),d.fillText(e,0,0)}),f.needsUpdate=!0};return p(),document.fonts.load(`600px "Dela Gothic One"`,o.word).then(p).catch(()=>{}),E.set(n,f),f},O=(t,n,a,c)=>{let l={uT:C,uWind:w,uAt:{value:new i},uSize:{value:new i(1,1,0,0)},uPull:{value:new m},uSheet:{value:+!!t},uShadowM:{value:v},uA:{value:new m(...n)},uB:{value:new m(...a)},uMark:{value:c},uWord:{value:new m},uType:{value:null},uTypeBox:{value:new i(0,0,1,1)},uShadow:{value:d.depthTexture},uSun:{value:ta},uFlash:T},f=new o({vertexShader:ti,fragmentShader:ni,uniforms:l,side:2}),p=new o({vertexShader:ti,fragmentShader:ri,uniforms:l,side:2}),h=new s(u,f);return h.frustumCulled=!1,e.add(h),r.push(f,p),{mesh:h,m:f,d:p,u:l}},k=di.map(([e,t,n])=>O(!1,e,t,n)),A=O(!0,oi,ui,0),j=new o({vertexShader:ii,fragmentShader:ai,uniforms:{uL:{value:new i}},side:2}),M=new x(1,1),N=new s(M,j);N.frustumCulled=!1,e.add(N),r.push(j,M);let ee=new o({vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., .9999, 1.); }`,fragmentShader:`varying vec2 vUv; void main(){ gl_FragColor = vec4(mix(vec3(.93, .95, .97), vec3(1.), smoothstep(0., .6, vUv.y)), 1.); }`,depthWrite:!1}),P=new x(1,1),F=new s(P,ee);F.frustumCulled=!1,F.renderOrder=-1,e.add(F),r.push(ee,P);let te=5;return{scene:e,camera:t,set(e,n){let r=e.aspect,i=r<1.2,a=na(e.p);C.value=e.t,w.value=B(e.extra.wind??0);let o=3.4*n[2];t.position.set(n[0],n[1],o),t.rotation.set(0,0,0);let s=.1,c=s/o;t.projectionMatrix.makePerspective((-r-n[0])*c,(r-n[0])*c,(1-n[1])*c,(-1-n[1])*c,s,40),t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),t.updateMatrixWorld();let l=a===0;if(te=l?5:2,N.visible=l,A.mesh.visible=!l,F.visible=l,l){let[t,n]=ra(r);j.uniforms.uL.value.set(t[0],t[1],n[0],n[1]);let a=Math.hypot(n[0]-t[0],n[1]-t[1]),o=(n[0]-t[0])/a,s=(n[1]-t[1])/a,{H:c,gap:l}=ia(i);k.forEach((n,r)=>{let a=e.arr>=0?B((e.arr-r*.13)/.36):B(1-(1+e.arr-(4-r)*.12)/.4),u=a>=1?1:1-(1-a)**3+Math.sin(a*Math.PI*3)*.035*(1-a),d=.02+r*(c+l)+(1-u)*3.6,f=(i?[.8,.94,.86,.98,.9]:[1.72,1.9,1.78,1.96,1.8])[r];n.u.uAt.value.set(t[0]+o*d,t[1]+s*d,(r%2?.16:-.14)+r*.03,u),n.u.uSize.value.set(f,c*-s*1.12,r*1.9,o/-s*c*-s*1.12);let p=+((e.extra.who??-1)===r);n.u.uPull.value.set((e.extra.px??0)*p,(e.extra.py??0)*p,(e.extra.pz??0)*p),n.mesh.visible=a>.001})}else{let t=ea[a-1],n=A.u;n.uA.value.fromArray(t.ground),n.uWord.value.fromArray(t.ink),n.uType.value=D(a-1,i),k.forEach((e,t)=>{e.mesh.visible=!1,e.u.uPull.value.set(0,0,0),e.u.uSize.value.set(1.9,.62,t*2.3+a,.2),e.u.uAt.value.set(-r*(t?.1:1.05)+.25*a-1,(t?-.35:.95)+1,1.7,1)});let o=r*2*1.5;n.uSize.value.set(o,3.1,a*2.3,0),n.uAt.value.set(0,0,0,1);let s=r*2*(i?1.12:t.box[2]);n.uTypeBox.value.set(i?0:t.box[0]*r*.5,i?[.02,.12,-.1,.12][a-1]:t.box[1],s,i?s*1.18:s*.3125*1.12),n.uPull.value.set(e.extra.px??0,e.extra.py??0,e.extra.pz??0)}},before(t){n.position.copy(ta).multiplyScalar(6),n.lookAt(0,0,0),n.updateMatrixWorld(),n.updateProjectionMatrix(),v.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse);let r=k.map(e=>e.mesh.visible),i=A.mesh.visible,a=N.visible,o=F.visible;k.forEach((e,t)=>{e.mesh.material=e.d,e.u.uShadow.value=null,e.mesh.visible=t<te&&(te<5||r[t])}),A.mesh.visible=!1,A.u.uShadow.value=null,N.visible=!1,F.visible=!1,t.setRenderTarget(d),t.clear(),t.render(e,n),k.forEach(e=>{e.mesh.material=e.m,e.u.uShadow.value=d.depthTexture}),k.forEach((e,t)=>{e.mesh.visible=r[t]}),A.mesh.visible=i,A.u.uShadow.value=d.depthTexture,N.visible=a,F.visible=o},dispose(){r.forEach(e=>e.dispose())}}}},oa=e=>`<svg viewBox="0 0 60 40" aria-hidden="true">${e}</svg>`,sa={key:`signal`,name:`Signal`,html:`
<div class="site__scroll" data-scroll>
  <section class="si-s si-0" data-stop="0"><h3 class="si-h" tabindex="-1">Be there by dark.</h3><p class="si-l">One night on the harbor wall. Bring a coat and somebody loud.</p></section>
  <section class="si-s si-1" data-stop=".25"><h4 class="si-w">Loud</h4><p class="si-l">You will hear it before you see it.</p></section>
  <section class="si-s si-2" data-stop=".5"><h4 class="si-w">Near</h4><p class="si-l">Follow the flags down to the water. They are hard to miss.</p></section>
  <section class="si-s si-3" data-stop=".75"><h4 class="si-w">Late</h4><p class="si-l">It starts when the light goes and stops when you do.</p></section>
  <section class="si-s si-4" data-stop="1"><h4 class="si-w">Dark</h4><p class="si-l">This is the part you came for.</p><p class="si-foot"><b>Signal</b> Sample design by Hudmeta</p></section>
</div>
<nav class="si-nav" aria-label="Signal">
  <a href="#library/signal" data-go="1">LOUD_FLAG<span>Loud</span></a><a href="#library/signal" data-go="2">NEAR_FLAG<span>Near</span></a><a href="#library/signal" data-go="3">LATE_FLAG<span>Late</span></a><a href="#library/signal" data-go="4">DARK_FLAG<span>Dark</span></a>
</nav>`.replace(`LOUD_FLAG`,oa(`<path fill="#FFD400" d="M0 0h60v40H0z"/><path fill="#0B0B0B" d="M30 0h30v20H30zM0 20h30v20H0z"/>`)).replace(`NEAR_FLAG`,oa(`<path fill="#E4002B" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="9" d="M0 0l60 40M60 0L0 40"/>`)).replace(`LATE_FLAG`,oa(`<path fill="#0047BB" d="M0 0h60v40H0z"/><path fill="#fff" d="M18 12h24v16H18z"/>`)).replace(`DARK_FLAG`,oa(`<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#E4002B" d="M30 0h30v40H30z"/>`)),arrive:1.7,lean:.05,mount(e,t){let n=U(e,`.si-nav a`),r=H(e,`.si-nav`),i=U(e,`.si-s`),a=H(e,`.si-h`),o=H(e,`.si-0 .si-l`),s=H(e,`[data-scroll]`),c=document.documentElement.classList.contains(`no-gl`),l=1.6,u=0,d=-1,f=!1,p=0,m=0,h=0,g=0,_=0,v=0,y=[0,0,0],b=[0,0,0],x=[0,0,0],S=t=>[(t.clientX/e.clientWidth*2-1)*l,1-t.clientY/e.clientHeight*2];s.addEventListener(`pointerdown`,e=>{if(e.target.closest(`a,button`))return;let[t,n]=S(e);if(u===0){let[e,t]=ra(l),{H:r,gap:i}=ia(l<1.2),a=(e[1]-t[1])/Math.hypot(t[0]-e[0],t[1]-e[1]);d=Math.max(0,Math.min(4,Math.floor((e[1]-n-.03)/((r+i)*a))))}else d=9,x[0]=y[0]=t,x[1]=y[1]=n;f=!0,p=t,m=n,h=y[0],g=y[1]}),s.addEventListener(`pointermove`,e=>{if(!f)return;let[t,n]=S(e);u===0?(x[0]=Math.max(-1.1,Math.min(.7,h+(t-p))),x[1]=Math.max(-.8,Math.min(.8,g+(n-m))),x[2]=.45):(x[0]=t,x[1]=n)});let C=()=>{f=!1};return window.addEventListener(`pointerup`,C),window.addEventListener(`pointercancel`,C),{update(s){l=s.vw/s.vh;let p=na(s.p);p!==u&&(u=p,d=-1,f=!1,y.fill(0),b.fill(0),x.fill(0),_=1);let m=Math.min(s.dt,.033);u===0?f||x.fill(0):x[2]=f?.55:0;for(let e=0;e<3;e++)u!==0&&e<2?y[e]=x[e]:(b[e]+=((x[e]-y[e])*(f?160:210)-b[e]*(f?20:7))*m,y[e]+=b[e]*m);let h=Math.abs(s.y-v)/Math.max(s.dt,.004)/s.vh;v=s.y,_+=(B(h*.5)-_)*(1-Math.exp(-s.dt/(h*.5>_?.06:.7))),c||i.forEach((e,t)=>{e.classList.toggle(`on`,t===p)}),e.dataset.block=String(p),n.forEach((e,t)=>{t+1===p?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)});let g=s.arr,S=t?1:g<0?g>-.75?0:1:+(g>.72);return a.style.visibility=o.style.visibility=S?``:`hidden`,n.forEach((e,n)=>{e.style.visibility=t||(g<0?g<-.8+n*.05:g>.74+n*.06)?``:`hidden`}),r.dataset.on=String(S),{wind:t?0:_,who:d,px:y[0],py:y[1],pz:y[2]}}}}},ca=w({art:()=>ua,site:()=>da}),la=function(e){return t=>{let n=0;for(;n<e.length-2&&t>e[n+1][0];)n++;let r=e[n],i=e[n+1],a=nn(Math.max(0,Math.min(1,(t-r[0])/(i[0]-r[0]))));return r.slice(1).map((e,t)=>e.map((e,n)=>e+(i[t+1][n]-e)*a))}}([[0,[.86,.135,.36,0,0],[.6,1.9,5.6],[.6,1.9,-13],[.2],[2.3,.24]],[.25,[.55,.4,.14,0,0],[-1.7,1.8,2.6],[.6,1.8,-13],[.2],[.4,.22]],[.5,[.35,1.38,0,0,0],[2.7,5.7,5.2],[2.7,5.7,-13],[-.36],[2,-.42]],[.75,[.66,.34,.62,.1,.2],[1.6,2.2,-.6],[4.4,2.2,-13],[.16],[1.75,.2]],[1,[1.02,.1,1,1.15,1],[1.3,1.9,5],[1.3,1.9,-13],[.2],[2.3,.24]]]),ua={frag:`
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
`,state(e){let[t,n,r,i,a]=la(e.p),o=t[0]+(e.extra.sun??0)*.9,s=Math.max(.06,t[1]+(e.extra.lift??0)*.5),c=t[2],l=e.aspect<1.2;l&&(n[0]+=a[0],r[0]+=a[0]);let u=[-Math.cos(s)*Math.cos(o),Math.sin(s),Math.cos(s)*Math.sin(o)],d=(e,t)=>e+(t-e)*c;return{uCam:n,uTgt:r,uLens:[l?1.72:2.36,17,0],uShift:[0,l?a[1]:i[0]],uSun:u,uSunC:[d(1.05,1.2),d(.98,.7),d(.86,.36)],uSky:[d(.74,.72),d(.825,.72),d(.885,.8)],uDoorA:t[3],uEve:t[4]}}},da={key:`atrium`,name:`Atrium`,html:`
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
</nav>`,arrive:2.6,lean:.05,mount(e,t){let n=U(e,`.at-v`),r=H(e,`.at-nav`),i=H(e,`.at-plan`),a=H(e,`.at-word`),o=e.querySelector(`.r`),s=e.querySelector(`.c`),c=H(e,`.at-sun input`),l=H(e,`.at-sun`);s.innerHTML=[-13.2,-9.1,-5,-.9,3.2].map(e=>`<circle cx="-6.2" cy="${e+.35}" r=".42"/>`).join(``);let u=e=>{r.setAttribute(`aria-expanded`,String(e)),r.textContent=e?`Close`:`Plan`,i.classList.toggle(`is-open`,e),i.toggleAttribute(`inert`,!e)};r.addEventListener(`click`,()=>u(r.getAttribute(`aria-expanded`)!==`true`)),i.addEventListener(`click`,()=>u(!1)),e.addEventListener(`keydown`,e=>{e.key===`Escape`&&r.getAttribute(`aria-expanded`)===`true`&&(e.stopPropagation(),u(!1),r.focus())});let d=0,f=0,p=0,m=0,h=!1,g=0,_=H(e,`[data-scroll]`);_.addEventListener(`pointerdown`,e=>{e.target.closest(`a,button`)||(h=!0,m=e.clientX)}),_.addEventListener(`pointermove`,e=>{h&&(d=Math.max(-1,Math.min(1,d+(e.clientX-m)/innerWidth*1.7)),m=e.clientX,c.value=String(Math.round(d*100)))});let v=()=>{h=!1};return _.addEventListener(`pointerup`,v),_.addEventListener(`pointercancel`,v),_.addEventListener(`pointerleave`,v),c.addEventListener(`input`,()=>{d=Number(c.value)/100}),{update(e){Math.abs(e.y-g)>e.vh*.35&&(g=e.y,h||(d=0,c.value=`0`)),p+=((d-f)*60-p*13)*Math.min(e.dt,.033),f+=p*Math.min(e.dt,.033),t&&(f=d);let i=Math.abs(e.arr);t||n.forEach((t,n)=>{let r=an(e.p,n*.25,n===0?.035:.06,.07)*(n===0?V(.5,.95,i):1);t.style.opacity=r.toFixed(3),t.style.visibility=r<.01?`hidden`:``,t.style.pointerEvents=r<.5?`none`:``});let s=V(.72,1,i);r.style.opacity=a.style.opacity=s.toFixed(3),l.style.opacity=(s*e.inside*(1-V(.88,.96,e.p))).toFixed(3);let[u]=la(e.p);return o.setAttribute(`transform`,`translate(1.2 -4) rotate(${(-90+(u[0]+f*.9)*180/Math.PI*-1).toFixed(1)})`),{sun:f}}}}},eo=w({art:()=>lo,site:()=>es}),to=26,no=`
precision highp float;
uniform vec4 uF[${to}];   // x, y, radius, kind
uniform float uAspect;
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
`,ro=`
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
`,io=`
${no}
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
  for (int i = 0; i < ${to}; i++) {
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
${no}
uniform vec4 uView;
varying vec2 vUv;
void main(){
  vec2 p = (vUv * 2. - 1.) * vec2(uAspect, 1.) / uView.z;
  vec3 c = vec3(1., .722, .796);
  c *= 1.02 - .05 * length(p - vec2(-.5, .5)) + .015 * vn(p * 3.);
  // soft shadows on the painted wall just behind
  float s = 1., t = 1.;
  for (int i = 0; i < ${to}; i++) {
    float R = uF[i].z; vec2 o = p - uF[i].xy - vec2(.38, -.46) * R;
    s *= 1. - .50 * exp(-pow(length(o) / (R * 1.02), 4.));
    t *= 1. - .22 * exp(-dot(o, o) / (R * R * 2.6));
  }
  c = mix(vec3(.80, .30, .44), c, .35 + .65 * s * t);
  gl_FragColor = vec4(c, 1.);
}
`,oo=e=>()=>((e=e*16807%0x7fffffff)-1)/0x7ffffffe,G=new class{b=[];segs=[];floor=!0;A=1.6;scale=1;grab=-1;gx=0;gy=0;r=oo(4242);constructor(){let e=[3,0,2,1,3,2,0,1,3,1,2,0,1,3,0,2,1,3,2,1,0,3,1,2,3,0],t=[.172,.112,.135,.158];for(let n=0;n<to;n++){let r=e[n];this.b.push({x:0,y:9,px:0,py:9,a:0,w:0,r:t[r]*(.9+this.r()*.24),k:r,s:this.r(),m:1})}}spawn(e,t=1,n=0){e.x=(this.r()*2-1)*(this.A-e.r)*t,e.y=1.15+e.r+n+this.r()*1.7,e.px=e.x+(this.r()-.5)*.012,e.py=e.y+.02,e.a=this.r()*6.28,e.w=(this.r()-.5)*3}reset(e){this.A=e,this.scale=e<1.2?.6:Math.min(1.1,.75+e*.18),this.r=oo(4242),this.b.forEach((t,n)=>{this.spawn(t,.9),e<1.2&&n%4==1&&this.sink(t)})}sink(e){e.y=-.62+this.r()*.2,e.py=e.y,e.px=e.x}pour(){this.b.forEach((e,t)=>{e.x=this.A*.62+(this.r()-.5)*.35,e.y=1.1+t*.075,e.px=e.x+.022+this.r()*.018,e.py=e.y+.008,e.w=this.r()*8-2})}step(e){let t=e/3,n=-3.4*t*t,r=this.scale;for(let e=0;e<3;e++){for(let e of this.b){let r=(e.x-e.px)*.9992,i=(e.y-e.py)*.9992;e.px=e.x,e.py=e.y,e.x+=r,e.y+=i+n,e.a+=e.w*t}if(this.grab>=0){let e=this.b[this.grab],t=(this.gx-e.x)*.22,n=(this.gy-e.y)*.22;e.x+=t,e.y+=n}for(let e=0;e<3;e++)for(let e=0;e<to;e++){let n=this.b[e],i=n.r*r;for(let a=e+1;a<to;a++){let e=this.b[a],o=e.r*r,s=e.x-n.x,c=e.y-n.y,l=(i+o)*.965,u=s*s+c*c;if(u>=l*l||u<1e-9)continue;let d=Math.sqrt(u),f=(l-d)/d,p=o*o/(i*i+o*o),m=1-p,h=s*f,g=c*f;n.x-=h*p,n.y-=g*p,e.x+=h*m,e.y+=g*m;let _=-c/d,v=s/d,y=(n.x-n.px-(e.x-e.px))*_+(n.y-n.py-(e.y-e.py))*v,b=y*.06;n.x-=b*_,n.y-=b*v,e.x+=b*_,e.y+=b*v,n.w+=(y/t/i-n.w)*.02,e.w+=(y/t/o-e.w)*.02}let a=(e,r,a)=>{n.x+=e*a,n.y+=r*a;let o=n.x-n.px,s=n.y-n.py,c=o*e+s*r,l=-r,u=e,d=o*l+s*u,f=c<-.004?-c*.28:0;n.px=n.x-(l*d*.985+e*f),n.py=n.y-(u*d*.985+r*f),n.w+=(-d/t/i*-1-n.w)*.25};for(let e of this.segs){let t=e.bx-e.ax,r=e.by-e.ay,o=t*t+r*r,s=B(((n.x-e.ax)*t+(n.y-e.ay)*r)/o),c=e.ax+t*s,l=e.ay+r*s,u=n.x-c,d=n.y-l,f=Math.hypot(u,d)||1e-6,p=-r/Math.sqrt(o),m=t/Math.sqrt(o),h=u*p+d*m;f<i&&h>-i*.35&&(h>=0?a(u/f,d/f,i-f):a(p,m,i-h))}this.floor&&n.y<-1+i&&a(0,1,-1+i-n.y),n.x<-this.A+i&&(n.x=-this.A+i,n.w*=.9),n.x>this.A-i&&(n.x=this.A-i,n.w*=.9)}for(let e of this.b){let n=e.x-e.px,r=e.y-e.py,i=Math.hypot(n,r),a=7*t;i>a&&(e.px=e.x-n/i*a,e.py=e.y-r/i*a),e.w=Math.max(-14,Math.min(14,e.w))}}}settle(e=420){for(let t=0;t<e;t++)this.step(1/60);this.b.forEach(e=>{e.px=e.x,e.py=e.y,e.w*=.2})}},so=new Float32Array(104),co=new Float32Array(104),lo={frag:``,state:()=>({}),cost:1,build:function(){let e=new b,t=new S(-1,1,1,-1,0,1),n=[],r={value:so},a={value:new i(0,0,1,1.6)},c={value:1.6},l=new x(1,1),f=new o({vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }`,fragmentShader:ao,uniforms:{uF:r,uView:a,uAspect:c},depthTest:!1,depthWrite:!1}),p=new s(l,f);p.frustumCulled=!1,p.renderOrder=0,e.add(p);let m=new d;m.index=l.index,m.setAttribute(`position`,l.getAttribute(`position`)),m.setAttribute(`uv`,l.getAttribute(`uv`)),m.instanceCount=to;let h=new v(new Float32Array(104),4),g=new v(new Float32Array(104),4);h.setUsage(u),g.setUsage(u),m.setAttribute(`aF`,h),m.setAttribute(`aR`,g);let _=new o({vertexShader:ro,fragmentShader:io,uniforms:{uF:r,uView:a,uAspect:c},transparent:!0,depthTest:!1,depthWrite:!1}),y=new s(m,_);return y.frustumCulled=!1,y.renderOrder=1,e.add(y),n.push(l,f,m,_),{scene:e,camera:t,set(e,t){c.value=e.aspect,a.value.set(t[0],t[1],1/(1+(t[2]-1)*.16),e.aspect),h.array.set(so),g.array.set(co),h.needsUpdate=!0,g.needsUpdate=!0},dispose(){n.forEach(e=>e.dispose())}}}},uo={"or-arch":[[0,.3],[.015,.19],[.05,.095],[.115,.03],[.215,0],[.785,0],[.885,.03],[.95,.095],[.985,.19],[1,.3]],"or-oval":[[0,.5],[.03,.33],[.12,.17],[.26,.055],[.42,.007],[.58,.007],[.74,.055],[.88,.17],[.97,.33],[1,.5]],"or-rib":[[0,.24],[.064,.23],[.066,0],[.934,0],[.936,.23],[1,.24]],"or-tick":[[0,0],[1,0]]},es={key:`orchard`,name:`Orchard`,html:`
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
</nav>`,arrive:2.6,lean:.03,mount(e,t){let n=H(e,`[data-scroll]`),r=H(e,`.or-crate`),i=H(e,`.or-nav`),a=U(e,`.or-nav a`),o=U(e,`.or-s`).map(e=>{let t=e.querySelector(`.or-l`);return{n:t,pts:uo[Object.keys(uo).find(e=>t.classList.contains(e))],sec:e,t:parseFloat(t.style.getPropertyValue(`--t`))*Math.PI/180}}),s=U(e,`.or-l`),c=-1,l=0,u=0,d=1,f=!1,p=!1,m=(e,t)=>{let{n,pts:r,sec:i,t:a}=o[e],s=n.offsetWidth,c=n.offsetHeight,l=n.offsetLeft+s/2,u=i.offsetTop+n.offsetTop+c/2-t.y,d=Math.cos(a),f=Math.sin(a),p=r.map(([e,n])=>{let r=(e-.5)*s,i=(n-.5)*c;return[((l+r*d-i*f)/t.vw*2-1)*(t.vw/t.vh),1-(u+r*f+i*d)/t.vh*2]});return p.slice(1).map((e,t)=>({ax:p[t][0],ay:p[t][1],bx:e[0],by:e[1]}))},h=t=>[(t.clientX/e.clientWidth*2-1)*(e.clientWidth/e.clientHeight),1-t.clientY/e.clientHeight*2];n.addEventListener(`pointerdown`,e=>{if(e.target.closest(`a,button`))return;let[t,n]=h(e),r=-1,i=1e9;G.b.forEach((e,a)=>{let o=Math.hypot(e.x-t,e.y-n)/(e.r*G.scale);o<1.35&&o<i&&(i=o,r=a)}),G.grab=r,G.gx=t,G.gy=n,f=r>=0}),n.addEventListener(`pointermove`,e=>{let[t,n]=h(e);f&&(G.gx=t,G.gy=n)});let g=()=>{f=!1,G.grab=-1};window.addEventListener(`pointerup`,g),window.addEventListener(`pointercancel`,g);let _=t||new URLSearchParams(location.search).has(`shot`);return{update(e){let n=e.vw/e.vh,o=Math.round(e.p*3);if((!p||Math.abs(n-u)>.02)&&(p=!0,u=n,G.reset(n),c=o,l=0,G.floor=!0,G.segs=m(o,e),G.settle()),o!==c&&(c=o,_?(G.reset(n),G.floor=!0,G.segs=m(o,e),G.settle()):l=.62),_&&e.arr!==d){if(G.reset(n),G.floor=!0,G.segs=m(o,e),e.arr>0&&e.arr<1){G.pour();for(let t=0;t<e.arr*156;t++)G.step(1/60)}else if(G.settle(),e.arr<0&&e.arr>-1){G.floor=!1,G.segs=[];for(let t=0;t<(1+e.arr)*57;t++)G.step(1/60)}d=e.arr}e.arr<0?l=.2:_||(d<0||d<=0&&e.arr>0)&&(G.pour(),l=0),d=e.arr;let h=+(e.arr>0&&e.arr<.62);if(r.style.visibility=h?`visible`:`hidden`,h){let t=V(0,.16,e.arr),n=V(.42,.6,e.arr),i=1-V(0,.07,e.arr);r.style.transform=`translate(${(n*60).toFixed(1)}%,${(-n*130-i*115).toFixed(1)}%) rotate(${(-128*t+60*n).toFixed(1)}deg)`}if(l=Math.max(0,l-e.dt),G.floor=l<=0,G.segs=l>0||Math.abs(e.arr)<.02||e.arr>0&&e.arr<.33?[]:m(c,e),!_){if(G.step(Math.min(e.dt,.025)),e.arr>=0)for(let e of G.b)e.y<-1.3-e.r&&G.spawn(e,.72)}else if(f)for(let e=0;e<4;e++)G.step(1/60);G.b.forEach((e,t)=>{so.set([e.x,e.y,e.r*G.scale,e.k],t*4),co.set([e.a,e.s,.5+.5*e.s,0],t*4)}),s.forEach((n,r)=>{if(t||e.arr>=1||e.arr<=-1){n.style.scale=``,n.style.translate=``,n.style.visibility=``;return}if(e.arr<0){let t=V(.04+r%3*.05,.8,1+e.arr);n.style.scale=``,n.style.translate=`0 ${(t*t*135).toFixed(1)}vh`,n.style.visibility=t>.99?`hidden`:``;return}let i=B((e.arr-.3-r%2*.1)/.13);n.style.translate=``,n.style.visibility=i>0?``:`hidden`,n.style.scale=i>=1?``:(1+.3*(1-i)*(1-i)-.05*Math.sin(Math.PI*i)).toFixed(3)});let g=t||e.arr>=1||e.arr<=-1?1:e.arr<0?1-V(.05,.4,1+e.arr):V(.6,.8,e.arr);return i.style.transform=g>=1?``:`translateY(${((1-g)*170).toFixed(0)}%)`,a.forEach((e,t)=>{t===c&&t>0?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)}),{}}}}},ts=w({art:()=>os,horn:()=>ns,site:()=>ss,valveAt:()=>rs}),ns=e=>{if(e<1.2){let t=e-.31,n=.22;return{tall:!0,r:.052,y0:.4,start:t-.02,end:.06,mouth:[-.09,.4,.62,.215],bottom:-6.12,bends:[[t,-.255,n,.87],[-t,-1.73,n,1.2],[t,-3.37,n,1.2],[-t,-5.01,n,1.2]]}}let t=Math.min(1,e/1.6),n=e-.98,r=-(e-1.28);return{tall:!1,r:.085,y0:.2,start:e-.7,end:.42,mouth:[.24*t,.08,.62,.43],bottom:-6.14,bends:[[e-.7,-.36,.56,0],[r,-1.74,.8,.04],[n,-3.38,.8,.04],[r,-5.02,.8,.04]]}},rs=e=>e<1.2?[-e+.1,-.7,.135,.052]:e>1.98?[-e+.2,-.66,.3,.085]:[-e+.13,-.7,.155,.066],is=.9125,as=new Float32Array(16),os={frag:`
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
<nav class="br-nav" aria-label="Brass"><a href="#library/brass" data-go="1">First</a><a href="#library/brass" data-go="2">Floor</a><a href="#library/brass" data-go="3">Last</a></nav>`,arrive:2.6,lean:.045,mount(e,t){let n=H(e,`.br-page`),r=U(e,`.br-s`),i=U(e,`[data-stop]`),a=H(e,`.br-foot`),o=H(e,`.br-h`),s=H(e,`.br-nav`),c=U(e,`.br-nav a`),l=H(e,`.br-word`),u=+!!new URLSearchParams(location.search).has(`bare`),d=[0,0,0],f=[!1,!1,!1],p=0,m=0,h=-9,g=0,_=0,v=r.slice(1).map(e=>{let t=H(e,`.br-t`),n=t.textContent;t.setAttribute(`aria-label`,n),t.setAttribute(`role`,`heading`),t.setAttribute(`aria-level`,`4`);let r=[];return t.childNodes.forEach(e=>{let t=e.nodeType===1;for(let n of e.textContent){let e=document.createElement(`span`);e.textContent=n===` `?`\xA0`:n,n===` `&&(e.dataset.sp=`1`),e.setAttribute(`aria-hidden`,`true`),t&&(e.className=`it`),r.push(e)}}),t.replaceChildren(...r),r}),y=(e,t)=>{let s=e/t,l=ns(s),u=t/2,d=e=>(e+s)*u,f=e=>(1-e)*u;n.style.height=`${(1-l.bottom)*u}px`;let p=(1-l.bottom-2)*u;i.forEach((e,n)=>{let r=n===0?0:n===4?p:Math.max(0,Math.min(p,f(l.bends[n][1])-t*(l.tall?.47:.53)));e.dataset.stop=(r/p).toFixed(4),e.style.top=`${r}px`}),l.bends.forEach((n,i)=>{if(i===0)return;let a=r[i],[o,c,p,m]=n,h=c+p+m/2-l.r,g=c-p-m/2+l.r,_=i%2==1;a.style.top=`${f(h)}px`,a.style.height=`${(h-g)*u}px`;let y=H(a,`.br-p`),b=H(a,`.br-t`);if(v[i-1].forEach(e=>{e.dataset.sp&&(e.textContent=l.tall?` `:`\xA0`)}),l.tall){b.style.fontSize=``,v[i-1].forEach(e=>{e.style.transform=``}),y.style.cssText=``,a.style.left=`${d(_?o-p+l.r:-s)+(_?20:22)}px`,a.style.width=`${(_?s-(o-p+l.r):o+p-l.r+s)*u-42}px`;return}a.style.left=`0px`,a.style.width=`100%`;let x=Math.min(e*.062,t*.105),S=(p-l.r-.055)*u-x*.74,C=d(o),w=(l.r-p-m/2+(h-g)/2+(c-(h+g)/2))*0+(h-c)*u;b.style.fontSize=`${x}px`;let T=v[i-1].map(e=>e.offsetWidth-x*.012),E=T.reduce((e,t)=>e+t,0),D=Math.PI/2*S,O=w-S,k=m/2*u,A=_?-Math.min(D*.86,E*.5):-(E-Math.min(D*.82,E*.42));v[i-1].forEach((e,t)=>{let n=A+T[t]/2,r,i,a;if(A+=T[t],_?n>=0:n<=0)r=C+n,i=O-k,a=0;else{let e=n/S;r=C+Math.sin(e)*S,i=w-k-Math.cos(e)*S,a=e}e.style.transform=`translate(${(r-e.offsetWidth/2).toFixed(1)}px,${(i-x*.98).toFixed(1)}px) rotate(${a.toFixed(4)}rad)`}),y.style.top=`${(w-S*.28).toFixed(0)}px`,_?(y.style.left=`${C+S*.02}px`,y.style.right=``):(y.style.right=`${e-C+S*.02}px`,y.style.left=``)}),a.style.top=`${l.tall?f(l.bends[3][1]-l.bends[3][2]-l.bends[3][3]/2)-128:(1-l.bottom)*u-46}px`;let m=rs(s);c.forEach((e,t)=>{let n=Math.min(64,m[2]*u);e.style.width=`${n}px`,e.style.left=`${d(m[0]+t*m[2])-n/2}px`,e.style.top=`${f(m[1])-44}px`,e.style.height=`${(1+m[1])*u+40}px`}),o.style.setProperty(`--hx`,`${d((l.tall,-s))}px`),l.tall?r[0].style.top=`${f(.05)}px`:r[0].style.top=``},b=e=>{_=1,h=0,g=1,f[e]=!0,window.setTimeout(()=>{f[e]=!1},260)};return c.forEach((e,t)=>{e.addEventListener(`pointerdown`,()=>b(t)),e.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&b(t)})}),document.fonts.load(`60px "Bodoni Moda"`).then(()=>document.fonts.load(`italic 60px "Bodoni Moda"`)).then(()=>{p=0}).catch(()=>{}),{update(e){(e.vw!==p||e.vh!==m)&&(p=e.vw,m=e.vh,y(p,m));let n=Math.min(e.dt,.033),r=Number(i[1].dataset.stop),a=Number(i[2].dataset.stop),v=Number(i[3].dataset.stop),b=e.p>(a+v)/2?3:e.p>(r+a)/2?2:+(e.p>r/2);for(let e=0;e<3;e++)d[e]+=((f[e]?1:b===e+1?.45:0)-d[e])*(1-Math.exp(-n*22));c.forEach((e,t)=>{b===t+1?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)}),_&&(h+=e.dt*7.5,g=1-V(13,17,h),h>17&&(_=0,g=0));let x=e.arr,S=t?1:x<0?1-V(.25,.6,1+x):V(.62,.9,x);return o.style.opacity=s.style.opacity=S.toFixed(3),l.style.opacity=(S*(e.vw/e.vh<1.2&&!t?1-V(.01,.05,e.p):1)).toFixed(3),{bare:u,y:e.y/(e.vh/2),d0:d[0],d1:d[1],d2:d[2],gs:h,ga:t?0:g*B(h*2)}}}}},cs=[on,ir,ei,ca,eo,ts],ls=cs.map(e=>e.art),K=cs.map(e=>e.site),us=Object.assign({"./stills/atrium-w.webp":M,"./stills/brass-w.webp":N,"./stills/kiln-w.webp":ee,"./stills/orchard-w.webp":P,"./stills/signal-w.webp":F,"./stills/tideline-w.webp":te}),ds=Object.assign({"./stills/atrium-t.webp":ne,"./stills/brass-t.webp":I,"./stills/kiln-t.webp":re,"./stills/orchard-t.webp":L,"./stills/signal-t.webp":ie,"./stills/tideline-t.webp":ae}),ec=Object.assign({"./stills/atrium-t1.webp":oe,"./stills/atrium-t2.webp":R,"./stills/atrium-t3.webp":z,"./stills/atrium-t4.webp":se,"./stills/atrium-w1.webp":ce,"./stills/atrium-w2.webp":le,"./stills/atrium-w3.webp":ue,"./stills/atrium-w4.webp":de,"./stills/brass-t1.webp":et,"./stills/brass-w1.webp":tt,"./stills/kiln-t1.webp":nt,"./stills/kiln-t2.webp":rt,"./stills/kiln-t3.webp":it,"./stills/kiln-w1.webp":at,"./stills/kiln-w2.webp":ot,"./stills/kiln-w3.webp":st,"./stills/tideline-t1.webp":ct,"./stills/tideline-t2.webp":lt,"./stills/tideline-t3.webp":ut,"./stills/tideline-w1.webp":dt,"./stills/tideline-w2.webp":en,"./stills/tideline-w3.webp":tn}),tc=(e,t)=>[1,2,3,4].map(n=>ec[`./stills/${e}-${t?`t`:`w`}${n}.webp`]).filter(Boolean),nc=(e,t)=>(t?ds:us)[`./stills/${e}-${t?`t`:`w`}.webp`],rc=`hudsonmyung63@gmail.com`,ic=K.length,ac=`modulepreload`,oc=function(e,t){return new URL(e,t).href},sc={},cc={},lc=function(e){return e.pathname.endsWith(`.css`)},uc=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},dc=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=oc(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=lc(i);return uc(sc,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?cc[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ac,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete cc[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(cc[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};e.registerPlugin(n,t);var q=document.documentElement,el=new URLSearchParams(location.search),tl=el.has(`shot`),nl=window.matchMedia(`(max-width: 899px), (pointer: coarse)`).matches,rl=(()=>{if(el.has(`nogl`))return!1;try{return!!document.createElement(`canvas`).getContext(`webgl2`)}catch{return!1}})();rl||(q.classList.remove(`motion`),q.classList.add(`still`,`no-gl`));var J=q.classList.contains(`still`),il=[1.1,1.4,2.4,1.3,1.95,2.85,1.5,1.4,1.3],al=[0,.45,.76,.48,.5,.66,.5,.5,.62],Y=Array.from(document.querySelectorAll(`.beat`)).map(e=>({el:e,view:e.querySelector(`.view`),start:0,end:0})),ol=()=>Math.max(1,document.documentElement.scrollHeight-window.innerHeight),sl=!1,cl=e=>{if(!sl)return 0;let t=Y.length;for(let n=0;n<t;n++){let r=Y[n],i=n<t-1?Y[n+1].start:ol();if(e<i||n===t-1)return e<=r.end?n+.7*Math.max(0,(e-r.start)/Math.max(1,r.end-r.start)):n+.7+.3*Math.min(1,(e-r.end)/Math.max(1,i-r.end))}return 0},ll=e=>{let t=Math.min(Y.length-1,Math.max(0,Math.floor(e))),n=e-t,r=Y[t],i=t<Y.length-1?Y[t+1].start:ol();return n<=.7?r.start+n/.7*(r.end-r.start):r.end+(n-.7)/.3*(i-r.end)},ul=e=>J?Y[e].el.offsetTop:Y[e].start+al[e]*(Y[e].end-Y[e].start),X=null,dl=!1,eu=0,tu=function(e){let t=document.querySelector(`.menu-btn`),n=document.querySelector(`.menu`),r=t.querySelector(`.menu-btn__t`),i=Array.from(document.querySelectorAll(`main, .ftr, .rail, .skip`)),a=a=>{n.classList.toggle(`is-open`,a),t.setAttribute(`aria-expanded`,String(a)),n.setAttribute(`aria-hidden`,String(!a)),n.toggleAttribute(`inert`,!a),i.forEach(e=>e.toggleAttribute(`inert`,a)),r.textContent=a?`Close`:`Menu`,e(a)};return n.toggleAttribute(`inert`,!0),t.addEventListener(`click`,()=>a(t.getAttribute(`aria-expanded`)!==`true`)),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&t.getAttribute(`aria-expanded`)===`true`&&(a(!1),t.focus())}),window.addEventListener(`resize`,()=>{window.innerWidth>=900&&t.getAttribute(`aria-expanded`)===`true`&&a(!1)}),()=>a(!1)}(e=>{e?X?.stop():X?.start(),window.clearTimeout(eu),e?eu=window.setTimeout(()=>{dl=!0},560):dl=!1});(function(){let e=document.querySelector(`#copy`),t=document.querySelector(`#email`);if(!e||!t)return;let n=e.querySelector(`span`),r=0,i=()=>{try{let e=document.createRange();e.selectNodeContents(t);let n=window.getSelection();n?.removeAllRanges(),n?.addRange(e)}catch{}};e.addEventListener(`click`,async()=>{let e=t.textContent.trim(),a=!1,o=document.featurePolicy;if(o?o.allowsFeature(`clipboard-write`):navigator.clipboard)try{await navigator.clipboard.writeText(e),a=!0}catch{a=!1}if(!a){i();try{a=document.execCommand(`copy`)}catch{a=!1}if(a)try{window.getSelection()?.removeAllRanges()}catch{}}n.textContent=a?`Copied`:`Selected`,window.clearTimeout(r),r=window.setTimeout(()=>{n.textContent=n.dataset.idle??`Copy address`},2200)})})();var nu=function(){let e=window.matchMedia(`(hover: hover) and (pointer: fine)`).matches,t=document.querySelector(`.ptr`);if(!e||!t)return()=>{};let n=t.querySelector(`.ptr__x`),r=t.querySelector(`.ptr__o`),i=r.querySelector(`b`),a=-100,o=-100,s=-100,c=-100,l=!1;return t.classList.add(`is-off`),window.addEventListener(`pointermove`,e=>{if(e.pointerType!==`mouse`)return;a=e.clientX,o=e.clientY,l||(l=!0,s=a,c=o,document.documentElement.classList.add(`has-ptr`),t.classList.remove(`is-off`)),n.style.transform=`translate3d(${a}px,${o}px,0)`;let r=e.target,u=r?.closest?.(`[data-cursor]`),d=r?.matches?.(`input`),f=r?.closest?.(`a,button,input,.email`);t.classList.toggle(`is-drag`,!!u&&!d),t.classList.toggle(`is-link`,!!f),u&&(i.dataset.t=u.dataset.cursor??``)},{passive:!0}),window.addEventListener(`pointerdown`,()=>t.classList.add(`is-down`)),window.addEventListener(`pointerup`,()=>t.classList.remove(`is-down`)),document.addEventListener(`pointerleave`,()=>t.classList.add(`is-off`)),document.addEventListener(`pointerenter`,()=>{l&&t.classList.remove(`is-off`)}),e=>{if(!l)return;let t=1-4e-4**e;s+=(a-s)*t,c+=(o-c)*t,r.style.transform=`translate3d(${s.toFixed(1)}px,${c.toFixed(1)}px,0)`}}();document.querySelectorAll(`.roll`).forEach(e=>T(e));var ru=null,iu=e=>{X?X.scrollTo(e,{immediate:!0,force:!0}):window.scrollTo(0,e),n.update(),rd=!0},au=(e,t=!1)=>{let n=ul(e);if(X&&!t){let e=Math.abs(window.scrollY-n)/window.innerHeight;ru=n,X.scrollTo(n,{duration:Math.min(2.6,.9+e*.16),easing:e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,force:!0,lock:!1,onComplete:()=>{ru=null}})}else ru=null,iu(n)};window.addEventListener(`touchstart`,()=>{ru!==null&&X&&(ru=null,X.scrollTo(X.scroll,{immediate:!0,force:!0}))},{passive:!0}),window.addEventListener(`keydown`,e=>{let t=e.target;if(!X||X.isStopped||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||t.matches?.(`input, textarea, select`)||e.key===` `&&t.matches?.(`a, button`))return;let n=window.innerHeight,r=X.targetScroll,i=ol(),a={PageDown:r+n*.875,PageUp:r-n*.875," ":r+(e.shiftKey?-n:n)*.875,ArrowDown:r+40,ArrowUp:r-40,Home:0,End:i}[e.key];a!==void 0&&(e.preventDefault(),ru=null,X.scrollTo(Math.max(0,Math.min(i,a)),{force:!0,lerp:.14}))}),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`a[href^="#"]`);if(!t)return;let n=t.getAttribute(`href`).slice(1),r=Y.findIndex(e=>e.el.id===n);if(r<0||t.closest(`.lib`))return;e.preventDefault(),tu();try{history.replaceState(null,``,`#`+n)}catch{}au(r);let i=Y[r].el.querySelector(`h1, h2`);i&&(i.setAttribute(`tabindex`,`-1`),i.focus({preventScroll:!0}))}),document.addEventListener(`focusin`,e=>{if(J)return;let t=e.target;if(!t.matches?.(`:focus-visible`))return;let n=t.closest?.(`.beat`);if(!n)return;let r=Y.findIndex(e=>e.el===n),i=Y[r],a=window.scrollY;(a<i.start+.3*(i.end-i.start)||a>i.end)&&au(r)});var ou=Array.from(document.querySelectorAll(`.rail i`)),su=Array.from(document.querySelectorAll(`.nav a`)),cu=[``,`studio`,`process`,`process`,`price`,`price`,`care`,``,``],lu=-1,uu=e=>{let t=Math.min(8,Math.max(0,Math.floor(e+.2)));t!==lu&&(lu=t,ou.forEach((e,n)=>e.classList.toggle(`on`,n===t)),su.forEach(e=>{e.getAttribute(`href`)===`#`+cu[t]?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)}))},du=null,ed=()=>{du?.revert(),du=e.context(()=>{Y.forEach((t,r)=>{let i=function(t,n){let r=e.timeline({paused:!0,defaults:{overwrite:!1}});return A[t]?.(n,r),r.set({},{},1),r}(r,t.view);t.st=n.create({trigger:t.el,start:`top top`,end:()=>`+=`+Math.round(window.innerHeight*il[r]),pin:t.view,pinSpacing:!0,scrub:tl?!0:.25,animation:i,invalidateOnRefresh:!0,onRefresh:e=>{t.start=e.start,t.end=e.end}})})}),n.refresh(),Y.forEach(e=>{e.st&&(e.start=e.st.start,e.end=e.st.end)}),X?.resize(),sl=!0};J||((X=new r({autoRaf:!1,lerp:.11,wheelMultiplier:1,smoothWheel:!0,syncTouch:!1})).on(`scroll`,n.update),n.config({ignoreMobileResize:!0,autoRefreshEvents:`visibilitychange,DOMContentLoaded,load`}));var Z=null,td=0,nd=0,rd=!0,id=!1,ad=window.innerWidth,od=document.querySelector(`#world`),sd=()=>{let e=window.innerHeight*.5,t=0;return Y.forEach((n,r)=>{n.el.getBoundingClientRect().top<=e&&(t=r)}),t+[.3,.36,.5,.4,.5,.4,.3,.4,.4][t]},cd=()=>{let e=od.getBoundingClientRect();Z?.resize(Math.max(1,e.width),Math.max(1,e.height))};async function ld(){if(!rl)return;let{World:e}=await dc(async()=>{let{World:e}=await import(`./World-C10HZGP2.js`);return{World:e}},__vite__mapDeps([0,1]),import.meta.url);try{await Promise.race([document.fonts.load(`900 64px "Big Shoulders Display"`),new Promise(e=>setTimeout(e,2500))]);let t=el.get(`q`),n=new e({canvas:od,phone:nl,lockQuality:t===null?void 0:Number(t)});n.build(`Big Shoulders Display`),Z=n,cd(),n.freeze=tl,n.room.still=J,n.room.frozen=tl,n.onLost=()=>{q.classList.remove(`gl`),q.classList.add(`no-gl`),Q.setDoor(+!!Q.isOpen())},n.onRestored=()=>{q.classList.remove(`no-gl`),q.classList.add(`gl`),Q.setDoor(+!!Q.isOpen()),rd=!0},await n.warm(),J||tl?n.skipIntro():n.startIntro(),rd=!0,Q.worldReady(),n.lost||q.classList.add(`gl`),window.setTimeout(()=>Z?.warmRoom(),tl?0:2500)}catch{Z=null,q.classList.remove(`motion`,`gl`),q.classList.add(`still`,`no-gl`)}}var Q=function(t){let n=document.documentElement,r=document.querySelector(`.lib`),i=e=>r.querySelector(e),a=Array.from(r.querySelectorAll(`.lib__item`)),o=i(`.lib__h`),s=i(`.lib__pos b`),c=i(`.lib__said`),l=i(`.lib__close`),u=i(`.lib__note`),d=i(`.lib__ui`),f=Array.from(r.querySelectorAll(`.lib__step`)),p=i(`.sbar`),m=i(`.sbar__name`),h=i(`.sbar__pick`),g=Array.from(r.querySelectorAll(`.sbar__step`)),_=i(`.lib__hit`),v=document.querySelector(`#style-line`),y=Array.from(document.querySelectorAll(`.hdr, main, .ftr, .skip`)),b=i(`.lib__sites`),x=()=>t.still||!t.world(),S=K.map((e,r)=>{let i=document.createElement(`article`);i.className=`site s-${e.key}`,i.dataset.site=e.key,i.setAttribute(`aria-label`,`${e.name}, a sample site`),i.hidden=!0,i.inert=!0,i.innerHTML=`<div class="site__still" aria-hidden="true"></div>${e.html}`,b.appendChild(i);let a=e.mount(i,t.still||n.classList.contains(`no-gl`)),o=i.querySelector(`[data-scroll]`),s=Array.from(i.querySelectorAll(`[data-stop]`));return i.addEventListener(`focusin`,e=>{let t=e.target;if(E!==`site`||!t.matches(`:focus-visible`))return;let n=s.findIndex(e=>e.contains(t));n>=0&&!x()&&Math.abs(Number(s[n].dataset.stop)-w(r))>.05&&T(r,n)}),{def:e,el:i,run:a,scroll:o,stops:s,y:0,shown:!1,css:``}}),C=e=>Math.max(1,S[e].scroll.scrollHeight-S[e].scroll.clientHeight),w=e=>S[e].scroll.scrollTop/C(e),T=(e,n)=>{let r=S[e],i=r.stops[Math.max(0,Math.min(r.stops.length-1,n))],a=x()?i.offsetTop:Number(i.dataset.stop)*C(e);r.scroll.scrollTo({top:a,behavior:t.still||t.capture?`auto`:`smooth`})},E=`closed`,D=0,O=-1,k=``,A={v:0},j={v:0},M={v:1},N={v:0},ee={v:1},P=-1,F=null,te=0,ne={},I=[0,0],re=[0,0];window.addEventListener(`pointermove`,e=>{re[0]=e.clientX/innerWidth*2-1,re[1]=1-e.clientY/innerHeight*2},{passive:!0});let L=()=>E!==`closed`,ie=e=>{try{history.replaceState(null,``,e||location.pathname+location.search)}catch{}},ae=(e,n)=>{window.clearTimeout(te);let r=()=>{let n=t.world();n&&L()&&n.stage.warm(e)};n?te=window.setTimeout(r,n):r()},oe=e=>{A.v=e;let n=t.world();n&&(n.portal=e);let i=Math.min(1,Math.max(0,(e-.82)/.16));r.style.opacity=n?String(i*i*(3-2*i)):`1`},R=()=>{let e=E===`site`;d.inert=E!==`room`,_.hidden=E!==`room`;let t=e||E===`hop`||E===`in`&&j.v>=1;p.hidden=!t,r.classList.toggle(`in-site`,E!==`room`&&E!==`closed`),r.classList.toggle(`at-site`,t),n.classList.toggle(`site-open`,E!==`room`&&E!==`closed`),S.forEach((t,n)=>{t.el.inert=!(e&&n===D),t.el.setAttribute(`aria-hidden`,String(!(e&&n===D)))}),m.textContent=K[E===`hop`&&P>=0?P:D].name,g[0].setAttribute(`aria-disabled`,String(D===0)),g[1].setAttribute(`aria-disabled`,String(D===ic-1)),se()},z=(e,n=!1)=>{let r=document.activeElement,i=r instanceof HTMLElement&&r.closest(`.lib__item`)?r.classList.contains(`lib__pick`)?`.lib__pick`:`.lib__enter`:``;D=Math.max(0,Math.min(ic-1,e)),a.forEach((e,t)=>e.classList.toggle(`is-focus`,t===D)),s.textContent=String(D+1),c.textContent=`${K[D].name}, ${D+1} of ${ic}`,f[0].setAttribute(`aria-disabled`,String(D===0)),f[1].setAttribute(`aria-disabled`,String(D===ic-1)),_.setAttribute(`aria-label`,`Enter ${K[D].name}`),i&&a[D].querySelector(i)?.focus({preventScroll:!0}),t.world()?.room.focus(D,n),L()&&ae(D,n||t.capture?0:220)},se=()=>{a.forEach((e,t)=>{let n=e.querySelector(`.lib__pick`);n.setAttribute(`aria-pressed`,String(t===O)),n.querySelector(`span`).textContent=t===O?`Picked`:`Pick this style`});let e=O===D;h.setAttribute(`aria-pressed`,String(e)),h.setAttribute(`aria-label`,`Pick ${K[D].name}`),h.querySelector(`span`).textContent=e?`Picked`:`Pick this style`;let t=O>=0?K[O].name:``;u.hidden=!t,r.classList.toggle(`has-pick`,!!t),p.classList.toggle(`is-picked`,e),u.querySelector(`b`).textContent=t,v&&(v.hidden=!t,v.querySelector(`b`).textContent=t);let n=t?`A website for my business (${t} style)`:`A website for my business`,i=t?`Style: ${t}

My business:
What I need:
`:``,o=`mailto:${rc}?subject=${encodeURIComponent(n)}${i?`&body=${encodeURIComponent(i)}`:``}`;document.querySelectorAll(`a[href^="mailto:"]`).forEach(e=>e.setAttribute(`href`,o))},ce=e=>{O=O===e?-1:e,se()},le=()=>{let e=innerWidth/innerHeight<1.2;S.forEach(n=>{let r=nc(n.def.key,e);if(!r||n.el.dataset.still)return;n.el.dataset.still=`1`,n.el.style.setProperty(`--still`,`url("${r}")`),a[S.indexOf(n)].style.setProperty(`--still`,`url("${r}")`),t.world()||tc(n.def.key,e).forEach((e,t)=>n.el.style.setProperty(`--still${t+1}`,`url("${e}")`));let i=new Image;i.src=r,i.decode().then(()=>{let e=S.indexOf(n),r=()=>{let n=t.world();n?n.room.setStill(e,i):L()&&window.setTimeout(r,400)};r()}).catch(()=>{})})},ue=(i=D,a=!1)=>{L()?E===`room`&&z(i):(E=`room`,t.closeMenu(),t.stopScroll(),!a&&!t.still&&t.world()&&(A.v=0,oe(0)),r.hidden=!1,n.classList.add(`lib-open`),y.forEach(e=>e.setAttribute(`inert`,``)),j.v=0,N.v=0,M.v=1,le(),R(),z(i,!0),location.hash.startsWith(`#library`)||(k=location.hash),ie(`#library`),F?.kill(),a||t.still||!t.world()?oe(1):F=e.to(A,{v:1,duration:1.9,ease:`power2.inOut`,onUpdate:()=>oe(A.v)}),o.getClientRects().length?o.focus({preventScroll:!0}):l.focus({preventScroll:!0}))},de=(i=!1,a=!1)=>{if(!L())return;let o=()=>{E=`closed`,j.v=0,N.v=0,P=-1;let e=t.world();e&&(e.push=0,e.hop=0,e.site=null,e.stage.park()),S.forEach(e=>{e.el.hidden=!0,e.shown=!1,e.scroll.scrollTop=0,e.y=0}),R(),r.hidden=!0,n.classList.remove(`lib-open`,`site-open`),y.forEach(e=>e.removeAttribute(`inert`)),t.startScroll();let i=document.querySelector(`.nav__lib`),o=a?document.querySelector(`#h8`):i&&i.offsetParent?i:document.querySelector(`.menu-btn`);a&&o?.setAttribute(`tabindex`,`-1`),o?.focus({preventScroll:!0})};a&&t.goToStart(),ie(a?`#start`:k.startsWith(`#library`)?``:k),F?.kill(),i||t.still||!t.world()?(oe(0),o()):(d.inert=!0,F=e.to(A,{v:0,duration:1.3,ease:`power2.inOut`,onUpdate:()=>oe(A.v),onComplete:o}))},et=()=>{E=`site`,j.v=1,M.v=1,N.v=0,R();let e=S[D];e.el.querySelector(`h3`)?.focus({preventScroll:!0}),c.textContent=`${e.def.name}, a sample site`,x()||window.setTimeout(()=>{E===`site`&&ae(Math.min(ic-1,D+1),0)},2200)},tt=(n,i=!1)=>{E===`room`&&(n!==D&&z(n,!0),ie(`#library/`+K[D].key),S[D].scroll.scrollTop=0,S[D].y=0,F?.kill(),oe(1),i||t.still||!t.world()?et():(E=`in`,R(),M.v=-1,F=e.timeline({onComplete:et}).fromTo(j,{v:0},{v:1,duration:1.7,ease:`power2.inOut`},0).to(M,{v:0,duration:.9,ease:`power1.in`},.6).to(M,{v:1,duration:K[D].arrive,ease:`none`},1.5).call(()=>{p.hidden=!1,r.classList.add(`at-site`)},void 0,1.75)))},nt=(n=!1,r=!1)=>{if(E!==`site`)return;r||ie(`#library`);let i=S[D],o=()=>{E=`room`,j.v=0,M.v=1,ee.v=1,i.scroll.scrollTop=0,i.scroll.style.scrollSnapType=``,R(),a[D].querySelector(`.lib__enter`)?.focus({preventScroll:!0}),c.textContent=`Library, ${i.def.name}, ${D+1} of ${ic}`};if(F?.kill(),n||t.still||!t.world()){o();return}E=`out`,R(),i.scroll.style.scrollSnapType=`none`;let s=i.scroll.scrollTop>8;ee.v=1,F=e.timeline({onComplete:o}).fromTo(j,{v:1},{v:0,duration:1.45,ease:`power2.inOut`},.1),s&&F.to(ee,{v:0,duration:.26,ease:`power1.out`},0).call(()=>{i.scroll.scrollTop=0,i.y=0},void 0,.28).to(ee,{v:1,duration:.4,ease:`power1.in`},.62)},rt=(n,r=!1)=>{let i=D+n;if(E!==`site`||i<0||i>=ic)return;ie(`#library/`+K[i].key);let a=()=>{let e=t.world(),n=S[D];n.el.hidden=!0,n.shown=!1,n.scroll.scrollTop=0,n.y=0,n.el.style.transform=``,n.el.style.opacity=``,P=-1,N.v=0,e?.stage.release(),z(i,!0)};S[i].scroll.scrollTop=0,S[i].y=0,F?.kill(),r||t.still||!t.world()?(a(),et()):(E=`hop`,P=i,t.world().stage.hold(),ae(i,0),R(),M.v=-1,F=e.timeline({onComplete:et}).fromTo(N,{v:0},{v:1,duration:1.7,ease:`power1.inOut`},0).to(M,{v:0,duration:.85,ease:`power1.in`},.85).call(()=>{E=`in`,j.v=1,a(),R()},void 0,1.7).to(M,{v:1,duration:K[i].arrive,ease:`none`},1.7))},it=e=>{let t=.2;if(e<.2){let n=1-e/.2;return t*(1-n*n*n)}let n=(e-.2)/.8;return t*(1/t)**(n*n*(3-2*n))},at=(e,t,n)=>{let r=S[e];r.el.hidden&&(r.el.hidden=!1),r.css!==t&&(r.css=t,r.el.style.transform=t);let i=n>.995?``:n.toFixed(3);r.el.style.opacity!==i&&(r.el.style.opacity=i)},ot=e=>{let t=S[e];t.el.hidden||(t.el.hidden=!0,t.shown=!1)},st=(e,n)=>{if(E===`closed`)return;let r=t.world(),i=innerWidth,a=r?r.size[0]:innerWidth,o=r?r.size[1]:innerHeight,s=1-Math.exp(-e/.35);ne.ptr?(I[0]=ne.ptr[0],I[1]=ne.ptr[1]):(I[0]+=(re[0]-I[0])*s,I[1]+=(re[1]-I[1])*s);let c=E===`hop`?P:D,l=ne.t??(t.still||t.capture?4:n),u=E===`room`?0:E===`hop`?N.v:Math.max(0,Math.min(1,(j.v-.6)/.4)),d=((n,r,a)=>{let o=S[n];o.el.hidden&&(o.el.hidden=!1);let s=o.scroll.scrollTop,c=C(n);o.y=t.still||t.capture||Math.abs(s-o.y)<.2?s:o.y+(s-o.y)*(1-Math.exp(-e/.11));let u=o.y/c;if(x()){let e=o.scroll.scrollTop+o.scroll.clientHeight*.5;u=0,o.stops.forEach((t,n)=>{t.offsetTop<=e&&(u=Number(t.dataset.stop),o.el.dataset.at=String(n))})}let d=o.run.update({p:u,y:o.y,max:c,vh:o.scroll.clientHeight||innerHeight,vw:i,arr:r,dt:e,t:l,ptr:I,inside:a,still:t.still});return{p:u,extra:d}})(c,M.v,u);if(r){let e=K[c].lean??.05,n=+!t.still;r.push=j.v,r.hop=E===`hop`?N.v:0,r.grow=it(N.v),r.site=A.v<.98?null:{index:c,lean:[I[0]*e*n,I[1]*e*.6*n],frame:{p:d.p,arr:M.v,t:l,aspect:a/o,ptr:I,still:t.still,extra:d.extra}}}if(E===`site`)at(D,``,1),S.forEach((e,t)=>{t!==D&&ot(t)});else if(E===`hop`){let e=r.grow,t=1+.35*N.v;at(D,`translate(${(1-t)*a/2}px,${(1-t)*o/2}px) scale(${t.toFixed(5)})`,Math.max(0,1-N.v*7)),at(P,`translate(${(1-e)*a/2}px,${(1-e)*o/2}px) scale(${e.toFixed(5)})`,1),S[P].el.style.zIndex=`2`,S[D].el.style.zIndex=`1`}else r||S.forEach((e,t)=>ot(t))},ct=()=>{let e=t.world();if(!e||E===`closed`||E===`site`||E===`hop`)return;let n=e.size[0],r=e.size[1];if(S.forEach((i,a)=>{let o=e.room.focusOf(a);!(Math.abs(a-D)<=1)&&o<.02?ot(a):(!i.shown&&a!==D&&(i.shown=!0,i.el.hidden=!1,i.run.update({p:0,y:0,max:1,vh:r,vw:n,arr:1,dt:.016,t:4,ptr:[0,0],inside:0,still:t.still})),at(a,e.room.matrix(a,n,r),Math.max(.16,o)*(E===`out`&&a===D?ee.v:1)))}),!_.hidden){let e=S[D].el.getBoundingClientRect();_.style.transform=`translate(${e.left.toFixed(1)}px,${e.top.toFixed(1)}px)`,_.style.width=e.width.toFixed(1)+`px`,_.style.height=e.height.toFixed(1)+`px`}};document.addEventListener(`click`,e=>{let t=e.target;if(t.closest?.(`a[href="#library"]`)){e.preventDefault(),ue();return}if(!L())return;let n=t.closest(`[data-go]`);if(n&&E===`site`)e.preventDefault(),T(D,Number(n.dataset.go));else if(t.closest(`.site a`))e.preventDefault();else if(t.closest(`.lib__close`))de();else if(t.closest(`.lib__go`))e.preventDefault(),de(!1,!0);else if(t.closest(`.sbar__back`))nt();else if(t.closest(`.sbar__pick`))ce(D);else if(t.closest(`.sbar__step`)){let e=t.closest(`.sbar__step`);e.getAttribute(`aria-disabled`)!==`true`&&rt(Number(e.dataset.step))}else if(t.closest(`.lib__step`)){let e=t.closest(`.lib__step`);e.getAttribute(`aria-disabled`)!==`true`&&z(D+Number(e.dataset.step))}else t.closest(`.lib__pick`)?ce(a.indexOf(t.closest(`.lib__item`))):t.closest(`.lib__enter`)?tt(a.indexOf(t.closest(`.lib__item`))):t.closest(`.lib__hit`)&&tt(D)}),window.addEventListener(`keydown`,e=>{if(L()){if(e.key===`Escape`)e.preventDefault(),E===`room`?de():nt();else if(E===`site`){let n=e.target,r=S[D].scroll.clientHeight,i=C(D),a=S[D].scroll.scrollTop;if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||n.matches?.(`input, [role=slider]`)||e.key===` `&&n.matches?.(`a, button`))return;let o={PageDown:a+r*.85,PageUp:a-r*.85," ":a+(e.shiftKey?-r:r)*.85,ArrowDown:a+r*.14,ArrowUp:a-r*.14,Home:0,End:i}[e.key];if(o===void 0)return;e.preventDefault(),S[D].scroll.scrollTo({top:Math.max(0,Math.min(i,o)),behavior:e.repeat||t.still?`auto`:`smooth`})}else E!==`room`||e.target.matches?.(`input`)||(e.key===`ArrowRight`?z(D+1):e.key===`ArrowLeft`&&z(D-1))}}),r.addEventListener(`wheel`,e=>{E!==`site`||e.ctrlKey||e.target.closest(`[data-scroll], input`)||(S[D].scroll.scrollTop+=e.deltaMode===1?e.deltaY*32:e.deltaY)},{passive:!0});let lt=0,ut=0;r.addEventListener(`touchstart`,e=>{lt=e.touches[0].clientX,ut=e.touches[0].clientY},{passive:!0}),r.addEventListener(`touchend`,e=>{if(E!==`room`)return;let t=e.changedTouches[0].clientX-lt,n=e.changedTouches[0].clientY-ut;Math.abs(t)>44&&Math.abs(t)>Math.abs(n)*1.4&&z(D+(t<0?1:-1))},{passive:!0});let dt=(e,t)=>{let n=/^#library(?:\/([a-z]+))?$/.exec(e);if(!n)return!1;let r=K.findIndex(e=>e.key===n[1]);return r<0?(E===`closed`?ue(D,t):E===`site`&&nt(t),!0):(E===`closed`&&ue(r,!0),E===`site`&&r!==D&&nt(!0,!0),E===`room`&&(z(r,!0),tt(r,!0)),!0)};return window.addEventListener(`hashchange`,()=>{!dt(location.hash,!1)&&L()&&de()}),se(),{setDoor:oe,open:ue,close:de,focus:z,enter:tt,leave:nt,hop:rt,pick:ce,isOpen:L,fromHash:dt,tick:(e,t)=>{st(e,t)},worldReady:()=>{L()&&(oe(1),t.world()?.room.focus(D,!0),ae(D,0))},probe:e=>{if(F?.kill(),e.t!==void 0&&(ne.t=e.t),e.ptr&&(ne.ptr=e.ptr),e.push!==void 0&&(j.v=e.push,E=e.push>=1?`site`:`in`,e.push<=0&&(E=`room`),R(),e.push>0&&e.push<1&&(p.hidden=!0)),e.arr!==void 0&&(M.v=e.arr),e.hop!==void 0&&(E!==`hop`&&(P=D+1,E=`hop`,t.world().stage.hold(),t.world().stage.warm(P),R()),N.v=e.hop),e.y!==void 0){let t=S[D];t.scroll.scrollTop=e.y*C(D),t.y=t.scroll.scrollTop}},state:()=>({mode:E,index:D,push:j.v,arr:M.v,y:S[D].scroll.scrollTop,max:C(D),ready:t.world()?.stage.ready(E===`hop`?P:D)??!0}),hang:ct}}({world:()=>Z&&Z.ready&&!Z.lost?Z:null,still:J,capture:tl,stopScroll:()=>{ru!==null&&(iu(ru),ru=null),X?.stop(),q.style.overflow=`hidden`},startScroll:()=>{q.style.overflow=``,X?.start()},goToStart:()=>{au(8,!0),rd=!0},closeMenu:()=>tu()}),ud=0,dd=0,ef=0,tf=document.querySelector(`.ftr`),nf=document.querySelector(`.b8__copy`),rf=!1,af=!1,of=1,sf=null;e.ticker.add(e=>{let t=Math.max(.001,e-ud),n=Math.min(.1,t);if(ud=e,id)return;X?.raf(e*1e3);let r=window.scrollY;td=J?sd():sf??cl(r);let i=nd;if(rd||J?(nd=td,rd=!1):nd+=(td-nd)*(1-Math.exp(-n/.16)),uu(nd),tf){let e=tf.getBoundingClientRect().top<48;e!==rf&&(rf=e,q.classList.toggle(`on-paper`,e))}let a=!!Z?.ready&&nd>1.9&&Z.sampleShare>.24&&Z.chipPx<(af?92:82);if(a!==af&&(af=a,q.classList.toggle(`show-tag`,a)),nf&&sl&&!J){let e=1-Math.min(1,Math.max(0,(r-Y[8].end)/(.07*window.innerHeight)));e!==of&&(of=e,nf.style.opacity=e===1?``:e.toFixed(3),nf.style.pointerEvents=e<.2?`none`:``)}nu(n),tl&&Z?.ready&&ef<=0||(Q.tick(n,e),Z&&Z.ready&&!dl&&(Z.update(nd,n,Math.abs(nd-i)/n,t),Q.hang(),Z.render(),dd++,ef>0&&ef--))}),window.addEventListener(`pagehide`,e=>{e.persisted||(Z?.dispose(),Z=null,du?.revert(),X?.destroy())}),document.addEventListener(`visibilitychange`,()=>{(id=document.hidden)||(ud=e.ticker.time)}),window.addEventListener(`pointermove`,e=>{Z?.setPointer(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight*2-1))},{passive:!0}),window.addEventListener(`touchmove`,e=>{let t=e.touches[0];t&&Z?.setPointer(t.clientX/window.innerWidth*2-1,-(t.clientY/window.innerHeight*2-1))},{passive:!0});var cf=document.querySelector(`.stage`),lf=document.querySelector(`#scrub`);if(cf){let e=!1,t=0,n=0;cf.addEventListener(`pointerdown`,r=>{r.target.closest(`.stage__ui`)||(e=!0,t=r.clientX,n=r.clientY,Z&&(Z.dragging=!0),cf.setPointerCapture(r.pointerId))}),cf.addEventListener(`pointermove`,r=>{e&&Z&&(Z.dragModel(r.clientX-t,r.clientY-n),t=r.clientX,n=r.clientY)});let r=()=>{e=!1,Z?.endDrag()};cf.addEventListener(`pointerup`,r),cf.addEventListener(`pointercancel`,r)}lf?.addEventListener(`input`,()=>{Z&&(Z.explodeUser=Number(lf.value)/100)});var uf=0,df=0,ep=window.innerHeight,tp=window.matchMedia(`(pointer: coarse)`).matches,np=(e,t)=>{t?ed():(n.refresh(),Y.forEach(e=>{e.st&&(e.start=e.st.start,e.end=e.st.end)}),X?.resize()),iu(ll(e))};window.addEventListener(`resize`,()=>{if(uf||=requestAnimationFrame(()=>{uf=0,cd()}),J||!sl)return;let e=Math.abs(window.innerWidth-ad),t=Math.abs(window.innerHeight-ep);e<=2&&(t<=2||tp&&t<140)||(sf===null&&(sf=td),window.clearTimeout(df),df=window.setTimeout(()=>{let e=sf??td,t=Math.abs(window.innerWidth-ad)>2;ad=window.innerWidth,ep=window.innerHeight,np(e,t),sf=null},180))});var rp=Promise.race([document.fonts.ready,new Promise(e=>setTimeout(e,1800))]);(async()=>{let e=performance.getEntriesByType(`paint`).some(e=>e.name===`first-contentful-paint`);if(j(J||tl||e),!J){ed(),rd=!0;let e=location.hash.slice(1),t=Y.findIndex(t=>t.el.id===e);t>0&&au(t,!0)}Q.fromHash(location.hash,!0),requestAnimationFrame(()=>setTimeout(()=>{ld()},0));let t=document.fonts.status===`loaded`;await rp,!J&&!t&&np(cl(window.scrollY),!0)})();var ip=e=>new Promise(t=>{let n=dd+e;ef=Math.max(ef,e);let r=performance.now(),i=()=>{dd>=n||!Z||performance.now()-r>2e4?t():requestAnimationFrame(i)};i()}),$=window;$.__seek=async e=>{let t=Math.round(Math.max(0,Math.min(1,e))*ol());X?X.scrollTo(t,{immediate:!0,force:!0}):window.scrollTo(0,t),n.update(),Y.forEach(e=>{if(!e.st?.animation)return;let t=e.st.getTween?.();t&&typeof t.progress==`function`&&t.progress(1),e.st.animation.progress(e.st.progress)}),rd=!0,await ip(3)},$.__seekT=e=>$.__seek(ll(e)/ol()),$.__info=()=>({max:ol(),still:J,hasGL:rl,ready:!!Z?.ready,lost:!!Z?.lost,buffer:[od.width,od.height],T:nd,quality:Z?.quality,sample:{share:Z?.sampleShare??0,chip:Z?.chipPx??0},beats:Y.map((e,t)=>({id:e.el.id,start:e.start,end:e.end,rest:ul(t)}))}),$.__quality=e=>Z?.setQuality(e,!0),$.__pointer=(e,t)=>Z?.setPointer(e,t),$.__explode=e=>{Z&&(Z.explodeUser=e)},$.__spin=e=>{Z&&(Z.spin=e,Z.spinVel=0)},$.__settle=ip,$.__library=async(e,t=0)=>{if(e){if(Q.open(t,!0),Q.state().mode===`site`&&Q.leave(!0),Q.focus(t),await ap(),await ip(tl?3:4),tl)for(let e=0;e<14;e++)await ip(1)}else Q.close(!0),await ip(4)},$.__door=async e=>{Q.setDoor(e),await ip(3)};var ap=async()=>{let e=performance.now();for(;Z&&!Q.state().ready&&performance.now()-e<6e4;)await new Promise(e=>setTimeout(e,30))};$.__site=async(e,t={})=>{Q.isOpen()||Q.open(e,!0),(Q.state().index!==e||Q.state().mode!==`site`)&&(Q.state().mode===`site`&&Q.leave(!0),Q.focus(e),Q.enter(e,!0)),await ap(),Q.probe({push:1,arr:1,y:0,...t}),await ap(),await ip(2)},$.__lib=()=>({...Q.state(),gl:Z?{geo:Z.renderer.info.memory.geometries,tex:Z.renderer.info.memory.textures,prog:Z.renderer.info.programs?.length}:null,tier:Z?.stage.tier,art:Z?.stage.size});export{ls as t};