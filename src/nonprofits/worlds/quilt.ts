/**
 * The Quilt. One cloth function moves everything: patches, binding, pegs and needle all ask it where the cloth is.
 * It runs in the vertex shader (normals by differences) and has a twin in TypeScript for the few things the CPU places.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene, ShadowMaterial, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, Vector4, CatmullRomCurve3, type Material, type WebGLProgramParametersWithUniforms,
} from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, drawn, lerp, lights, mesh, outBack, outCubic, put, rbox, rnd, smooth, span, sweep, track } from '../core/kit';
import { Pile, at, flow, tone } from './quilt-parts';
import { DEEP, MOTIF, N as SHEET, PALE, prints, relief } from './quilt-prints';

const G = 14, HALF = G / 2, INSET = 0.415;
/** the small quilt that hangs on the line: cols 3..10, rows 3..9 */
const inCore = (i: number, j: number) => i >= 3 && i <= 10 && j >= 3 && j <= 9;
/** the places left open for the visitor (col, row), in the order the button fills them */
const GAPS: [number, number][] = [[9, 4], [11, 2], [7, 2], [10, 6], [12, 5], [8, 5], [9, 1], [7, 7], [12, 7], [8, 3], [11, 4], [10, 3]];
/** blocks lifted out in chapter 3: first col, first row, size */
const BLOCKS: [number, number, number][] = [[2, 11, 1], [0, 7, 2], [3, 4, 3]];
/** patches the needle sews while you scroll: col, row, start, end (in p) */
const SEWN: [number, number, number, number][] = [[2, 8, .40, .49], [2, 6, .52, .61], [2, 4, .64, .73], [1, 3, .76, .85], [1, 2, .89, 1.12]];
const RIDGE = 7.25;
/** chapter 3: the blocks on the line. x, turn, sway seed, width of one patch, patches across */
const HUNG: [number, number, number, number, number][] = [[-4.2, .05, 0, 1.8, 1], [-1.5, -.03, 1.4, 1.52, 2], [2.75, .03, 2.9, 1.58, 3]], LINE3 = -8.6;

