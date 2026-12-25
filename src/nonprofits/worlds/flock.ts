import { Color, DoubleSide, DynamicDrawUsage, Fog, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, Vector3, type BufferGeometry, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, lerp, lights, rnd, smooth, span, sweep, track } from '../core/kit';
import { economy, lum, tint, type Roles } from './flock-build';
import { crane, dart, landing, LAND, leaflet, PIVOT, rested, speck, standing } from './flock-birds';
import { target, type Target } from './flock-shapes';

const FOV = 32, T = Math.tan(FOV * Math.PI / 360), TAU = Math.PI * 2;
const FLAP = /* glsl */`
attribute vec3 aB; attribute vec4 aI; uniform vec4 uPiv;
vec3 flap(vec3 p){
  float s=aB.x;
  if(aB.y>0.5){
    float am=aI.y, up=smoothstep(-.1,1.,cos(aI.x))*am, a1=am*(.60*sin(aI.x)+.10)+aI.z, a2=am*(.50*sin(aI.x-1.15)-.10)-up*.42+aI.z*.35, c, n;
    float w=aB.z; if(w>0.){ vec3 o=vec3(s*uPiv.z,uPiv.y,uPiv.w); p-=o; float y=s*(up*.55+am*.05)*w; c=cos(y); n=sin(y); p=vec3(p.x*c+p.z*n,p.y,-p.x*n+p.z*c); float z=s*a2*w; c=cos(z); n=sin(z); p=vec3(p.x*c-p.y*n,p.x*n+p.y*c,p.z); p+=o; }
    vec3 o=vec3(s*uPiv.x,uPiv.y,.2); p-=o; float y=s*up*.12; c=cos(y); n=sin(y); p=vec3(p.x*c+p.z*n,p.y,-p.x*n+p.z*c); float z=s*a1; c=cos(z); n=sin(z); p=vec3(p.x*c-p.y*n,p.x*n+p.y*c,p.z); p+=o;
  } else if(aB.y<-.5){ vec3 o=vec3(0.,-.15,-.5); p-=o; float a=-aI.w, c=cos(a), n=sin(a); p=vec3(p.x,p.y*c-p.z*n,p.y*n+p.z*c); p+=o; }
  p.y-=aI.y*.16*sin(aI.x); return p; }
`;
const patch = (m: Material, uPiv: { value: number[] }) => {
  m.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => { s.uniforms.uPiv = uPiv; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FLAP).replace('#include <begin_vertex>', 'vec3 transformed=flap(position);'); };
  m.customProgramCacheKey = () => 'flap'; return m;
};
type Kit = { hero: BufferGeometry; near: BufferGeometry; far: BufferGeometry; rest: BufferGeometry; land: BufferGeometry[]; shape: Target };
/** where the resting ones stand: landing, x, z, turn, size, height */
const SPOTS: [number, number, number, number, number, number][] = [
  [0, 1.7, -0.1, -1.2, 0.86, 0], [1, 1.9, 2.9, 2.2, 1, 0], [1, -2.6, 2.4, -0.6, 0.94, 0], [1, 3.6, -0.6, -1.9, 0.9, 0],
  [2, -3.6, 0.2, 0.9, 1.05, 0], [2, 5.4, -0.4, -1.0, 1.05, 0], [2, -4.9, 1.7, 0.2, 0.9, 0], [2, 2.7, 5.2, 2.6, 1, 0], [2, -1.0, 5.2, 0.4, 0.92, 0], [2, 3.3, -5.6, -2.2, 1, 0], [2, 0.6, 6.6, -1.6, 0.95, 0], [2, -2.6, -5.6, 1.5, 1, 0],
];

