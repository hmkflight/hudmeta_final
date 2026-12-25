// The library: a dark room with seven frames standing in a row. Six are windows onto one site each; the seventh is the way into the nonprofit row.
// The frame in focus is live: its picture is drawn by the same shader the visitor is about to walk into.
import {
  Scene, PerspectiveCamera, Mesh, PlaneGeometry, BoxGeometry, InstancedMesh, InstancedBufferAttribute, ShaderMaterial, Vector3, Vector2, Vector4, Matrix4,
  CanvasTexture, Texture, RedFormat, LinearMipmapLinearFilter, LinearFilter, DoubleSide, NoColorSpace, type IUniform,
} from 'three';
import { SHARP } from './stage';

type U = Record<string, IUniform>;

/** name and the colour each site throws on the floor in front of it */
export const STYLES = [
  { name: 'Kiln', key: [0.50, 0.68, 0.60] },
  { name: 'Tideline', key: [0.44, 0.60, 0.66] },
  { name: 'Signal', key: [0.95, 0.72, 0.10] },
  { name: 'Atrium', key: [0.88, 0.86, 0.80] },
  { name: 'Orchard', key: [1.0, 0.58, 0.68] },
  { name: 'Brass', key: [0.62, 0.42, 0.22] },
  { name: 'Nonprofits', key: [0.58, 0.84, 0.72] },
] as const;
const N = STYLES.length;

const HALF = 2.6;               // half the frame's height, in metres
const CY = HALF + 0.34;         // the frame stands on a low rail
const FOV0 = 36, FOV1 = 58;     // the lens opens as the visitor walks in
const LIP = 0.17;

const PIC_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vW;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;
const PIC_FRAG = /* glsl */ `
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
${SHARP}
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
`;