/* ---------- the cloth ---------- */
type Pose = { hill: number; fold: number; wind: number; skirt: number; a1: number; a2: number; tilt: number; x: number; y: number; z: number; t: number };
const L0 = 0.9, L1 = 5.1, L2 = 1.0;
const arc = (u: number, a: number, b: number, len: number, o: Vector2) => { const k = (b - a) / len; if (Math.abs(k) < 1e-3) o.set(u * Math.cos(a), u * Math.sin(a)); else { const e = a + k * u; o.set((Math.sin(e) - Math.sin(a)) / k, (Math.cos(a) - Math.cos(e)) / k); } };
const v2 = new Vector2();
function cloth(o: Vector3, qx: number, qs: number, c: Pose) {
  const a = Math.abs(qs), sg = qs < 0 ? -1 : 1; let al = 0, dn = 0, th = 0;
  const u0 = Math.min(a, L0); arc(u0, 0, c.a1, L0, v2); al += v2.x; dn += v2.y; th = c.a1 * u0 / L0;
  const u1 = clamp(a - L0, 0, L1 - L0); al += u1 * Math.cos(c.a1); dn += u1 * Math.sin(c.a1);
  const u2 = clamp(a - L1, 0, L2); arc(u2, c.a1, c.a2, L2, v2); al += v2.x; dn += v2.y; if (u2 > 0) th = lerp(c.a1, c.a2, u2 / L2);
  const u3 = Math.max(0, a - L1 - L2); al += u3 * Math.cos(c.a2); dn += u3 * Math.sin(c.a2);
  const g = clamp((3 - qs) / 7), sk = smooth(clamp((a - L1 + .7) / 2.4));
  let h = c.hill * (.75 * Math.sin(qx * .62 + .6) * Math.cos(qs * .55 - .4) + .6 * Math.sin(qx * .33 - qs * .47 + 1.9) + .13 * Math.sin(qx * 1.4 + qs * 1.1) + .05 * Math.sin(c.t * .7 + qx * .4));
  const ph = qx * 1.72 + .55 * Math.sin(qs * .55 + c.t * .5);
  h += c.fold * (.8 * Math.sin(ph) * (.06 + .94 * Math.sqrt(g)) + .7 * g * Math.sin(qx * .72 + 1.2));
  h += c.wind * g * (g * 1.5 * (.75 + .25 * Math.sin(c.t * 1.1)) + .32 * Math.sin(qs * 1.05 + qx * .55 + c.t * 2.1));
  h += c.skirt * sk * (.24 * Math.sin(qx * 2.3 + sg) + .12 * Math.sin(qx * 1.1 + c.t * 1.3) + .16);
  const X = qx * (1 - .13 * c.fold * (.4 + .6 * g)) + c.fold * .26 * g * Math.sin(2 * ph) + c.wind * g * g * (.9 + .5 * qx * .25);
  const S = sg * (al + h * Math.sin(th)) + c.wind * g * g * (.5 + .5 * Math.sin(qx * .55 + .6 + c.t * .8)) * 1.5, H = -dn + h * Math.cos(th), st = Math.sin(c.tilt), ct = Math.cos(c.tilt);
  return o.set(X + c.x, S * st + H * ct + c.y, -S * ct + H * st + c.z);
}
const CLOTH = /* glsl */`
uniform float cHill,cFold,cWind,cSkirt,cTilt,cT; uniform vec2 cA; uniform vec3 cAt; uniform vec4 cRip;
vec2 arcTo(float u,float a,float b,float len){ float k=(b-a)/len; if(abs(k)<1e-3) return vec2(u*cos(a),u*sin(a)); float e=a+k*u; return vec2(sin(e)-sin(a),cos(a)-cos(e))/k; }
vec3 cloth(vec2 q){
  const float L0=.9,L1=5.1,L2=1.; float a=abs(q.y),sg=q.y<0.?-1.:1.;
  float u0=min(a,L0),u1=clamp(a-L0,0.,L1-L0),u2=clamp(a-L1,0.,L2),u3=max(0.,a-L1-L2);
  vec2 d=arcTo(u0,0.,cA.x,L0)+u1*vec2(cos(cA.x),sin(cA.x))+arcTo(u2,cA.x,cA.y,L2)+u3*vec2(cos(cA.y),sin(cA.y));
  float th=u2>0.?mix(cA.x,cA.y,u2/L2):cA.x*u0/L0;
  float g=clamp((3.-q.y)/7.,0.,1.),sk=smoothstep(0.,1.,(a-L1+.7)/2.4);
  float h=cHill*(.75*sin(q.x*.62+.6)*cos(q.y*.55-.4)+.6*sin(q.x*.33-q.y*.47+1.9)+.13*sin(q.x*1.4+q.y*1.1)+.05*sin(cT*.7+q.x*.4));
  float ph=q.x*1.72+.55*sin(q.y*.55+cT*.5);
  h+=cFold*(.8*sin(ph)*(.06+.94*sqrt(g))+.7*g*sin(q.x*.72+1.2));
  h+=cWind*g*(g*1.5*(.75+.25*sin(cT*1.1))+.32*sin(q.y*1.05+q.x*.55+cT*2.1));
  h+=cSkirt*sk*(.24*sin(q.x*2.3+sg)+.12*sin(q.x*1.1+cT*1.3)+.16);
  float rd=length(q-cRip.xy); h+=cRip.w*exp(-pow((rd-cRip.z)*1.3,2.))*exp(-rd*.22);
  float X=q.x*(1.-.13*cFold*(.4+.6*g))+cFold*.26*g*sin(2.*ph)+cWind*g*g*(.9+.5*q.x*.25);
  float S=sg*(d.x+h*sin(th))+cWind*g*g*(.5+.5*sin(q.x*.55+.6+cT*.8))*1.5,H=-d.y+h*cos(th),st=sin(cTilt),ct=cos(cTilt);
  return vec3(X,S*st+H*ct,-S*ct+H*st)+cAt;
}
void frameAt(vec2 q,out vec3 P,out vec3 T,out vec3 B,out vec3 N){ P=cloth(q); T=(cloth(q+vec2(.03,0.))-P)/.03; B=(cloth(q+vec2(0.,.03))-P)/.03; N=normalize(cross(T,B)); }
`;
const PATCH = /* glsl */`
attribute vec4 aCell; attribute vec4 aTile; attribute vec4 aOff; attribute vec4 aK; // cell x,s,block,seed | col,row,turn,kind | from xyz, spin | flown,stitched,puff,scale
uniform mat4 uSec[3]; uniform float uLift[3];
varying vec2 vL; varying vec4 vTile; varying vec3 vA,vB,vN2; varying vec3 vK; varying float vSeed;
float puffAt(vec2 l){ vec2 e=1.-4.*l*l; float b=clamp(e.x*e.y,0.,1.); return 1.-pow(1.-b,2.6); }
mat3 spin(vec3 a,float r){ float c=cos(r),s=sin(r),k=1.-c; return mat3(c+a.x*a.x*k,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s, a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.y*a.z*k+a.x*s, a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k); }
void patchAt(vec2 l,out vec3 P,out vec3 T,out vec3 B,out vec3 N){
  vec2 q=aCell.xy+l*aK.w; frameAt(q,P,T,B,N);
  float un=1.-aK.x; vec3 c0;
  if(un>0.){ c0=cloth(aCell.xy);
    vec3 ax=normalize(vec3(sin(aCell.w*40.),.35,cos(aCell.w*57.))); mat3 R=spin(ax,un*aOff.w);
    float fl=un*(.34*sin(l.x*4.+cT*7.+aCell.w*30.)+.26*sin(l.y*5.-cT*5.6+aCell.w*9.));
    vec3 swing=vec3(sin(un*7.+aCell.w*20.),.6*sin(un*5.+aCell.w*9.),cos(un*6.+aCell.w*31.))*un*1.1;
    P=c0+R*(P-c0+N*fl*aK.w)+aOff.xyz*un+swing; T=R*(T+N*un*1.3*cos(l.x*4.+cT*7.+aCell.w*30.)); B=R*(B+N*un*1.3*cos(l.y*5.-cT*5.6+aCell.w*9.)); N=normalize(cross(T,B)); }
  P+=N*(.17*puffAt(l)*aK.z*aK.w);
  int b=int(aCell.z+.5)-1;
  if(b>=0&&aTile.w<1.5){ mat4 m=b==0?uSec[0]:b==1?uSec[1]:uSec[2]; float w=b==0?uLift[0]:b==1?uLift[1]:uLift[2];
    if(w>0.){ vec2 c=b==0?vec2(-4.5,4.5):b==1?vec2(-6.,1.):vec2(-2.5,-1.5); vec2 r=q-c;
      float sag=.05*sin(r.x*1.5+cT*.9+float(b))*w+.04*sin(r.y*1.7-cT*.7);
      vec3 P2=(m*vec4(r.x,sag+.17*puffAt(l)*aK.z,-r.y,1.)).xyz; mat3 k=mat3(m);
      P=mix(P,P2,w); T=mix(T,k*vec3(1.,.075*cos(r.x*1.5+cT*.9+float(b)),0.),w); B=mix(B,k*vec3(0.,0.,-1.),w); N=normalize(cross(T,B)); } }
}`;
const SKIN = /* glsl */`
varying vec2 vL; varying vec4 vTile; varying vec3 vA,vB,vN2; varying vec3 vK; varying float vSeed;
uniform sampler2D uSheet,uRelief; uniform vec3 uThread,uDark,uMine,uWad,uMark,uBack; uniform float uSheen;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
vec2 turn(vec2 l){ float r=vTile.z>3.5?vTile.z-4.:vTile.z; return r<.5?l:r<1.5?vec2(-l.y,l.x):r<2.5?-l:vec2(l.y,-l.x); }
vec2 onSheet(vec2 l){ vec2 u=turn(l)*.975+.5; return (vec2(vTile.x,${SHEET - 1}.-vTile.y)+u)/${SHEET}.; }
// distance to the stitch nearest to l (x), its place along the round 0..1 (y), offset across (z), along (w)
vec4 thread(vec2 l){ vec2 a=abs(l); float lim=${INSET}; float s,al; if(a.x>a.y){ al=l.x>0.?l.y:-l.y; s=l.x>0.?1.:3.; } else { al=l.y<0.?l.x:-l.x; s=l.y<0.?0.:2.; }
  float d=max(a.x,a.y)-lim, k=clamp((al+lim)/(2.*lim),0.,.9999), n=9., c=(floor(k*n)+.5)/n; float u=(k-c)*2.*lim; return vec4(length(vec2(max(abs(u)-.026,0.),d)),(s+c)/4.,d,u); }
float relH(vec2 l,float px){
  vec2 e=1.-4.*l*l; float b=clamp(e.x*e.y,0.,1.), wad=step(.5,vTile.w); float f=.17*(1.-pow(1.-b,2.6))*vK.y;
  vec2 a=abs(l); float d=.5-max(a.x,a.y), al=a.x>a.y?l.y:l.x, fine=1.-smoothstep(.006,.022,px);
  // cloth gathers where the thread pulls
  float sw=ns(vec2(al*9.+vSeed*50.,vSeed*9.)); f+=(.011*sin(al*46.+sw*7.)*sw+.006*sin(al*83.+vSeed*20.))*exp(-pow((d-.1)*11.,2.))*(1.-wad)*(1.-smoothstep(.02,.06,px));
  f+=.02*(ns(l*3.4+vSeed*70.)-.5)+.008*(ns(l*8.+vSeed*30.)-.5);
  if(wad>.5){ f+=.02*ns(l*26.+vSeed*9.)*fine+.018*ns(l*11.+3.); return f; }
  vec4 t=thread(l); float on=step(t.y,vK.x)*step(.0001,vK.x); f-=on*.016*exp(-t.z*t.z*900.);
  if(on>.5) f+=.013*sqrt(max(0.,1.-pow(min(t.x/.0125,1.),2.)));
  f+=fine*.0011*(sin(l.x*440.)+sin(l.y*440.));
  if(vTile.y>3.5) f+=.02*texture2D(uRelief,onSheet(l)).r;
  return f;
}`;

type U = Record<string, { value: unknown }>;

