// The library: a mock-up room. Six standing panels, each a window into one design direction.
// Every panel is a single fragment shader with layered depth, so the picture shifts when the camera or the pointer moves.
import {
  Scene, PerspectiveCamera, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector2, CanvasTexture, RedFormat,
  LinearMipmapLinearFilter, LinearFilter, DoubleSide, type IUniform,
} from 'three';

type U = Record<string, IUniform>;

export const STYLES = [
  { name: 'Kiln', key: [0.78, 0.33, 0.22] },
  { name: 'Tideline', key: [0.17, 0.74, 0.7] },
  { name: 'Signal', key: [1.0, 0.9, 0.0] },
  { name: 'Atrium', key: [0.9, 0.88, 0.83] },
  { name: 'Orchard', key: [0.94, 0.28, 0.24] },
  { name: 'Brass', key: [0.79, 0.64, 0.3] },
] as const;

const SPACING = 11.5;
const HALF = 3.0;              // half the window height, in metres
const CY = 3.55;               // height of the window centre
export const panelX = (i: number) => (i - 2.5) * SPACING;

const EX_VERT = /* glsl */ `
varying vec2 vP;
void main(){
  vP = position.xy / ${HALF.toFixed(1)};
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.);
}
`;

const EX_HEAD = /* glsl */ `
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
`;

const EX_BODY: string[] = [
  // 1 Kiln: arches receding to a glowing disc. Slow breathing, heat shimmer.
  /* glsl */ `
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
  }`,
  // 2 Tideline: wave bands stacked to a low sun. Each band drifts sideways at its own speed.
  /* glsl */ `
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
  }`,
  // 3 Signal: stripes, a disc, a bar. Time moves in steps: everything snaps, then holds.
  /* glsl */ `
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
  col = mix(col, R, fill(length(c - .5 * vec2(cos(ma), sin(ma))) - .075));`,
  // 4 Atrium: a colonnade in raking light. One long shadow sweep.
  /* glsl */ `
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
  col = mix(col, INK, fill(abs(w.y - hz) - .004) * .5);`,
  // 5 Orchard: a grid of cut shapes. Quarter turns with overshoot, each cell on its own beat.
  /* glsl */ `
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
  vec3 col = mix(bg, fg, fill(d));`,
  // 6 Brass: fine rings and ticks, an instrument dial. Constant slow counter-rotation.
  /* glsl */ `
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
  col += B * .25 * exp(-length(dp) * 14.);`,
];

const exFrag = (i: number) => /* glsl */ `
${EX_HEAD}
void main(){
  cam = (cameraPosition - uPanel) / ${HALF.toFixed(1)};
  cam.z = max(cam.z, .4);
  ${EX_BODY[i]}
  // the board the sample is mounted on: a chalk keyline, then dark
  vec2 o2 = abs(vP) - vec2(.7071, 1.);
  float o = max(o2.x, o2.y);
  col *= 1. - .35 * smoothstep(-.12, 0., o) * step(o, 0.) * .5;
  if (o > 0.) col = mix(uNight * 1.6, uChalk, fill(abs(o - .045) - .006) * (.35 + .65 * uFocus));
  col *= mix(.26, 1., uFocus);
  gl_FragColor = vec4(col, 1.);
}
`;

const FLOOR_VERT = /* glsl */ `
varying vec3 vWorld;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
`;
const FLOOR_FRAG = /* glsl */ `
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
      float px = (float(i) - 2.5) * ${SPACING.toFixed(1)};
      float m = smoothstep(2.6, 1.9, abs(H.x - px)) * smoothstep(.2, .7, H.y) * smoothstep(7.2, 6.3, H.y);
      col += uKey[i] * m * fres * (.22 + .5 * uFoc[i]) * exp(-P.z * .08);
    }
  }
  // glow at the foot of each sample, and the chalk line they stand on
  for (int i = 0; i < 6; i++) {
    float px = (float(i) - 2.5) * ${SPACING.toFixed(1)};
    vec2 dv = vec2(P.x - px, P.z) * vec2(.36, 1.);
    col += uKey[i] * exp(-dot(dv, dv) * .55) * (.05 + .2 * uFoc[i]);
  }
  col = mix(col, uChalk * .7, (1. - smoothstep(.02, .045, abs(P.z - .9))) * .55);
  col = mix(col, uNight * .5, 1. - exp(-dist * .018));
  gl_FragColor = vec4(col, 1.);
}
`;
const MARK_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform vec3 uChalk;
uniform float uOn;
varying vec2 vUv;
void main(){ float m = smoothstep(.35, .65, texture2D(uMap, vUv).r); if (m < .02) discard; gl_FragColor = vec4(uChalk * (.3 + .6 * uOn), m); }
`;
const MARK_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }
`;

export class Room {
  scene = new Scene();
  camera = new PerspectiveCamera(36, 1, 0.3, 400);
  index = 0;
  private mats: ShaderMaterial[] = [];
  private marks: ShaderMaterial[] = [];
  private floor: ShaderMaterial;
  private foc = [1, 0, 0, 0, 0, 0];
  private x = panelX(0);
  private ptr = new Vector2();
  private look = new Vector3();
  private disposables: { dispose(): void }[] = [];
  still = false;
  frozen = false;

