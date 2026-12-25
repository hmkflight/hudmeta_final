/**
 * The Strings. One set of strings travels through five places: an instrument seen close, a hall-sized twisted array,
 * a harp to play, three instruments by size, and the whole instrument. Each string is a ribbon that turns to the lens,
 * lit as a round wire, never thinner than a pixel and a half; a second soft ribbon shows the blur while it sounds.
 */
import { CatmullRomCurve3, BufferAttribute, Color, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene, ShadowMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3, Euler, type WebGLProgramParametersWithUniforms } from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, lerp, lights, mesh, rbox, rnd, smooth, span, sweep, track } from '../core/kit';
import { Pile, at, carry, flow } from './quilt-parts';
import { FIELDS, brass, cello, isDark, lacquer, shell, stage, woods, type Body } from './strings-bodies';
import { sound } from './strings-sound';

const HALL = 34, HARP = 64, TRIO = 92, END = 128, PLAY = 18, RING = 7.2, TALL = 15, TWIST = 2.2;

/* where the harp's strings meet its sound box (low) and its neck (high) */
const harpX = (k: number) => -3.9 + k / (PLAY - 1) * 8.3, harpLow = (x: number) => 1.75 + (x + 4.9) * .47, harpHigh = (x: number) => { const u = (x + 5.2) / 10.4; return 12.3 - 1.0 * Math.sin(u * Math.PI * 1.05) - 3.5 * smooth(clamp((u - .12) / .95)) + .5 * Math.sin(u * 6.6 + 2.6); };

const WIRE = /* glsl */`
attribute vec3 aA,aB,aC,aCol; attribute vec4 aV; attribute vec4 aR; // aV: swing of modes 1 2 3, clock | aR: radius, blur strength
uniform float uH; varying float vU; varying vec3 vCol,vSide; varying float vS,vEnv,vHalf;
vec3 modes(float t){ return aV.xyz*vec3(sin(t*3.14159265),sin(t*6.2831853),sin(t*9.424778)); }
void wire(float side,float t,float soft,out vec4 V,out float hw){
  vec3 P=mix(aA,aB,t)+aC*(4.*t*(1.-t)), T=aB-aA+aC*(4.*(1.-2.*t)); V=viewMatrix*vec4(P,1.); vec3 Tv=mat3(viewMatrix)*T;
  bool persp=projectionMatrix[2][3]<-.5; vec3 eye=persp?normalize(-V.xyz):vec3(0.,0.,1.); vec3 d=normalize(cross(Tv,eye)+vec3(1e-6,0.,0.));
  float px=persp?2.*-V.z/(projectionMatrix[1][1]*uH):0.; vec3 m=modes(t); float env=abs(m.x)+abs(m.y)+abs(m.z), now=dot(m,vec3(cos(aV.w),cos(aV.w*2.),cos(aV.w*3.)));
  float r=aR.x<.0015?0.:max(aR.x,.78*px); vSide=d; vEnv=env; vHalf=r;
  hw=soft>.5?(env>.004?env+r:0.):r; V.xyz+=d*(side*hw+(soft>.5?0.:now)); if(soft>.5) V.xyz*=1.006; vU=side; vS=t; vCol=aCol;
}`;