const BAR_VERT = /* glsl */ `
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
`;
const BAR_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uNight; uniform vec3 uSlate; uniform vec3 uChalk;
uniform vec3 uKey[${N}];
uniform float uFoc[${N}];
varying vec3 vW; varying vec3 vN; varying vec3 vP; varying float vWho; varying vec3 vS;
void main(){
  int k = int(vWho + .5);
  float f = 0.; vec3 key = vec3(0.);
  for (int i = 0; i < ${N}; i++) if (i == k) { f = uFoc[i]; key = uKey[i]; }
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
`;

const FLOOR_VERT = /* glsl */ `
varying vec3 vWorld;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
`;
const FLOOR_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uNight; uniform vec3 uSlate; uniform vec3 uChalk;
uniform vec3 uKey[${N}];
uniform float uFoc[${N}];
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
    for (int i = 0; i < ${N}; i++) {
      float px = (float(i) - ${((N - 1) / 2).toFixed(1)}) * uRow.x;
      float m = smoothstep(uRow.y + .35, uRow.y - .35, abs(H.x - px)) * smoothstep(.1, .7, H.y) * smoothstep(${(CY + HALF + 0.5).toFixed(2)}, ${(CY + HALF - 0.5).toFixed(2)}, H.y);
      vec3 pic = uKey[i];
      if (uRow.w > .5 && abs(px - uRow.z) < .5) pic = texture2D(uPic, vec2((H.x - px) / uRow.y * .5 + .5, (H.y - ${(CY - HALF).toFixed(2)}) / ${(HALF * 2).toFixed(2)}), 4.5).rgb;
      col += pic * m * fres * (.14 + .75 * uFoc[i]) * exp(-P.z * .07) * mix(.7, 1., gap);
    }
  }
  for (int i = 0; i < ${N}; i++) {
    float px = (float(i) - ${((N - 1) / 2).toFixed(1)}) * uRow.x;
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
`;
const MARK_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform vec3 uChalk;
uniform float uOn;
varying vec2 vUv;
void main(){ float m = smoothstep(.35, .65, texture2D(uMap, vUv).r); if (m < .02) discard; gl_FragColor = vec4(uChalk * (.2 + .6 * uOn), m); }
`;

const ease = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export class Room {
  scene = new Scene();
  camera = new PerspectiveCamera(FOV0, 1, 0.2, 400);
  index = 0;
  still = false;
  frozen = false;
  /** where the eye stands in front of the picture in focus, in the site's own window units */
  eye: [number, number, number] = [0, 0, 1];
  private pics: Mesh[] = [];
  private mats: ShaderMaterial[] = [];
  private marks: Mesh[] = [];
  private markMats: ShaderMaterial[] = [];
  private bars: InstancedMesh;
  private barMat: ShaderMaterial;
  private floor: ShaderMaterial;
  private stills: (Texture | null)[] = Array.from({ length: N }, () => null);
  private foc: number[] = STYLES.map((_s, i) => (i ? 0 : 1));
  private spacing = 14;
  private halfW = HALF * 1.6;
  private x = 0;
  private from = 0;
  private go = 1;
  private ptr = new Vector2();
  private lean = new Vector2();
  private look = new Vector3();
  private m = new Matrix4();
  private v = new Vector4();
  private disposables: { dispose(): void }[] = [];

  constructor(night: Vector3, slate: Vector3, chalk: Vector3, font: string, private phone: boolean, private aniso: number) {
    const geo = new PlaneGeometry(1, 1);
    const box = new BoxGeometry(1, 1, 1);
    this.disposables.push(geo, box);
    const keysU = { value: STYLES.map((s) => new Vector3(...s.key)) };
    const focU = { value: this.foc };
    STYLES.forEach((s, i) => {
      const m = new ShaderMaterial({
        vertexShader: PIC_VERT, fragmentShader: PIC_FRAG,
        uniforms: { uStill: { value: null }, uLive: { value: null }, uRes: { value: new Vector2(1, 1) }, uHasStill: { value: 0 }, uMix: { value: 0 }, uFocus: { value: i === 0 ? 1 : 0 }, uIn: { value: 0 }, uKey: { value: new Vector3(...s.key) }, uNight: { value: night } },
      });
      const mesh = new Mesh(geo, m);
      this.scene.add(mesh);
      this.pics.push(mesh); this.mats.push(m); this.disposables.push(m);

      // the frame's number, painted on the floor in front of it
      const c = document.createElement('canvas');
      const px = phone ? 96 : 160;
      const g = c.getContext('2d')!;
      const label = String(i + 1);
      g.font = `900 ${px}px "${font}"`;
      c.width = Math.ceil(g.measureText(label).width) + 12; c.height = Math.ceil(px * 0.86);
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      g.font = `900 ${px}px "${font}"`; g.fillStyle = '#fff'; g.fillText(label, 6, px * 0.79);
      const tex = new CanvasTexture(c);
      tex.format = RedFormat; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = aniso;
      const mg = new PlaneGeometry((0.9 * c.width) / c.height, 0.9);
      mg.rotateX(-Math.PI / 2);
      const mm = new ShaderMaterial({ vertexShader: PIC_VERT, fragmentShader: MARK_FRAG, uniforms: { uMap: { value: tex }, uChalk: { value: chalk }, uOn: { value: 0 } }, transparent: true, depthWrite: false, side: DoubleSide });
      const mk = new Mesh(mg, mm);
      this.scene.add(mk);
      this.marks.push(mk); this.markMats.push(mm);
      this.disposables.push(tex, mg, mm);
    });

    this.barMat = new ShaderMaterial({ vertexShader: BAR_VERT, fragmentShader: BAR_FRAG, uniforms: { uNight: { value: night }, uSlate: { value: slate }, uChalk: { value: chalk }, uKey: keysU, uFoc: focU } as U });
    this.bars = new InstancedMesh(box, this.barMat, N * 5);
    const who = new Float32Array(N * 5);
    for (let i = 0; i < N * 5; i++) who[i] = Math.floor(i / 5);
    box.setAttribute('aWho', new InstancedBufferAttribute(who, 1));
    this.bars.frustumCulled = false;
    this.scene.add(this.bars);
    this.disposables.push(this.barMat, this.bars);

    const fg = new PlaneGeometry(400, 200);
    fg.rotateX(-Math.PI / 2);
    this.floor = new ShaderMaterial({
      vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG,
      uniforms: { uNight: { value: night }, uSlate: { value: slate }, uChalk: { value: chalk }, uKey: keysU, uFoc: focU, uPic: { value: null }, uRow: { value: new Vector4(14, 4, 0, 0) } } as U,
    });
    const fm = new Mesh(fg, this.floor);
    fm.position.set(0, 0, 60);
    fm.renderOrder = -1;
    this.scene.add(fm);
    this.disposables.push(fg, this.floor);
    this.layout(1.6);
  }

  /** The stills hang in every frame until its live picture is ready, and in the frames nobody is standing in front of. */
  setStill(i: number, img: HTMLImageElement): void {
    const t = new Texture(img);
    t.colorSpace = NoColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = Math.min(8, this.aniso);
    t.needsUpdate = true;
    this.stills[i] = t;
    this.mats[i].uniforms.uStill.value = t;
    this.mats[i].uniforms.uHasStill.value = 1;
    this.disposables.push(t);
  }
  stillOf(i: number): Texture | null { return this.stills[i]; }

  px(i: number): number { return (i - (N - 1) / 2) * this.spacing; }

  /** Every frame has the window's own proportions, so the one in focus can fill the view exactly. */
  private aspect = 0;
  private layout(aspect: number): void {
    if (Math.abs(aspect - this.aspect) < 0.001) return;
    this.aspect = aspect;
    this.halfW = HALF * aspect;
    this.spacing = aspect < 1.2 ? this.halfW * 2 + 1.35 : this.halfW * 2 + Math.max(5.2, this.halfW * 0.9);
    const w = this.halfW, m = this.m;
    for (let i = 0; i < N; i++) {
      const x = this.px(i);
      this.pics[i].position.set(x, CY, 0);
      this.pics[i].scale.set(w * 2, HALF * 2, 1);
      const set = (k: number, sx: number, sy: number, sz: number, tx: number, ty: number, tz: number) => this.bars.setMatrixAt(i * 5 + k, m.makeScale(sx, sy, sz).setPosition(tx, ty, tz));
      const D = 0.34;
      set(0, w * 2 + LIP * 2, LIP, D, x, CY + HALF + LIP / 2, D / 2 - 0.02);
      set(1, w * 2 + LIP * 2, LIP, D, x, CY - HALF - LIP / 2, D / 2 - 0.02);
      set(2, LIP, HALF * 2, D, x - w - LIP / 2, CY, D / 2 - 0.02);
      set(3, LIP, HALF * 2, D, x + w + LIP / 2, CY, D / 2 - 0.02);
      // the rail it stands on
      set(4, w * 1.5, 0.17, 0.5, x, 0.085, D / 2 - 0.02);
      this.marks[i].position.set(x - w + 0.35, 0.02, 1.35);
    }
    this.bars.instanceMatrix.needsUpdate = true;
    this.x = this.px(this.index);
    this.go = 1;
  }

  focus(i: number, jump = false): void {
    const next = Math.max(0, Math.min(N - 1, i));
    if (next !== this.index) { this.from = this.x; this.go = 0; }
    this.index = next;
    if (jump || this.still) {
      this.x = this.px(next); this.go = 1;
      this.foc.forEach((_v, k) => { this.foc[k] = k === next ? 1 : 0; });
    }
  }
  focusOf(i: number): number { return this.foc[i]; }

  setPointer(x: number, y: number): void { this.ptr.set(x, y); }

  /** tall windows: where the bar ends and where the words begin, as shares of the view's height */
  between: [number, number] = [0.078, 0.72];
  /** the live picture for the frame in focus; null shows the still */
  setLive(tex: Texture | null, w: number, h: number, dt: number): void {
    this.mats.forEach((m, i) => {
      const on = i === this.index && !!tex;
      if (on) { m.uniforms.uLive.value = tex; (m.uniforms.uRes.value as Vector2).set(w, h); }
      const goal = on ? 1 : 0;
      const u = m.uniforms.uMix;
      u.value = on && (this.still || this.frozen) ? 1 : on ? Math.min(goal, u.value + dt / 0.35) : 0;
    });
  }

  /**
   * door: 0 outside, 1 in the room. push: 0 at rest in front of a frame, 1 with the frame's edge past the edges of the screen.
   * The lens opens while the camera walks in, and at the end the picture covers the view exactly, so the site can take over without a jump.
   */
  update(dt: number, door: number, push: number, aspect: number): void {
    this.layout(aspect);
    const portrait = aspect < 1.2;
    const goal = this.px(this.index);
    if (this.go < 1) { this.go = Math.min(1, this.go + dt / 0.8); const e = this.go; const q = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; this.x = this.from + (goal - this.from) * q; }
    else this.x = goal;
    this.foc.forEach((v, i) => { this.foc[i] = v + ((i === this.index ? 1 : 0) - v) * (1 - Math.exp(-dt * (this.still ? 60 : 5))); });
    this.mats.forEach((m, i) => { m.uniforms.uFocus.value = this.foc[i]; m.uniforms.uIn.value = i === this.index ? ease(0.35, 0.95, push) : 0; });
    this.marks.forEach((m) => { m.visible = !portrait; });
    this.markMats.forEach((m, i) => { m.uniforms.uOn.value = this.foc[i] * (1 - ease(0, 0.4, push)); });
    const row = this.floor.uniforms.uRow.value as Vector4;
    const st = this.stills[this.index];
    row.set(this.spacing, this.halfW, goal, st ? 1 : 0);
    this.floor.uniforms.uPic.value = st;

    const e = door * door * (3 - 2 * door);
    // share of the view's height the frame takes at rest. On a tall window it stands between the bar and the words, both given as shares.
    const [hi, lo] = this.between, tallest = lo - hi - 0.074;
    const rest = portrait ? Math.max(0.3, Math.min(0.575, tallest)) : 0.6;
    const frac = Math.pow(rest, 1 - push);
    const fov = FOV0 + (FOV1 - FOV0) * push;
    const tan = Math.tan((fov * Math.PI) / 360);
    const z = HALF / (frac * tan);
    const zEnd = HALF / Math.tan((FOV1 * Math.PI) / 360);
    const back = 1 - e;
    const k = 1 - Math.exp(-dt * 5);
    this.lean.x += (this.ptr.x - this.lean.x) * k; this.lean.y += (this.ptr.y - this.lean.y) * k;
    const free = (this.still || (this.frozen && this.ptr.lengthSq() === 0) ? 0 : 1) * e * (1 - push);
    const cx = this.x - 15 * back + this.lean.x * 1.0 * free;
    const cy = CY + 0.5 * back + this.lean.y * 0.55 * free;
    const cz = z + 17 * back;
    this.camera.position.set(cx, cy, cz);
    this.look.set(this.x + 9 * back, CY, 0);
    this.camera.aspect = aspect;
    this.camera.fov = fov;
    this.camera.lookAt(this.look);
    this.camera.updateProjectionMatrix();
    // lens shift: the frame sits upper left on a wide screen, in the upper half on a tall one, and comes to the centre as the camera walks in
    const sx = portrait ? 0 : 1 - rest - 0.082, sy = portrait ? 1 - 2 * (hi + 0.022 + Math.min(0.03, (tallest - rest) / 2) + rest / 2) : 1 - rest - 0.23;
    const pull = 1 - ease(0, 1, push);
    this.camera.projectionMatrix.elements[8] = sx * e * pull;
    this.camera.projectionMatrix.elements[9] = -sy * e * pull;
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld();

    // the same eye, in the picture's own units. It is drawn in a little so the composition holds from across the room.
    const g = this.px(this.index);
    this.eye[0] = ((cx - g) / HALF) * 0.16; this.eye[1] = ((cy - CY) / HALF) * 0.16;
    this.eye[2] = Math.pow(cz / zEnd, 0.42);
  }

  /** The CSS matrix that lays a page of W by H pixels exactly over picture i. */
  matrix(i: number, W: number, H: number): string {
    const cam = this.m.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse).elements;
    const x0 = this.px(i) - this.halfW, y0 = CY + HALF, sx = (this.halfW * 2) / W, sy = (-HALF * 2) / H;
    const col = (x: number, y: number, w: number) => { this.v.set(cam[0] * x + cam[4] * y + cam[12] * w, cam[1] * x + cam[5] * y + cam[13] * w, 0, cam[3] * x + cam[7] * y + cam[15] * w); return [(this.v.x + this.v.w) * 0.5 * W, (this.v.w - this.v.y) * 0.5 * H, this.v.w]; };
    const a = col(sx, 0, 0), b = col(0, sy, 0), c = col(x0, y0, 1);
    const k = 1 / c[2];
    const f = (n: number) => (n * k).toPrecision(9);
    return `matrix3d(${f(a[0])},${f(a[1])},0,${f(a[2])},${f(b[0])},${f(b[1])},0,${f(b[2])},0,0,1,0,${f(c[0])},${f(c[1])},0,1)`;
  }

  dispose(): void { this.disposables.forEach((d) => d.dispose()); }
}
