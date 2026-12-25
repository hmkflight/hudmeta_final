/** The Long Table. Everything is laid out in straight table space (x along, z across); a bend in the shader curls it into a ring at the end. */
import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry, Quaternion, Raycaster, Scene, ShaderMaterial, ShadowMaterial, Vector2, Vector3 } from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, drawn, lerp, lights, outBack, outCubic, rnd, smooth, span, sweep, track } from '../core/kit';
import { BEND, Props, S, TURNED, bend, bendable, depthOf, dye, makeUni, toyMaterial, type Uni } from './table-kit';
import { CHAIRS, TOP, props } from './table-props';

const SP = 0.8, ROWS = 7, PLACES = ROWS * 2, LEAF = 0.4, NEW = 18, EDGE = -0.4 - NEW * LEAF - 0.2; // the new end: 18 leaves towards the visitor
const FIRST = [7, 4, 10, 3, 8, 13, 1, 6, 11, 2, 9, 0, 12, 5]; // order in which the button fills the empty places
const rowX = (k: number) => -SP * (k + 1), sideOf = (j: number) => j & 1 ? 1 : -1;
/** each cause: chairs, what stands in the middle, who sits on the seats, what is drunk */
const SETS = [
  { chairs: CHAIRS, mid: ['pot', 'loaf', 'fruit', 'jug', 'bag', 'baguettes', 'crate'], small: ['tin', 'jar', 'tin'], seats: ['bag', 'crate', 'plant', 'hat'], drink: 'mug', first: 'spindle', round: S.orange },
  { chairs: ['school', 'school', 'heart', 'school', 'stool', 'school', 'spindle', 'school'], mid: ['fruit', 'jug', 'books', 'loaf', 'lunchbox', 'pot'], small: ['milk', 'apple', 'milk'], seats: ['backpack', 'backpack', 'football', 'books'], drink: 'milk', first: 'school', round: S.red },
  { chairs: ['bentwood', 'comfy', 'ladder', 'slats', 'heart', 'bentwood', 'stool', 'spindle'], mid: ['pot', 'loaf', 'bowlStack', 'pot', 'baguettes', 'jug'], small: ['candle', 'candle', 'jar'], seats: ['hat', 'plant', 'hat', 'loaf'], drink: 'mug', first: 'bentwood', round: S.orange },
];
/** Catmull-Rom through keys half a chapter apart, so the camera never stops dead */
const rail = (p: number, k: number[]) => { const u = clamp(p * 2, 0, k.length - 1), i = Math.min(k.length - 2, Math.floor(u)), t = u - i, a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
const land = (u: number) => u < 0.55 ? 1 - (u / 0.55) ** 2 : 0.12 * Math.sin((u - 0.55) / 0.45 * Math.PI) * (1 - (u - 0.55)); // height left while dropping, with one bounce

export function make(c: Ctx): World {
  const low = c.low, NS = low ? 13 : 23, LEAVES = NS * 2 - 1, FAR = NS * SP - 0.2; // rows and leaves of bare wood
  const RINGLEN = FAR - EDGE + 0.3, R = RINGLEN / (Math.PI * 2), ANCHOR = -3.6;
  const scene = new Scene(), camera = new PerspectiveCamera(), u: Uni = makeUni();
  const { sun, hemi } = lights(scene, c.env, low, 6, '#ffffff', '#c9a27a', 2.7);
  let pal = c.palette, cause = c.cause, set = SETS[cause]; const bg = new Color();
  const kit = new Props(props(), 1100, toyMaterial(u), depthOf(u)); scene.add(kit.mesh);

  // floor that only shows shadows
  const shade = new ShadowMaterial({ opacity: 0.24 }), floor = new Mesh(new PlaneGeometry(120, 120).rotateX(-Math.PI / 2), shade); floor.receiveShadow = true; floor.position.x = 5; scene.add(floor);

  // ---------------------------------------------------------------- cloth
  const W = 1.3, HANG = 0.27, X0 = -0.46, X1 = EDGE - 0.32, uRoll = { value: X1 }, uEnd = { value: 0 };
  const weave = drawn(1024, 1216, () => {}); weave.anisotropy = low ? 4 : 12;
  const clothG = clothGeometry(X0, X1, W, HANG, low ? 1 : 2);
  const clothM = new MeshStandardMaterial({ map: weave, roughness: 0.95, side: DoubleSide });
  const cPars = 'attribute vec3 flatPos; attribute vec3 runPos; uniform float uRoll; uniform float uEnd;';
  const cMove = /* glsl */`
    { float a = flatPos.x, over = uRoll - a; vec3 dr = mix( position, runPos, uEnd );
      if (uRoll > ${(X1 - 0.6).toFixed(2)} ) { float k = smoothstep( 0., .55, -over ); vec3 fl = flatPos;
        if (over > 0.) { float r0 = .05 + .028 * sqrt( max( 0., uRoll - ${(X1 - 0.3).toFixed(2)} ) ), an = over / r0; fl.x = uRoll - r0 * sin( an ) ; fl.y = flatPos.y + r0 * ( 1. - cos( an ) ) * ( 1. + .002 * an ); k = 0.; }
        dr = mix( fl, dr, k ); }
      transformed = dr; }`;
  const ROLLN = /* glsl */`vec3 transformedNormal = objectNormal; { float over = uRoll - flatPos.x; if (uRoll > ${(X1 - 0.6).toFixed(2)} && over > 0.) { float an = over / ( .05 + .028 * sqrt( max( 0., uRoll - ${(X1 - 0.3).toFixed(2)} ) ) ); transformedNormal = vec3( sin( an ), cos( an ), 0. ); }
    if (flatPos.x < ${(X1 + 0.3).toFixed(2)} && abs( flatPos.z ) < .66) transformedNormal = normalize( mix( transformedNormal, vec3( 0., 1., 0. ), uEnd ) ); }
transformedNormal = normalMatrix * transformedNormal;`;
  clothM.onBeforeCompile = s => {
    bendable(s as never, u, cPars, cMove); s.uniforms.uRoll = uRoll; s.uniforms.uEnd = uEnd;
    s.vertexShader = s.vertexShader.replace('#include <defaultnormal_vertex>', () => TURNED(ROLLN));
  };
  clothM.customProgramCacheKey = () => 'table-cloth';
  const cloth = new Mesh(clothG, clothM); cloth.castShadow = cloth.receiveShadow = true; cloth.frustumCulled = false;
  cloth.customDepthMaterial = depthOf(u, cPars, cMove, { uRoll, uEnd }); (cloth.customDepthMaterial as MeshStandardMaterial).side = DoubleSide; scene.add(cloth);

  // ---------------------------------------------------------------- steam
  const STEAM = 9, sg = new InstancedBufferGeometry(), sp = new PlaneGeometry(1, 1, 1, 14); sg.index = sp.index; sg.setAttribute('position', sp.getAttribute('position')); sg.setAttribute('uv', sp.getAttribute('uv'));
  const sAt = new InstancedBufferAttribute(new Float32Array(STEAM * 4), 4), sK = new InstancedBufferAttribute(new Float32Array(STEAM * 3), 3); sg.setAttribute('at', sAt); sg.setAttribute('k', sK); sg.instanceCount = STEAM;
  const steamM = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uBend: u.uBend, uCol: { value: new Color('#fff') } },
    vertexShader: `attribute vec4 at; attribute vec3 k; uniform float uT; varying vec2 vUv; varying float vA; ${BEND}
      void main(){ vUv = uv; vA = k.y; float h = uv.y, th; vec3 w = bendAt( at.xyz, th ); vec4 m = viewMatrix * vec4( w, 1. ); float s = at.w, ph = k.x * 6.3 - uT * 1.15;
        float wide = ( .02 + .13 * sin( pow( h, .8 ) * 3.14 ) ) * k.z; m.x += ( position.x * wide + ( sin( h * ( 8.5 + 1.5 * k.x ) + ph ) - sin( ph ) * ( 1. - h ) ) * ( .05 + .07 * h ) ) * s; m.y += h * s; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vUv; varying float vA; uniform vec3 uCol; void main(){ float e = 1. - abs( vUv.x * 2. - 1. ); float a = smoothstep( 0., .42, e ) * smoothstep( 0., .2, vUv.y ) * ( 1. - smoothstep( .55, 1., vUv.y ) ); gl_FragColor = vec4( uCol, a * vA ); }`,
  });
  const steam = new Mesh(sg, steamM); steam.frustumCulled = false; steam.renderOrder = 3; scene.add(steam);
  let sn = 0; const wisp = (x: number, y: number, z: number, size: number, a: number, seed: number) => { for (let i = 0; i < 3 && sn < STEAM; i++, sn++) { sAt.setXYZW(sn, x + (i - 1) * 0.19 * size, y, z + (i % 2) * 0.03, size * [0.62, 0.95, 0.5][i]); sK.setXYZ(sn, rnd(seed, i + 4) + i * 0.31, a * (0.55 + 0.35 * rnd(seed, i + 9)), 1); } };

  // ---------------------------------------------------------------- paint
  const chairInk = [0, 2, 3, 1, S.pine, 0, 2, 5, 3, 1]; // palette slots chairs are painted with
  const paintAll = (p: Palette) => {
    pal = p; dye(u, p.c); bg.set(p.bg); shade.color.set(p.bg).lerp(new Color('#1c0d06'), 0.82); clothArt(weave, p, cause);
    const dark = bg.getHSL({ h: 0, s: 0, l: 0 }).l < 0.4; shade.opacity = dark ? 0.42 : 0.26; hemi.groundColor.set(p.bg).lerp(new Color('#ffffff'), 0.35);
  };

  // ---------------------------------------------------------------- choreography
  const order = [...FIRST]; let acts0 = 0; const slotOf = new Int8Array(PLACES);
  const eye = new Vector3(), aim = new Vector3(), sunAt = new Vector3(), dir = new Vector3(-0.48, 0.78, 0.42).normalize(), m = new Matrix4(), q = new Quaternion(), ax = new Vector3(), pv = new Vector3(), one = new Vector3(1, 1, 1), spin = new Quaternion(), Y = new Vector3(0, 1, 0);
  const KX = [-0.95, -2.75, -3.25, -6.4, -8.6, -10.4, -9.3, -10.6, 0], KY = [1.34, 1.95, 2.25, 4.6, 6.9, 4.8, 1.9, 5.6, 0], KZ = [1.72, 1.25, 0.4, 0.8, 1.25, 0.2, -0.3, 6.6, 0];
  const LX = [0.02, 0.8, 2.5, -0.6, -4.05, -5.8, -7.0, -4.6, 0], LY = [0.79, 0.62, 0.5, 0.4, 0.6, 0.75, 1.02, 0.5, 0.2], LZ = [-0.08, -0.02, 0.02, 0, 0, 0, 0, -1.6, 0];

  /** a plate that falls flat-ish, then rolls round its rim like a coin until it lies still; v = seconds after release */
  const coin = (x: number, z: number, v: number, a: number, seed: number) => {
    const fall = 0.3, f = clamp(v / fall), w = clamp((v - fall) / 1.25), tilt = v < fall ? 0.34 : 0.34 * (1 - w) ** 1.6, spinA = seed * 6 + v * 7 + w * w * 34, y = TOP + 0.006 + (1 - f * f) * 1.15 + Math.sin(tilt) * 0.19;
    ax.set(Math.cos(spinA), 0, Math.sin(spinA)); q.setFromAxisAngle(ax, tilt); spin.setFromAxisAngle(Y, seed * 9 + Math.min(v, 1.6) * 1.2); q.multiply(spin);
    kit.addM('plate', m.compose(pv.set(x, y, z), q, one), a, S.enamel, 1, seed);
  };
  /** something that drops onto a surface; k = 0..1 */
  const fallTo = (n: string, x: number, y: number, z: number, k: number, ry: number, s: number, a: number, b: number, seed: number, h = 0.8) => { if (k <= 0) return; kit.add(n, x, y + land(k) * h, z, ry + (1 - k) * 0.5, s * Math.min(1, k * 5), a, b, seed); };
  const chairAt = (n: string, x: number, side: number, k: number, back: number, turn: number, a: number, seed: number) => {
    if (k <= 0) return; const far = (1 - smooth(clamp(k * 1.15))) * 0.95, y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.3 * (1 - k * 0.75);
    kit.add(n, x, y, side * (0.82 + back + far), (side > 0 ? 0 : Math.PI) + turn + (1 - k) * 0.7 * side, outBack(clamp(k * 3), 1.1), a, a === 5 ? 0 : 5, seed, k < 1 ? Math.sin(k * Math.PI * 2) * 0.12 : 0);
  };
  const setting = (x: number, side: number, k: number, i: number, wide = 1) => { // one full place on the wood; k runs 0..1
    if (k <= 0) return; const z = side * 0.4 * wide, ry = side > 0 ? 0 : Math.PI, f = side, a = [0, 2, 3, 0, 2][i % 5], jig = (rnd(i, 2) - 0.5) * 0.06, y = TOP;
    if (cause === 1 && i > 0 && i % 3 !== 1) fallTo('tray', x, y, z, clamp(k * 2.2), ry + jig, 0.92, [2, 0, 3, 5][i % 4], S.enamel, i);
    else { fallTo('plate', x, y, z, clamp(k * 2.4), jig, 1, a, S.enamel, i); if (i === 0 || i % 4 !== 2) fallTo('bowl', x, y + 0.009, z, clamp(k * 2.2 - 0.5), i ? jig * 9 : 0.4, 1, [2, 0, 3, 2, 5][i % 5], cause === 1 ? [S.milk, S.orange][i & 1] : [S.soup, S.lettuce, S.orange][i % 3], i); else fallTo(cause === 1 ? 'apple' : 'bun', x, y + 0.01, z, clamp(k * 2.2 - 0.5), jig * 9, 1.25, 0, 1, i); }
    const t = clamp(k * 2.4 - 0.8); fallTo('fork', x - f * 0.262, y, z, t, ry + jig, 1, i % 2 ? 0 : 4, 1, i, 0.4); fallTo('knives', x + f * 0.24, y, z, clamp(k * 2.4 - 1), ry - jig, 1, i % 2 ? 0 : 4, 1, i, 0.4);
    if (i === 0 || i % 3 === 0) fallTo('napkin', x - f * 0.35, y, z + f * 0.015, clamp(k * 2.4 - 1.1), ry + 0.12, 1, i % 2 ? 2 : 0, 1, i, 0.3);
    if (i === 0 || i % 5 !== 3) fallTo(set.drink, x + f * 0.235, y, z - f * 0.2, clamp(k * 2.4 - 1.3), ry + 0.5 + jig * 20, 1, [3, 0, 2][i % 3], S.walnut, i, 0.5);
  };
  const middle = (x: number, k: number, i: number) => { const n = set.mid[i % set.mid.length]; fallTo(n, x, TOP, (rnd(i, 3) - 0.5) * 0.06, k, n === 'crate' || n === 'bag' || n === 'loaf' ? 1.45 + rnd(i, 5) * 0.4 : rnd(i, 5) * 6, n === 'crate' ? 0.72 : n === 'pot' ? 1.05 : 0.95, [0, 2, 3, 0][(i >> 1) % 4], n === 'fruit' ? set.round : n === 'pot' ? (i & 1 ? S.soup : S.orange) : 5, i, 1.1); };
  const smalls = (x: number, k: number, i: number) => { const n = set.small[i % 3]; fallTo(n, x + 0.02, TOP, (rnd(i, 6) - 0.5) * 0.12, k, rnd(i, 7) * 6, 1, [2, 0, 3][i % 3], [3, S.red, 5][i % 3], i, 0.7); if (i % 2) fallTo(n, x - 0.1, TOP, 0.02 + (rnd(i, 8) - 0.5) * 0.1, clamp(k * 1.4 - 0.3), rnd(i, 9) * 6, 0.94, [0, 3, 2][i % 3], [S.lettuce, 0, S.carrot][i % 3], i + 40, 0.7); };
  const sitter = (x: number, side: number, k: number, i: number) => { const n = set.seats[i % set.seats.length], z = side * 0.85; if (n === 'crate') fallTo(n, x, 0.465, z, k, 0, 0.82, 0, 1, i, 0.9); else fallTo(n, x, 0.465, z + (n === 'backpack' ? side * 0.03 : 0), k, side > 0 ? 0 : Math.PI, n === 'bag' ? 1.05 : n === 'backpack' ? 1 : 1.05, [0, 2, 3, 5][(i * 7 >> 2) % 4], [3, 5, 0, 2][(i * 5 >> 1) % 4], i, 0.9); };

  const gifts = (p: number) => { // three piles at the head of the table, seen from the end
    const a = span(p, 2.5, 2.68), b = span(p, 2.6, 2.78), d = span(p, 2.7, 2.9), out = 1, F = -Math.PI / 2; if (a <= 0 || out <= 0) return;
    const T = TOP + 0.006;
    if (cause === 0) {
      fallTo('bag', -7.17, T, -0.44, a, F + 0.15, 1, 0, 1, 3, 0.9);
      fallTo('crate', -7.11, T, -0.06, b, F - 0.1, 0.9, 0, 1, 4, 0.9); if (b >= 0.5) { fallTo('tin', -7.40, T, 0.13, clamp(b * 2 - 1), F, 1, 2, 3, 5, 0.6); fallTo('jar', -7.38, T, -0.02, clamp(b * 2 - 1.1), F, 1, 0, 3, 6, 0.6); fallTo('baguettes', -7.10, T + 0.155, -0.02, clamp(b * 2 - 1.2), F + 0.05, 0.72, 0, 1, 7, 0.6); }
      fallTo('shelf', -6.88, T, 0.42, d, F - 0.22, 1, 0, 1, 8, 1.1); const e = span(p, 2.8, 2.94), ca = Math.cos(F - 0.22), sa = Math.sin(F - 0.22);
      for (let i = 0; i < 14; i++) { const r = i < 5 ? 0 : i < 9 ? 1 : 2, n = r === 1 ? 'jar' : 'tin', k = r === 0 ? i : r === 1 ? i - 5 : i - 9, lx = r === 1 ? -0.19 + k * 0.125 : -0.205 + k * 0.102, lz = 0.012; fallTo(n, -6.88 + lx * ca + lz * sa, T + 0.043 + r * 0.216, 0.42 - lx * sa + lz * ca, clamp(e * 2.4 - i * 0.1), F + rnd(i) * 0.5 - 0.4, 0.98, [0, 2, 3, 2, 0][(i + r) % 5], [3, S.carrot, S.red, S.lettuce][(i * 3 + r) % 4], i, 0.05); }
    } else if (cause === 1) {
      fallTo('plate', -7.17, T, -0.42, a, 0, 1, 0, 1, 1, 0.9); fallTo('bowl', -7.17, T + 0.009, -0.42, clamp(a * 1.6 - 0.5), 0, 1, 2, S.milk, 2, 0.9); fallTo('milk', -7.05, T, -0.2, clamp(a * 1.6 - 0.6), F + 0.4, 0.95, 0, 1, 3, 0.9);
      for (let i = 0; i < 4; i++) fallTo('lunchbox', -7.05, T + i * 0.108, 0.02 + (i % 2) * 0.012, clamp(b * 1.8 - i * 0.24), F + [0.12, -0.1, 0.16, -0.04][i], 0.98, [0, 2, 3, 0][i], [5, 3, 1, 2][i], i, 0.9);
      fallTo('tier', -6.85, T, 0.4, d, 0, 0.92, 0, 1, 4, 1.1); const e = span(p, 2.78, 2.94); let n = 0; for (let r = 0; r < 3; r++) { const c0 = [6, 5, 3][r], ra = [0.21, 0.14, 0.075][r] * 0.92, y = T + [0.05, 0.28, 0.49][r] * 0.92; for (let i = 0; i < c0; i++, n++) { const an = i / c0 * 6.283 + r * 0.5 + 0.3; fallTo((i + r) % 2 ? 'milk' : 'bowl', -6.85 + Math.cos(an) * ra, y, 0.4 + Math.sin(an) * ra, clamp(e * 2.2 - n * 0.08), an, r === 2 ? 0.45 : 0.56, [0, 2, 3][(i + r) % 3], [S.milk, S.orange][i & 1], n, 0.5); } }
    } else {
      for (let i = 0; i < 5; i++) fallTo('bowl', i < 3 ? -7.25 + (i === 1 ? 0.1 : 0) : -7.21, T + (i < 3 ? 0 : 0.0), 0, 0, 0, 1, 0, 1, i);
      const B5: [number, number, number][] = [[-7.33, 0, -0.5], [-7.35, 0, -0.31], [-7.15, 0, -0.54], [-7.15, 0, -0.36], [-7.24, 0.075, -0.43]]; for (let i = 0; i < 5; i++) fallTo('bowl', B5[i][0], T + B5[i][1], B5[i][2], clamp(a * 1.8 - i * 0.18), i, 0.66, [0, 2, 3, 2, 0][i], [S.soup, S.orange, S.lettuce, S.soup, S.orange][i], i, 0.8);
      fallTo('pot', -7.10, T, -0.05, b, -2.2, 1.0, 0, S.soup, 3, 0.9);
      fallTo('pot', -6.83, T, 0.36, d, -2.0, 1.55, 2, S.orange, 4, 1.1); const e = span(p, 2.78, 2.95); fallTo('bowlStack', -7.27, T, 0.42, clamp(e * 2), 0, 0.72, 0, 3, 5, 0.7); fallTo('candle', -7.30, T, 0.17, clamp(e * 2 - 0.4), 0, 1.25, 3, 1, 6, 0.7); fallTo('candle', -7.17, T, 0.6, clamp(e * 2 - 0.6), 0, 1.5, 0, 1, 7, 0.7); fallTo('loaf', -7.37, T, 0.29, clamp(e * 2 - 0.8), F, 0.55, 0, 1, 8, 0.7);
    }
  };

  const ray = new Raycaster(), hit = new Vector3(), ndc = new Vector2(), top = new Plane(new Vector3(0, 1, 0), -TOP);
  const world: World = {
    scene, camera, fov: 35,
    paint: paintAll,
    cause(i) { cause = i; set = SETS[i]; clothArt(weave, pal, i); },
    alive: s => s.p < 1.6 || s.p > 2.8 || s.since < 2.4,
    frame(s: State) {
      const p = s.p, wide = c.renderer; scene.background = null; wide.setClearColor(bg, 1); acts0 = s.acts;
      // --- bend and light
      const curl = smooth(span(p, 3.12, 3.92)), k = curl / R; u.uBend.value.set(k, ANCHOR); u.uFlick.value = Math.sin(s.t * 9) * 0.6 + Math.sin(s.t * 23) * 0.4;
      const fx = lerp(track(p, [0, 4.6, -4, -6.8, ANCHOR]), ANCHOR, smooth(span(p, 3.1, 3.7))), fz = -R * smooth(span(p, 3.2, 3.9)), r = lerp(track(Math.min(p, 3), [1.7, 6.6, 4.8, 2]), R + 2.2, smooth(span(p, 3.0, 3.6)));
      sunAt.set(fx, 0, fz); sun.target.position.copy(sunAt); sun.position.copy(sunAt).addScaledVector(dir, 16); sun.target.updateMatrixWorld();
      const sc = sun.shadow.camera; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 4; sc.far = 34; sc.updateProjectionMatrix(); sun.shadow.normalBias = 0.006 + r * 0.0035; sun.shadow.radius = 4;
      // --- camera
      const a = camera.aspect || 1, need = Math.max(12 * (R / 4.1) / Math.max(1, a), 8.6 * (R / 4.1)) / 0.63; KX[8] = ANCHOR - 0.42 * need * 0.62; KY[8] = 0.66 * need; KZ[8] = -R + need * 0.69; LX[8] = ANCHOR; LZ[8] = -R + 0.25; LY[8] = -0.1;
      eye.set(rail(p, KX), rail(p, KY), rail(p, KZ)); aim.set(rail(p, LX), rail(p, LY), rail(p, LZ)); const tall = camera.view ? smooth(span(camera.view.height / camera.view.width, 0.95, 1.3)) : 0; // portrait: keep the table's end above the words
      if (tall > 0) { const w2 = smooth(clamp(1.6 - Math.abs(p - 2) * 1.6)), w3 = smooth(clamp(1 - Math.abs(p - 3) * 1.4)), w0 = smooth(clamp(1 - p)); aim.x -= tall * (0.8 * w2 + 0.5 * smooth(clamp(1 - Math.abs(p - 1.5) * 2))); eye.sub(aim).multiplyScalar(1 + tall * (0.12 + 0.16 * w2 + 0.22 * w3 + 0.24 * w0) * (1 - smooth(span(p, 3, 4)))).add(aim); aim.y -= tall * (0.1 * (1 - smooth(span(p, 1, 2))) + 0.34 * w3 + 0.08 * w0); }
      const far = eye.distanceTo(aim);
      camera.up.set(0, 1, 0); camera.position.copy(eye); camera.position.y += -s.py * far * 0.018; camera.position.x += s.px * far * 0.012; camera.position.z += s.px * far * 0.022; camera.lookAt(aim); camera.updateMatrixWorld();
      const px = (camera.view?.height ?? 700) * 1.6 * (camera.view ? camera.view.fullHeight / camera.view.height : 1); kit.begin(camera.position, k, ANCHOR, px * (low ? 0.68 : 0.5)); kit.fine = lerp(low ? 1.45 : 1.14, low ? 0.8 : 0.48, smooth(clamp(1.6 - Math.abs(p - 2) * 2.2)));

      // --- the wood, leaf by leaf away from the first place, then a new end towards the visitor
      const G = Math.pow(span(p, 0.05, 0.92), 1.7) * (LEAVES + 16), open = smooth(span(p, 0.03, 0.3)), wideT = lerp(0.6, 1, open), shortT = lerp(0.62, 1, open), under = 1 - 0.62 * smooth(span(p, 1.62, 1.74));
      let hi = -9; for (let j = -1; j < LEAVES; j++) { const t = j < 1 ? 1 : clamp((G - (j - 1)) / 2.4); if (t <= 0) break; const e = outBack(t, 1.5), x = LEAF * (j - 1 + e) * (j < 2 ? shortT : 1), y = TOP - 0.055 * (1 - smooth(span(t, 0.55, 0.95))) * (t < 1 ? 1 : 0); kit.add('leaf', x, y, 0, 0, [j < 2 ? shortT : 1, 1, wideT], 1, 1, j * 1.7 + 3); hi = Math.max(hi, x + 0.2 * (j < 2 ? shortT : 1)); }
      const cap = lerp(0.6, 1, open); kit.add('cap', hi - 0.002, TOP, 0, 0, [Math.max(0.01, cap * (1 - smooth(span(p, 3.55, 3.85)))), 1, wideT], 1, 1, 5);
      const N = span(p, 1.04, 1.5) * (NEW + 3); let lo = -0.6 * shortT; for (let j = 0; j < NEW; j++) { const t = clamp((N - j) / 2.6); if (t <= 0) break; const e = outBack(t, 1.5), x = -0.4 - LEAF * (j + e), y = TOP - 0.055 * (1 - smooth(span(t, 0.55, 0.95))) * (t < 1 ? 1 : 0); kit.add('leaf', x, y, 0, 0, 1, 1, 1, j * 2.3 + 60); lo = Math.min(lo, x - 0.2); }
      kit.add('cap', lo + 0.002, TOP, 0, Math.PI, [cap * under, 1, wideT * (1 - (1 - under) * 0.1)], 1, 1, 9);
      for (let x = -0.4; x < FAR - 0.1; x += 1.6) { const t = x < 0 ? 1 : clamp((G - x / LEAF) / 4); if (t > 0) kit.add('trestle', x < 0 ? x * shortT : x, 0, 0, 0, [1, t < 1 ? outBack(t, 1.2) : 1, wideT], 1, 1, x); } if (G < 6) kit.add('trestle', lerp(0.3, 1.2, smooth(clamp(G / 6))), 0, 0, 0, [1, 1, wideT], 1, 1, 2);
      for (let i = 0; i < 4; i++) { const x = -1.6 - i * 1.95, t = clamp((N - (-x - 0.4) / LEAF) / 3); if (t > 0) kit.add('trestle', x, 0, 0, 0, [1, t < 1 ? outBack(t, 1.2) : 1, 1], 1, 1, i + 8); }

      // --- first place, then everyone else
      const firstZ = lerp(0.3, 1, open); chairAt(set.first, 0, -1, 1, lerp(-0.3, 0.02, open), 0.16, cause === 1 ? 2 : 0, 1); setting(0, -1, 1, 0, firstZ);
      const seat3 = span(p, 3.2, 3.7);
      for (let i = 1; i < NS * 2; i++) {
        const row = i >> 1, side = i & 1 ? 1 : -1, x = row * SP + (rnd(i, 1) - 0.5) * 0.05, g = G - row * 2 - 1.2 - (i & 1) * 0.6, kc = clamp(g / 3.4); if (kc <= 0) break; const ci = i * 5 + (i >> 3);
        chairAt(set.chairs[ci % set.chairs.length], x, side, kc, rnd(i, 4) * 0.07, (rnd(i, 5) - 0.5) * 0.34, chairInk[(i * 7 + (i >> 2)) % 10], i); setting(x, side, clamp((g - 2.6) / 4.2), i);
        const early = i % 5 === 2 || i % 7 === 4; sitter(x, side, early ? clamp((g - 3.6) / 3) : clamp(seat3 * 3 - (row / NS) * 2), i);
      }
      sitter(0, -1, clamp(seat3 * 3), 5);
      for (let r2 = 0; r2 < NS; r2++) { const g = G - r2 * 2 - 6; if (g <= 0) break; if (r2 < NS - 1) middle(r2 * SP + 0.4, clamp(g / 3.6), r2 + (cause === 0 ? 0 : 1)); if (r2) smalls(r2 * SP, clamp((g - 1) / 3), r2); }

      // --- the new end: cloth, empty chairs, and the places the visitor sets
      cloth.visible = p > 1.36; uRoll.value = lerp(X0 - 0.12, X1 - 0.75, smooth(span(p, 1.38, 1.74))); uEnd.value = smooth(span(p, 3.4, 3.8)); cloth.position.y = 0;
      const Tc = TOP + 0.005; for (let j = 0; j < PLACES; j++) slotOf[order[j]] = j;
      const full = p > 2.2 ? span(p, 2.22, 2.62) * (PLACES + 5) : 0, live = Math.min(s.acts, PLACES); let laid = live;
      for (let j = 0; j < PLACES; j++) {
        const row = j >> 1, side = sideOf(j), x = rowX(row), kc = clamp((span(p, 1.52, 1.9) * 9 - row - (j & 1) * 0.4) / 2); if (p < 1.5) break;
        const n = slotOf[j], last = n === (s.acts - 1) % PLACES && s.acts > 0; let v = -1; if (n < live) v = last && s.acts <= PLACES ? s.since : 99; else if (full > 0) { v = (full - (PLACES - 1 - row * 2)) * 0.45; if (v > 0) laid++; }
        const tuck = v < 0 ? 0 : smooth(clamp((v - 0.9) / 0.6)); chairAt(set.chairs[(j * 3 + 1) % set.chairs.length], x, side, kc, 0.17 * (1 - tuck) + 0.02, (rnd(j, 15) - 0.5) * 0.5 * (1 - tuck), chairInk[(j * 7 + 3) % 10], j + 80); sitter(x, side, clamp(seat3 * 3 - 0.3 - row * 0.1), j + 3);
        if (v < 0) continue; const z = side * 0.4, ry = side > 0 ? 0 : Math.PI, col = [0, 2, 3][(j * 5 >> 1) % 3];
        if (v < 1.6) coin(x, z, v, col, j + 0.3); else kit.add('plate', x, Tc, z, j * 1.3, 1, col, S.enamel, j);
        fallTo('fork', x - side * 0.262, Tc, z, clamp((v - 0.75) / 0.45), ry, 1, col, 1, j, 0.5); fallTo('knives', x + side * 0.24, Tc, z, clamp((v - 0.95) / 0.45), ry, 1, col, 1, j, 0.5);
        fallTo(set.drink, x + side * 0.235, Tc, z - side * 0.2, clamp((v - 1.2) / 0.5), ry + 0.6, 1, [3, 0, 2][j % 3], S.walnut, j, 0.6);
        const extra = Math.floor((s.acts - 1 - n) / PLACES); if (extra > 0 && p < 3.05) fallTo(cause === 1 ? 'apple' : 'bun', x, Tc + 0.012, z, last ? clamp(s.since / 0.7) : 1, j, 1.2, 0, 1, j, 0.9);
        else fallTo('bowl', x, Tc + 0.009, z, clamp(span(p, 3.02, 3.3) * 4 - row * 0.4), j, 1, [2, 0, 3][j % 3], [S.soup, S.orange, S.lettuce][j % 3], j, 0.7);
      }
      if (p > 1.6) for (let i = 0; i < 3; i++) middle([-1.2, -2.8, -4.4][i], clamp((span(p, 1.7, 1.95) * 5 - i) / 2), i + 1);
      if (p > 1.7 && p < 2.7) { const drop0 = span(p, 1.74, 1.98) * (PLACES + 4); for (let i = 0; i < PLACES - laid; i++) { const t = clamp((drop0 - i) / 3); fallTo('plate', -6.62 + (rnd(i, 21) - 0.5) * 0.012, Tc + i * 0.0145, (rnd(i, 22) - 0.5) * 0.012, t, i, 1, [0, 2, 3][i % 3], S.enamel, i, 0.6); } }
      gifts(p);
      const ex = span(p, 3.66, 3.92); if (ex > 0) { const cx = ANCHOR + lerp(-0.9, R * 1.25, tall), cz = lerp(1.86, 2.1, tall), y = Math.abs(Math.sin(ex * Math.PI * 2)) * 0.35 * (1 - ex * 0.7); kit.add(cause === 1 ? 'school' : cause === 2 ? 'comfy' : 'ladder', cx, y, cz + (1 - smooth(ex)) * 1.2, lerp(1.0, 1.7, tall), outBack(clamp(ex * 3), 1.1) * 1.25, cause === 1 ? 0 : 0, 5, 77); }
      kit.end();

      // --- steam over the first bowl, the nearest pots, and the big pot
      sn = 0; const near = 1 - smooth(span(p, 0.9, 1.3)); if (near > 0) wisp(0, TOP + 0.1, -0.4 * firstZ, 0.5, near * 1.05, 1); if (p > 2.85 && cause === 2) { const v = span(p, 2.9, 3) * (1 - span(p, 3.3, 3.6)); wisp(-6.55, TOP + 0.19, -0.05, 0.4, v * 0.7, 2); wisp(-6.28, TOP + 0.28, 0.36, 0.55, v * 0.7, 3); }
      const lateS = smooth(span(p, 3.6, 3.9)); if (lateS > 0) { wisp(0.4, TOP + 0.2, 0, 1.3, lateS * 0.6, 4); }
      for (let i = sn; i < STEAM; i++) sK.setXYZ(i, 0, 0, 0); sAt.needsUpdate = sK.needsUpdate = true; steamM.uniforms.uT.value = s.t; steam.visible = sn > 0;
    },
    touch(x, y, drag) {
      if (drag) return false; ray.setFromCamera(ndc.set(x, y), camera); if (!ray.ray.intersectPlane(top, hit)) return false; if (Math.abs(hit.z) > 1.7 || hit.x > 0.6 || hit.x < EDGE - 0.6) return false;
      const n = acts0 % PLACES; let best = n, bd = 1e9; for (let i = n; i < PLACES; i++) { const j = order[i], d = (rowX(j >> 1) - hit.x) ** 2 + (sideOf(j) * 0.4 - hit.z) ** 2; if (d < bd) { bd = d; best = i; } }
      const t = order[n]; order[n] = order[best]; order[best] = t; return true;
    },
    dispose() { sweep(scene); weave.dispose(); kit.mesh.dispose(); (kit.mesh.customDepthMaterial as MeshStandardMaterial).dispose(); (cloth.customDepthMaterial as MeshStandardMaterial).dispose(); },
  };
  paintAll(c.palette); return world;
}