export function make(ctx: Ctx): World {
  const { low } = ctx, scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 1, 1600), N = low ? 560 : 1500, NEAR = low ? 24 : 64;
  const { hemi, sun } = lights(scene, ctx.env, low, 9, '#ffffff', '#ffd9c0', 2.7); sun.shadow.radius = 4;
  const fog = new Fog('#fff', 100, 600); scene.fog = fog; const clear = new Color(), roles: Roles = {};
  const uPiv = { value: [0.3, 0.2, 1.7, 0.5] };
  const uDark = { value: new Color() }, uBack = { value: new Color() }, uBelly = { value: new Color() }, uT = { value: 0 };
  // ---- materials
  const lit = patch(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, flatShading: true, roughness: 0.62 }), uPiv);
  const depth = patch(new MeshDepthMaterial({ side: DoubleSide }), uPiv);
  const ink = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false });
  ink.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uPiv, uDark, uBack, uBelly });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aP; varying vec4 vP; varying float vTop; varying vec3 vV;\n' + FLAP).replace('#include <begin_vertex>', 'vec3 transformed=flap(position);')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvP=aP; vV=mvPosition.xyz; vTop=dot(normalize((modelViewMatrix*instanceMatrix*vec4(0.,1.,0.,0.)).xyz),normalize(-mvPosition.xyz));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDark,uBack,uBelly; varying vec4 vP; varying float vTop; varying vec3 vV;')
      .replace('#include <color_fragment>', `vec3 body=mix(uBelly,uBack,smoothstep(-.10,.10,vTop)*smoothstep(110.,119.,-vV.z)); body=mix(body,vP.rgb,vP.a); vec3 tip=mix(uDark,vP.rgb*.74,vP.a);
        vec3 fn=normalize(cross(dFdx(vV),dFdy(vV))); diffuseColor.rgb=mix(tip,body,vColor.r)*(.84+.16*abs(dot(fn,normalize(vec3(-.55,.6,.6)))));`);
  };
  const ground = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: DoubleSide, flatShading: true });
  ground.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aB; uniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position; { float k=aB.z; k*=k*2.4; transformed.x+=k*sin(uT*1.1+position.x*.7+position.z*.4); transformed.z+=k*.6*sin(uT*.9+position.z*.8); }'); };
  // ---- one kit of parts for each cause, made when first asked for
  const kits: (Kit | null)[] = [null, null, null];
  const lands3 = (i: number) => { economy(low); const l = [0, 1, 2].map(k => landing(i, k)); economy(false); return l; };
  const kit = (i: number) => kits[i] ??= {
    hero: i === 0 ? crane(true) : i === 1 ? dart(true) : leaflet(true), near: i === 0 ? crane(false) : i === 1 ? dart(false) : leaflet(false), far: speck(i),
    rest: i === 0 ? standing() : rested(i), land: lands3(i), shape: target(i, N),
  };
  let cause = ctx.cause, K = kit(cause); const col = new Float32Array(N * 3);
  // the per-instance numbers live outside the geometry, so swapping the geometry keeps them
  const per = (g: BufferGeometry, m: Material, n: number, extra = false) => {
    const k = new InstancedMesh(g, m, n); k.instanceMatrix.setUsage(DynamicDrawUsage); k.frustumCulled = false;
    const aI = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage) as InstancedBufferAttribute, aP = extra ? new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage) as InstancedBufferAttribute : null;
    const wear = (h: BufferGeometry) => { h.setAttribute('aI', aI); if (aP) h.setAttribute('aP', aP); k.geometry = h; }; wear(g); scene.add(k); return { k, aI, aP, wear };
  };
  const hero = per(K.hero, lit, 1), near = per(K.near, lit, NEAR), far = per(K.far, ink, N, true), rest = per(K.rest, lit, SPOTS.length);
  for (const m of [hero, near, rest]) { m.k.castShadow = m.k.receiveShadow = true; m.k.customDepthMaterial = depth; }
  near.k.castShadow = false;
  const lands = LAND.map((l, i) => { const m = new Mesh(K.land[i], ground); m.position.set(l.x, 0, l.z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  const floor = new Mesh(new PlaneGeometry(400, 400), new ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ---- colour
  const colour = (p: Palette) => {
    const c = p.c.map(h => new Color(h)), bg = new Color(p.bg), night = lum(bg) < 0.08, by = [...c].sort((a, b) => lum(a) - lum(b)), cool = c[3].b - c[3].r > c[4].b - c[4].r ? [c[3], c[4]] : [c[4], c[3]];
    clear.copy(bg); fog.color.copy(bg);
    Object.assign(roles, {
      light: by[5], dark: night ? cool[0].clone().lerp(cool[1], 0.55) : by[0], accent: c[2], red: night ? new Color('#E8654A') : p.name === 'Morning' ? c[2].clone().lerp(new Color('#C23B1E'), 0.7) : cool[1], pale: night ? c[1] : c[5],
      water: cool[0], water0: cool[0].clone().multiplyScalar(0.55), foam: cool[0].clone().lerp(by[5], 0.55), reed: cool[1], reed2: night ? c[2] : cool[1].clone().lerp(c[2], 0.62),
      wood: cool[1].clone().lerp(new Color('#a86a3c'), 0.72), land: night ? cool[1] : c[2].clone().lerp(by[5], 0.12), land0: night ? cool[0] : cool[1], glass: cool[0].clone().lerp(by[5], 0.25),
    });
    uDark.value.copy(night ? cool[1] : by[0]); uBack.value.copy(night ? cool[1].clone().lerp(c[2], 0.25) : by[0]); uBelly.value.copy(by[5]);
    (floor.material as ShadowMaterial).color.copy(bg).multiplyScalar(0.18); (floor.material as ShadowMaterial).opacity = night ? 0.5 : 0.3; hemi.groundColor.copy(bg).lerp(new Color('#fff'), 0.3);
  };
  const dress = () => { for (const g of [K.hero, K.near, K.rest, ...K.land]) tint(g, roles); tint(K.far, { light: new Color(1, 1, 1), dark: new Color(0, 0, 0) }); uPiv.value = [...[PIVOT.bird, PIVOT.plane, PIVOT.leaf][cause]]; K.shape.role.forEach((r, i) => (roles[r] ?? roles.light).toArray(col, i * 3)); };
  colour(ctx.palette); dress();

  // ---- the flock. Everything below writes into these few numbers; nothing is allocated in a frame.
  const A = new Float64Array(10), B = new Float64Array(10); // x y z, heading, up, size
  const R = Array.from({ length: 8 }, (_, k) => Float32Array.from({ length: N }, (_, i) => rnd(i, k + 1)));
  const group = Uint8Array.from({ length: N }, (_, i) => { const r = R[6][i]; return r < 0.36 ? 0 : 1 + Math.min(7, Math.floor((r - 0.36) / 0.08)); });
  const M = new Matrix4(), v = new Vector3(), hx = { x: 0, y: 0 };
  let finger: { x: number; y: number } | null = null, fx = 0, fy = 0, ft = 0;
  const C = new Float64Array(6);
  /** the great ring: near and low in front, far and high behind */
  const D0 = Math.log(78), D1 = Math.log(350);
  const loop = (a: number, o: number) => { const c = Math.cos(a), sn = Math.sin(a), d = Math.exp(lerp(D0, D1, 0.5 - 0.5 * c)); C[o] = (0.70 * sn + 0.13 * Math.sin(2 * a + 0.4) - 0.03) * d * T; C[o + 1] = (0.03 - 0.52 * c + 0.17 * Math.sin(2 * a)) * d * T; C[o + 2] = -d; };
  /** put an offset ribbon point into O from the line C[0..2] -> C[3..5] */
  const strip = (O: Float64Array, psi: number, w: number, h: number, sgn: number) => {
    let tx = C[3] - C[0], ty = C[4] - C[1], tz = C[5] - C[2], L = Math.hypot(tx, ty, tz) || 1; tx /= L; ty /= L; tz /= L;
    let ax = -tz, az = tx; L = Math.hypot(ax, az) || 1; ax /= L; az /= L; const bx = -az * ty, by = az * tx - ax * tz, bz = ax * ty;
    const c = Math.cos(psi), s = Math.sin(psi), ux = -s * ax + c * bx, uy = c * by, uz = -s * az + c * bz;
    O[0] = C[0] + (c * ax + s * bx) * w + ux * h; O[1] = C[1] + s * by * w + uy * h; O[2] = C[2] + (c * az + s * bz) * w + uz * h;
    O[3] = tx * sgn; O[4] = ty * sgn; O[5] = tz * sgn; O[6] = ux; O[7] = uy; O[8] = uz;
  };
  /** the same, but the band shows its face to the eye except where it turns over */
  const band = (O: Float64Array, phi: number, w: number, h: number) => {
    let tx = C[3] - C[0], ty = C[4] - C[1], tz = C[5] - C[2], L = Math.hypot(tx, ty, tz) || 1; tx /= L; ty /= L; tz /= L;
    L = Math.hypot(C[0], C[1], C[2]); let nx = -C[0] / L, ny = -C[1] / L, nz = -C[2] / L; const k = nx * tx + ny * ty + nz * tz; nx -= k * tx; ny -= k * ty; nz -= k * tz; L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    const wx = ty * nz - tz * ny, wy = tz * nx - tx * nz, wz = tx * ny - ty * nx, c = Math.cos(phi), s = Math.sin(phi), ux = c * nx + s * wx, uy = c * ny + s * wy, uz = c * nz + s * wz, ax = c * wx - s * nx, ay = c * wy - s * ny, az = c * wz - s * nz;
    O[0] = C[0] + ax * w + ux * h; O[1] = C[1] + ay * w + uy * h; O[2] = C[2] + az * w + uz * h; O[3] = tx; O[4] = ty; O[5] = tz; O[6] = ux; O[7] = uy; O[8] = uz;
  };
  const ribbon = (O: Float64Array, i: number, t: number, p: number) => {
    const th = (i / N) * TAU + t * 0.045 + (p - 1) * 0.9, a = th + 0.62 * Math.sin(th), near01 = 0.5 + 0.5 * Math.cos(a), d = Math.exp(lerp(D1, D0, near01));
    loop(a, 0); loop(a + 0.02, 3);
    const stray = R[2][i] > 0.96 ? 1.5 : 1, w = (R[0][i] * 2 - 1) * stray, h = (R[1][i] + R[3][i] - 1) * stray, wide = d * T * (0.27 + 0.09 * Math.sin(a * 2 + 2.2)) * (1 + 0.12 * Math.sin(i * 0.05 + t * 0.4));
    const q = a + 0.95 + (p - 1) * 0.8 + t * 0.03 + w * 0.22; band(O, q - 0.45 * Math.sin(2 * q), w * wide, h * wide * 0.16);
    // few and large near the eye, a crowd far away
    O[9] = smooth(clamp((1.05 - near01 - R[4][i] * 0.50) * 7 + (R[5][i] > (low ? 0.92 : 0.955) ? 7 : 0))) * 1.18;
  };
  /** beyond the top edge, where each group waits as a loose string */
  const GX = [1.7, -0.2, 1.25, 0.45, 1.95, -0.75, 0.9, 1.5, 0.1];
  const away = (O: Float64Array, i: number, k: number) => {
    const d = 150 + 150 * rnd(k, 3) + 40 * R[0][i]; O[0] = (GX[k % 9] + (R[3][i] - 0.5) * 0.3) * d * T; O[1] = (1.95 + 0.3 * R[1][i]) * d * T; O[2] = -d; O[3] = -0.2; O[4] = -1; O[5] = 0.2; O[6] = 0; O[7] = 0.3; O[8] = 0.8; O[9] = 1;
  };
  const tail = (s: number, o: number, t: number, sw: number) => {
    const d = 84 * Math.exp(s * 1.62), q = Math.pow(s, 0.86), ex = 1.55, ey = 1.12, wob = Math.sin(Math.PI * Math.min(1, s * 1.05)) * 0.36 * Math.sin(s * 5.2 - 0.6 + t * 0.22 + sw);
    C[o] = (lerp(hx.x, ex, q) + wob * 0.62) * d * T; C[o + 1] = (lerp(hx.y, ey, q) - wob * 0.8) * d * T; C[o + 2] = -d;
  };
  const comet = (O: Float64Array, i: number, t: number, acts: number, since: number) => {
    const s0 = Math.pow(R[0][i], 0.82), s = clamp(s0 + 0.018 * Math.sin(t * 0.5 + R[1][i] * 9)), burst = acts > 0 ? Math.exp(-since * 1.6) * Math.sin(Math.min(1, since * 2.5) * Math.PI / 2) : 0;
    tail(s, 0, t, 0); tail(s + 0.012, 3, t, 0); const d = -C[2], a = R[2][i] * TAU + t * (0.35 + 0.3 * R[3][i]), r = Math.sqrt(R[4][i]) * (1 + burst * 1.1), wide = d * T * (0.40 * Math.pow(1 - s, 1.5) * Math.min(1, 0.35 + s * 9) + 0.055);
    strip(O, s * 7.5 + t * 0.12 + 0.6, Math.cos(a) * r * wide, Math.sin(a) * r * wide * 0.5, -1); O[9] = 1;
    const g = group[i]; if (!g) return;
    let q = g <= acts ? 1 : 0; const last = acts > 8 ? (acts - 1) % 8 + 1 : acts;
    if (g === last && acts > 0) q = smooth(span(since, R[5][i] * 0.6, 1.2 + R[5][i] * 0.9)) * (acts > 8 ? 0.45 : 1) + (acts > 8 ? 0.55 : 0);
    if (q < 1) { away(B2, i, g); mix(O, B2, 1 - q); }
  };
  const B2 = new Float64Array(10);
  /** blend b into a by w, pointing along the way between them */
  const mix = (a: Float64Array, b: Float64Array, w: number, turn = 1) => {
    const bump = 4 * w * (1 - w) * turn, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1;
    for (let k = 0; k < 10; k++) a[k] = lerp(a[k], b[k], w);
    a[3] += dx / L * bump * 1.6; a[4] += dy / L * bump * 1.6; a[5] += dz / L * bump * 1.6;
  };
  // world space: one river of birds that parts into three. Each has its place in line, so the last turns stay legible
  const cum = [0.12, 0.38, 1], first = [0, Math.floor(N * 0.12), Math.floor(N * 0.38)], many = [first[1], first[2] - first[1], N - first[2]];
  const river = (k: number, q: number, o: number) => { const l = LAND[k], m = 1 - q, a = m * m * m, b = 3 * m * m * q, c = 3 * m * q * q, e = q * q * q; C[o] = a * -175 + b * (-70 + k * 16) + c * (l.x + 20) + e * l.x; C[o + 1] = a * 66 + b * (30 + k * 5) + c * (36 + k * 3) + e * 3.2; C[o + 2] = a * -470 + b * -170 + c * (l.z - 26) + e * l.z; };
  const descend = (O: Float64Array, i: number, t: number) => {
    const f = i / N, k = f < cum[0] ? 0 : f < cum[1] ? 1 : 2, l = LAND[k], n = Math.max(0, i - first[k]); let s = (n + 0.5 * R[0][i]) / many[k] + t * 0.012; s -= Math.floor(s);
    // most of the line is far off; it thins out as it comes down
    const q = s < 0.9 ? s / 0.9 * 0.5 : 0.5 + (s - 0.9) / 0.1 * 0.5; river(k, q, 0); river(k, Math.min(1, q + 0.01), 3); if (q > 0.985) river(k, 0.975, 0);
    const near = smooth(span(q, 0.5, 0.95)), a = lerp(R[2][i] * TAU, q * 17 + k * 2.1, near) + t * 0.2, wr = lerp(5 + 13 * Math.sqrt(R[4][i]) + k * 3, l.r * 0.72, near);
    strip(O, 0, Math.cos(a) * wr, Math.sin(a) * wr * 0.75, 1); O[3] -= Math.sin(a) * 1.2 * near; O[5] += Math.cos(a) * 1.2 * near;
    O[9] = smooth(span(q, 0, 0.08)) * smooth(1 - span(q, 0.93, 1)) * lerp(1, 0.66, near) * (q > 0.42 && R[5][i] > (low ? 1 : 0.5) ? 0 : 1);
  };
  let fit = 1, half = 1;
  const gather = (O: Float64Array, i: number, t: number, p: number) => {
    const S = K.shape, X = S.xy[i * 2], Y = S.xy[i * 2 + 1], g = S.dir[i], D = 230, beat = cause === 0 ? Math.sin(t * 1.15 + 0.8) : 0, ax = Math.abs(X), fl = 0.012 * Math.sin(t * 1.3 + X * 5 + Y * 4);
    const y = Y + (cause === 0 ? beat * 0.075 * Math.pow(ax, 1.6) : 0) + fl, x = X * (cause === 0 ? 1 - 0.05 * ax * (0.5 + 0.5 * beat) : 1), z = (cause === 0 ? 0.32 * ax * ax * (0.6 + beat * 0.6) : 0) + (R[1][i] - 0.5) * 0.10;
    const yaw = 0.16 * Math.sin(t * 0.3) + (4 - p) * 0.5, cy = Math.cos(yaw), sy = Math.sin(yaw);
    O[0] = (x * cy + z * sy) * half; O[1] = (y - S.mid) * half; O[2] = -D + (z * cy - x * sy) * half; O[3] = Math.cos(g); O[4] = Math.sin(g); O[5] = 0.12; const roll = (R[2][i] - 0.5) * 0.9; O[6] = -Math.sin(g) * roll; O[7] = Math.cos(g) * roll; O[8] = 1; O[9] = S.size * half * fit * (0.86 + 0.34 * R[3][i]);
  };
  /** camera space to world */
  const world = (O: Float64Array) => { const e = camera.matrixWorld.elements; for (let k = 0; k < 9; k += 3) { const x = O[k], y = O[k + 1], z = O[k + 2], w = k ? 0 : 1; O[k] = e[0] * x + e[4] * y + e[8] * z + e[12] * w; O[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13] * w; O[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] * w; } };
  const write = (O: Float64Array, m: Float32Array, o: number, s: number) => {
    let fx2 = O[3], fy2 = O[4], fz = O[5], L = Math.hypot(fx2, fy2, fz) || 1; fx2 /= L; fy2 /= L; fz /= L;
    let rx = O[7] * fz - O[8] * fy2, ry = O[8] * fx2 - O[6] * fz, rz = O[6] * fy2 - O[7] * fx2; L = Math.hypot(rx, ry, rz); if (L < 1e-4) { rx = 1; ry = rz = 0; L = 1; } rx /= L; ry /= L; rz /= L;
    const ux = fy2 * rz - fz * ry, uy = fz * rx - fx2 * rz, uz = fx2 * ry - fy2 * rx;
    m[o] = rx * s; m[o + 1] = ry * s; m[o + 2] = rz * s; m[o + 3] = 0; m[o + 4] = ux * s; m[o + 5] = uy * s; m[o + 6] = uz * s; m[o + 7] = 0; m[o + 8] = fx2 * s; m[o + 9] = fy2 * s; m[o + 10] = fz * s; m[o + 11] = 0; m[o + 12] = O[0]; m[o + 13] = O[1]; m[o + 14] = O[2]; m[o + 15] = 1;
  };
  // ---- camera and the lead bird: five stops each
  const cam = [[4.2, 4, 4, -5, 0], [2.3, 9, 10, 20, 8], [15, 40, 40, 39, 60]], aimAt = [[0.05, 0, 0, -2.5, 0], [2.85, 11, 12, 8.6, 13], [0, 0, 0, -8, 0]];
  const HERO = [ // x y z, heading, up, size. space: 1 = camera (frame x, frame y, distance), 0 = world
    { w: 1, v: [0.35, 4.25, 0.9, -0.66, 0.26, 0.74, 0.30, 1, 0.05, 1.08] }, { w: 0, v: [-0.40, -0.46, 30, -0.55, 0.30, -0.62, 0.45, 1, 0.55, 1] }, { w: 0, v: [0, 0, 66, -0.75, -0.2, 0.42, 0.25, 0.9, 0.5, 1.12] },
    { w: 1, v: [3.4, 7.2, -7.5, -0.8, -0.06, 0.62, 0.22, 1, 0.1, 1.15] }, { w: 0, v: [0, 0, 200, 0, 1, 0.1, 0, 0.35, 1, 1.75] },
  ];
  // paper shows its printed side; a crane shows its breast
  const PAPER: Record<number, number[]> = { 0: [0.2, 5.0, 0.9, -0.80, 0.30, 0.46, 0.34, 0.62, 0.72, 1.16], 3: [-1.2, 12.6, -9, -0.8, 0.12, 0.6, 0.3, 0.7, 0.75, 1.0] };
  const SHEET = [0.7, 5.5, 0.4, -0.84, 0.30, 0.44, 0.30, 0.78, 0.56, 0.86];
  const pose = (O: Float64Array, i: number) => {
    const h = HERO[i], src = cause === 2 && i === 0 ? SHEET : cause && PAPER[i] || h.v; for (let k = 0; k < 10; k++) O[k] = src[k];
    if (!h.w) { if (i === 2) { O[0] = hx.x - 0.05; O[1] = hx.y - 0.03; } if (i === 4) { O[0] = K.shape.lead[0] * half / (200 * T) * 200 / 230; O[1] = (K.shape.lead[1] - K.shape.mid) * half / (200 * T) * 200 / 230; O[3] = Math.cos(K.shape.lead[2]); O[4] = Math.sin(K.shape.lead[2]); } const d = O[2]; O[0] *= d * T; O[1] *= d * T; O[2] = -d; world(O); }
  };
  const H = new Float64Array(10), H2 = new Float64Array(10);

  return {
    scene, camera, fov: FOV,
    paint(p) { colour(p); dress(); },
    cause(i) { if (i === cause) return; cause = i; K = kit(i); hero.wear(K.hero); near.wear(K.near); far.wear(K.far); rest.wear(K.rest); lands.forEach((m, k) => { m.geometry = K.land[k]; }); dress(); },
    alive: () => true,
    touch(x, y, drag) { finger = { x, y }; return !drag; },
    frame(s: State) {
      ctx.renderer.setClearColor(clear, 1); const p = clamp(s.p, 0, 4), t = s.t, seg = Math.min(3, Math.floor(p)), f = p - seg;
      camera.position.set(track(p, cam[0]) + s.px * 0.5, track(p, cam[1]) + s.py * 0.3, track(p, cam[2])); camera.lookAt(track(p, aimAt[0]), track(p, aimAt[1]), track(p, aimAt[2])); camera.updateMatrixWorld();
      fog.near = track(p, [70, 150, 170, 110, 600]); fog.far = track(p, [400, 900, 900, 620, 3000]); uT.value = t;
      // the big shape fits the free area, wide or tall
      const asp = camera.aspect || 1, vert = Math.tan(camera.fov * Math.PI / 360) * 230, sh = K.shape; half = Math.min(vert * asp * 0.9 / sh.w, vert * 1.9 / sh.h * (asp > 1.6 ? 0.92 : 0.86)); fit = 1;
      // pointer: window position to frame position
      const view = camera.view, mag = Math.hypot(s.px, s.py); let tx = -0.3, ty = -0.24;
      if (view && view.enabled) {
        const map = (x: number, y: number) => { v.x = clamp((((x + 1) / 2 * view.width + view.offsetX) / view.fullWidth * 2 - 1) * asp * Math.tan(camera.fov * Math.PI / 360) / T, -1.1, 0.95); v.y = clamp((1 - ((1 - y) / 2 * view.height + view.offsetY) / view.fullHeight * 2) * Math.tan(camera.fov * Math.PI / 360) / T, -0.85, 0.85); };
        if (mag > 0.001) { map(s.px, s.py); const w = smooth(clamp(mag * 4)); tx = lerp(tx, v.x, w); ty = lerp(ty, v.y, w); }
        else if (finger) { map(finger.x, finger.y); const e = clamp((t - ft) * 5); fx = lerp(fx || tx, v.x, e); fy = lerp(fy || ty, v.y, e); tx = fx; ty = fy; }
      }
      ft = t; hx.x = tx + 0.05 * Math.sin(t * 0.5); hx.y = ty + 0.05 * Math.sin(t * 0.73 + 1);

      // marsh: drops away as the bird climbs, comes back up to meet the flock
      const lift = p < 2 ? track(p, [0, 130, 130]) : p < 3 ? 130 * (1 - smooth(span(p, 2, 2.84))) : 420 * smooth(span(p, 3.08, 4)), seen = lift < 95; floor.visible = seen; floor.position.y = -0.74 - lift;
      lands.forEach((m, k) => { m.visible = seen && (k === 0 || p > 1.5); m.position.y = -lift; });
      const wide = p > 1.5, r = wide ? 27 : 13, sc = sun.shadow.camera; if (sc.right !== r) { sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.far = r * 6; sc.updateProjectionMatrix(); }
      sun.target.position.set(wide ? -1 : 0, 2, wide ? -9 : 0); sun.position.copy(sun.target.position).add(v.set(wide ? -20 : -6.5, wide ? 40 : 13, wide ? 24 : 7.5)); sun.target.updateMatrixWorld();

      // lead bird
      pose(H, seg); pose(H2, seg + 1); const hw = smooth(clamp(f)); mix(H, H2, hw, 0.5); if (p < 1) { H[1] += Math.sin(hw * Math.PI) * 1.4; }
      if (p < 0.5) H[1] += 0.12 * Math.sin(t * 1.2) * (1 - p * 2);
      write(H, hero.k.instanceMatrix.array as Float32Array, 0, H[9] * (cause === 2 ? 1.12 : 1)); const hi = hero.aI.array as Float32Array;
      hi[0] = 0.62 + t * (cause === 0 ? 2.5 : cause === 1 ? 1.7 : 3.2); hi[1] = track(p, cause === 0 ? [0.78, 0.85, 0.85, 0.5, 0.9] : cause === 1 ? [0.10, 0.12, 0.12, 0.1, 0.1] : [0.62, 0.7, 0.7, 0.5, 0.7]); hi[2] = cause === 0 ? track(p, [0.30, 0.05, 0.05, 0.42, 0]) : cause === 1 ? 0.04 : 0.14; hi[3] = cause === 0 ? track(p, [0.42, 0, 0, 1.05, 0]) : 0;
      hero.k.instanceMatrix.needsUpdate = hero.aI.needsUpdate = true;

      // the flock
      const fm = far.k.instanceMatrix.array as Float32Array, nm = near.k.instanceMatrix.array as Float32Array, fi = far.aI.array as Float32Array, ni = near.aI.array as Float32Array, fp = far.aP!.array as Float32Array, ce = camera.matrixWorldInverse.elements;
      let nf = 0, nn = 0; const amp = cause === 0 ? 0.8 : cause === 1 ? 0.12 : 0.62, rate = cause === 0 ? 5 : cause === 1 ? 2 : 6, pw = p;
      if (p > 0.04) for (let i = 0; i < N; i++) {
        const u3 = i / N * 3, lag = 0.72 * (u3 - Math.floor(u3)) + 0.28 * R[7][i]; let w: number;
        if (seg === 0) { away(A, i, [1, 5, 2][Math.floor(i / N * 3)]); A[9] = 1; ribbon(B, i, t, p); w = smooth(span(f, 0.12 + 0.36 * lag, 0.55 + 0.45 * lag)); mix(A, B, w); world(A); }
        else if (seg === 1) { ribbon(A, i, t, p); if (f > 0) { comet(B, i, t, s.acts, s.since); w = smooth(span(f, 0.05 + 0.3 * lag, 0.65 + 0.35 * lag)); mix(A, B, w, 0.4); } world(A); }
        else if (seg === 2) { comet(A, i, t, s.acts, s.since); world(A); if (f > 0) { descend(B, i, t); w = smooth(span(f, 0.05 + 0.3 * lag, 0.65 + 0.35 * lag)); mix(A, B, w, 0.6); } }
        else { descend(A, i, t); if (f > 0) { gather(B, i, t, p); world(B); w = smooth(span(f, 0.05 + 0.3 * lag, 0.62 + 0.36 * lag)); const live = Math.max(A[9], smooth(clamp(w * 3))); A[9] = live; mix(A, B, w, 0.8); } }
        const size = A[9]; if (size < 0.02) continue;
        const z = -(ce[2] * A[0] + ce[6] * A[1] + ce[10] * A[2] + ce[14]); if (z < 6) continue;
        const ph = R[2][i] * TAU + t * rate * (0.85 + 0.3 * R[3][i]), am = amp * (0.55 + 0.45 * R[4][i]);
        if (z < (p > 1.5 ? 135 : 112) && size > 0.3 && nn < (p > 2.4 ? NEAR * (low ? 0.4 : 0.6) : NEAR) && p < 3.6) { write(A, nm, nn * 16, size); ni[nn * 4] = ph; ni[nn * 4 + 1] = am; ni[nn * 4 + 2] = 0.05; ni[nn * 4 + 3] = 0; nn++; continue; }
        write(A, fm, nf * 16, size); fi[nf * 4] = ph; fi[nf * 4 + 1] = am; fi[nf * 4 + 2] = 0.05;
        fp[nf * 4] = col[i * 3]; fp[nf * 4 + 1] = col[i * 3 + 1]; fp[nf * 4 + 2] = col[i * 3 + 2]; fp[nf * 4 + 3] = pw > 3 ? smooth(span(pw, 3.3 + 0.4 * lag, 3.44 + 0.4 * lag)) : 0; nf++;
      }
      far.k.count = nf; near.k.count = nn; far.k.visible = nf > 0; near.k.visible = nn > 0;
      far.k.instanceMatrix.needsUpdate = far.aI.needsUpdate = far.aP!.needsUpdate = near.k.instanceMatrix.needsUpdate = near.aI.needsUpdate = true;

      // those that have landed
      rest.k.visible = seen && p > 2.4 && p < 3.6;
      if (rest.k.visible) { const ri = rest.aI.array as Float32Array; for (let j = 0; j < SPOTS.length; j++) { const q = SPOTS[j], g = smooth(span(p, 2.55 + j * 0.025, 2.75 + j * 0.02)) * smooth(1 - span(p, 3.12 + j * 0.01, 3.32 + j * 0.01)), l = LAND[q[0]]; A[0] = l.x + q[1]; A[1] = q[5] + 0.02 - lift; A[2] = l.z + q[2]; A[3] = Math.sin(q[3]); A[4] = 0; A[5] = Math.cos(q[3]); A[6] = 0; A[7] = 1; A[8] = 0; write(A, rest.k.instanceMatrix.array as Float32Array, j * 16, Math.max(0.001, g * q[4] * (cause === 1 ? 0.55 : cause === 2 ? 0.58 : 1))); ri[j * 4] = 0; ri[j * 4 + 1] = 0; } rest.k.instanceMatrix.needsUpdate = rest.aI.needsUpdate = true; }
    },
    dispose() { for (const k of kits) if (k) for (const g of [k.hero, k.near, k.far, k.rest, ...k.land]) g.dispose(); depth.dispose(); sweep(scene); },
  };
}
