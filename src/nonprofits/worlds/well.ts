/** The Well: a slice of earth, cut like a cake. Scrolling digs; five strikes open the cavern; the ride back up is the reward. */
import { BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShaderMaterial, ShadowMaterial, Vector3, Vector4, type Material } from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, lerp, lights, outBack, rnd, smooth, span, sweep } from '../core/kit';
import { Bench, Veil, blob, cbox, grain, live, mix, path, stone, uber, type Table } from './well-kit';
import { banks, body, cavern, flecks, cavR, CAVE, cells, crown, CUT, FOOT, forms, gravel, lining, rockBlock, rocks, room, shaft, XL, XR, DEEP, inCav, type Bank } from './well-earth';
import * as X from './well-props';

const { PI } = Math;
const BANKS: Bank[][] = [
  [{ slot: 'turf', bot: -0.2, und: 0, out: 0.13, kind: 'turf', rows: 4, fade: 1 }, { slot: 'soil', bot: -1.05, und: 0.16, out: 0, kind: 'crumb', rows: 9, fade: 0.95 }, { slot: 'soil2', bot: -1.42, und: 0.2, out: -0.03, kind: 'crumb', rows: 5, fade: 0.85 }, { slot: 'clay1', bot: -2.05, und: 0.22, out: 0.05, kind: 'smooth', rows: 8, fade: 0.7 }, { slot: 'vein', bot: -2.2, und: 0.24, out: 0.0, kind: 'smooth', rows: 3, fade: 0.6 }, { slot: 'clay2', bot: -2.95, und: 0.2, out: 0.03, kind: 'smooth', rows: 9, fade: 0.5 }, { slot: 'sand', bot: -4.1, und: 0.18, out: -0.05, kind: 'grit', rows: 9, fade: 0.25 }, { slot: 'ash', bot: -4.3, und: 0.16, out: 0.04, kind: 'crumb', rows: 3, fade: 0.2 }, { slot: 'bury', bot: -5.62, und: 0.12, out: -0.02, kind: 'lump', rows: 11, fade: 0 }, { slot: 'ash', bot: -5.8, und: 0.05, out: 0.03, kind: 'crumb', rows: 3, fade: 0 }],
];
/* water, light: drawn in exact paint colours, not tone-mapped */
const WET = `uniform vec3 uA, uB2, uC, uF; uniform float uT, uLev, uOp, uFlow, uWarm; varying vec3 vP;
float net(vec2 p, float t){ vec2 i = p; float c = 0.0; for (int n = 0; n < 3; n++) { float q = t * (1.0 - 0.28 * float(n)); i = p + vec2(cos(q - i.x) + sin(q + i.y), sin(q - i.y) + cos(q + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + q) * 90.0), p.y / (cos(i.y + q) * 90.0))); } c /= 3.0; return clamp(pow(1.42 - pow(c * 0.013 + 0.35, 1.4), 7.0), 0.0, 1.0); }
float cell(vec2 p, float t){ vec2 g = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), h = fract(sin(vec2(dot(g + o, vec2(127.1, 311.7)), dot(g + o, vec2(269.5, 183.3)))) * 43758.5); h = 0.5 + 0.38 * sin(t + 6.283 * h); float d = length(o + h - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return pow(1.0 - smoothstep(0.0, 0.42, b - a), 2.6); }\nvec2 bendy(vec2 p, float t){ p += 0.30 * vec2(sin(p.y * 1.9 + t), cos(p.x * 1.7 - t * 0.8)); return p + 0.13 * vec2(sin(p.y * 5.1 - t * 1.3), cos(p.x * 4.7 + t)); }\n`;
const wetV = `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

export function make(c: Ctx): World {
  const low = c.low, scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.5, 90), L = lights(scene, c.env, low, 9.4, '#ffffff', '#c9a07a', 3.9);
  L.sun.position.set(-7.5, 7.5, 11); L.sun.target.position.set(0.4, -4.2, -2); L.hemi.intensity = 0.62; scene.environmentIntensity = 0.3;
  const tex = grain(), u = { ...live(), uCav: { value: new Vector4() }, uRm: { value: [0, 1, 2, 3].map(() => new Vector4()) }, uBit: { value: -1 }, uOpen: { value: [0, 0, 0, 0, 0] }, uCrack: { value: 0 }, uHeat: { value: new Color() }, uGlow: { value: 0 }, uLev: { value: -12 }, uCaus: { value: 0 }, uCausC: { value: new Color() } };
  const M = {
    std: uber(u, tex), ghost: uber(u, null, { cut: '/**/' }), turf: uber(u, tex, {}), earth: uber(u, tex, { fh: CAVE, cut: CUT }), line: uber(u, tex, { fh: 'uniform float uBit;\n', cut: 'if (vW.y < uBit + 0.12) discard;\n' }), pipe: uber(u, tex, { fh: 'uniform float uBit;\n', cut: 'if (vW.y < uBit - 0.1) discard;\n' }), rod: uber(u, tex, { cut: 'if (vW.y > 2.12) discard;\n' }),
    cave: uber(u, tex, { cut: 'if (uBit < -7.35 && abs(vW.x) < 0.47 && vW.y > uCav.y + uCav.w * 0.72 && vW.z > -0.85) discard;\n', fh: 'uniform vec4 uCav; uniform float uBit; uniform float uLev, uCaus; uniform vec3 uCausC;\n' + WET.slice(WET.indexOf('float cell')), em: 'if (uCaus > 0.0 && vW.z < -0.2) { vec2 q = vW.xz * 1.5 + vW.y * vec2(0.6, 0.9); float k = cell(bendy(q, uT * 0.5), uT * 0.7) * smoothstep(1.9, 0.1, vW.y - uLev); totalEmissiveRadiance += uCausC * uCaus * (0.02 + k * 0.24); }\n'.replaceAll('uT', 'uTf') }),
    cap: uber(u, tex, { vh: 'varying vec3 vO; attribute vec4 aCh; uniform float uOpen[5], uCrack; mat3 rot(vec3 a, float t){ float c = cos(t), s = sin(t); return mat3(c + a.x*a.x*(1.-c), a.y*a.x*(1.-c) + a.z*s, a.z*a.x*(1.-c) - a.y*s, a.x*a.y*(1.-c) - a.z*s, c + a.y*a.y*(1.-c), a.z*a.y*(1.-c) + a.x*s, a.x*a.z*(1.-c) + a.y*s, a.y*a.z*(1.-c) - a.x*s, c + a.z*a.z*(1.-c)); }\n',
      n: 'float cT = clamp(uOpen[int(aCh.x + .5)] * 1.45 - aCh.y * .45, 0., 1.); mat3 cR = rot(normalize(vec3(aCh.z, aCh.w, .3)), cT * (3. + aCh.y * 3.) * sign(aCh.z)); objectNormal = cR * objectNormal;\n',
      fh: 'varying vec3 vO; uniform float uCrack; uniform vec4 uCav; uniform vec3 uHeat;\nfloat hit(vec2 p){ vec2 q = p - vec2(0.05, uCav.y + uCav.w * 0.98); float r = length(q), a = atan(q.x, -q.y), k = 0.0; for (int i = 0; i < 6; i++) { float f = float(i), th = -1.32 + f * 0.53 + 0.11 * sin(f * 9.0), z = r * 2.6 + f * 1.7, tri = abs(fract(z) - 0.5) * 2.0 - 0.5, tr2 = abs(fract(z * 2.7 + 0.3) - 0.5) * 2.0 - 0.5, d = abs(a - th - (tri * 0.16 + tr2 * 0.05) / max(r, 0.25)) * r, L = 1.15 + 1.5 * uCrack + 0.35 * sin(f * 5.0); k = max(k, smoothstep(1.0, 0.55, d / ((0.022 + 0.035 * uCrack) * clamp((L - r) * 1.6, 0.0, 1.0) + 1e-4))); } return k; }\n', col: 'float cK = hit(vO.xy) * smoothstep(-0.10, -0.03, vO.z); diffuseColor.rgb *= 1.0 - 0.86 * cK;\n', em: 'totalEmissiveRadiance += uHeat * cK * smoothstep(0.1, 0.7, uCrack) * 0.9;\n',
      v: 'vO = position; float cU = clamp(uOpen[int(aCh.x + .5)] * 1.45 - aCh.y * .45, 0., 1.); transformed = aPiv + rot(normalize(vec3(aCh.z, aCh.w, .3)), cU * (3. + aCh.y * 3.) * sign(aCh.z)) * (transformed - aPiv) * (1. - uCrack * .05) * (1. - smoothstep(.72, 1., cU)); transformed += vec3((aPiv.x - .1) * .9 * cU, 1.5 * cU - 5.2 * cU * cU, 2.3 * cU + uCrack * .05 * aCh.w);\n' }),
  };
  M.ghost.mat.colorWrite = M.ghost.mat.depthWrite = false;
  // causes share a clock in the fragment stage under its own name
  (u as Record<string, { value: unknown }>).uTf = u.uT; { const m = M.cave.mat, b = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { b.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('uniform float uLev, uCaus;', 'uniform float uLev, uCaus, uTf;'); }; }
  const wu = { uA: { value: new Color() }, uB2: { value: new Color() }, uC: { value: new Color() }, uF: { value: new Color() }, uT: u.uT, uLev: u.uLev, uOp: { value: 0 }, uFlow: { value: 0 }, uWarm: { value: 0 }, uCav: u.uCav };
  const wet = (frag: string, add = false) => new ShaderMaterial({ uniforms: wu, vertexShader: wetV, fragmentShader: WET + CAVE.replace(/uniform vec4 uCav, uRm\[4\]; uniform float uBit;/, 'uniform vec4 uCav;') + frag, transparent: true, depthWrite: false, ...(add ? { blending: 2 } : {}) } as object);
  const mFront = wet(`void main(){ if (cave(vP.xy) > 0.0) discard; float y = uLev + 0.022 * sin(vP.x * 3.1 + uT * 1.6) + 0.012 * sin(vP.x * 7.3 - uT * 2.1); if (vP.y > y) discard; float d = clamp((y - vP.y) / 1.25, 0.0, 1.0);
    vec3 col = mix(uA, uB2, smoothstep(0.0, 0.45, d)); col = mix(col, uC, smoothstep(0.35, 1.0, d)); vec2 q = vP.xy * vec2(1.25, 1.7); float k = cell(bendy(q, uT * 0.5), uT * 0.6), k2 = cell(bendy(q * 1.8 + 3.0, uT * 0.4), -uT * 0.5); col = mix(col, uA, (k * 0.5 + k2 * 0.25) * (1.0 - d * 0.8)); float ray = 0.5 + 0.5 * sin(vP.x * 2.3 + vP.y * 0.9 + 0.6 * sin(uT * 0.3)); col = mix(col, uA, 0.16 * ray * (1.0 - d));
    float e = y - vP.y; col = mix(col, uF, smoothstep(0.045, 0.028, e)); col = mix(col, uB2 * 0.82, smoothstep(0.028, 0.05, e) * smoothstep(0.10, 0.05, e) * 0.5); gl_FragColor = vec4(col, uOp * mix(0.80, 0.965, smoothstep(0.02, 0.7, d))); 
    #include <colorspace_fragment>
    }`);
  const mTop = wet(`void main(){ if (cave(vec2(vP.x, uLev)) > 0.0) discard; float r = 1.0, w = 0.0; vec2 p = vP.xz; vec2 C[4]; C[0] = vec2(-1.72, -0.95); C[1] = vec2(-0.35, -1.25); C[2] = vec2(1.5, -1.4); C[3] = vec2(0.45, -0.55); float R[4]; R[0] = 0.40; R[1] = 0.62; R[2] = 0.86; R[3] = 0.0;
    for (int i = 0; i < 4; i++) { float d = length((p - C[i])) - R[i]; w += sin(d * 17.0 - uT * 2.6) * exp(-max(d, 0.0) * 2.6); if (i < 3) r = min(r, d); } vec2 q = p * vec2(1.5, 2.6); float k = cell(bendy(q, uT * 0.5), uT * 0.55); vec3 col = mix(uB2, uA, 0.25 + 0.35 * smoothstep(-0.2, 1.0, w) + k * 0.4); col = mix(col, uF, smoothstep(0.62, 0.95, w) * 0.75 + smoothstep(0.075, 0.03, r + 0.02 * sin(p.x * 14.0 + uT))); col = mix(col, uB2, smoothstep(-1.4, -3.0, vP.z) * 0.6); gl_FragColor = vec4(col, uOp * 0.94);
    #include <colorspace_fragment>
    }`);
  const mJet = wet(`void main(){ float a = vP.x * 9.0; float s = 0.5 + 0.5 * sin(a * 1.9 + 1.1 * sin(vP.y * 1.3 - uFlow * 1.1)); float w = pow(0.5 + 0.5 * sin(vP.x * 15.0 + 1.6 * sin(vP.y * 0.9 - uFlow * 1.2) + 0.8 * sin(vP.y * 2.7 - uFlow * 2.0)), 9.0), f = pow(1.0 - cell(vec2(vP.x * 5.0, vP.y * 1.1 - uFlow * 2.0), 1.0 + uFlow * 0.3), 1.0) * smoothstep(0.55, 0.95, sin(vP.y * 3.1 - uFlow * 5.0 + vP.x * 5.0)); vec3 col = mix(uB2, uA, 0.25 + 0.4 * s); col = mix(col, uC, smoothstep(0.24, 0.42, abs(vP.x)) * 0.55); col = mix(col, uF, clamp(w * 0.7 + f * 0.35, 0.0, 1.0)); float top = uWarm; col = mix(col, uF, smoothstep(0.35, 0.0, top - vP.y) * 0.8); gl_FragColor = vec4(col, uOp * 0.95);
    #include <colorspace_fragment>
    }`);
  const mBeam = new ShaderMaterial({ uniforms: { uK: { value: 0 }, uCol: { value: new Color() }, uT: u.uT }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uK, uT; uniform vec3 uCol; varying vec2 vU; void main(){ float w = mix(0.46, 0.17, vU.y), x = abs(vU.x - 0.5), e = smoothstep(w, w * 0.35, x); float s = 0.75 + 0.25 * sin(vU.x * 26.0 + sin(uT * 0.4) * 2.0); gl_FragColor = vec4(uCol, uK * e * s * smoothstep(0.0, 0.35, vU.y) * smoothstep(1.0, 0.72, vU.y)); }', transparent: true, depthWrite: false });

  const root = new Group(); scene.add(root);
  // painted museum base and its soft shadow
  type Tinted = Mesh & { tint: (t: Table) => void };
  const tinted: Tinted[] = []; let sets: (Group & { bits?: Record<string, Tinted> })[] = [];
  const base = new Bench(); base.add(cbox(XR - XL + 1.0, 0.34, DEEP + 1.0, 0.06), 'stand', { x: (XL + XR) / 2 - 0.05, y: FOOT - 0.16, z: -DEEP / 2, rough: 0.35 }).add(cbox(XR - XL + 0.7, 0.16, DEEP + 0.7, 0.05), 'stand', { x: (XL + XR) / 2 - 0.05, y: FOOT + 0.05, z: -DEEP / 2, rough: 0.35, sh: 1.15 }).add(cbox(1.5, 0.2, 0.03, 0.02), 'brass', { x: 0.55, y: FOOT - 0.16, z: 0.51, rough: 0.25 });
  for (const s of [-0.68, 0.68]) base.add(cbox(0.03, 0.03, 0.05, 0.008), 'ink', { x: 0.55 + s, y: FOOT - 0.16, z: 0.515 });
  const stand = base.build(M.std) as Tinted; root.add(stand); tinted.push(stand);
  const floor = new Mesh(new PlaneGeometry(40, 30), new ShadowMaterial({ opacity: 0.15 })); floor.rotation.x = -PI / 2; floor.position.set(0, FOOT - 0.335, -4); floor.receiveShadow = true; root.add(floor);
  const lamp = new PointLight('#ffffff', 0, 9, 1.6); lamp.position.set(0.3, -8.2, -0.4); root.add(lamp);
  const front = new Mesh(new PlaneGeometry(6.6, 3.4), mFront); front.position.set(0.45, -8.95, 0.0); front.renderOrder = 3;
  const top = new Mesh(new PlaneGeometry(6.4, 3.2), mTop); top.rotation.x = -PI / 2; top.position.set(0.45, 0, -1.62); top.renderOrder = 2;
  const jet = new Mesh(new CylinderGeometry(0.43, 0.43, 1, 20, 1, false), mJet); jet.renderOrder = 4; const beam = new Mesh(new PlaneGeometry(2.6, 2.5), mBeam); beam.position.set(0.1, -8.35, -0.5); beam.renderOrder = 5;
  root.add(front, top, jet, beam);

  const hb = new Bench(); hb.add(blob([0.6, 0.16, 0.42], 3, 0.3, 4, 3.2), 'soil2', { z: -0.36, ao: 0 }); const heap = hb.build(M.std) as Tinted; heap.castShadow = false; const pb = new Bench(); pb.add(new BoxGeometry(1.34, 1, DEEP - 0.6), 'gap', { ao: 0 }); const plug = pb.build(M.std) as Tinted; tinted.push(plug); root.add(heap, plug); tinted.push(heap); const veil = new Veil(); scene.add(veil.mesh);
  let cause = -1, pal = c.palette;
  const LEV = -9.24;
  function build(i: number) {
    const g: Group & { bits?: Record<string, Tinted> } = new Group(), f = forms[i], bits: Record<string, Tinted> = {}; const list = BANKS[0].map(b => i === 1 ? { ...b, fade: Math.max(0, 1 + b.bot / 5.75), und: b.und * 0.6 } : { ...b });
    const add = (n: string, b: Bench, m: { mat: MeshStandardMaterial; depth: never } | typeof M.std, ex = {}) => { const k = b.build(m, ex) as Tinted; bits[n] = k; g.add(k); return k; };
    // the cut
    const e = new Bench(); e.uv = 0.5; banks(e, f, list.slice(1), low, list[0]); rocks(e, f, low, i === 2); gravel(e, f, -3.1, -4.1, low); flecks(e, f, -0.4, -1.3, low ? 14 : 46, 3); flecks(e, f, -4.4, -5.55, low ? 14 : 46, 13); add('earth', e, M.earth).castShadow = false; const bo = new Bench(); bo.add(body(f), 'gap'); add('body', bo, M.ghost).receiveShadow = false;
    const t = new Bench(); t.uv = 0.6; if (i !== 2) { banks(t, f, [list[0]], low); crown(t, f, 'turf', low); } else { banks(t, f, [{ ...list[0], slot: 'peb2', out: 0.09 }], low); crown(t, f, 'pave', low, 0.02); } add('turf', t, M.turf);
    // village
    const v = new Bench(); v.warp = q => { q.x += 0.012 * Math.sin(q.y * 5 + q.z * 3); q.z += 0.010 * Math.sin(q.y * 4 + q.x * 3); }; const vf = new Bench(); v.fine = vf; v.least = low ? 0.4 : 0.2; const T = { b: v, f, low, fine: vf }; i === 0 ? X.topVillage(T) : i === 1 ? X.topHead(T) : X.topTown(T);
    v.at({ grp: X.G.rig }, () => i === 0 ? X.rigDrill(v) : X.rigHoist(v, i === 1 ? 'blue' : 'wood')); v.at({ grp: X.G.pump }, () => { if (i === 0) X.pump(v); else X.rigHoist(v, i === 1 ? 'blue' : 'wood'); }); add('town', v, M.std); add('fine', vf, M.std).castShadow = false;
    // finds, roots, rooms
    const d = new Bench(); X.roots(d, f, low); X.worm(d, 0.98, f.dome(1) - 0.62, 1.2, 0.3); X.worm(d, -1.3, f.dome(-1.3) - 0.78, 1.0, -0.5); X.worm(d, 3.0, f.dome(3) - 0.75, 1.1, 0.8);
    if (i === 0) { room(d, f.rooms[0], 'soil', null, 0.42, low); X.mole(d); }
    if (i !== 1) { X.amphora(d, -1.55, -5.28, -0.02, 0.92, 0.42, 'clay1', low); if (!i) X.ammonite(d, -2.62, -4.86, 0.34, low); X.coin(d, -0.98, -4.62); X.bone(d, 1.05, -4.66, 0.9, -0.3); }
    if (i === 0) { X.boot(d, 1.55, -5.5, 0.9, 0.12); X.ammonite(d, 3.5, -4.95, 0.42, low); X.bone(d, 2.65, -4.68, 1.1, 0.5); X.boot(d, -2.55, -5.62, 0, 0); }
    if (i === 1) { X.rooms(d, f, low); f.rooms.forEach((r, k) => room(d, r, ['rose', 'blue2', 'sand', 'lime'][k], 'trim', 0.85, low)); X.ammonite(d, 2.1, -5.42, 0.26, low); X.coin(d, -1.0, -5.25); }
    if (i === 2) { X.cellar(d, f, low); room(d, f.rooms[0], 'peb2', 'brick', 0.95, low); X.mosaic(d, 2.55, -4.95, 0.05, 2.1, 0.95, low, false); X.column(d, -2.75, -5.72, 0.02, 1.25, low, true, 0.15); d.at({ x: -0.25, y: 0, z: 0 }, () => {}); for (let k = 0; k < 7; k++) for (let r = 0; r < 3; r++) d.add(cbox(0.27, 0.11, 0.14, 0.018), 'brick', { x: -2.95 + k * 0.29 + (r % 2) * 0.14, y: -1.75 - r * 0.125, z: 0.03 + 0.02 * rnd(k, r), vary: 0.3, ao: 0 }); }
    add('finds', d, M.std).castShadow = !low; { const s = new Bench(); s.uv = 0.5; shaft(s, f, list, low); add('shaft', s, M.pipe).castShadow = false; }
    const li = new Bench(); lining(li, low); add('line', li, M.line);
    // the tool
    const a = new Bench(); i === 0 ? X.auger(a, low) : i === 1 ? X.lift(a, low) : X.bucketDown(a, low); add('tool', a, M.rod); bits.tool.position.z = -0.3;
    if (i === 0) { const h = new Bench(); X.pumpHandle(h); add('handle', h, M.std); bits.handle.position.set(-0.14, 1.22, -0.3); }
    // cavern
    const w = new Bench(); w.uv = 0.5; const fl = cavern(w, f, low, i === 1 ? 'warm' : i === 2 ? 'cave2' : 'cave', i !== 0); add('cave', w, M.cave).castShadow = false;
    const s = new Bench(), bs = i === 1 ? fl + 0.12 : LEV + 0.16;
    if (i === 0) { X.plinth(s, -1.76, -0.93, fl - 0.05, bs, 0.46, 1, 'rock2'); X.plinth(s, -0.35, -1.25, fl - 0.05, bs + 0.06, 0.66, 5, 'rock'); X.plinth(s, 1.45, -1.4, fl - 0.05, bs + 0.02, 0.86, 9, 'rock2'); s.at({ x: 0, grp: X.G.gifts }, () => {}); s.at({ x: 0.05, y: LEV, grp: X.G.gifts }, () => s.at({ y: -LEV }, () => X.vessels(s, bs, low))); for (let k = 0; k < (low ? 16 : 40); k++) s.add(stone([0.05 + rnd(k) * 0.1, 0.05, 0.07], k, 1), k % 2 ? 'rock' : 'peb1', { x: lerp(-2.3, 3.1, rnd(k, 1)), y: fl + 0.03, z: -0.12 - rnd(k, 2) * 1.6, vary: 0.2 }); }
    if (i === 1) { s.add(cbox(5.5, 0.09, 2.7, 0.02), 'wood', { x: 0.4, y: fl + 0.07, z: -1.42 }); for (let k = 0; k < 15; k++) s.add(cbox(0.012, 0.012, 2.6, 0), 'bark', { x: -2.2 + k * 0.37, y: fl + 0.118, z: -1.42, ao: 0 }); X.lounge(s, bs, low); }
    if (i === 2) { X.mosaic(s, 0.45, fl + 0.05, -1.35, 5.1, 2.3, low, true); X.plinth(s, -1.72, -0.95, fl, bs, 0.4, 1, 'marble', true); X.plinth(s, -0.35, -1.25, fl, bs, 0.36, 2, 'marble', true); X.plinth(s, 1.72, -1.4, fl, bs, 0.5, 3, 'marble', true); X.hall(s, bs, fl, low); }
    add('set', s, M.std);
    if (i > 0) { const h = new Bench(); i === 1 ? X.bulbs(h) : X.basketsUp(h); add('up', h, M.line); bits.up.material = M.std.mat; bits.up.customDepthMaterial = M.std.depth; }
    // the cap: fitted rock that seals the cavern
    const k = new Bench(), ch: number[] = [], cv = f.cav, cs = cells(cv[0] - cv[2] * 1.06, cv[0] + cv[2] * 1.06, cv[1] - cv[3] * 1.06, cv[1] + cv[3] * 1.06, low ? 1.0 : 0.82, low ? 0.72 : 0.6, 41 + i, 0.8).filter(q => inCav(cv, q.c[0], q.c[1]) < 0.12 || q.p.some(z => inCav(cv, z[0], z[1]) < -0.02));
    const far = (q: number[]) => Math.hypot((q[0] - 0.05) * 0.62, q[1] - (cv[1] + cv[3])); const ord = cs.map((_, n) => n).sort((p, q) => far(cs[p].c) - far(cs[q].c)), lim = [0, 0.07, 0.17, 0.34, 0.6, 1.01];
    const fit = (z: number[]) => { const a = Math.atan2((z[1] - cv[1]) / cv[3], (z[0] - cv[0]) / cv[2]), e = cavR(cv, a), R0 = Math.hypot(e[0] - cv[0], e[1] - cv[1]), R1 = Math.hypot(z[0] - cv[0], z[1] - cv[1]); return R1 < R0 * 0.985 ? z : [cv[0] + (z[0] - cv[0]) * R0 * 0.985 / R1, cv[1] + (z[1] - cv[1]) * R0 * 0.985 / R1]; };
    cs.forEach(q => { q.p = q.p.map(fit); });
    ord.forEach((n, r) => { const q = cs[n], G2 = rockBlock(q.p, 0.018, 0.075, 0.02 + (rnd(n, 9) - 0.4) * 0.14, 0.34, n + 500, true); if (!G2) return; const p = G2.attributes.position; for (let z = 0; z < p.count; z++) p.setXYZ(z, p.getX(z) - q.c[0], p.getY(z) - q.c[1], p.getZ(z)); const o = k.P.length / 3; const gi = lim.findIndex((v2, z) => (r + 0.5) / ord.length >= v2 && (r + 0.5) / ord.length < lim[z + 1]);
      k.at({ x: q.c[0], y: q.c[1], z: -0.02, grp: 0 }, () => k.add(G2, rnd(n, 6) > 0.7 ? 'rock2' : rnd(n, 6) < 0.2 ? 'rock3' : 'rock', { vary: 0.2, ao: 0.12 })); for (let z = o; z < k.P.length / 3; z++) ch.push(gi, rnd(n, 1), rnd(n, 2) - 0.5 || 0.1, rnd(n, 3)); });
    add('cap', k, M.cap, { aCh: [ch, 4] });
    for (const m of Object.values(bits)) m.frustumCulled = m !== bits.tool && m !== bits.cap; bits.turf.castShadow = true; bits.line.castShadow = true;
    g.bits = bits; g.visible = false; root.add(g); return g;
  }
  let table: Table = {};
  function colours(p: Palette, i: number): Table {
    const [a, b, d, e, w, gr] = p.c, soft = i === 1 ? 0.16 : 0, S = (x: string | Color) => mix(x, '#FFE3CF', soft), dark = mix(d, '#1b0f0c', 0.25);
    return { turf: gr, pave: mix(e, '#cfc4b4', 0.5), soil: S(d), soil2: S(mix(d, b, 0.55)), clay1: S(a), vein: S(mix(e, '#fff', 0.45)), clay2: S(mix(a, b, 0.42)), sand: S(mix(e, d, 0.14)), ash: S(mix(d, '#1a1210', 0.35)), bury: S(mix(b, d, 0.45)), rock: S(mix(mix(e, '#8b7f78', 0.55), d, 0.18)), rock2: S(mix(mix(e, '#a89a8d', 0.5), '#fff', 0.1)), rock3: S(mix(b, '#8b7f78', 0.45)), gap: mix(d, '#120a08', 0.55), peb1: mix(e, '#fff', 0.45), peb2: mix(d, '#9a938c', 0.62), peb3: mix(a, '#f3d9c4', 0.35),
      cave: mix(mix(w, '#3d3a55', 0.62), d, 0.3), cave2: mix(e, '#e9d3b0', 0.4), warm: mix(a, '#F2B676', 0.62), trim: i === 2 ? mix(e, '#fff', 0.5) : mix('#FFF3DF', e, 0.12), white: '#FFF6E8', lime: mix('#FFF1DA', e, 0.12), rose: mix(a, '#F4B9A0', 0.55), blue: mix(w, '#1d3f66', 0.22), blue2: mix(w, '#dfeee8', 0.35), green: mix(gr, '#1f4a35', 0.5), yolk: '#F2B63A', pop: mix(a, '#E0452B', 0.6), tile: mix(a, '#C44A2A', 0.4), tile2: mix(b, '#6b4a48', 0.3), tin: mix(w, '#dfe8e6', 0.55), straw: mix(e, '#E9C46A', 0.5), wood: mix('#A9713F', d, 0.12), bark: mix('#7A4E2E', d, 0.3), root: mix('#E2BC8C', e, 0.4), rope: '#E9D8B4', stone: mix(e, '#cfc8bd', 0.6), brick: mix(a, '#A8452E', 0.5), clay: mix(a, '#D9733F', 0.5), ink: mix(dark, '#241a1c', 0.6), iron: mix('#55585e', d, 0.15), steel: '#C9CDD0', brass: '#D9A23C', gold: '#F5C033', horn: '#E9D9B8', bone: '#FFF0D2', marble: '#F6EEE2', worm: '#F2938A', bloom: i === 1 ? '#F7A9B4' : '#EE6B5B', leaf: mix(gr, '#3c6a34', 0.35), leaf2: mix(gr, '#c7b84a', 0.28), lush: mix(gr, '#2f9a4a', 0.55), water: w, foam: mix(w, '#fff', 0.75), pane: mix(w, '#233a4a', 0.62), lamp: '#FFDC8A', mark: '#C8321E', stand: mix(d, '#2a1a16', 0.3) };
  }
  const bg = new Color(), dry = new Color(), wetC = new Color('#ffffff');
  function tint() {
    table = colours(pal, cause); bg.set(pal.bg); const w = pal.c[4];
    wu.uA.value.copy(mix(w, '#EFFFF6', 0.55)); wu.uB2.value.copy(mix(w, '#ffffff', 0.02)); wu.uC.value.copy(mix(w, '#0A2A44', 0.52)); wu.uF.value.set('#ffffff'); u.uHeat.value.copy(cause === 0 ? new Color(w) : new Color('#FFB45A')); u.uCausC.value.copy(mix(w, '#E8FFF6', 0.5));
    dry.copy(mix('#ffffff', '#FFC27A', 0.62)); mBeam.uniforms.uCol.value.copy(cause === 1 ? new Color('#FFD99A') : mix(w, '#FFFBE8', 0.82)); lamp.color.copy(cause === 0 ? mix(w, '#F4FFF2', 0.62) : new Color('#FFC987')); L.hemi.groundColor.copy(mix(pal.bg, '#a07a5a', 0.4));
    tinted.forEach(m => m.tint(table)); const g = sets[cause]; if (g?.bits) for (const m of Object.values(g.bits)) m.tint(table);
  }
  function setCause(i: number) { if (i === cause) return; cause = i; sets[i] ??= build(i); sets.forEach((g, k) => { if (g) g.visible = k === i; }); const f = forms[i]; u.uCav.value.set(...f.cav); f.rooms.forEach((r, k) => u.uRm.value[k].copy(r)); for (let k = f.rooms.length; k < 4; k++) u.uRm.value[k].set(0, 0, 0, 0); stand.scale.set(i === 1 ? 1.13 : 1, 1, 1); stand.position.x = i === 1 ? -0.02 : 0; tint(); }
  setCause(c.cause);

  /* one long move: down with the drill, into the cavern, then up the shaft and out */
  const K = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.22, 3.45, 3.68, 4];
  const cam = { x: [0.35, -0.35, -0.75, -0.7, 0.05, 0.2, 0.3, 0.0, -1.0, -0.6, 0.45], y: [-0.75, -1.15, -3.35, -5.1, -7.55, -8.3, -8.75, -7.6, -4.4, -0.6, -4.55], z: [-2.2, -0.8, 0, 0, 0, -0.3, -0.6, -0.4, -0.2, -0.6, -2.0], h: [8.9, 7.2, 6.4, 5.8, 6.3, 6.6, 6.5, 5.4, 4.8, 7.4, 16.0], az: [-32, -30, -24, -15, -9, 3, 6, -10, -30, -40, -30], el: [25, 13, 4, -2, 1, 3, 5, -6, -20, 2, 17] };
  const T = new Vector3(), D2R = PI / 180, tanH = 2 * Math.tan(30 * D2R / 2);
  function frame(s: State) {
    const p = clamp(s.p, 0, 4), g = sets[cause], B = g.bits!, t = s.t; c.renderer.setClearColor(bg, 1);
    const C = (k: keyof typeof cam) => path(p, K, cam[k]); const asp = camera.aspect || 1, wide = clamp((asp - 1.25) / 1), end = span(p, 3.6, 4);
    const land3 = camera.view && camera.view.width > camera.view.height ? smooth(clamp(1 - Math.abs(p - 3))) : 0; T.set(C('x') - land3 * (cause === 1 ? 0.55 : 0.12) + wide * end * 0.4 - (cause === 1 ? 0.35 * span(p, 0.5, 1) * (1 - span(p, 1.6, 2)) : 0), C('y') + wide * end * 0.35, C('z')); const h = C('h') * lerp(1, 0.86, wide * end) * (asp < 1 ? 1 : 1), az = (C('az') * (cause === 1 ? -0.62 : 1) + s.px * 3.5 - wide * end * 6) * D2R, el = (C('el') - s.py * 2) * D2R, dist = h / tanH;
    camera.position.set(T.x + Math.sin(az) * Math.cos(el) * dist, T.y + Math.sin(el) * dist, T.z + Math.cos(az) * Math.cos(el) * dist); camera.lookAt(T);
    // strikes
    const gate = smooth(span(p, 1.25, 1.65)), n = Math.min(5, s.acts), auto = span(p, 2.08, 2.62) * 5.6, last = smooth(span(s.since, 0, 1.15)), lin = span(s.since, 0, 1.25); let broke = 0;
    for (let k = 0; k < 5; k++) { const by = k < n - 1 ? 1 : k === n - 1 ? (s.acts > 5 ? 1 : lin) : 0, v = Math.max(by * gate, clamp(auto - k)); u.uOpen.value[k] = v; broke += v; }
    u.uCrack.value = clamp(broke / 5 + 0.12 * gate) ; const kick = s.acts > 0 && p > 1.5 && p < 2.5 ? Math.exp(-s.since * 7) * Math.sin(Math.min(s.since * 9, PI)) : 0;
    // drill and hole
    const down = path(p, [0, 0.5, 1, 1.5, 2, 2.5], [-0.32, -1.7, -3.75, -5.35, -6.85, -7.3]), hole = Math.min(-0.3, down - Math.min(n, 5) * 0.09 * gate - (broke > 4.5 ? 0.6 : 0)); u.uBit.value = p > 2.55 ? -9 : hole;
    const lift = Math.max(smooth(span(p, 2.35, 3.05)), cause === 0 && s.acts >= 5 ? gate * (s.acts > 5 ? 1 : smooth(span(s.since, 0.7, 2.6))) : 0), y = lerp(hole, cause === 0 ? 2.6 : -1.75, lift); B.tool.position.y = y - kick * 0.16 + 0.02; B.tool.rotation.y = cause === 0 ? -p * 34 - Math.max(0, s.acts - 1 + Math.min(1, s.since * 1.2)) * 2.4 : 0.05 * Math.sin(p * 9 + t * 0.8); if (cause) { B.tool.scale.setScalar(cause === 1 ? 0.98 : 1); B.tool.position.x = 0.012 * Math.sin(p * 9 + t * 0.8); } B.tool.visible = cause !== 0 || p < 3.05;
    // water or warm light
    const fill = Math.max((s.acts >= 5 ? (s.acts > 5 ? 1 : smooth(span(s.since, 0.45, 3))) : s.acts === 4 ? 0.16 * last : 0) * gate, smooth(span(p, 2.3, 2.8))), up = Math.max((s.acts >= 5 ? (s.acts > 5 ? 1 : smooth(span(s.since, 1.8, 3.6))) : 0) * gate * (1 - smooth(span(p, 2.15, 2.6))) * 0.42, 0), rise = span(p, 3.06, 3.72), pool = cause === 0 ? LEV : LEV - 0.42; const lev = lerp(-10.5, pool, fill); u.uLev.value = lev;
    const water = cause !== 1; front.visible = water && fill > 0.01; top.visible = front.visible; top.position.y = lev; wu.uOp.value = 1; wu.uFlow.value = p * 9 + t * 1.5;
    const jt = p > 2.9 ? lerp(lev - 0.2, -0.12, smooth(rise)) : lerp(lev - 0.2, -4.2, up / 0.42); jet.visible = cause === 0 && jt > lev; if (jet.visible) { const len = jt - lev + 0.1; jet.scale.set(1, len, 1); jet.position.set(0, lev - 0.05 + len / 2, -0.32); wu.uWarm.value = jt; }
    u.uCaus.value = cause === 0 ? fill * 0.9 : cause === 2 ? fill * 0.35 : 0; mBeam.uniforms.uK.value = (cause === 1 ? 0.18 : 0.42) * smooth(span(broke, 2, 5)) * (1 - span(p, 3.1, 3.3) * 0.8); beam.visible = broke > 2;
    lamp.intensity = (cause === 0 ? 9 : 13) * clamp(broke / 5) * (0.35 + 0.65 * fill); lamp.position.z = cause === 1 ? -0.9 : -0.3;
    const lamps = u.uL.value; lamps[X.L.lamp] = 1.7; lamps[X.L.cave] = cause === 1 ? 0.2 + 1.7 * fill : 0; lamps[X.L.bulbs] = 2.2; lamps[X.L.win] = 0.05 + 0.75 * smooth(span(p, 3.5, 3.9)); if (B.up) { B.up.visible = p > 2.9; if (cause === 2) B.up.position.y = (((p - 3) * 3.4 + t * 0.10) % 1.22) * 1; else B.up.position.y = lerp(-6.8, 0, smooth(rise)); B.up.visible = p > 3.02; }
    // the top changes while you are below
    const Gs = u.uG.value, on = smooth(span(p, 3.2, 3.4)); Gs[X.G.rig].w = cause === 0 ? 1 - on : 1; Gs[X.G.pump].w = cause === 0 ? on : 0; { const v = span(p, 2.5, 2.86); Gs[X.G.gifts].w = v <= 0 ? 0 : outBack(v, 1.1); } const gr = (k: number) => { const v = span(p, 3.42 + k * 0.1, 3.78 + k * 0.1); return v <= 0 ? 0 : outBack(v, 1.2); }; Gs[X.G.lushA].w = gr(0); Gs[X.G.lushB].w = gr(1); Gs[X.G.lushC].w = gr(2);
    if (B.handle) { B.handle.visible = on > 0.5; B.handle.rotation.z = 0.12 + 0.32 * Math.sin(t * 2.4 + p * 14); }
    M.turf.mat.color.copy(cause === 2 ? wetC : dry).lerp(wetC, smooth(span(p, 3.3, 3.95))); u.uT.value = t; u.uWind.value = 0.02; u.uGust.value = 0.05;
    const v = p < 0.9 || p > 3.4; B.town.visible = B.fine.visible = v; B.finds.visible = p < 2.2 || p > 3.1; B.cap.visible = broke < 4.99; B.cap.frustumCulled = broke < 0.01; heap.visible = p < 2.5 && broke < 3.5; heap.position.y = hole - 0.03; plug.visible = hole > -7.2; plug.scale.y = Math.max(0.01, hole + 7.4); plug.position.set(0, (hole - 7.4) / 2, -(DEEP - 0.6) / 2 - 0.2); veil.frame(camera, bg, lerp(0.2, 0.03, span(p, 3.55, 3.9))); B.finds.castShadow = !low && p < 3.3; B.set.castShadow = !low; B.set.visible = p > 1.6; B.cave.visible = p > 1.1;
  }
  return {
    scene, camera, fov: 30, frame, paint(p) { pal = p; tint(); }, cause: setCause,
    alive: s => s.p < 0.95 || s.p > 2.25 || (s.p > 1.4 && s.since < 4) || (s.p > 1.4 && s.acts >= 4),
    touch(x, y, drag) { if (drag) return false; T.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize(); const k = (0.05 - camera.position.z) / T.z, X2 = camera.position.x + T.x * k, Y2 = camera.position.y + T.y * k; return X2 > XL - 0.9 && X2 < XR + 0.4 && Y2 < -5.4 && Y2 > FOOT - 0.2; },
    dispose() { tex.dispose(); sweep(scene); for (const m of Object.values(M)) { m.mat.dispose(); m.depth.dispose(); } for (const m of [mFront, mTop, mJet, mBeam] as Material[]) m.dispose(); },
  };
}