/** A cloth over a rounded table end: flat sheet, draped sheet, and the sheet with its end laid along the table for the ring. */
function clothGeometry(x0: number, x1: number, W: number, hang: number, q: number) {
  const len = x0 - x1 + hang, half = W / 2 + hang, bs: number[] = []; const flatN = 2 * q, fallN = 3 * q;
  for (let i = 0; i <= fallN; i++) bs.push(-half + hang * i / fallN); for (let i = 1; i <= flatN; i++) bs.push(-W / 2 + W * i / flatN); for (let i = 1; i <= fallN; i++) bs.push(W / 2 + hang * i / fallN);
  const list: { a: number; n: number }[] = [], step = q > 1 ? 0.08 : 0.16, cut = (n: number) => n < 0 ? x0 : Math.max(x0 - len, -0.4 - 0.8 * n); // each repeat of the print has its own rows
  for (let n = -1; cut(n) > x0 - len + 1e-6; n++) { const a = cut(n), e = cut(n + 1), k = Math.max(1, Math.round((a - e) / step)); for (let i = 0; i <= k; i++) list.push({ a: lerp(a, e, i / k), n }); }
  const V = list.length * bs.length, pos = new Float32Array(V * 3), run = new Float32Array(V * 3), fl = new Float32Array(V * 3), uv = new Float32Array(V * 2), ix: number[] = []; const RC = 0.24, T = TOP + 0.0035, o = [0, 0, 0];
  const drape = (a: number, b: number, end: boolean) => {
    let nx = 0, nz = 0, d = 0, ex = a, ez = b; const hw = W / 2 + 0.016, cx = x1 + RC, cz = hw - RC;
    if (end && a < cx && Math.abs(b) > cz) { const dx = a - cx, dz = Math.abs(b) - cz, l = Math.hypot(dx, dz) || 1; if (l > RC) { d = l - RC; nx = dx / l; nz = dz / l * Math.sign(b); ex = cx + nx * RC; ez = Math.sign(b) * cz + nz * RC; } }
    else if (Math.abs(b) > hw) { d = Math.abs(b) - hw; nz = Math.sign(b); ez = nz * hw; } else if (end && a < x1) { d = x1 - a; nx = -1; ex = x1; }
    const s = nx ? ez * 9 + ex * 3 : ex * 8.5 + (b > 0 ? 1 : 0), t = Math.min(1, d / hang), rad = 0.024, an = Math.min(d / rad, 1.45), out = Math.sin(an) * rad + Math.max(0, d - rad * 1.45) * 0.16 + t * t * (Math.sin(s * 1.9) * 0.022 + Math.sin(s * 3.7 + 1) * 0.008), dn = (1 - Math.cos(an)) * rad + Math.max(0, d - rad * 1.45) * 0.985;
    o[0] = ex + nx * out; o[1] = T - dn; o[2] = ez + nz * out;
  };
  list.forEach(({ a, n }, i) => bs.forEach((b, j) => {
    const v = i * bs.length + j; drape(a, b, true); pos.set(o, v * 3); drape(a, b, false); run.set(o, v * 3); fl.set([a, T, b], v * 3);
    const tx = (-0.4 - 0.8 * n - a) / 0.8, plain = n < 0 || n >= ROWS; uv[v * 2] = clamp(plain ? (n < 0 ? (a - x0) / -0.8 + 0.925 : tx) : tx) * 0.5 + (plain ? 0.5 : 0); uv[v * 2 + 1] = (b + 0.95) / 1.9;
    if (i && j) { const p = v - bs.length; if (list[i - 1].n === n) ix.push(p - 1, p, v, p - 1, v, v - 1); }
  }));
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('runPos', new BufferAttribute(run, 3)); g.setAttribute('flatPos', new BufferAttribute(fl, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const nn = g.getAttribute('normal'); let flip = 0; for (let i = 0; i < nn.count; i++) flip += nn.getY(i); if (flip < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.setIndex(ix); g.computeVertexNormals(); }
  return g;
}

/** one repeat of the cloth (0.8 along, 1.9 across) with two embroidered places on the left half, plain weave on the right */
function clothArt(tex: ReturnType<typeof drawn>, p: Palette, cause: number) {
  const [c0, c1, c2, c3] = p.c; const far = (a: string, b: string) => { const x = new Color(a), y = new Color(b); return Math.abs(x.r - y.r) + Math.abs(x.g - y.g) + Math.abs(x.b - y.b); }, pale = far(c0, c1) < 0.7; // a cream first colour would vanish on the cream cloth
  const main = cause === 1 || pale ? c2 : c0, mat = pale ? p.c[5] : cause === 1 ? c0 : c2;
  tex.redraw((g, w, h) => {
    const U = 512 / 0.8; g.fillStyle = c1; g.fillRect(0, 0, w, h);
    if (cause === 0) { const n = U * 0.1; g.fillStyle = main; g.globalAlpha = 0.64; for (let x = 0; x < w; x += n * 2) g.fillRect(x, 0, n, h); for (let y = h / 2 - n / 2 - n * 12; y < h; y += n * 2) g.fillRect(0, y, w, n); g.globalAlpha = 1; } // gingham
    else if (cause === 1) { const n = U * 0.2; g.fillStyle = main; g.globalAlpha = 0.95; for (let y = h / 2 - n / 2 - n * 6, i = 0; y < h; y += n, i++) if (i % 2) g.fillRect(0, y, w, n); g.globalAlpha = 1; g.fillStyle = c3; for (let y = h / 2 - n / 2 - n * 6; y < h; y += n) g.fillRect(0, y - 4, w, 8); }
    else { const s = (y: number, t: number, c: string) => { g.fillStyle = c; g.fillRect(0, h / 2 + y * U - t * U / 2, w, t * U); g.fillRect(0, h / 2 - y * U - t * U / 2, w, t * U); }; s(0.0, 0.03, c2); s(0.055, 0.016, main); s(0.665, 0.06, main); s(0.74, 0.02, c2); s(0.8, 0.08, main); for (const y of [0.12]) s(y, 0.012, c3); }
    // hem
    g.fillStyle = main; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26); g.strokeStyle = c1; g.lineWidth = 4; g.setLineDash([13, 9]); for (const y of [36, h - 36]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.setLineDash([]);
    // threads
    g.globalAlpha = 0.05; g.fillStyle = '#2a1206'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1.6, h); g.globalAlpha = 0.045; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.6); g.globalAlpha = 1;
    // an empty place: linen round with stitched rim and stitched fork and knife
    for (const d of [-1, 1]) {
      g.save(); g.translate(256, h / 2 + d * 0.4 * U); if (d < 0) g.rotate(Math.PI);
      g.fillStyle = 'rgba(40,16,6,.16)'; g.beginPath(); g.arc(3, 5, 0.206 * U, 0, 7); g.fill(); g.fillStyle = mat; g.beginPath(); g.arc(0, 0, 0.212 * U, 0, 7); g.fill(); g.globalAlpha = 0.16; g.strokeStyle = '#fff'; g.lineWidth = 3; for (let r = 10; r < 0.2 * U; r += 11) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.globalAlpha = 1;
      g.strokeStyle = c1; g.lineCap = 'round'; g.lineWidth = 6; g.setLineDash([14, 11]); g.beginPath(); g.arc(0, 0, 0.19 * U, 0, 7); g.stroke();
      g.setLineDash([]); g.lineWidth = 10; g.strokeStyle = '#fffaf0'; const cut = () => { g.beginPath(); g.moveTo(-0.262 * U, 0.09 * U); g.lineTo(-0.262 * U, -0.03 * U); g.moveTo(-0.285 * U, -0.1 * U); g.lineTo(-0.285 * U, -0.05 * U); g.quadraticCurveTo(-0.262 * U, -0.02 * U, -0.239 * U, -0.05 * U); g.lineTo(-0.239 * U, -0.1 * U); g.moveTo(-0.262 * U, -0.1 * U); g.lineTo(-0.262 * U, -0.03 * U); g.moveTo(0.255 * U, 0.09 * U); g.lineTo(0.255 * U, -0.1 * U); g.quadraticCurveTo(0.232 * U, -0.05 * U, 0.24 * U, 0); g.lineTo(0.255 * U, 0.01 * U); g.stroke(); };
      g.lineWidth = 15; cut(); g.lineWidth = 6; g.strokeStyle = mat; g.setLineDash([10, 8]); cut(); g.setLineDash([]); g.restore();
    }
  });
}