export function make(ctx: Ctx): World {
  const low = ctx.low, scene = new Scene(), camera = new PerspectiveCamera(35, 1, 0.3, 160), bg = new Color(ctx.palette.bg);
  scene.background = null;
  const { sun, hemi } = lights(scene, ctx.env, low, 12, '#ffffff', '#c9a08a', 2.5); sun.shadow.normalBias = .05;
  let pal = ctx.palette, cause = ctx.cause;

  /* cotton */
  const W = low ? 1500 : 2560, sheet = drawn(W, W, g => prints(g, W, pal, cause)), bump = drawn(800, 800, g => relief(g, 800, cause)); bump.colorSpace = '';
  sheet.anisotropy = 12;
  const u: U = {
    cHill: { value: 0 }, cFold: { value: 0 }, cWind: { value: 0 }, cSkirt: { value: 0 }, cTilt: { value: 0 }, cT: { value: 0 }, cA: { value: new Vector2() }, cAt: { value: new Vector3() }, cRip: { value: new Vector4(0, 0, 0, 0) },
    uSec: { value: [new Matrix4(), new Matrix4(), new Matrix4()] }, uLift: { value: [0, 0, 0] }, uSheet: { value: sheet }, uRelief: { value: bump },
    uThread: { value: new Color() }, uDark: { value: new Color() }, uMine: { value: new Color() }, uWad: { value: new Color() }, uMark: { value: new Color() }, uBack: { value: new Color() }, uSheen: { value: .3 },
  };

  /* instances: every cell, then wadding under the gaps, then wadding under the lifted blocks */
  const gapAt = new Map(GAPS.map(([i, j], k) => [i + j * G, k])), sewAt = new Map(SEWN.map(([i, j], k) => [i + j * G, k]));
  type Cell = { i: number; j: number; from: number; gap: number; sew: number; wad: boolean; block: number };
  const cells: Cell[] = [], blockOf = (i: number, j: number) => BLOCKS.findIndex(([a, b, n]) => i >= a && i < a + n && j >= b && j < b + n) + 1;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const ring = Math.max(3 - i, i - 10, 3 - j, j - 9, 0), k = i + j * G, sew = sewAt.get(k) ?? -1;
    const from = inCore(i, j) ? -9 : sew >= 0 ? SEWN[sew][2] - .26 : .12 + .1 * ring + .16 * rnd(k, 3);
    cells.push({ i, j, from, gap: gapAt.get(k) ?? -1, sew, wad: false, block: blockOf(i, j) });
  }
  const full = cells.length; for (let k = 0; k < full; k++) { const c = cells[k]; if (c.gap >= 0 || c.block) cells.push({ ...c, wad: true }); }
  const count = cells.length, aCell = new Float32Array(count * 4), aTile = new Float32Array(count * 4), aOff = new Float32Array(count * 4), aK = new Float32Array(count * 4);
  const MOTIFS_AT: Record<string, number> = { '6,6': 0, '8,7': 1, '5,8': 2, '6,4': 3, '4,4': 1, '9,9': 4, '2,11': 0, '0,7': 1, '1,8': 2, '10,8': 0, '10,1': 4, '11,9': 1, '6,2': 2, '12,6': 3, '1,2': 1, '2,3': 0, '12,11': 0, '4,12': 4, '0,4': 3, '7,12': 2, '11,1': 1, '8,0': 0, '3,0': 4, '13,9': 2, '5,10': 3, '4,5': 0, '1,5': 4, '13,2': 4 };
  cells.forEach((c, k) => {
    const id = c.i + c.j * G, x = c.i - HALF + .5, s = c.j - HALF + .5, light = (c.i + c.j) % 2 === 0;
    const m = c.gap >= 0 ? (c.gap % 3 === 0 ? c.gap / 3 : undefined) : MOTIFS_AT[`${c.i},${c.j}`];
    const set = light ? PALE : DEEP, tile = m !== undefined ? MOTIF[m] : set[Math.floor(rnd(id, 1) * 1.7 * set.length + c.i * 3 + c.j * 7) % set.length];
    aCell.set([x, s, c.block, rnd(id, 2)], k * 4);
    aTile.set([tile % SHEET, Math.floor(tile / SHEET), (m !== undefined ? 0 : Math.floor(rnd(id, 5) * 2)) + (light || m !== undefined ? 4 : 0), c.wad ? 2 : c.gap >= 0 ? 1 : 0], k * 4);
    const a = Math.atan2(-(s + .5), x) + (rnd(id, 6) - .5) * .9, far = c.gap >= 0 ? 0 : 13 + rnd(id, 7) * 7;
    aOff.set(c.gap >= 0 && !c.wad ? [.9 + .8 * (rnd(id, 8) - .5), 4.6, -.6, 2.2] : [Math.cos(a) * far, 3.5 + rnd(id, 9) * 6, Math.sin(a) * far * .9, 3 + rnd(id, 10) * 4], k * 4);
  });
  const padded = (n: number) => {
    const g = new InstancedBufferGeometry(), pos = new Float32Array((n + 1) * (n + 1) * 3), ix: number[] = [], w = n + 1;
    // finer near the seams, where the cloth turns down
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const f = (v: number) => { const c = -.5 * Math.cos(v / n * Math.PI), l = v / n - .5; return lerp(l, c, .75); }; pos.set([f(i), f(j), 0], (j * w + i) * 3); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * w + i; ix.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setIndex(ix); g.instanceCount = count; return g;
  };
  const kAttr = new InstancedBufferAttribute(aK, 4), attrs = { aCell: new InstancedBufferAttribute(aCell, 4), aTile: new InstancedBufferAttribute(aTile, 4), aOff: new InstancedBufferAttribute(aOff, 4), aK: kAttr };
  const gTop = padded(low ? 7 : 10), gShade = padded(low ? 3 : 4); for (const [k, a] of Object.entries(attrs)) { gTop.setAttribute(k, a); gShade.setAttribute(k, a); }

  const vert = (s: WebGLProgramParametersWithUniforms, depth = false) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + CLOTH + PATCH);
    if (depth) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 P_,T_,B_,N_; patchAt(position.xy,P_,T_,B_,N_); vec3 transformed=P_-N_*.02;');
    else s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 P_,T_,B_,N_; patchAt(position.xy,P_,T_,B_,N_); vec3 objectNormal=N_; vL=position.xy; vTile=aTile; vK=aK.yzw; vSeed=aCell.w; vA=normalMatrix*T_; vB=normalMatrix*B_; vN2=normalMatrix*N_;')
      .replace('#include <begin_vertex>', 'vec3 transformed=P_;');
  };
  const cotton = new MeshStandardMaterial({ roughness: .86, side: DoubleSide });
  cotton.onBeforeCompile = s => {
    vert(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + SKIN)
      .replace('#include <map_fragment>', /* glsl */`
        float px=max(length(dFdx(vL)),length(dFdy(vL))); vec3 cl; float ed=.5-max(abs(vL.x),abs(vL.y));
        if(vTile.w>1.5){ cl=mix(uWad*1.18+.1,uWad,vK.x)*(.86+.2*ns(vL*24.+vSeed*40.)); float q=max(abs(vL.x),abs(vL.y)), al=abs(vL.x)>abs(vL.y)?vL.y:vL.x;
          float ds=smoothstep(.02+px,.02,abs(q-.34))*step(fract(al*9.+.25),.55)*step(abs(al),.35); vec2 pl=abs(vec2(vL.x+vL.y,vL.x-vL.y)); float cr=smoothstep(.012+px,.012,min(pl.x,pl.y))*step(max(pl.x,pl.y),.12);
          cl=mix(cl,uMark,max(ds,cr*.8)*.95*vK.x); cl*=mix(mix(.5,.32,vK.x),1.,smoothstep(-.01,.1,ed)); }
        else { cl=texture2D(uSheet,onSheet(vL)).rgb; float wv=1.-smoothstep(.004,.014,px); cl*=1.+wv*.07*(sin(vL.x*440.)*sin(vL.y*440.)); cl*=mix(.5,1.,smoothstep(-.01,.075,ed));
          vec4 t=thread(vL); float on=step(t.y,vK.x), r=.0125+.35*px; cl*=1.-on*.3*exp(-t.x*t.x*1500.); float m=on*smoothstep(r+px*.6,r-px*.6,t.x);
          vec3 tc=vTile.w>.5?uMine:vTile.z>3.5?uDark:uThread; tc*=.86+.14*sin((t.w+t.z*1.4)*420.)*wv; cl=mix(cl,tc,m); }
        if(!gl_FrontFacing) cl=uBack*mix(.7,1.,smoothstep(0.,.05,ed));
        diffuseColor.rgb=cl;`)
      .replace('#include <normal_fragment_maps>', /* glsl */`{ float e=max(.0035,px*.7), h0=relH(vL,px), hx=(relH(vL+vec2(e,0.),px)-h0)/e, hy=(relH(vL+vec2(0.,e),px)-h0)/e; float dir=gl_FrontFacing?1.:-1.;
        normal=normalize(normalize(vN2)-(hx*vA/max(dot(vA,vA),.2)+hy*vB/max(dot(vB,vB),.2)))*dir; }`)
      .replace('#include <opaque_fragment>', `{ float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight+=diffuseColor.rgb*rim*uSheen; }\n#include <opaque_fragment>`);
  };
  const top = new Mesh(gTop, cotton); top.frustumCulled = false; top.receiveShadow = true; scene.add(top);
  const shadeMat = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }); shadeMat.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=vec3(0.,-1e4,0.);'); };
  const shade = new Mesh(gShade, shadeMat); shade.frustumCulled = false; shade.castShadow = true;
  const deep = new MeshDepthMaterial({ side: DoubleSide }); deep.onBeforeCompile = s => vert(s, true); shade.customDepthMaterial = deep; scene.add(shade);

  /* binding: a folded strip round the edge */
  const seg = low ? 30 : 56, ring = 6, bPos: number[] = [], bQ: number[] = [], bIx: number[] = [];
  for (let e = 0; e < 4; e++) for (let i = 0; i <= seg; i++) {
    const v = i / seg * 2 - 1, q = e === 0 ? [v, -1] : e === 1 ? [1, v] : e === 2 ? [-v, 1] : [-1, -v], n = e === 0 ? [0, -1] : e === 1 ? [1, 0] : e === 2 ? [0, 1] : [-1, 0];
    const c = i === 0 || i === seg ? 1 : 0, dir = i === 0 ? -1 : 1, tan = [-n[1] * dir * c, n[0] * dir * c];
    for (let k = 0; k < ring; k++) { const a = k / ring * Math.PI * 2; bPos.push(Math.cos(a), Math.sin(a), 0); bQ.push(q[0], q[1], n[0] + tan[0] * .999, n[1] + tan[1] * .999); }
    if (i < seg) for (let k = 0; k < ring; k++) { const r0 = (e * (seg + 1) + i) * ring, k2 = (k + 1) % ring; bIx.push(r0 + k, r0 + k2, r0 + ring + k, r0 + k2, r0 + ring + k2, r0 + ring + k); }
  }
  const gBind = new BufferGeometry(); gBind.setAttribute('position', new BufferAttribute(new Float32Array(bPos), 3)); gBind.setAttribute('normal', new BufferAttribute(new Float32Array(bPos), 3)); gBind.setAttribute('aQ', new BufferAttribute(new Float32Array(bQ), 4)); gBind.setIndex(bIx);
  const uEdge = { value: new Vector4() }, uEdgeR = { value: 0 };
  const bindVert = (s: WebGLProgramParametersWithUniforms, d = false) => { Object.assign(s.uniforms, u, { uEdge, uEdgeR }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aQ; uniform vec4 uEdge; uniform float uEdgeR;\n' + CLOTH);
    const calc = 'vec3 P_,T_,B_,N_; frameAt(uEdge.xy+aQ.xy*uEdge.zw,P_,T_,B_,N_); vec3 O_=T_*aQ.z+B_*aQ.w; vec3 D_=O_*position.x*.13+N_*position.y*.085;';
    s.vertexShader = d ? s.vertexShader.replace('#include <begin_vertex>', calc + 'vec3 transformed=P_+(D_+N_*.03)*uEdgeR;') : s.vertexShader.replace('#include <beginnormal_vertex>', calc + 'vec3 objectNormal=normalize(O_*position.x*.7+N_*position.y);').replace('#include <begin_vertex>', 'vec3 transformed=P_+(D_+N_*.03)*uEdgeR;'); };
  const bindMat = new MeshStandardMaterial({ roughness: .8, side: DoubleSide }); bindMat.onBeforeCompile = s => bindVert(s);
  const bindDeep = new MeshDepthMaterial({ side: DoubleSide }); bindDeep.onBeforeCompile = s => bindVert(s, true);
  const bind = new Mesh(gBind, bindMat); bind.frustumCulled = false; bind.castShadow = bind.receiveShadow = true; bind.customDepthMaterial = bindDeep; scene.add(bind);

  /* washing line, pegs, felt charms, house */
  const pose: Pose = { hill: 0, fold: 1, wind: .5, skirt: 0, a1: 0, a2: 0, tilt: Math.PI / 2, x: 0, y: 4.6, z: 0, t: 0 }, v = new Vector3(), w = new Vector3(), x = new Vector3();
  const wood = new MeshStandardMaterial({ vertexColors: true, roughness: .62 }), felt = new MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const line = new Group(); scene.add(line);
  const lineY = (X: number) => 7.72 + .012 * X * X;
  const rope = (() => { const pts: Vector3[] = []; for (let i = 0; i <= 24; i++) { const X = -5.55 + i / 24 * 11.1; pts.push(new Vector3(X, lineY(X), 0)); } return new CatmullRomCurve3(pts); })();
  const pLine = new Pile();
  for (const sx of [-1, 1]) {
    const post = new LatheGeometry([[0, 0], [.34, 0], [.36, .1], [.3, .22], [.17, .34], [.15, .6], [.19, .7], [.15, .8], [.12, 6.6], [.17, 6.75], [.17, 6.9], [.11, 7.02], [.11, 8.0], [.2, 8.1], [.25, 8.22], [.25, 8.36], [.17, 8.5], [0, 8.58]].map(a => new Vector2(a[0], a[1])), low ? 10 : 16);
    pLine.add(post, [1, .92], at(5.55 * sx, 0, 0, 0, 0, -sx * .035));
    pLine.add(new TorusGeometry(.17, .035, 6, 14), 4, at(5.55 * sx, 7.98, 0, Math.PI / 2, 0, 0)); pLine.add(new TorusGeometry(.17, .03, 6, 14), 4, at(5.55 * sx, 7.9, 0, Math.PI / 2, 0, 0));
    pLine.add(new TorusGeometry(.2, .05, 6, 14), 3, at(5.55 * sx, 6.82, 0, Math.PI / 2, 0, 0));
  }
  pLine.add(new TubeGeometry(rope, 40, .035, 5), [1, .8]);
  cloth(v, 0, 3, pose);
  const pPeg = new Pile(), pPeg3 = new Pile(), pegAt = (P: Pile, X: number, z = 0) => {
    const peg = rbox(.1, .62, .07, .03, 1);
    for (const s of [-1, 1]) P.add(peg, [3, 1.15], at(X, lineY(X) - .04, z + s * .12, s * .13, 0, (rnd(X * 10) - .5) * .12));
    P.add(new TorusGeometry(.07, .022, 5, 10), 4, at(X, lineY(X) - .02, z, 0, Math.PI / 2, 0)); peg.dispose();
  };
  for (const qx of [-3.9, -2, 0, 2, 3.9]) { cloth(v, qx, 2.95, pose); pegAt(pPeg, v.x, v.z); }
  for (const [X, , , W2, n] of HUNG) for (const e of [-1, 1]) pegAt(pPeg3, X + e * (W2 * n / 2 - .3));
  const lineMesh = mesh(pLine.done(pal), wood); const pegs = mesh(pPeg.done(pal), wood), pegs3 = mesh(pPeg3.done(pal), wood); line.add(lineMesh, pegs, pegs3);

  /* felt charms: thick cut felt with a stitched edge, three kinds per cause */
  const charm = (p: Pile, m: Matrix4, kind: string) => {
    const poly = (a: number[][], depth: number, k: number | [number, number], z = 0, curve = false) => {
      const s = new Shape(); if (curve) { a.forEach((q, i) => i ? s.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]) : s.moveTo(q[0], q[1])); } else a.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]));
      const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: low ? 1 : 2, curveSegments: low ? 5 : 8 }); g.translate(0, 0, -depth / 2 + z); p.add(g, k, m); return s;
    };
    const stitch = (s: Shape, z: number, inset: number, k: number) => { const pts = s.getSpacedPoints(low ? 16 : 26); let cx = 0, cy = 0; pts.forEach(q => { cx += q.x; cy += q.y; }); cx /= pts.length; cy /= pts.length; const g = low ? new BoxGeometry(.085, .026, .03) : rbox(.085, .026, .03, .01, 1); pts.forEach((q, i) => { if (!i) return; const o = pts[i - 1], a = Math.atan2(q.y - o.y, q.x - o.x), mx = (q.x + o.x) / 2, my = (q.y + o.y) / 2, l = Math.hypot(mx - cx, my - cy), f = 1 - inset / l; for (const zz of [z, -z]) p.add(g, k, m.clone().multiply(at(cx + (mx - cx) * f, cy + (my - cy) * f, zz, 0, 0, a))); }); g.dispose(); };
    const starPts = (r: number, k = .47) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
    if (kind === 'heart') stitch(poly([[0, -.62], [-.5, -.25, -.68, .05, -.62, .3], [-.55, .62, -.15, .62, 0, .32], [.15, .62, .55, .62, .62, .3], [.68, .05, .5, -.25, 0, -.62]], .12, 2, 0, true), .13, .09, 1);
    if (kind === 'star') stitch(poly(starPts(.66), .12, 3), .13, .1, 4);
    if (kind === 'moon') stitch(poly([[.18, .72], [-.35, .75, -.72, .4, -.72, 0], [-.72, -.45, -.3, -.78, .22, -.7], [-.02, -.55, -.22, -.3, -.22, .02], [-.22, .34, -.05, .6, .18, .72]], .14, 3, 0, true), .14, .07, 4);
    if (kind === 'mitten') { stitch(poly([[-.3, -.6], [-.32, -.3, -.42, 0, -.4, .3], [-.38, .68, .16, .7, .18, .3], [.18, .25, .19, .16, .2, .1], [.34, .32, .56, .22, .48, 0], [.42, -.16, .26, -.3, .24, -.6], [.1, -.6, -.1, -.6, -.3, -.6]], .13, 0, 0, true), .13, .09, 1); p.add(rbox(.66, .24, .3, .08, 2), 1, m.clone().multiply(at(-.03, -.62, 0))); }
    if (kind === 'house') { poly([[-.5, -.55], [.5, -.55], [.5, .12], [-.5, .12]], .12, 1); stitch(poly([[-.68, .08], [0, .68], [.68, .08]], .16, 2), .15, .09, 1); poly([[-.12, -.5], [.12, -.5], [.12, -.1], [-.12, -.1]], .04, 0, .12); }
    if (kind === 'tree') { stitch(poly([[-.02, .75], [-.4, .75, -.45, .45, -.42, .35], [-.75, .2, -.6, -.25, -.25, -.22], [-.1, -.3, .1, -.3, .25, -.22], [.6, -.25, .75, .2, .42, .35], [.45, .45, .4, .75, -.02, .75]], .14, 0, 0, true), .14, .1, 1); p.add(rbox(.17, .6, .16, .04, 2), 4, m.clone().multiply(at(0, -.55, 0))); }
    if (kind === 'bus') { stitch(poly([[-.75, -.35], [.78, -.35], [.78, .1], [.62, .45], [-.65, .45], [-.75, .35]], .2, 3), .17, .06, 4); for (const X of [-.48, -.1, .28]) p.add(rbox(.27, .26, .42, .04, 2), 1, m.clone().multiply(at(X, .12, 0))); for (const X of [-.42, .42]) { p.add(new CylinderGeometry(.18, .18, .46, 14), 4, m.clone().multiply(at(X, -.38, 0, Math.PI / 2))); p.add(new CylinderGeometry(.08, .08, .5, 10), 1, m.clone().multiply(at(X, -.38, 0, Math.PI / 2))); } }
    if (kind === 'shop') { poly([[-.6, -.6], [.6, -.6], [.6, .15], [-.6, .15]], .14, 1); for (let i = 0; i < 5; i++) { p.add(rbox(.27, .4, .42, .05, 2), i % 2 ? 1 : 2, m.clone().multiply(at(-.54 + i * .27, .3, .06, .25))); p.add(new SphereGeometry(.13, 8, 6), i % 2 ? 1 : 2, m.clone().multiply(at(-.54 + i * .27, .1, .16, 0, 0, 0, [1, .7, .8]))); } p.add(rbox(.34, .42, .1, .03, 1), 0, m.clone().multiply(at(-.25, -.22, .1))); p.add(rbox(.3, .62, .1, .03, 1), 4, m.clone().multiply(at(.3, -.28, .1))); }
  };
  const SETS = [['heart', 'mitten', 'heart'], ['moon', 'star', 'star'], ['bus', 'tree', 'shop']];
  const charmsLine: Mesh[] = [], houseSet: Mesh[] = [], piles: Pile[] = [pLine, pPeg, pPeg3];
  for (let c = 0; c < 3; c++) {
    const p = new Pile(), S = SETS[c], hang: [number, number, string, number][] = [[-4.72, 1.35, S[0], .84], [4.3, .85, S[1], .6], [4.95, 1.62, S[2], .62]];
    for (const [X, d, k, s] of hang) { const y0 = lineY(X); p.add(new CylinderGeometry(.014, .014, d - .5 * s, 4), 1, at(X, y0 - (d - .5 * s) / 2, 0)); p.add(new SphereGeometry(.06, 8, 6), 4, at(X, y0 - d + .72 * s, 0)); charm(p, at(X, y0 - d, 0, 0, rnd(X * 7) * .5 - .25, (rnd(X * 3) - .5) * .2, s), k); }
    piles.push(p); charmsLine.push(mesh(p.done(pal), felt)); line.add(charmsLine[c]);
  }

  /* the house that grows under the cloth */
  const house = new Group(); scene.add(house);
  const pH = new Pile(), glow = new Pile(), GX = 6.35;
  {
    const wall = new Shape(); wall.moveTo(-3.2, 0); wall.lineTo(3.2, 0); wall.lineTo(3.2, 3.55); wall.lineTo(.3, 6.72); wall.lineTo(-.3, 6.72); wall.lineTo(-3.2, 3.55); wall.closePath();
    const g = new ExtrudeGeometry(wall, { depth: GX * 2, bevelEnabled: false }); g.translate(0, 0, -GX); pH.add(g, 1, at(0, 0, 0, 0, Math.PI / 2, 0));
    pH.add(rbox(GX * 2 + .3, .5, 6.7, .1, 2), [4, .9], at(0, .25, 0));
    // clapboards on the gable
    for (let y = .75; y < 6.3; y += .42) { const hw = y < 3.5 ? 3.2 : 3.2 - (y - 3.5) * .915; pH.add(rbox(.09, .4, hw * 2 - .06, .03, 1), [1, y % .84 < .42 ? 1 : .95], at(GX + .03, y, 0, 0, 0, .05)); }
    for (const s of [-1, 1]) for (let y = .75; y < 3.4; y += .42) pH.add(rbox(GX * 2, .4, .09, .03, 1), [1, .97], at(0, y, 3.23 * s, -.05 * s));
    const win = (X: number, y: number, z: number, ww: number, hh: number, side: boolean) => { const m = at(X, y, z, 0, side ? 0 : Math.PI / 2, 0), q = (g2: BufferGeometry, k: number | [number, number], n: Matrix4, p = pH) => p.add(g2, k, m.clone().multiply(n)); q(rbox(ww + .3, hh + .3, .14, .04, 2), 2, at(0, 0, .02)); q(rbox(ww, hh, .1, .02, 1), 3, at(0, 0, .07), glow); q(rbox(.07, hh, .08, .02, 1), 1, at(0, 0, .13)); q(rbox(ww, .07, .08, .02, 1), 1, at(0, 0, .13)); q(rbox(ww + .5, .12, .34, .04, 2), 1, at(0, -hh / 2 - .18, .12));
      for (const s of [-1, 1]) q(rbox(ww * .32, hh * .96, .05, .02, 1), 1, at(s * ww * .36, .02, .12, 0, 0, s * .05)); };
    win(GX + .07, 2.25, 2.0, 1.15, 1.35, false); win(GX + .07, 2.25, -2.0, 1.15, 1.35, false); win(GX + .07, 4.75, 0, 1.0, 1.05, false);
    for (const X of [-4, 0, 4]) win(X, 1.5, 3.3, 1.5, 1.1, true);
    // door with a rounded head, step and knob
    const d = new Shape(); d.moveTo(-.62, 0); d.lineTo(.62, 0); d.lineTo(.62, 1.9); d.absarc(0, 1.9, .62, 0, Math.PI, false); d.closePath();
    const dg = new ExtrudeGeometry(d, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .04, bevelSegments: 2, curveSegments: 12 }), f = new ExtrudeGeometry(d, { depth: .06, bevelEnabled: true, bevelSize: .16, bevelThickness: .05, bevelSegments: 2, curveSegments: 12 });
    pH.add(f, 3, at(GX + .06, .5, 0, 0, Math.PI / 2, 0)); pH.add(dg, 0, at(GX + .14, .5, 0, 0, Math.PI / 2, 0)); pH.add(new SphereGeometry(.09, 10, 8), 3, at(GX + .36, 1.55, -.38));
    pH.add(rbox(.2, .5, .7, .04, 2), 1, at(GX + .22, 2.35, 0)); pH.add(rbox(.8, .26, 2.0, .08, 2), 2, at(GX + .5, .13, 0)); pH.add(rbox(.5, .5, 1.8, .08, 2), 2, at(GX + .3, .25, 0));
    // chimney stands behind the far gable, taller than the ridge
    pH.add(rbox(1.0, 8.5, 1.3, .1, 2), 2, at(-GX - .75, 4.25, -1.1)); pH.add(rbox(1.3, .35, 1.6, .1, 2), 1, at(-GX - .75, 8.55, -1.1)); pH.add(new CylinderGeometry(.26, .32, .7, 12), 0, at(-GX - .75, 9.05, -1.1));
  }
  const glowMat = new MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: '#ffb347', emissiveIntensity: .75 });
  house.add(mesh(pH.done(pal), wood), mesh(glow.done(pal), glowMat, 0, 0, 0, false)); piles.push(pH, glow);
  for (let c = 0; c < 3; c++) {
    const p = new Pile();
    const stand = (k: string, X: number, z: number, s: number, ry: number, base = 1) => { const y = (.62 + base) * s; if (base) p.add(new CylinderGeometry(.05 * s, .06 * s, (base + .2) * s, 8), 4, at(X, (base + .2) * s / 2, z)); p.add(new CylinderGeometry(.34 * s, .4 * s, .1, 14), [1, .9], at(X, .05, z)); charm(p, at(X, y, z, 0, ry, 0, s), k); };
    if (c === 0) {
      stand('heart', 2.0, 5.3, 1.15, .5, .6);
      for (const g of [-1, 1]) { for (let i = 0; i < 6; i++) { const z = g * (1.15 + i * .5); p.add(rbox(.13, 1.05, .34, .05, 2), i % 2 ? 1 : [2, 1.0], at(8.7, .58, z)); p.add(new CylinderGeometry(.02, .24, .24, 4, 1), i % 2 ? 1 : 2, at(8.7, 1.2, z, 0, 0, 0, [.4, 1, 1])); } p.add(rbox(.09, .13, 3.0, .03, 1), 1, at(8.6, .76, g * 2.4)); p.add(rbox(.09, .13, 3.0, .03, 1), 1, at(8.6, .36, g * 2.4)); }
      for (let i = 0; i < 4; i++) p.add(new CylinderGeometry(.42, .46, .08, 14), [1, .93], at(7.6 + i * .72, .04, (i % 2 - .5) * .3, 0, i, 0, [1, 1, 1.25]));
      charm(p, at(GX + .5, 7.95, 0, 0, .75, 0, .95), 'heart'); p.add(new CylinderGeometry(.05, .05, 1.2, 8), 4, at(GX + .5, 7.2, 0));
    } else if (c === 1) {
      const sky: [number, number, number, number, string][] = [[2.2, 10.6, 0, 1.9, 'moon'], [-2.1, 9.6, .5, .85, 'star'], [5.6, 9.5, 0, 1.0, 'star'], [-5, 10.8, 0, .65, 'star'], [7.9, 11.1, 0, .6, 'star']];
      for (const [X, y, z, s, k] of sky) { charm(p, at(X, y, z, 0, .55, .08, s), k); p.add(new CylinderGeometry(.022, .022, 14, 4), 1, at(X, y + 7 + .55 * s, z)); }
      p.add(new CylinderGeometry(.07, .09, 2.4, 10), 4, at(8.4, 1.2, 4.2)); p.add(new CylinderGeometry(.35, .28, .1, 8), 4, at(8.4, 2.4, 4.2)); p.add(new CylinderGeometry(.24, .2, .55, 8), [3, 1.3], at(8.4, 2.74, 4.2)); p.add(new CylinderGeometry(.05, .4, .3, 8), 4, at(8.4, 3.16, 4.2));
    } else {
      stand('tree', 8.4, -4.6, 2.6, .7, 0); stand('tree', -9, 3.4, 2.1, .7, 0); charm(p, at(7.2, 1.02, 5.7, 0, .28, 0, 1.75), 'bus');
      for (let i = 0; i < 9; i++) { p.add(rbox(1.25, .1, .7, .04, 1), i % 2 ? 1 : 2, at(GX + .62, 3.42, -2.8 + i * .7, 0, 0, -.5)); p.add(new CylinderGeometry(.35, .35, .1, 12, 1, false, 0, Math.PI), i % 2 ? 1 : 2, at(GX + 1.16, 3.12, -2.8 + i * .7, 0, 0, -Math.PI / 2)); }
    }
    piles.push(p); houseSet.push(mesh(p.done(pal), felt)); house.add(houseSet[c]);
  }

  /* needle and thread */
  const steel = new MeshStandardMaterial({ color: '#f1efe9', metalness: 1, roughness: .22, envMap: ctx.env, envMapIntensity: .95 }), needle = new Group();
  needle.add(mesh(new LatheGeometry([[0, 0], [.012, .1], [.026, .35], [.034, .8], [.034, 1.05], [.03, 1.1]].map(a => new Vector2(a[0], a[1])), 10), steel));
  { const e = mesh(new TorusGeometry(.05, .019, 8, 18), steel); e.scale.set(.75, 2.3, 1); e.position.y = 1.22; needle.add(e); }
  scene.add(needle);
  const uB = [0, 1, 2, 3].map(() => ({ value: new Vector3() })), uTw = { value: 1 };
  const strand = new CylinderGeometry(1, 1, 1, 6, 40, true), strandMat = new MeshStandardMaterial({ roughness: .7 });
  strandMat.onBeforeCompile = s => { Object.assign(s.uniforms, { b0: uB[0], b1: uB[1], b2: uB[2], b3: uB[3], uTw });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 b0,b1,b2,b3; uniform float uTw; vec3 bz(float t){ float k=1.-t; return k*k*k*b0+3.*k*k*t*b1+3.*k*t*t*b2+t*t*t*b3; }')
      .replace('#include <beginnormal_vertex>', 'float t_=uv.y; vec3 p_=bz(t_), d_=normalize(bz(t_+.01)-bz(t_-.01)), s_=normalize(cross(d_,vec3(.1,1.,.2))), n_=cross(s_,d_); vec3 objectNormal=s_*normal.x+n_*normal.z;')
      .replace('#include <begin_vertex>', 'vec3 transformed=p_+objectNormal*.021*uTw;'); };
  const thread = new Mesh(strand, strandMat); thread.frustumCulled = false; scene.add(thread);

  /* buttons, for visitors who keep going after the last gap */
  const bg0 = new LatheGeometry([[0, 0], [.13, 0], [.15, .025], [.15, .055], [.12, .07], [.1, .05], [0, .045]].map(a => new Vector2(a[0], a[1])), low ? 9 : 12), buttons = new InstancedMesh(bg0, new MeshStandardMaterial({ roughness: .3 }), GAPS.length); buttons.frustumCulled = false; buttons.castShadow = false; buttons.receiveShadow = true; scene.add(buttons);

  const floor = mesh(new PlaneGeometry(220, 220), new ShadowMaterial({ opacity: .26 }), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2; scene.add(floor);

  /* camera: nine keys, one every half chapter */
  const EYE = [[-2.2, 4.2, 20.6], [-6.2, 5.2, 16.0], [-7.7, 3.35, 9.9], [-1.6, 10.6, 10.6], [2.8, 13.2, 7.0], [.6, 11.6, 11.6], [-.6, 5.6, 11.8], [8.6, 8.6, 20.4], [17.4, 6.9, 21.8]];
  const AIM = [[0, 4.25, 0], [-1.3, 2.7, 0], [-3.9, .55, -1.4], [-.2, 0, -.3], [2.8, 0, 2.55], [.6, 1.4, -2.0], [-.3, 3.7, -8.6], [.3, 2.8, -2], [-.1, 4.4, 0]];
  const right = new Vector3(), m4 = new Matrix4();
  const secTo = HUNG.map(([X, a, , w1, n]) => ({ pos: new Vector3(X, lineY(X) - .1 - w1 * n / 2, LINE3 + .05), q: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, -1, 0))).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a)), s: w1 }));
  const secAt = [[-4.5, 4.5], [-6, 1], [-2.5, -1.5]], order = GAPS.map((_, i) => i);
  let acts = 0; const ray = new Raycaster(), ndc = new Vector2(), qa = new Quaternion(), qb = new Quaternion(), sc = new Vector3(), Y = new Vector3(0, 1, 0), nrm = new Vector3(), tan = new Vector3();

  const colours = () => {
    bg.set(pal.bg); const L = [...pal.c].sort((a, b) => lum(b) - lum(a));
    sheet.redraw(); (u.uThread.value as Color).set(L[0]).lerp(new Color('#fff'), .3); (u.uMine.value as Color).set(L[2]).lerp(new Color('#fff6d8'), .12); (u.uDark.value as Color).set(L[3]).lerp(new Color(L[4]), .25); (u.uWad.value as Color).set('#a98765').lerp(new Color(pal.bg), .12); (u.uMark.value as Color).set('#fffaf0'); (u.uBack.value as Color).set(L[1]);
    bindMat.color.set(L[4]); strandMat.color.set(L[2]); (buttons.material as MeshStandardMaterial).color.set(pal.pop);
    for (const p of piles) p.repaint(pal); hemi.groundColor.set(pal.bg).lerp(new Color('#d8a890'), .4);
  };
  const lum = (s: string) => { const k = new Color(s); return .3 * k.r + .59 * k.g + .11 * k.b; };
  const props = () => { charmsLine.forEach((m, i) => m.visible = i === cause); houseSet.forEach((m, i) => m.visible = i === cause); };
  colours(); props();

  /** world point on the sewing line of a patch, k = 0..1 round it; h above the cloth */
  const along = (o: Vector3, cx: number, cs: number, k: number, h: number) => {
    const r = clamp(k, 0, .9999) * 4, e = Math.floor(r), f = (r - e - .5) * 2 * INSET, lx = e === 0 ? f : e === 1 ? INSET : e === 2 ? -f : -INSET, ls = e === 0 ? -INSET : e === 1 ? f : e === 2 ? INSET : -f;
    cloth(o, cx + lx, cs + ls, pose); o.y += h; tan.set(e === 0 ? 1 : e === 2 ? -1 : 0, 0, e === 1 ? -1 : e === 3 ? 1 : 0); return o;
  };
  const centre = (g: number, o: Vector2) => o.set(GAPS[g][0] - HALF + .5, GAPS[g][1] - HALF + .5), cc = new Vector2();

  /* tracks over the five chapters */
  const K1 = [0, 1.2, .2, .34, 0];
  const K2 = [-13, -13, -9, -9, -4];
  const K3 = [15, 7.5, 13, 14, 15];
  const K4 = [6.5, -1.5, 5, 7, 14];
  const K5 = [2.5, 2.9, 2.6, 2.6, 2.6];

  return {
    scene, camera, fov: 35,
    paint(p) { pal = p; colours(); },
    cause(i) { cause = i; sheet.redraw(); bump.redraw(); props(); },
    alive: s => !ctx.reduced || (s.p > 1.4 && s.p < 2.6 && s.since < 5),
    touch(X, Yy, drag) {
      if (drag) return false; ray.setFromCamera(ndc.set(X, Yy), camera);
      const d = ray.ray.direction, o = ray.ray.origin; if (d.y > -.05) return false; const k = (o.y - .3) / -d.y, qx = o.x + d.x * k, qs = -(o.z + d.z * k);
      if (Math.abs(qx) > HALF + .3 || Math.abs(qs) > HALF + .3) return false;
      let best = -1, far = 1e9; for (let i = acts; i < order.length; i++) { centre(order[i], cc); const e = Math.hypot(cc.x - qx, cc.y - qs); if (e < far) { far = e; best = i; } }
      if (best > acts) { const a = order[best]; order.splice(best, 1); order.splice(acts, 0, a); }
      return true;
    },
    frame(s: State) {
      const p = clamp(s.p, 0, 4), n = Math.max(0, Math.floor(s.acts)), since = s.since; acts = Math.min(n, GAPS.length);
      ctx.renderer.setClearColor(bg, 1);
      const vw = camera.view, tall = !!vw && vw.height > vw.width * .95;
      /* pose */
      const down = smooth(span(p, .06, .62)), wrap = smooth(span(p, 3.3, 3.92));
      pose.t = s.t; pose.tilt = (1 - down) * Math.PI / 2 + .02 * Math.sin(s.t * .6) * (1 - down); pose.fold = 1 - smooth(span(p, .05, .5)); pose.wind = .55 * (1 - down) + .5 * Math.sin(down * Math.PI);
      pose.hill = track(p, K1) * down; pose.skirt = wrap; pose.a1 = .83 * wrap; pose.a2 = 1.47 * wrap;
      const aside = smooth(span(p, 2.05, 2.85)) * (1 - smooth(span(p, 3.08, 3.36))); pose.x = 3.5 * aside; pose.y = lerp(4.62, .22 + pose.hill * 1.05, down) + wrap * (RIDGE - .22); pose.z = tall ? -9.2 * aside : 0;
      u.cHill.value = pose.hill; u.cFold.value = pose.fold; u.cWind.value = pose.wind; u.cSkirt.value = pose.skirt; u.cTilt.value = pose.tilt; u.cT.value = s.t; (u.cA.value as Vector2).set(pose.a1, pose.a2); (u.cAt.value as Vector3).set(pose.x, pose.y, pose.z);
      const rip = u.cRip.value as Vector4, last = n ? order[(n - 1) % GAPS.length] : 0, live = n > 0 && since < 3 && p > 1.4 && p < 2.6, land = n > GAPS.length ? .1 : .55;
      if (live && since > land) { centre(last, cc); const q = since - land; rip.set(cc.x, cc.y, q * 6.5, .3 * Math.exp(-q * 1.9)); } else rip.set(0, 0, 0, 0);

      /* patches */
      for (let k = 0; k < count; k++) {
        const c = cells[k], o = k * 4; let e = 1, st = 1, puff = 1, size = 1;
        if (c.from > -5) { const f = span(p, c.from, c.from + .24); e = smooth(outCubic(f)); size = f <= 0 ? 0 : lerp(.5, 1, clamp(f * 5)); puff = .45 + .55 * outBack(span(p, c.from + .2, c.from + .3)); st = c.sew >= 0 ? span(p, SEWN[c.sew][2], SEWN[c.sew][3]) : span(p, c.from + .22, c.from + .36); }
        if (c.wad) { st = c.block && c.gap < 0 ? 1 : smooth(span(p, 1.15, 1.7)); puff = lerp(.9, .22, st); if (c.block && c.gap < 0) size = p > 2.2 && p < 3.9 ? 1 : 0; }
        else if (c.gap >= 0) {
          const at2 = order.indexOf(c.gap);
          if (at2 < acts) { if (at2 === n - 1 && live) { const f = span(since, 0, .58); e = f * f * (2.2 - 1.2 * f); size *= clamp(since * 9); puff = .35 + .65 * outBack(span(since, .5, .95), 2.6); st = span(since, .8, 2.1); } }
          else if (at2 === GAPS.length - 1) size = 0; // one place is always kept open
          else { const f = span(p, 2.2 + at2 * .025, 2.5 + at2 * .025); e = smooth(f); size *= clamp(f * 6); puff = .4 + .6 * outBack(span(f, .85, 1)); st = span(p, 2.5 + at2 * .025, 2.62 + at2 * .025); }
          if (n > GAPS.length && c.gap === last && live) puff = 1 + .5 * Math.sin(clamp(since / .5) * Math.PI);
        }
        aK[o] = e; aK[o + 1] = st; aK[o + 2] = puff; aK[o + 3] = size;
      }
      kAttr.needsUpdate = true;
      /* binding */
      const core = p < .3; uEdge.value.set(0, core ? -.5 : 0, core ? 4 : 7, core ? 3.5 : 7); uEdgeR.value = core ? 1 - smooth(span(p, .08, .16)) : smooth(span(p, .98, 1.3)); bind.visible = uEdgeR.value > 0;

      /* lifted blocks */
      const lift = u.uLift.value as number[], sec = u.uSec.value as Matrix4[];
      for (let b = 0; b < 3; b++) {
        const f = smooth(span(p, 2.36 + b * .07, 2.86 + b * .05)) * (1 - smooth(span(p, 3.12 + b * .04, 3.5 + b * .04))); lift[b] = f > 0 ? clamp(f * 5) : 0;
        if (f <= 0) continue; const T = secTo[b]; cloth(v, secAt[b][0], secAt[b][1], pose); cloth(w, secAt[b][0] + .05, secAt[b][1], pose); cloth(x, secAt[b][0], secAt[b][1] + .05, pose);
        w.sub(v).normalize(); x.sub(v).normalize(); nrm.crossVectors(w, x).normalize(); x.crossVectors(w, nrm); m4.makeBasis(w, nrm, x); qa.setFromRotationMatrix(m4); qb.copy(qa).slerp(T.q, f);
        v.lerp(T.pos, f); v.y += Math.sin(f * Math.PI) * 1.6; sec[b].compose(v, qb, sc.setScalar(lerp(1, T.s, f)));
      }

      /* line leaves upward, house arrives from below */
      const third = p > 1.7, away = third ? 1 - smooth(span(p, 2.3, 2.75)) + smooth(span(p, 3.2, 3.6)) : smooth(span(p, .1, .5)); line.position.set(0, away * 17, third ? LINE3 : 0); line.visible = away < .93; pegs.visible = !third; pegs3.visible = third && p > 2.8 && p < 3.2; charmsLine.forEach((m, i) => m.visible = !third && i === cause);
      house.visible = wrap > .01; if (house.visible) house.scale.set(lerp(.86, 1, wrap), Math.max(.01, (pose.y - .2) / (RIDGE - .2)), 1);
      { const g = outBack(span(p, 3.62, 3.95), 1.6); houseSet[cause].visible = g > .01; houseSet[cause].scale.setScalar(Math.max(.01, g)); }

      /* needle */
      let show = 0, k = 0, gx = 0, gs = 0, hop = 0, hx = 0, hs = 0, mine = false;
      if (p > .3 && p < 1.5) {
        let i = 0; while (i < SEWN.length - 1 && p > SEWN[i + 1][2]) i++; const S0 = SEWN[i], S1 = SEWN[Math.min(SEWN.length - 1, i + 1)];
        gx = S0[0] - HALF + .5; gs = S0[1] - HALF + .5; k = span(p, S0[2], S0[3]); show = smooth(span(p, .32, .4)) * (1 - smooth(span(p, 1.16, 1.4)));
        if (p > S0[3] && S1 !== S0) { hop = smooth(span(p, S0[3], S1[2])); hx = S1[0] - HALF + .5; hs = S1[1] - HALF + .5; }
      } else if (p >= 1.5 && p < 2.6) {
        const g = live && n <= GAPS.length ? last : order[Math.min(acts, GAPS.length - 1)]; centre(g, cc); gx = cc.x; gs = cc.y; mine = true; const on = live && n <= GAPS.length;
        k = on ? span(since, .8, 2.1) : 0; show = smooth(span(p, 1.65, 1.92)) * (1 - smooth(span(p, 2.15, 2.4)));
        if (on && since > 2.15 && acts < GAPS.length) { hop = smooth(span(since, 2.15, 2.95)); centre(order[acts], cc); hx = cc.x; hs = cc.y; } else if (on && since < .8) show *= smooth(span(since, .35, .8));
        if (acts >= GAPS.length && !on) show = 0;
      }
      needle.visible = thread.visible = show > .01;
      if (needle.visible) {
        const bob = Math.abs(Math.sin(k * 36 * Math.PI)), busy = k > 0 && k < 1 && hop === 0;
        along(v, gx, gs, k, .1 + (busy ? .16 * bob : .1)); if (hop > 0) { x.copy(v); along(v, hx, hs, 0, .2); v.lerp(x, 1 - hop); v.y += Math.sin(hop * Math.PI) * 1.1; }
        v.y += (1 - show) * 5 + (busy ? 0 : .05 * Math.sin(s.t * 1.6));
        // point leads along the seam, eye trails up and back
        w.copy(tan).multiplyScalar(-1).addScaledVector(Y, (mine ? .95 : .62) + (busy ? .3 * bob : .15)).normalize(); needle.position.copy(v); needle.quaternion.setFromUnitVectors(Y, w); const z = mine ? 1.7 : 1; needle.scale.setScalar(z * lerp(.6, 1, show));
        uB[0].value.copy(v).addScaledVector(w, 1.24 * z); along(x, gx, gs, Math.max(0, k - .012), .1); if (k <= 0) { x.copy(uB[0].value).addScaledVector(tan, -1.5); x.y = .35; }
        uB[3].value.copy(x); uB[1].value.copy(uB[0].value).addScaledVector(tan, -1.0); uB[1].value.y += .5; uB[2].value.lerpVectors(uB[1].value, x, .55).addScaledVector(tan, -.5); uB[2].value.y = Math.max(.3, x.y + .25); uB[2].value.x += .3; uTw.value = show * z;
      }
      /* buttons */
      const extra = Math.min(GAPS.length, n - GAPS.length); buttons.visible = extra > 0 && p > 1 && (!low || p < 3.4); buttons.count = Math.max(0, extra);
      if (buttons.visible) { for (let i = 0; i < extra; i++) { centre(order[i], cc); cloth(v, cc.x, cc.y, pose); cloth(w, cc.x + .05, cc.y, pose); cloth(x, cc.x, cc.y + .05, pose); w.sub(v).normalize(); x.sub(v).normalize(); nrm.crossVectors(w, x).normalize(); const nw = i === n - GAPS.length - 1 && since < 1 ? outBack(clamp(since / .45), 2) : 1; v.addScaledVector(nrm, .165 + (1 - nw) * 2); needleQ.setFromUnitVectors(Y, nrm); m4.compose(v, needleQ, sc.setScalar(Math.max(.01, nw))); buttons.setMatrixAt(i, m4); } buttons.instanceMatrix.needsUpdate = true; }

      /* light: lower and raking across the hills, higher over the open quilt */
      sun.position.set(track(p, K2), track(p, K3), track(p, K4)); sun.target.position.set(0, 2, 0); sun.target.updateMatrixWorld();
      sun.intensity = track(p, K5);
      /* camera */
      const wide = clamp((camera.aspect - 1.25) / .8) * smooth(span(p, 3.2, 4)) * (cause === 1 ? .4 : .85); flow(EYE, p * 2, v); flow(AIM, p * 2, w);
      x.subVectors(v, w).multiplyScalar(1 - .32 * wide); w.y -= wide * 1.5; v.copy(w).add(x); right.set(x.z, 0, -x.x).normalize(); const par = x.length() * .022; v.addScaledVector(right, s.px * par); v.y += s.py * par * .7;
      camera.position.copy(v); camera.lookAt(w); camera.updateMatrixWorld();
    },
    dispose() { deep.dispose(); bindDeep.dispose(); sheet.dispose(); bump.dispose(); sweep(scene); },
  };
}
const needleQ = new Quaternion();