export function make(ctx: Ctx): World {
  const low = ctx.low, env = ctx.env, scene = new Scene(), camera = new PerspectiveCamera(35, 1, .2, 260), bg = new Color(ctx.palette.bg); scene.background = null;
  let pal = ctx.palette, cause = ctx.cause; const N = low ? 96 : 144;
  const { sun, hemi } = lights(scene, env, low, 11, '#ffffff', '#c9a08a', 2.7); sun.shadow.normalBias = .04; hemi.intensity = .62; scene.environmentIntensity = .34;

  /* ---- strings ---- */
  const seg = low ? 14 : 36, quad = (() => { const g = new InstancedBufferGeometry(), p: number[] = [], ix: number[] = []; for (let i = 0; i <= seg; i++) p.push(-1, i / seg, 0, 1, i / seg, 0); for (let i = 0; i < seg; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); g.instanceCount = N; return g; })();
  const fA = new Float32Array(N * 3), fB = new Float32Array(N * 3), fC = new Float32Array(N * 3), fV = new Float32Array(N * 4), fR = new Float32Array(N * 4), fCol = new Float32Array(N * 3);
  const attrs = { aA: new InstancedBufferAttribute(fA, 3), aB: new InstancedBufferAttribute(fB, 3), aC: new InstancedBufferAttribute(fC, 3), aV: new InstancedBufferAttribute(fV, 4), aR: new InstancedBufferAttribute(fR, 4), aCol: new InstancedBufferAttribute(fCol, 3) }, list = Object.values(attrs);
  for (const [k, a] of Object.entries(attrs)) quad.setAttribute(k, a);
  const uH = { value: 720 }, uAir = { value: new Color() }, uHaze = { value: 1 };
  const wireMat = new MeshStandardMaterial({ roughness: .3, metalness: .35, side: DoubleSide, envMap: env, envMapIntensity: .9 });
  wireMat.onBeforeCompile = s => { s.uniforms.uH = uH; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WIRE)
      .replace('#include <beginnormal_vertex>', 'vec4 V_; float hw_; wire(position.x,position.y,0.,V_,hw_); vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', 'vec3 transformed=(inverse(viewMatrix)*V_).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vU; varying vec3 vCol,vSide; varying float vS,vEnv,vHalf;').replace('#include <map_fragment>', 'diffuseColor.rgb=vCol*(1.+min(vEnv*1.6,.5));')
      .replace('#include <normal_fragment_maps>', 'float r_=vU*smoothstep(1.5,.45,fwidth(vU)); normal=normalize(vSide*r_+normalize(vViewPosition)*sqrt(max(.02,1.-r_*r_)));'); };
  const wireDeep = new MeshDepthMaterial({ side: DoubleSide }); wireDeep.onBeforeCompile = s => { s.uniforms.uH = uH; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WIRE).replace('#include <begin_vertex>', 'vec4 V_; float hw_; wire(position.x,position.y,0.,V_,hw_); vec3 transformed=(inverse(viewMatrix)*V_).xyz;'); };
  const wires = new Mesh(quad, wireMat); wires.frustumCulled = false; wires.castShadow = true; wires.receiveShadow = false; wires.customDepthMaterial = wireDeep; scene.add(wires);
  // the blur of a sounding string: bright at the turning points, with the ghost of each pass
  const airMat = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide, toneMapped: true });
  airMat.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => { s.uniforms.uH = uH; s.uniforms.uAir = uAir; s.uniforms.uHaze = uHaze; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WIRE).replace('#include <begin_vertex>', 'vec4 V_; float hw_; wire(position.x,position.y,1.,V_,hw_); vec3 transformed=(inverse(viewMatrix)*V_).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAir; uniform float uHaze; varying float vU; varying vec3 vCol,vSide; varying float vS,vEnv,vHalf;').replace('#include <map_fragment>', /* glsl */`
      float u=abs(vU), w=fwidth(vU), body=.05+.075/sqrt(max(.05,1.05-u*u)); float g=0.; for(int k=0;k<6;k++){ float c=cos((float(k)+.5)*.5236); g=max(g,1.-smoothstep(w*.5,w*1.5+.004,abs(vU-c))); }
      diffuseColor.rgb=mix(vCol,uAir,.45+.3*g); diffuseColor.a=uHaze*clamp(body+.34*g,0.,.7)*smoothstep(1.,1.-w*1.5,u)*smoothstep(0.,.03,vEnv);`); };
  const air = new Mesh(quad, airMat); air.frustumCulled = false; air.renderOrder = 2; scene.add(air);

  /* ---- instruments ---- */
  const time = { value: 0 }, makers = [(l: boolean, _m: boolean) => cello(env, l, pal), (l: boolean, m: boolean) => stage(env, l, pal, m), (l: boolean, m: boolean) => shell(env, l, pal, time, m)];
  const bodies: (Body | null)[] = [null, null, null], minis: (Body | null)[] = [null, null, null], shown: InstancedMesh[][] = [[], [], []], small: InstancedMesh[][] = [[], [], []];
  // five standing places: first, small, medium, large, last
  const seat = [new Matrix4(), new Matrix4(), new Matrix4(), new Matrix4(), new Matrix4()], q = new Quaternion(), e = new Euler(), v = new Vector3(), w = new Vector3(), x = new Vector3(), sc = new Vector3();
  const place = (m: Matrix4, X: number, Y: number, Z: number, s: number, rx = 0, ry = 0, rz = 0) => m.compose(v.set(X, Y, Z), q.setFromEuler(e.set(rx, ry, rz)), sc.setScalar(s));
  const tables = Array.from({ length: 5 }, () => new Float32Array(N * FIELDS)), tmp = new Float32Array(FIELDS);
  const moveIn = (m: Matrix4, o: Float32Array, k: number, s: number) => { v.set(tmp[0], tmp[1], tmp[2]).applyMatrix4(m).toArray(o, k); v.set(tmp[3], tmp[4], tmp[5]).applyMatrix4(m).toArray(o, k + 3); v.set(tmp[6], tmp[7], tmp[8]).transformDirection(m).multiplyScalar(Math.hypot(tmp[6], tmp[7], tmp[8]) * s).toArray(o, k + 6); o[k + 9] = tmp[9]; };
  function setCause(i: number) {
    cause = i; if (!bodies[i]) {
      // the three small copies use a simpler build, so three of them cost less than one close-up
      const stand = (b: Body, n: number, mini: boolean) => b.parts.map((a, z) => { const m = new InstancedMesh(a.geo, a.mat, n); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = z === 0 || (!mini && z === 1) || (i === 0 && z === 1 && !low); scene.add(m); return m; });
      shown[i] = stand(bodies[i] = makers[i](low, false), 2, false); small[i] = stand(minis[i] = makers[i](true, true), 3, true);
    }
    bodies[i]!.paint(pal); minis[i]!.paint(pal); for (const L of [shown, small]) L.forEach((l, k) => l.forEach(m => m.visible = k === i));
    const B = bodies[i]!, S = [[.36, .56, .84], [.25, .38, .58], [.25, .39, .6]][i], X = [[-4.9, -1.9, 2.9], [-5.6, -2.3, 3.4], [-5.3, -1.9, 3.8]][i], Z = [[1.4, .5, 0], [3.4, 1.0, -2.6], [3.6, 1.0, -2.8]][i];
    i === 0 ? place(seat[0], 0, 0, 0, 1, -.05, -.32, .17) : i === 1 ? place(seat[0], 0, 0, 0, 1, 0, 0, 0) : place(seat[0], 0, 0, 0, 1, 0, .25, 0);
    for (let k = 0; k < 3; k++) place(seat[1 + k], TRIO + X[k], 0, Z[k], S[k], 0, [[.3, .12, -.18], [.18, .06, -.1], [.28, .1, -.12]][i][k], i === 0 ? [.05, -.03, -.05][k] : 0);
    place(seat[4], END, 0, i ? 0 : 1.2, i === 0 ? .93 : 1, 0, i === 2 ? -.12 : 0, 0);
    for (let s = 0; s < N; s++) {
      B.layout(s, N, tmp, 0); moveIn(seat[0], tables[0], s * FIELDS, 1);
      // trio: every third string goes to the same instrument
      const g = s % 3, per = Math.floor(N / 3); B.layout(Math.floor(s / 3), per, tmp, 0); tmp[9] *= i === 0 ? 1 : S[g] * 1.5; moveIn(seat[1 + g], tables[3], s * FIELDS, S[g]);
      if (i === 0) {
        if (s < 4) { B.layout(s, N, tmp, 0); moveIn(seat[4], tables[4], s * FIELDS, .93); }
        else { const u = (s - 4) / (N - 5), odd = s % 2 ? 1 : -1, a0 = Math.PI * u, a1 = clamp(a0 + odd * .62, 0, Math.PI), R = 14.0, r = 4.6; tables[4].set([END - Math.cos(a1) * r, .62 + Math.sin(a1) * r * .9, -1.5 + odd * .12, END - Math.cos(a0) * R, .62 + Math.sin(a0) * R, -1.5 + odd * .16, 0, 0, 0, .03], s * FIELDS); }
      } else { B.layout(s, N, tmp, 0); moveIn(seat[4], tables[4], s * FIELDS, 1); }
      // harp
      const k = Math.floor(s * PLAY / N), lead = Math.floor((s - 1) * PLAY / N) !== k || s === 0, X2 = harpX(k); tables[2].set([HARP + X2, harpLow(X2) + .1, 0, HARP + X2, harpHigh(X2) - .12, 0, 0, 0, 0, lead ? .062 - k * .0017 : 0], s * FIELDS);
    }
    arch.visible = false; tint();
  }
  const main = new Color(), warm = new Color(), third = new Color(), hue = new Color();
  function tint() {
    const dark = isDark(pal), W = woods(pal); if (dark) { main.set(W.pale); warm.set(pal.c[0]).lerp(new Color(W.L[1]), .3); third.set(pal.c[2]).lerp(new Color('#fff'), .1); } else { main.set(W.L[5]); warm.set(pal.c[2]); third.set(pal.c[0]); }
    uAir.value.set(dark ? '#fff6e4' : pal.c[2]).lerp(warm, .25);
    for (let s = 0; s < N; s++) { const c = cause === 1 ? (s % 12 < 2 ? warm : s % 5 === 1 ? main : pal.c[2]) : s % 7 === 0 ? third : s % 3 === 1 ? warm : main; (typeof c === 'string' ? hue.set(c) : hue.copy(c)).toArray(fCol, s * 3); }
    // the played strings keep a harpist's code: C strings red, F strings dark, the rest pale
    for (let s = 0; s < N; s++) { const k = Math.floor(s * PLAY / N); if (Math.floor((s - 1) * PLAY / N) !== k || s === 0) (k % 5 === 0 ? third : k % 5 === 3 ? warm : main).toArray(fCol, s * 3); }
    attrs.aCol.needsUpdate = true;
  }

  /* ---- hall: two turned hoops that hold the twisted array ---- */
  const wood = lacquer(env, { rough: .4 }), gold = brass(env), piles: Pile[] = [], hall = new Group(), add = (g: Group, p: Pile, m: MeshStandardMaterial) => { piles.push(p); const k = mesh(p.done(pal), m); g.add(k); return k; };
  { const p = new Pile(), b = new Pile(), hoop = (y: number, up: number) => { const prof = [[RING + .05, -.34], [RING + .5, -.4], [RING + .72, -.2], [RING + .55, 0], [RING + .72, .18], [RING + .42, .4], [RING - .1, .36], [RING - .34, .1], [RING - .34, -.16], [RING - .1, -.32], [RING + .05, -.34]].map(a => new Vector2(a[0], a[1] * up)); p.add(new LatheGeometry(prof, low ? 48 : 88), 0, at(0, y, 0)); b.add(new TorusGeometry(RING + .66, .075, 6, low ? 48 : 88), 1, at(0, y + .0 * up, 0, Math.PI / 2)); };
    hoop(.55, 1); hoop(.55 + TALL, -1);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.add(new SphereGeometry(.42, 12, 8), 'ebony', at(Math.cos(a) * (RING + .2), .16, Math.sin(a) * (RING + .2), 0, 0, 0, [1, .6, 1])); }
    add(hall, p, wood); add(hall, b, gold); }
  hall.position.x = HALL; scene.add(hall);
  const pins = new InstancedMesh(new IcosahedronGeometry(.1, 0), new MeshStandardMaterial({ roughness: .25, metalness: 1, envMap: env, envMapIntensity: 1.5 }), N * 2), pm = new Matrix4();
  for (let i = 0; i < N * 2; i++) { const a = (i % N) / N * Math.PI * 2; pm.makeTranslation(Math.cos(a) * RING, i < N ? .98 : .12 + TALL, Math.sin(a) * RING); pins.setMatrixAt(i, pm); } pins.frustumCulled = false; hall.add(pins);

  /* ---- harp ---- */
  const harp = new Group(); harp.position.x = HARP; scene.add(harp);
  { const p = new Pile(), b = new Pile();
    // neck, shoulder and sound box are one bent form: out along the neck, round the shoulder, back down the box
    const way: Vector3[] = []; for (let i = 0; i <= 12; i++) { const X = lerp(-5.5, 4.9, i / 12); way.push(new Vector3(X, harpHigh(X) + .38, 0)); }
    const y0 = harpHigh(4.9) + .38, y1 = harpLow(5.2) - .55; way.push(new Vector3(5.75, lerp(y0, y1, .16), 0), new Vector3(6.15, lerp(y0, y1, .46), 0), new Vector3(6.0, lerp(y0, y1, .8), 0));
    for (let i = 0; i <= 12; i++) { const k = i / 12, X = lerp(5.2, -5.5, k); way.push(new Vector3(X, harpLow(X) - .55 - .42 * k, -.05 * k)); }
    const bent = new CatmullRomCurve3(way, false, 'centripetal'), neckEnd = .455, boxAt = .56;
    const thick = (t: number) => t < neckEnd ? .36 + .14 * smooth(clamp(t / neckEnd)) + .1 * Math.exp(-(((t - .06) / .05) ** 2)) : t < boxAt ? .5 : lerp(.48, 1.0, (t - boxAt) / (1 - boxAt));
    const deepAt = (t: number) => t < neckEnd ? .3 + .16 * t / neckEnd : lerp(.46, 1.65, smooth(clamp((t - neckEnd) / (1 - neckEnd))) * .6 + .4 * clamp((t - neckEnd) / (1 - neckEnd)));
    p.add(carry((t, o) => { bent.getPoint(t, o); }, thick, deepAt, low ? 60 : 120, low ? 8 : 14, new Vector3(0, 0, 1), .62), 0);
    // two inlaid lines run the whole way round the front, near each edge
    const b0 = new Vector3(), b1 = new Vector3();
    for (const [e, k] of [[-.62, 1], [.62, 0]]) b.add(carry((t, o) => { const q = .03 + t * .955; bent.getPoint(q, b0); bent.getPoint(Math.min(1, q + .002), b1); const dx = b1.x - b0.x, dy = b1.y - b0.y, l = Math.hypot(dx, dy) || 1, h = thick(q) * e; o.set(b0.x - dy / l * h, b0.y + dx / l * h, b0.z + deepAt(q) * .985); }, () => .035, () => .035, low ? 50 : 96, 5, new Vector3(0, 0, 1)), k);
    // sound holes: dark ovals in brass rings, shrinking up the box
    for (let i = 0; i < 4; i++) { const t = .93 - i * .088, rr = .44 - i * .07; bent.getPoint(t, b0); const m = at(b0.x, b0.y, b0.z + deepAt(t) * .99, 0, .1, Math.atan(.47), [1.5, 1, 1]); p.add(new SphereGeometry(rr, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2), 'ebony', m.clone().multiply(at(0, 0, 0, Math.PI / 2, 0, 0, [1, .1, 1]))); b.add(new TorusGeometry(rr, .055, 7, 22), 0, m); }
    p.add(carry((t, o) => { const X = lerp(-4.9, 5.4, t); o.set(X, harpLow(X) + .02, 0); }, () => .09, t => lerp(.5, .24, t), 10, 8, new Vector3(0, 0, 1), .6), 1);
    // column: fluted, with a crown and a broad foot
    const H = harpHigh(-5.5), col = new LatheGeometry([[0, .5], [1.0, .5], [1.05, .8], [.8, 1.0], [.62, 1.3], [.5, 1.5], [.4, 1.9], [.34, H - 1.6], [.44, H - 1.3], [.38, H - 1.0], [.56, H - .5], [.72, H + .2], [.78, H + .75], [.6, H + 1.05], [.35, H + 1.2], [.42, H + 1.45], [.22, H + 1.75], [0, H + 1.85]].map(a => new Vector2(a[0], a[1])), low ? 14 : 26); p.add(col, 0, at(-5.5, 0, 0));
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; p.add(new CylinderGeometry(.045, .055, H - 3.7, 5), 1, at(-5.5 + Math.cos(a) * .35, (H + .4) / 2 + .1, Math.sin(a) * .35)); }
    for (const [r, y] of [[.5, 1.62], [.47, H - 1.45], [.62, H - .3], [.8, H + .62]]) b.add(new TorusGeometry(r, .08, 7, low ? 14 : 24), 0, at(-5.5, y, 0, Math.PI / 2));
    p.add(rbox(3.4, .5, 3.8, .2, 3), [2, .55], at(-4.9, .25, 0)); b.add(rbox(3.5, .1, 3.9, .04, 1), 0, at(-4.9, .3, 0)); 
    for (let k = 0; k < PLAY; k++) { const X = harpX(k), y = harpHigh(X); b.add(new CylinderGeometry(.075, .095, .8, 8), k % 5 ? 0 : 1, at(X, y + .1, .28, Math.PI / 2)); b.add(new SphereGeometry(.12, 8, 6), 1, at(X, y + .1, .7)); b.add(new SphereGeometry(.1, 8, 6), 1, at(X, harpLow(X) + .1, 0, 0, 0, 0, [1, .6, 1])); b.add(new TorusGeometry(.1, .03, 5, 9), 0, at(X, y - .32, .02)); }
    add(harp, p, wood); add(harp, b, gold); }

  /* ---- arch of the last chapter (music school) ---- */
  const arch = new Group(); arch.position.x = END; scene.add(arch);
  { const p = new Pile(), b = new Pile(), el = (R: number, z: number) => (t: number, o: Vector3) => { const a = Math.PI * (1 - t); o.set(Math.cos(a) * R, .62 + Math.sin(a) * R, z); };
    p.add(carry(el(14.5, -1.5), () => .52, () => .62, low ? 40 : 76, low ? 8 : 12, new Vector3(0, 0, 1), .55), 0); b.add(carry(el(15.08, -1.3), () => .11, () => .4, low ? 40 : 76, 6, new Vector3(0, 0, 1)), 0);
    const inner = (t: number, o: Vector3) => { const a = Math.PI * (1 - t); o.set(Math.cos(a) * 4.45, .62 + Math.sin(a) * 4.45 * .9, -1.5); }; p.add(carry(inner, () => .2, () => .36, low ? 24 : 40, 8, new Vector3(0, 0, 1), .6), 2);
    p.add(rbox(31.4, .62, 3.6, .22, 3), 'ebony', at(0, .31, -.6)); p.add(rbox(32.4, .3, 4.4, .12, 2), 2, at(0, .15, -.6)); for (const s of [-1, 1]) { p.add(rbox(2.0, 1.2, 2.2, .2, 3), 2, at(s * 14.5, 1.1, -1.5)); b.add(new SphereGeometry(.4, 14, 10), 1, at(s * 14.5, 2.0, -.3)); }
    for (let i = 0; i < 29; i++) { const a = (i + .5) / 29 * Math.PI; b.add(new SphereGeometry(.17, 8, 6), 1, at(Math.cos(a) * 14.5, .62 + Math.sin(a) * 14.5, -.84)); }
    add(arch, p, wood); add(arch, b, gold); }

  const floor = mesh(new PlaneGeometry(420, 260), new ShadowMaterial({ opacity: .3 }), 60, 0, 0, false); floor.rotation.x = -Math.PI / 2; scene.add(floor);

  /* ---- playing ---- */
  const RB = 32, plucks = { k: new Int16Array(RB).fill(-1), t: new Float32Array(RB), at: new Float32Array(RB) }; let head = 0, now = 0, seen = 0, touched = -1, lastK = -1, lastDrag = 0;
  const ray = new Raycaster(), ndc = new Vector2(), swing = new Float32Array(PLAY * 3);

  function colours() {
    bg.set(pal.bg); for (const p of piles) p.repaint(pal); (pins.material as MeshStandardMaterial).color.set(pal.c[1]);
    hemi.groundColor.set(pal.bg).lerp(new Color('#d8a890'), .3); (floor.material as ShadowMaterial).opacity = isDark(pal) ? .42 : .24;
  }
  colours(); setCause(cause);

  /* camera keys, one per half chapter; the first and last depend on the instrument */
  const EYES = [[[-6.2, 5.4, 16.2]], [[-7.6, 1.9, 20]], [[-6.4, 5.0, 16.2]]], AIMS = [[[-.6, 8.6, 0]], [[1.3, 7.0, 0]], [[0, 6.6, 0]]];
  const LAST_E = [[END - 6, 6.6, 47], [END - 5.5, 5.4, 33], [END - 5, 8.6, 31]], LAST_A = [[END, 7.0, 0], [END, 6.9, 0], [END, 6.4, 0]];
  const mid = (e0: number[][], l: number[], i: number) => [e0[0], [12, 10.4, 11], [HALL - 4.6, 3.0, 27.5], [49, 9.6, 17], [HARP + .5, 6.4, 20.6], [78, 6.4, 18], [TRIO - .2, 5.4, i ? 26.5 : 23], [109, 9.5, 31], l];
  const midA = (e0: number[][], l: number[], i: number) => [e0[0], [27, 7.6, -1.5], [HALL, 8.2, 0], [57, 7.2, 0], [HARP - .1, 6.9, 0], [84, 5.6, 0], [TRIO - .4, i ? 4.2 : 5.7, 0], [118, 6.4, 0], l];
  const EYE = EYES.map((a, i) => mid(a, LAST_E[i], i)), AIM = AIMS.map((a, i) => midA(a, LAST_A[i], i));

  /* tracks over the five chapters, and nudges per instrument for tall screens */
  const K1 = [10, 13, 10, 10, 18];
  const K2 = [0, HALL, HARP, TRIO, END];
  const KB = [10, 13, 10, 10, 13];
  const NEAR = [.36, .2, .1];
  const OUT = [.34, .1, .42];
  const SINK = [1.5, .5, 1.5];
  const SLIDE = [.3, -.6, 0];
  const hit = (k: number, tau: number, b: number, a: number) => { if (tau < 0 || tau > 5) return; const len = 1 - .5 * k / PLAY, up = Math.min(1, tau * 30); for (let m = 1; m <= 3; m++) swing[k * 3 + m - 1] += up * a * len * Math.sin(m * Math.PI * b) / (m * m * .55 + .45) * Math.exp(-tau * (.75 + .55 * (m - 1) + .02 * k)); };
  /** one coordinate of a string's end at a station; the hall is worked out live because it turns */
  const spot = (T: Float32Array, stn: number, i: number, o: number, end: number, turn: number) => {
    if (stn !== 1) return T[i * FIELDS + o]; const a = i / N * Math.PI * 2 + turn + (i % 2 ? 1 : -1) * end * TWIST, c = o % 3;
    return c === 0 ? HALL + Math.cos(a) * RING : c === 1 ? (end ? .1 + TALL : 1.0) : Math.sin(a) * RING;
  };

  return {
    scene, camera, fov: 35,
    paint(p) { pal = p; colours(); bodies[cause]!.paint(p); minis[cause]!.paint(p); tint(); }, cause(i) { setCause(i); },
    alive: s => !ctx.reduced || (s.p > 1.4 && s.p < 2.6 && s.since < 5),
    touch(X, Y, drag) {
      ray.setFromCamera(ndc.set(X, Y), camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.z > -.01) return false;
      const f = -o.z / d.z, hx = o.x + d.x * f - HARP, hy = o.y + d.y * f, step = 8.3 / (PLAY - 1), k = Math.round((hx + 3.9) / step);
      if (k < -1 || k > PLAY || hy < harpLow(hx) - 2 || hy > harpHigh(hx) + 1.6) { if (!drag) lastK = -1; return false; }
      const j = clamp(k, 0, PLAY - 1), wall = performance.now(); if (drag && j === lastK && wall - lastDrag < 1500) return false; lastDrag = wall; lastK = j;
      const X2 = harpX(j); plucks.k[head] = j; plucks.t[head] = now; plucks.at[head] = clamp((hy - harpLow(X2)) / (harpHigh(X2) - harpLow(X2)), .08, .92); head = (head + 1) % RB;
      touched = Math.max(touched, seen) + 1; sound.pluck(j, PLAY); return true;
    },
    frame(s: State) {
      const p = clamp(s.p, 0, 4), n = Math.max(0, Math.floor(s.acts)); ctx.renderer.setClearColor(bg, 1); uH.value = ctx.renderer.domElement.height; now = s.t; time.value = s.t; air.visible = !low || p < 2.6; uHaze.value = .3 + .7 * smooth(clamp(1 - Math.abs(p - 2) * 1.6)) + .12 * smooth(clamp(1 - Math.abs(p - 1) * 3));
      if (n < seen) touched = -1; if (n > seen && n > touched && s.since < .2 && p > 1.5 && p < 2.5) sound.strum(); seen = n;
      const st = Math.min(3, Math.floor(p)), f = p - st, from = tables[st], to = tables[st + 1], turn = s.t * .05 + p * .5;
      hall.rotation.y = -turn;

      /* the harp's strings: every pluck still sounding, then a strum if the last act came from the button */
      swing.fill(0); const hear = 1 - smooth(clamp(Math.abs(p - 2) * 2.2));
      if (hear > 0) {
        for (let i = 0; i < RB; i++) if (plucks.k[i] >= 0 && s.t > 0) hit(plucks.k[i], s.t - plucks.t[i], plucks.at[i], .3);
        if (n > 0 && n > touched) for (let k = 0; k < PLAY; k++) hit(k, s.since - k * .042, .3, .27);
        if (s.t > 0) { const c = s.t % 7; if (c < 2.6) for (let k = 0; k < PLAY; k++) hit(k, (c - k * .06) * 1.6, .5, .035); }
      }
      const woke = smooth(span(p, .04, .2)) * (1 - smooth(span(p, 1.25, 1.7))), calm = smooth(span(p, .85, 1.02)), last = smooth(span(p, 2.6, 2.95));
      for (let i = 0; i < N; i++) {
        const k = i * FIELDS, a3 = i * 3, a4 = i * 4, u = i / (N - 1), d = .32 * (st === 0 ? u : rnd(i, 4) * .3 + .7 * u), fa = smooth(clamp((f - d) / .36)), fb = smooth(clamp((f - d - .32) / .36));
        for (let c = 0; c < 3; c++) {
          // the leading end goes first; in the hall and after it the tops lead
          fA[a3 + c] = lerp(spot(from, st, i, c, 0, turn), spot(to, st + 1, i, c, 0, turn), st === 0 ? fb : fa); fB[a3 + c] = lerp(spot(from, st, i, 3 + c, 1, turn), spot(to, st + 1, i, 3 + c, 1, turn), st === 0 ? fa : fb);
          fC[a3 + c] = lerp(st === 1 ? 0 : from[k + 6 + c], st + 1 === 1 ? 0 : to[k + 6 + c], (fa + fb) / 2);
        }
        const r0 = st === 1 ? .02 : from[k + 9], r1 = st + 1 === 1 ? .02 : to[k + 9], show = r0 > 0 && r1 > 0 ? (fa + fb) / 2 : r1 > 0 ? smooth(clamp((f - d * .6) / .12)) : smooth(clamp((f - d - .45) / .2)); fR[a4] = lerp(r0, r1, show);
        /* waking: a crest that runs through the strings as you scroll, then keeps circling the hall */
        const crest = Math.exp(-(((p - .14 - .74 * u) / .07) ** 2)), loop = (u * 2 - s.t * .11 + 40) % 1, round = calm * Math.exp(-(((loop - .5) / .11) ** 2)), am = woke * (.5 * crest * (1 - calm) + .4 * round), m = i % 3, kk = Math.floor(i * PLAY / N) * 3;
        const idle = p < .3 || last > 0 ? .05 * (cause === 0 && i < 12 ? 1 : .5) * Math.max(0, Math.sin(s.t * .9 - u * 9)) ** 6 * (cause === 1 ? 0 : 1) : 0;
        fV[a4] = am * (m === 0 ? 1 : .35) + swing[kk] * hear + idle; fV[a4 + 1] = am * (m === 1 ? .8 : .12) + swing[kk + 1] * hear; fV[a4 + 2] = am * (m === 2 ? .7 : .1) + swing[kk + 2] * hear; fV[a4 + 3] = s.t * 15 + i * 1.7;
      }
      for (const a of list) if (a !== attrs.aCol) a.needsUpdate = true;

      /* which instruments stand on stage */
      for (const m of shown[cause]) { let c = 0; if (p < .92) m.setMatrixAt(c++, seat[0]); if (p > 3.05) m.setMatrixAt(c++, seat[4]); m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true; }
      for (const m of small[cause]) { m.visible = p > 2.05 && p < 3.9; for (let k = 0; k < 3; k++) m.setMatrixAt(k, seat[k + 1]); m.instanceMatrix.needsUpdate = true; }
      hall.visible = p > .05 && p < 2; harp.visible = p > 1.05 && p < 3; arch.visible = cause === 0 && p > 3;

      /* camera, and a light that walks with it */
      flow(EYE[cause], p * 2, v); flow(AIM[cause], p * 2, w); const wide = clamp((camera.aspect - 1.25) / .8) * smooth(span(p, 3.2, 4)); const vw = camera.view, tall = vw && vw.height > vw.width * .95 ? 1 : 0, open = tall * (1 - smooth(span(p, .05, .5))), play = tall * smooth(clamp(1 - Math.abs(p - 2) * 2));
      x.subVectors(v, w).multiplyScalar(1 - NEAR[cause] * wide + open * OUT[cause] + play * .05); w.y -= open * SINK[cause] + play * .55; w.x += open * SLIDE[cause]; v.copy(w).add(x);
      const par = x.length() * .025, L = Math.hypot(x.x, x.z); v.x += s.px * par * x.z / L; v.z -= s.px * par * x.x / L; v.y += s.py * par * .6; camera.position.copy(v); camera.lookAt(w); camera.updateMatrixWorld();
      const R = track(p, cause === 0 ? K1 : KB), cam = sun.shadow.camera; if (Math.abs(cam.right - R) > .01) { cam.right = cam.top = R; cam.left = cam.bottom = -R; cam.updateProjectionMatrix(); }
      const fx = track(p, K2); sun.target.position.set(fx, 5, 0); sun.position.set(fx - 9, 21, 15); sun.target.updateMatrixWorld();
    },
    dispose() { sound.stop(); wireDeep.dispose(); for (const b of [...bodies, ...minis]) b?.free(); sweep(scene); },
  };
}
export { sound };