  constructor(night: Vector3, slate: Vector3, chalk: Vector3, font: string, phone: boolean, maxAniso: number) {
    const geo = new PlaneGeometry(HALF * 2 * 0.7071 + 0.9, HALF * 2 + 0.9);
    this.disposables.push(geo);
    STYLES.forEach((_s, i) => {
      const m = new ShaderMaterial({
        vertexShader: EX_VERT, fragmentShader: exFrag(i),
        uniforms: { uPanel: { value: new Vector3(panelX(i), CY, 0) }, uNight: { value: night }, uChalk: { value: chalk }, uT: { value: 2 + i * 1.7 }, uFocus: { value: i === 0 ? 1 : 0 } },
      });
      const mesh = new Mesh(geo, m);
      mesh.position.set(panelX(i), CY, 0);
      this.scene.add(mesh);
      this.mats.push(m);
      this.disposables.push(m);

      // the sample's number, painted on the floor in front of it
      const c = document.createElement('canvas');
      const px = phone ? 96 : 160;
      const g = c.getContext('2d')!;
      g.font = `900 ${px}px "${font}"`;
      const label = '0' + (i + 1);
      c.width = Math.ceil(g.measureText(label).width) + 12; c.height = Math.ceil(px * 0.86);
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      g.font = `900 ${px}px "${font}"`; g.fillStyle = '#fff'; g.fillText(label, 6, px * 0.79);
      const tex = new CanvasTexture(c);
      tex.format = RedFormat; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = maxAniso;
      const mg = new PlaneGeometry((1.1 * c.width) / c.height, 1.1);
      mg.rotateX(-Math.PI / 2);
      const mm = new ShaderMaterial({ vertexShader: MARK_VERT, fragmentShader: MARK_FRAG, uniforms: { uMap: { value: tex }, uChalk: { value: chalk }, uOn: { value: 0 } }, transparent: true, depthWrite: false, side: DoubleSide });
      const mk = new Mesh(mg, mm);
      mk.position.set(panelX(i) - 1.5, 0.02, 2.0);
      this.scene.add(mk);
      this.marks.push(mm);
      this.disposables.push(tex, mg, mm);
    });
    const fg = new PlaneGeometry(400, 200);
    fg.rotateX(-Math.PI / 2);
    this.floor = new ShaderMaterial({
      vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG,
      uniforms: { uNight: { value: night }, uSlate: { value: slate }, uChalk: { value: chalk }, uKey: { value: STYLES.map((s) => new Vector3(...s.key)) }, uFoc: { value: this.foc } } as U,
    });
    const fm = new Mesh(fg, this.floor);
    fm.position.set(0, 0, 60);
    fm.renderOrder = -1;
    this.scene.add(fm);
    this.disposables.push(fg, this.floor);
  }

  focus(i: number, jump = false): void {
    this.index = Math.max(0, Math.min(STYLES.length - 1, i));
    if (jump || this.still) {
      this.x = panelX(this.index);
      this.foc.forEach((_v, k) => { this.foc[k] = k === this.index ? 1 : 0; });
    }
  }

  setPointer(x: number, y: number): void { this.ptr.set(x, y); }

  /** door: 0 outside, 1 in the room. The camera's walk in is tied to it, so the move scrubs with the doorway. */
  update(dt: number, door: number, aspect: number): void {
    const portrait = aspect < 1.2;   // the same line the stylesheet draws for the side-column layout
    const k = 1 - Math.exp(-dt * (this.still ? 60 : 4.4));
    this.x += (panelX(this.index) - this.x) * k;
    this.foc.forEach((v, i) => { this.foc[i] = v + ((i === this.index ? 1 : 0) - v) * (1 - Math.exp(-dt * (this.still ? 60 : 5))); });
    this.mats.forEach((m, i) => {
      m.uniforms.uFocus.value = this.foc[i];
      // only the sample in focus gets live time; the rest hold their frame
      if (i === this.index && !this.still && !this.frozen && door > 0.98) m.uniforms.uT.value += dt;
    });
    this.marks.forEach((m, i) => { m.uniforms.uOn.value = this.foc[i]; });

    const e = door * door * (3 - 2 * door);
    const z = portrait ? 18.5 : 13.4;
    const fx = this.x, fy = portrait ? 3.9 : 3.5;
    // start: down the row from one end; end: square on the sample in focus
    const sx = fx - 15, sz = z + 16;
    const lean = this.still ? 0 : 1;
    this.camera.position.set(sx + (fx - sx) * e + this.ptr.x * 0.9 * lean * e, fy + 0.4 * (1 - e) + this.ptr.y * 0.5 * lean * e, sz + (z - sz) * e);
    this.look.set(fx + (1 - e) * 9, CY, 0);
    this.camera.aspect = aspect;
    this.camera.fov = portrait ? 46 : 36;
    this.camera.lookAt(this.look);
    this.camera.updateProjectionMatrix();
    // lens shift: the sample sits left of centre on a wide screen, in the upper half on a tall one
    this.camera.projectionMatrix.elements[8] = portrait ? 0 : 0.44 * e;
    this.camera.projectionMatrix.elements[9] += portrait ? -0.46 * e : -0.06;
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld();
  }

  dispose(): void { this.disposables.forEach((d) => d.dispose()); }
}
