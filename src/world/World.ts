import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, InstancedMesh, BoxGeometry, ShaderMaterial, Matrix4,
  InstancedBufferAttribute, Mesh, PlaneGeometry, BufferGeometry, BufferAttribute, DoubleSide, BackSide,
  SphereGeometry, CanvasTexture, LinearMipmapLinearFilter, LinearFilter, Vector2, Vector3, Vector4,
  WebGLRenderTarget, CustomBlending, SrcAlphaFactor, OneMinusSrcAlphaFactor, ZeroFactor, OneFactor,
  AdditiveBlending, LinearSRGBColorSpace, OrthographicCamera, Texture, Ray, RedFormat, DepthTexture, NearestFilter, NoColorSpace, Color, Object3D,
  type IUniform,
} from 'three';
import * as S from './shaders';
import { pageBlocks, modelExtras, plotLines, districtLines, KIND, LAYER, YOUR_PLOT, PAGE_W, PAGE_H, RECT, rnd, type Block, type Seg } from './layout';
import { paintPage, paintBoard, paintRelief, type Tokens } from './sample';
import { Room } from './room';
import { Stage } from './stage';
import { ARTS } from '../sites';
import type { Frame } from '../sites/types';
import { Pace } from '../pace';
import { sampleCam, STATE, PORTRAIT_SCRIM, scrim, shortShift, SHORT_SCRIM, type CamState } from './route';

type U = Record<string, IUniform>;

const hexToVec = (hex: string): Vector3 => {
  const h = hex.trim().replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export interface WorldOptions { canvas: HTMLCanvasElement; phone: boolean; lockQuality?: number }

export class World {
  renderer: WebGLRenderer;
  scene = new Scene();
  camera = new PerspectiveCamera(35, 1, 0.3, 2400);
  phone: boolean;
  ready = false;

  private shared: U;
  private hinge = new Group();
  private facadeMat!: ShaderMaterial;
  private worldMat!: ShaderMaterial;
  private modelMat!: ShaderMaterial;
  private model = new Group();
  private lineMat!: ShaderMaterial;
  private paintMats: ShaderMaterial[] = [];
  private yoursMat!: ShaderMaterial;
  private lintelMat: ShaderMaterial[] = [];
  private groundMat!: ShaderMaterial;
  private flagMat!: ShaderMaterial;
  private stakeMat!: ShaderMaterial;
  private yourStakeMat!: ShaderMaterial;
  /** share of the window's width the sample takes, and how wide its own SAMPLE SITE chip is on screen (0 when it is out of view) */
  sampleShare = 0;
  chipPx = 0;
  private artMats: ShaderMaterial[] = [];
  private pageTex!: Texture;
  private boardTex!: Texture;
  private tokens!: Tokens;
  room!: Room;
  /** 0: the page. 1: the library. Driven from outside so the doorway can be scrubbed. */
  portal = 0;
  /** 0 at rest in front of a frame, 1 inside its site */
  push = 0;
  /** how far the next site has opened inside this one, and how big its opening is */
  hop = 0;
  grow = 0;
  stage!: Stage;
  /** what to draw this frame: which site, in what state. Set by the library before each update. */
  site: { index: number; frame: Frame; lean: [number, number] } | null = null;
  private rawMs = 16.7;
  private rtRoom!: WebGLRenderTarget;
  private targets: WebGLRenderTarget[] = [];
  private textures: Texture[] = [];
  private built = false;
  private bufW = -1;
  private bufH = -1;
  /** the WebGL context is gone; nothing is drawn until it comes back */
  lost = false;
  onLost: (() => void) | null = null;
  onRestored: (() => void) | null = null;
  private roomClear = new Color();
  private disposables: { dispose(): void }[] = [];

  // post
  private rtScene!: WebGLRenderTarget;
  private rtA!: WebGLRenderTarget;
  private rtB!: WebGLRenderTarget;
  private rtC!: WebGLRenderTarget;
  private rtD!: WebGLRenderTarget;
  private quadScene = new Scene();
  private quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad!: Mesh;
  private brightMat!: ShaderMaterial;
  private blurMat!: ShaderMaterial;
  private finalMat!: ShaderMaterial;

  // state
  T = 0;
  private cam: CamState = { p: [0, 0, 0], l: [0, 0, 0], fov: 35, shift: [0, 0] };
  private look = new Vector3();
  private width = 1;
  private height = 1;
  private dpr = 1;
  quality = 3;
  private lockQuality: number | null = null;
  private pace = new Pace();
  private time = 0;
  intro = 0;           // 0..1, time driven
  private introGo = false;

  // pointer
  private ptrTarget = new Vector2(0, 0);
  private ptr = new Vector2(0, 0);
  private ptrVel = new Vector2(0, 0);
  private lampPos = new Vector3(0, 2, 8);
  private lampGoal = new Vector3(0, 2, 8);
  private ptrActive = 0;
  private ray = new Ray();
  private tmp = new Vector3();
  private tmp2 = new Vector3();
  private scrimV: [number, number, number, number] = [0, 0, 0, 0];
  private tmpShift: [number, number] = [0, 0];
  private scrimS: [number, number, number, number] = [0, 0, 0, 0];

  // model interaction
  spin = 0.66;
  freeze = false;
  spinVel = 0;          // radians per second
  private lastDragAt = 0;
  tilt = 0.12;
  private tiltVel = 0;
  explodeUser: number | null = null;
  dragging = false;

  constructor(opts: WorldOptions) {
    this.phone = opts.phone;
    this.lockQuality = opts.lockQuality ?? null;
    this.renderer = new WebGLRenderer({ canvas: opts.canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.renderer.setPixelRatio(1);
    // a blocking round trip per program on first use; only worth it while developing
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
    opts.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; this.onLost?.(); });
    opts.canvas.addEventListener('webglcontextrestored', () => {
      // three has rebuilt its own state by now; every render target is made again so no stale attachment survives
      this.lost = false;
      if (this.built) { this.disposeTargets(); this.makeTargets(Math.max(2, this.bufW), Math.max(2, this.bufH)); this.stage.reset(); }
      this.onRestored?.();
    });
    if (this.lockQuality !== null) this.quality = this.lockQuality;
    else this.quality = this.phone ? 2 : 3;

    const css = getComputedStyle(document.documentElement);
    const raw = (name: string) => css.getPropertyValue(name).trim();
    const tok = (name: string) => hexToVec(raw(name));
    this.tokens = { night: raw('--night'), slate: raw('--slate'), dust: raw('--dust'), chalk: raw('--chalk'), line: raw('--line'), lamp: raw('--lamp'), stake: raw('--stake') };
    this.shared = {
      uNight: { value: tok('--night') },
      uSlate: { value: tok('--slate') },
      uDust: { value: tok('--dust') },
      uChalk: { value: tok('--chalk') },
      uLine: { value: tok('--line') },
      uLampC: { value: tok('--lamp') },
      uStake: { value: tok('--stake') },
      uWarm: { value: 0 },
      uTime: { value: 0 },
      uFog: { value: 0.016 },
      uLive: { value: 0 },
      uRaise: { value: 0 },
      uSelf: { value: 0 },
      uFrontX: { value: -20 },
      uOpen: { value: 0 },
      uLampP: { value: new Vector3(5, 17, -12) },
      uPtr: { value: new Vector4(0, 2, 8, 0) },
      uSunDir: { value: new Vector3(0.375, 0.0, -0.927).normalize() },
      uPage: { value: null },
      uRelief: { value: null },
    };
    const n = this.shared.uNight.value as Vector3;
    this.roomClear.setRGB(n.x * 0.5, n.y * 0.5, n.z * 0.5);
    this.renderer.setClearColor(0x000000, 1);
  }

  /* ---------------------------------------------------------------- build */

  build(fontDisplay: string): void {
    this.buildTextures();
    this.buildSky();
    this.buildGround();
    this.buildFacade();
    this.buildWorldBlocks();
    this.buildLines();
    this.buildType(fontDisplay);
    this.buildModel();
    if (!this.phone) this.buildShaft();
    this.buildPost();
    this.scene.add(this.hinge);
    const sh = this.shared;
    this.room = new Room(sh.uNight.value as Vector3, sh.uSlate.value as Vector3, sh.uChalk.value as Vector3, fontDisplay, this.phone, this.renderer.capabilities.getMaxAnisotropy());
    this.stage = new Stage(this.renderer, ARTS, this.phone, sh.uChalk.value as Vector3);
    if (this.lockQuality !== null) { this.stage.lock = this.lockQuality; this.stage.tier = this.lockQuality; }
    this.built = true;
    this.bufW = -1;
    this.applySize();
  }

  /** The sample site and the board behind it, painted once. */
  private buildTextures(): void {
    const max = this.renderer.capabilities.maxTextureSize;
    // 4096 only where the screen can show it; on a 1x display the wall never covers more than about 1700 of those pixels at rest
    const w = Math.min(this.phone || (window.devicePixelRatio || 1) <= 1.25 ? 2048 : 4096, max);
    const mk = (canvas: HTMLCanvasElement) => {
      const t = new CanvasTexture(canvas);
      t.colorSpace = NoColorSpace;
      t.generateMipmaps = true;
      t.minFilter = LinearMipmapLinearFilter;
      t.magFilter = LinearFilter;
      t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.disposables.push(t);
      this.textures.push(t);
      return t;
    };
    this.pageTex = mk(paintPage(this.tokens, w));
    this.boardTex = mk(paintBoard(Math.min(2048, max)));
    this.shared.uPage.value = this.pageTex;
    this.shared.uRelief.value = mk(paintRelief(1024));
  }

  private artPlane(model: boolean): Mesh {
    const geo = new PlaneGeometry(12, 7.2);
    geo.translate(5, 9.4, 0);
    const m = this.mat(S.ART_VERT, S.ART_FRAG, { uZ: { value: 0.14 }, uArtT: { value: 0 } }, { side: DoubleSide, defines: model ? { MODEL: '' } : {} });
    const mesh = new Mesh(geo, m);
    mesh.frustumCulled = false;
    this.artMats.push(m);
    this.disposables.push(geo);
    return mesh;
  }

  private mat(vert: string, frag: string, uniforms: U, extra: Partial<ConstructorParameters<typeof ShaderMaterial>[0]> = {}): ShaderMaterial {
    const m = new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...this.shared, ...uniforms }, ...extra });
    this.disposables.push(m);
    return m;
  }

  private keepAlpha = {
    transparent: true, depthWrite: false, blending: CustomBlending,
    blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  } as const;

  private buildSky(): void {
    const geo = new SphereGeometry(1, 24, 12);
    const m = this.mat(S.SKY_VERT, S.SKY_FRAG, {}, { side: BackSide, depthTest: true, depthWrite: false });
    const mesh = new Mesh(geo, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    this.scene.add(mesh);
    this.disposables.push(geo);
  }

  private buildGround(): void {
    const geo = new PlaneGeometry(5000, 5000);
    geo.rotateX(-Math.PI / 2);
    // pushed back in depth so nothing lying on the ground can fight with it
    this.groundMat = this.mat(S.GROUND_VERT, S.GROUND_FRAG, { uHall: { value: 0 } }, { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 });
    const mesh = new Mesh(geo, this.groundMat);
    mesh.renderOrder = 5;
    this.scene.add(mesh);
    this.disposables.push(geo);
  }

  private instanced(blocks: Block[], material: ShaderMaterial, growY: boolean): InstancedMesh {
    const geo = new BoxGeometry(1, 1, 1);
    if (growY) geo.translate(0, 0.5, 0); else geo.translate(0, 0, 0.5);
    const mesh = new InstancedMesh(geo, material, blocks.length);
    const size = new Float32Array(blocks.length * 3);
    const data = new Float32Array(blocks.length * 4);
    const m = new Matrix4();
    blocks.forEach((b, i) => {
      if (growY) m.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y, b.z);
      else m.makeScale(b.w, b.h, b.d).setPosition(b.x + b.w / 2, b.y + b.h / 2, b.z);
      mesh.setMatrixAt(i, m);
      size.set([b.w, b.h, b.d], i * 3);
      data.set([b.order, b.kind, b.rand, b.layer], i * 4);
    });
    geo.setAttribute('aSize', new InstancedBufferAttribute(size, 3));
    geo.setAttribute('aData', new InstancedBufferAttribute(data, 4));
    mesh.frustumCulled = false;
    this.disposables.push(geo);
    return mesh;
  }

  private blockUniforms(): U {
    return {
      uBuild: { value: 0 }, uClad: { value: 0 }, uFront: { value: new Vector3(-20, 2.4, 0) },
      uExplode: { value: 0 }, uDrawOn: { value: 0 }, uLineW: { value: 0.75 }, uGhost: { value: 0 }, uBoard: { value: this.boardTex },
    };
  }

  private buildFacade(): void {
    this.facadeMat = this.mat(S.BLOCK_VERT, S.BLOCK_FRAG, this.blockUniforms(), { side: DoubleSide });
    this.facadeMat.uniforms.uFront.value.z = 1;
    this.hinge.add(this.instanced(pageBlocks(), this.facadeMat, false));
    this.hinge.add(this.artPlane(false));
  }

  private buildWorldBlocks(): void {
    const b: Block[] = [];
    const add = (cx: number, y: number, cz: number, w: number, h: number, d: number, kind: number, order: number, r = rnd()) =>
      b.push({ x: cx, y, z: cz, w, h, d, kind, order, rand: r, layer: 0 });
    // pillars on the page's column lines, leaving the aisle behind the aperture open
    const rows = this.phone ? [-3, 1, 9, 13] : [-3, -1, 1, 9, 11, 13];
    const top = 12.6;
    for (const x of rows) for (let z = -4; z >= -40; z -= 4) add(x, 0, z, 0.46, top, 0.46, KIND.STRUCT, (-z - 4) / 60);
    // beams: one along each row, one across at every bay, so the grid reads as a roof from inside and out
    for (const x of rows) add(x, top, -29.2, 0.5, 0.7, 54.4, KIND.STRUCT, 0.62 + rnd() * 0.1);
    for (let z = -4; z >= -56; z -= this.phone ? 8 : 4) add(5, top + 0.7, z, 16.8, 0.5, 0.42, KIND.PANEL, 0.7 + (-z / 56) * 0.25);
    // side walls: panels of different heights between the outer pillars, like blocks in a column
    const hs = [9.2, 5.4, 11.2, 7.0, 3.6, 10.4, 6.2, 11.6, 4.6, 8.4, 11.9, 6.8, 9.6];
    for (let i = 0; i < 13; i++) {
      const z = -6 - i * 4;
      add(-3, 0, z, 0.26, hs[i], 3.5, i % 3 === 1 ? KIND.PANEL : KIND.SHEET, 0.3 + i * 0.04);
      add(13, 0, z, 0.26, hs[(i + 5) % 13], 3.5, i % 4 === 2 ? KIND.PANEL : KIND.SHEET, 0.32 + i * 0.04);
    }
    // back wall, the lit slot, the plinth
    add(5, 0, -56.6, 17, 16.5, 1.0, KIND.SHEET, 0.7);
    add(5, 11.22, -56.05, 14.4, 0.36, 0.12, KIND.EMIT, 0.9);
    add(5, 0, -50, 2.3, 1.5, 2.3, KIND.PANEL, 0.85);
    this.worldMat = this.mat(S.BLOCK_VERT, S.BLOCK_FRAG, this.blockUniforms(), { defines: { GROW_Y: '' } });
    this.worldMat.uniforms.uClad.value = 1;
    this.worldMat.uniforms.uDrawOn.value = 1;
    this.scene.add(this.instanced(b, this.worldMat, true));

    // things that stand from the first frame: stakes, strings' posts, the flag
    const s: Block[] = [];
    const yours: Block[] = [];
    const stake = (x: number, z: number, h = 1.25, t = 0.13, to = s) => to.push({ x, y: 0, z, w: t, h, d: t, kind: KIND.CHALK, order: 0, rand: rnd(), layer: 0 });
    for (const [x, z] of [[-17, 6], [17, 6], [-17, -21], [17, -21], [0, 6], [-17, -7.5], [17, -7.5]]) stake(x, z);
    // tall range poles: foreground for the low shots
    for (const [x, z] of [[-20.5, 17.5], [-21.5, 2], [19, 13]]) stake(x, z, 3.4, 0.11);
    // short stakes on the approach: foreground for the phone's view of the raise, below eye level so they never cross the wall
    for (const [x, z] of [[-8.6, 31.9], [-3.7, 24.7]]) stake(x, z, 1.25);
    const yp = YOUR_PLOT;
    for (const [x, z] of [[yp.x0, yp.z0], [yp.x1, yp.z0], [yp.x0, yp.z1], [yp.x1, yp.z1]]) stake(x, z, 1.5, 0.2, yours);
    const still = this.stakeMat = this.mat(S.BLOCK_VERT, S.BLOCK_FRAG, this.blockUniforms(), { defines: { GROW_Y: '' } });
    still.uniforms.uBuild.value = 1;
    still.uniforms.uClad.value = 1;
    still.uniforms.uDrawOn.value = 1;
    this.scene.add(this.instanced(s, still, true));
    this.yourStakeMat = this.mat(S.BLOCK_VERT, S.BLOCK_FRAG, this.blockUniforms(), { defines: { GROW_Y: '' } });
    this.yourStakeMat.uniforms.uClad.value = 1;
    this.yourStakeMat.uniforms.uDrawOn.value = 1;
    this.scene.add(this.instanced(yours, this.yourStakeMat, true));

    // the flag on your plot: it goes up as the camera pulls back to show the district
    const f: Block[] = [
      { x: 54.4, y: 0, z: -0.95, w: 0.11, h: 9.5, d: 0.11, kind: KIND.CHALK, order: 0, rand: 0.6, layer: 0 },
      { x: 55.78, y: 7.82, z: -0.95, w: 2.6, h: 1.6, d: 0.05, kind: KIND.FLAG, order: 0.55, rand: 0.5, layer: 0 },
    ];
    this.flagMat = this.mat(S.BLOCK_VERT, S.BLOCK_FRAG, this.blockUniforms(), { defines: { GROW_Y: '' } });
    this.flagMat.uniforms.uClad.value = 1;
    this.flagMat.uniforms.uDrawOn.value = 1;
    this.scene.add(this.instanced(f, this.flagMat, true));
  }

  private buildLines(): void {
    const segs: Seg[] = [...plotLines(), ...districtLines(this.phone ? 46 : 90)];
    const n = segs.length;
    const aA = new Float32Array(n * 4 * 3), aB = new Float32Array(n * 4 * 3), info = new Float32Array(n * 4 * 4);
    const pos = new Float32Array(n * 4 * 3);
    const idx = new Uint32Array(n * 6);
    segs.forEach((sg, i) => {
      for (let v = 0; v < 4; v++) {
        const o = i * 4 + v;
        aA.set([sg.a[0], 0, sg.a[1]], o * 3);
        aB.set([sg.b[0], 0, sg.b[1]], o * 3);
        info.set([v % 2 === 0 ? -1 : 1, v < 2 ? 0 : 1, sg.order, sg.group], o * 4);
      }
      idx.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3], i * 6);
    });
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setAttribute('aA', new BufferAttribute(aA, 3));
    geo.setAttribute('aB', new BufferAttribute(aB, 3));
    geo.setAttribute('aInfo', new BufferAttribute(info, 4));
    geo.setIndex(new BufferAttribute(idx, 1));
    this.lineMat = this.mat(S.LINE_VERT, S.LINE_FRAG, {
      uWidth: { value: 0.045 }, uRes: { value: new Vector2(1, 1) }, uDrawOn: { value: 0 }, uDistrict: { value: 0 },
    }, { ...this.keepAlpha, side: DoubleSide });
    const mesh = new Mesh(geo, this.lineMat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    this.scene.add(mesh);
    this.disposables.push(geo);
  }

  private textTexture(text: string, font: string, weight = 900): { tex: Texture; aspect: number } {
    const px = this.phone ? 360 : 720;
    const c = document.createElement('canvas');
    const g = c.getContext('2d')!;
    const f = `${weight} ${px}px "${font}"`;
    g.font = f;
    const w = Math.ceil(g.measureText(text).width);
    c.width = w + 24;
    c.height = Math.ceil(px * 0.86);
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    g.font = f;
    g.fillStyle = '#fff';
    g.textBaseline = 'alphabetic';
    g.fillText(text, 12, px * 0.79);
    const tex = new CanvasTexture(c);
    tex.format = RedFormat;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(tex);
    this.textures.push(tex);
    return { tex, aspect: c.width / c.height };
  }

  private buildType(font: string): void {
    const sh = this.shared;
    const paint = (text: string, cx: number, cz: number, height: number, tint: Vector3, bright: number, rotY = 0): ShaderMaterial => {
      const { tex, aspect } = this.textTexture(text, font);
      const geo = new PlaneGeometry(height * aspect, height);
      geo.rotateX(-Math.PI / 2);
      const m = this.mat(S.TYPE_VERT, S.TYPE_FRAG, { uMap: { value: tex }, uShow: { value: 0 }, uTint: { value: tint }, uBright: { value: bright }, uWipe: { value: 0 }, uLit: { value: 0 } },
        { ...this.keepAlpha, side: DoubleSide });
      const mesh = new Mesh(geo, m);
      mesh.position.set(cx, 0.02, cz);
      mesh.rotation.y = rotY;
      mesh.renderOrder = 1;
      this.scene.add(mesh);
      this.disposables.push(geo);
      return m;
    };
    const yp = YOUR_PLOT;
    // YOURS is painted in the stake colour and turned a little toward the south-east, where every camera that sees it stands
    this.yoursMat = paint('YOURS', (yp.x0 + yp.x1) / 2, (yp.z0 + yp.z1) / 2 - 0.5, this.phone ? 8 : 13.5, sh.uStake.value as Vector3, 0.95, -0.16);
    this.yoursMat.uniforms.uWipe.value = 1;

    // the week, painted down the aisle of the hall. Friday, the day it goes live, is in the lamp colour.
    ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((t, i) => this.lintelMat.push(paint(t, 5, -14.6 - i * 6.1, 3.7, (i === 4 ? sh.uLampC.value : sh.uChalk.value) as Vector3, i === 4 ? 0.62 : 0.5)));
  }

  private buildModel(): void {
    this.modelMat = this.mat(S.BLOCK_VERT, S.BLOCK_FRAG, this.blockUniforms(), { side: DoubleSide, defines: { EXPLODE: '' } });
    const u = this.modelMat.uniforms;
    u.uBuild.value = 1; u.uClad.value = 1; u.uDrawOn.value = 1; u.uLineW.value = 0.45;
    const blocks = [...pageBlocks(), ...modelExtras()].map((b) => ({ ...b, layer: b.layer * World.SPREAD }));
    const mesh = this.instanced(blocks, this.modelMat, false);
    mesh.position.set(0, -7.5, 0);
    const art = this.artPlane(true);
    art.position.set(0, -7.5, 0);
    const inner = new Group();
    inner.add(mesh, art);
    inner.scale.setScalar(0.17);
    this.model.add(inner);
    this.model.position.set(5, 3.0, -50);
    this.scene.add(this.model);
  }
  static SPREAD = 1.7;

  private buildShaft(): void {
    // a frustum from the aperture to where its light lands, drawn additively
    const L = this.shared.uLampP.value as Vector3;
    const corners: [number, number][] = [[-1, 5.8], [11, 5.8], [11, 13], [-1, 13]];
    const near = corners.map(([x, y]) => new Vector3(x, y, 0.3));
    const far = near.map((c) => {
      const k = L.y / (L.y - c.y);
      return new Vector3(L.x + (c.x - L.x) * k, 0, L.z + (c.z - L.z) * k);
    });
    const pos: number[] = [], t: number[] = [], idx: number[] = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, o = i * 4;
      for (const [v, tt] of [[near[i], 0], [near[j], 0], [far[i], 1], [far[j], 1]] as [Vector3, number][]) { pos.push(v.x, v.y, v.z); t.push(tt); }
      idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('aT', new BufferAttribute(new Float32Array(t), 1));
    geo.setIndex(idx);
    const m = this.mat(S.SHAFT_VERT, S.SHAFT_FRAG, {}, { transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending });
    const mesh = new Mesh(geo, m);
    mesh.renderOrder = 9;
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.disposables.push(geo);
  }

  private buildPost(): void {
    const geo = new PlaneGeometry(2, 2);
    const pm = (frag: string, uniforms: U) => {
      const m = new ShaderMaterial({ vertexShader: S.QUAD_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
      this.disposables.push(m);
      return m;
    };
    this.brightMat = pm(S.BRIGHT_FRAG, { tScene: { value: null }, uTexel: { value: new Vector2() } });
    this.blurMat = pm(S.BLUR_FRAG, { tMap: { value: null }, uDir: { value: new Vector2() } });
    this.finalMat = pm(S.FINAL_FRAG, {
      tScene: { value: null }, tBloomA: { value: null }, tBloomB: { value: null },
      uBloom: { value: 1 }, uChroma: { value: 0 }, uGrain: { value: 0.05 }, uTime: { value: 0 }, uReveal: { value: 0 },
      uScrim: { value: new Vector4() }, uShade: { value: new Vector3() }, uRes: { value: new Vector2(1, 1) },
      tDepth: { value: null }, uCam: { value: new Vector4(0.3, 2400, 1, 1) }, uAo: { value: 0 },
      tRoom: { value: null }, uDoor: { value: 0 }, uFlat: { value: 0 }, uRim: { value: this.shared.uChalk.value },
    });
    this.quad = new Mesh(geo, this.finalMat);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
    this.disposables.push(geo);
  }

  /** Every render target, made new at one size. Called on any size change and after a context restore, so no target can keep an attachment from an earlier size. */
  private makeTargets(w: number, h: number): void {
    const mk = (tw: number, th: number, depth: boolean, samples = 0) => {
      const rt = new WebGLRenderTarget(tw, th, { depthBuffer: depth, samples });
      rt.texture.minFilter = LinearFilter;
      rt.texture.magFilter = LinearFilter;
      rt.texture.generateMipmaps = false;
      this.targets.push(rt);
      return rt;
    };
    // the block and line shaders antialias their own edges; multisampling is only worth its memory at 1x
    this.rtScene = mk(w, h, true, this.phone || (window.devicePixelRatio || 1) > 1.25 ? 0 : 4);
    if (!this.phone) {
      // depth is kept as a texture on desktop so the final pass can shade contacts
      const dt = new DepthTexture(w, h);
      dt.minFilter = NearestFilter;
      dt.magFilter = NearestFilter;
      this.rtScene.depthTexture = dt;
    }
    const q = (d: number) => [Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d))] as const;
    this.rtA = mk(...q(4), false); this.rtB = mk(...q(4), false);
    this.rtC = mk(...q(8), false); this.rtD = mk(...q(8), false);
    this.rtRoom = mk(w, h, true);
    this.lineMat.uniforms.uRes.value.set(w, h);
    this.finalMat.uniforms.uRes.value.set(w, h);
    const fu = this.finalMat.uniforms;
    fu.tScene.value = null; fu.tDepth.value = null; fu.tBloomA.value = null; fu.tBloomB.value = null; fu.tRoom.value = null;
  }

  private disposeTargets(): void {
    this.targets.forEach((t) => { t.depthTexture?.dispose(); t.dispose(); });
    this.targets.length = 0;
  }

  /**
   * Everything the GPU needs, done before the canvas is shown and spread over frames:
   * one texture upload per frame, then the programs, then one hidden draw of every object.
   */
  async warm(): Promise<void> {
    const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    for (const t of this.textures) { if (this.lost) break; this.renderer.initTexture(t); await frame(); }
    if (this.renderer.extensions.has('KHR_parallel_shader_compile')) {
      try { await this.renderer.compileAsync(this.scene, this.camera); } catch { /* compile on first draw */ }
    } else this.renderer.compile(this.scene, this.camera);
    for (const m of [this.brightMat, this.blurMat, this.finalMat]) { this.quad.material = m; this.renderer.compile(this.quadScene, this.quadCam); }
    await frame();
    this.warmDraw(this.scene, this.camera, this.rtA);
    await frame();
    this.ready = true;
  }

  /** one draw of a whole scene into a small target, with nothing hidden or culled, so first use never lands in a visible frame */
  private warmDraw(scene: Scene, camera: PerspectiveCamera, target: WebGLRenderTarget): void {
    if (this.lost) return;
    const was = this.model.visible;
    this.model.visible = true;
    const culled: Object3D[] = [];
    scene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; culled.push(o); } });
    this.renderer.setRenderTarget(target);
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(null);
    culled.forEach((o) => { o.frustumCulled = true; });
    this.model.visible = was;
  }

  /* ---------------------------------------------------------------- sizing and quality */

  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.applySize();
  }

  private applySize(): void {
    const cap = this.phone ? 1.5 : 2;
    const tier = [0.7, 1, 1.5, 2][this.quality];
    this.dpr = Math.min(window.devicePixelRatio || 1, cap, tier);
    const w = Math.max(2, Math.round(this.width * this.dpr)), h = Math.max(2, Math.round(this.height * this.dpr));
    this.camera.aspect = this.width / this.height;
    this.stage?.resize(this.width, this.height);
    // assigning the same size again would still throw the drawing buffer away
    if (w === this.bufW && h === this.bufH) return;
    this.bufW = w;
    this.bufH = h;
    this.renderer.setSize(w, h, false);
    if (!this.built) return;
    this.disposeTargets();
    this.makeTargets(w, h);
  }

  get size(): [number, number] { return [this.width, this.height]; }

  setQuality(q: number, lock = false): void {
    this.quality = Math.max(0, Math.min(3, q));
    if (lock) { this.lockQuality = this.quality; this.stage.lock = this.quality; }
    this.applySize();
  }

  private adapt(dtMs: number): void {
    // not during the load, and not in the library, which has its own controller (a room says nothing about the page)
    if (this.lockQuality !== null || this.time < 2 || this.portal > 0) return;
    const q = this.pace.step(dtMs, this.quality, this.phone ? 2 : 3);
    if (q !== this.quality) this.setQuality(q);
  }

  /* ---------------------------------------------------------------- input */

  setPointer(nx: number, ny: number): void {
    this.room?.setPointer(nx, ny);
    this.ptrTarget.set(nx, ny);
    this.ptrActive = 1;
  }

  startIntro(): void { this.introGo = true; }
  skipIntro(): void { this.introGo = true; this.intro = 1; }

  dragModel(dx: number, dy: number): void {
    const now = performance.now();
    const dt = Math.max(0.008, Math.min(0.1, (now - this.lastDragAt) / 1000));
    this.lastDragAt = now;
    const da = dx * 0.011;
    this.spin += da;
    // velocity in radians per second, eased over the last few moves, so a throw is the same at any frame rate
    this.spinVel += (da / dt - this.spinVel) * 0.5;
    // the board is wider than its plinth: the tilt stops before a corner could reach it
    this.tilt = Math.max(-0.22, Math.min(0.3, this.tilt + dy * 0.006));
  }

  /** a drag that came to rest before release throws nothing */
  endDrag(): void {
    if (performance.now() - this.lastDragAt > 80) this.spinVel = 0;
    this.spinVel = Math.max(-9, Math.min(9, this.spinVel));
    this.dragging = false;
  }

  /* ---------------------------------------------------------------- frame */

  update(T: number, dt: number, speed: number, rawDt = dt): void {
    if (!this.ready || this.lost) return;
    this.T = T;
    this.time += dt;
    this.adapt(rawDt * 1000);
    if (this.introGo && this.intro < 1) this.intro = Math.min(1, this.intro + dt / 1.7);
    const introE = 1 - Math.pow(1 - this.intro, 3);

    const sh = this.shared;
    const portrait = Math.max(0, Math.min(1, (1.05 - this.width / this.height) / 0.3));
    const raise = STATE.raise(T);
    sh.uTime.value = this.time;
    sh.uWarm.value = STATE.warm(T);
    sh.uFog.value = STATE.fog(T);
    sh.uLive.value = STATE.live(T);
    sh.uRaise.value = raise;
    sh.uSelf.value = STATE.self(T);
    sh.uFrontX.value = STATE.front(T);
    sh.uOpen.value = STATE.open(T);

    this.hinge.rotation.x = -(1 - raise) * Math.PI / 2;
    // while it lies flat the page is a few millimetres thick; it rides 8 cm above the ground so the two never share a depth
    this.hinge.position.y = 0.08 * (1 - raise);
    const f = this.facadeMat.uniforms;
    f.uDrawOn.value = introE;
    f.uBuild.value = STATE.build(T);
    f.uFront.value.x = STATE.front(T);
    f.uGhost.value = STATE.ghost(T);
    this.worldMat.uniforms.uBuild.value = STATE.hall(T);
    this.flagMat.uniforms.uBuild.value = STATE.flag(T);
    this.groundMat.uniforms.uHall.value = STATE.hall(T);
    this.lineMat.uniforms.uDrawOn.value = introE;
    this.lineMat.uniforms.uDistrict.value = STATE.district(T);
    const paint = STATE.paint(T);
    this.paintMats.forEach((m) => { m.uniforms.uShow.value = paint; });
    this.yoursMat.uniforms.uShow.value = STATE.yours(T);
    // the survey stakes come out once the building is up; the ones round your plot go in with the flag
    this.stakeMat.uniforms.uBuild.value = STATE.stakes(T);
    this.yourStakeMat.uniforms.uBuild.value = STATE.flag(T);
    const hallUp = STATE.hall(T);
    this.lintelMat.forEach((m, i) => { m.uniforms.uShow.value = Math.max(0, Math.min(1, hallUp * 3 - 1.4 - i * 0.12)); m.uniforms.uLit.value = STATE.day(T, i); });

    // model: free spin with friction, a slow idle turn, explode from scroll until the visitor takes over
    if (!this.dragging) {
      this.spin += this.spinVel * dt;
      this.spinVel *= Math.pow(0.94, dt * 60);
      this.tilt += (0.1 - this.tilt) * Math.min(1, dt * 1.2);
    }
    // at rest the model sways a little so it never looks like a still image
    const sway = this.freeze ? 0 : Math.sin(this.time * 0.35) * 0.16;
    this.model.rotation.set(this.tilt, this.spin + sway, 0);
    const ex = this.explodeUser ?? STATE.explode(T);
    this.modelMat.uniforms.uExplode.value = ex;
    // the hero art: live on whichever copy is on screen
    const artT = this.freeze ? 20 : this.time;
    this.artMats[0].uniforms.uArtT.value = artT;
    this.artMats[1].uniforms.uArtT.value = artT;
    this.artMats[1].uniforms.uZ.value = LAYER.ART * World.SPREAD * ex + 0.14;
    this.model.visible = T > 2.6 && T < 6.4;

    // camera on its spline
    sampleCam(T, portrait, this.cam);
    const c = this.cam;
    // a wide, short window keeps its words in a side column; the subject moves over to make room
    const aspect = this.width / this.height;
    const short = aspect >= 1.05 ? Math.max(0, Math.min(1, (800 - this.height) / 80)) : 0;
    // a squarer window leaves less room beside the column, so the subject moves a little further
    const squarer = 1 + Math.max(0, Math.min(0.3, (1.9 - aspect) / 1.5));
    if (short > 0) { shortShift(T, this.tmpShift); c.shift[0] += this.tmpShift[0] * short * squarer; c.shift[1] += this.tmpShift[1] * short; }
    this.camera.position.set(c.p[0], c.p[1], c.p[2]);
    this.look.set(c.l[0], c.l[1], c.l[2]);

    // pointer: a spring gives the lean weight and a little overshoot
    const k = 38, damp = 9;
    this.ptrVel.x += ((this.ptrTarget.x - this.ptr.x) * k - this.ptrVel.x * damp) * dt;
    this.ptrVel.y += ((this.ptrTarget.y - this.ptr.y) * k - this.ptrVel.y * damp) * dt;
    this.ptr.x += this.ptrVel.x * dt;
    this.ptr.y += this.ptrVel.y * dt;
    this.camera.lookAt(this.look);
    this.camera.updateMatrixWorld();
    const reach = Math.min(1.4, this.camera.position.distanceTo(this.look) * 0.035);
    this.tmp.setFromMatrixColumn(this.camera.matrixWorld, 0).multiplyScalar(-this.ptr.x * reach);
    this.tmp2.setFromMatrixColumn(this.camera.matrixWorld, 1).multiplyScalar(-this.ptr.y * reach * 0.6);
    this.camera.position.add(this.tmp).add(this.tmp2);
    // toward the doorway when the library opens
    if (this.portal > 0) { const pe = this.portal * this.portal; this.tmp.subVectors(this.look, this.camera.position).normalize(); this.camera.position.addScaledVector(this.tmp, pe * 5); }
    // opening: the camera settles the last metre
    this.camera.position.y += (1 - introE) * 1.6 * (T < 1 ? 1 : 0);
    this.camera.lookAt(this.look);
    this.camera.fov = c.fov;
    // nothing comes within a metre of the lens before the walk along the wall; the nearer plane buys depth precision for the flat drawing
    this.camera.near = T < 1.2 ? 1.2 : 0.3;
    this.camera.updateProjectionMatrix();
    this.camera.projectionMatrix.elements[8] = -c.shift[0];
    this.camera.projectionMatrix.elements[9] += -c.shift[1];
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld();

    this.measureSample(T);

    // inspection lamp: where the pointer ray meets the wall or the ground
    const idle = this.ptrActive < 0.5;
    this.tmp.set(idle ? 0.3 : this.ptrTarget.x, idle ? 0.16 : this.ptrTarget.y, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    this.ray.set(this.camera.position, this.tmp);
    let best = Infinity;
    const hit = this.tmp2;
    if (raise > 0.9 && this.tmp.z < -0.05 && this.camera.position.z > 1.6) {
      const s = (1.0 - this.camera.position.z) / this.tmp.z;
      if (s > 0 && s < best) best = s;
    }
    if (this.tmp.y < -0.02) {
      const s = (0.4 - this.camera.position.y) / this.tmp.y;
      if (s > 0 && s < best) best = s;
    }
    if (!Number.isFinite(best) || best > 500) best = 26;
    hit.copy(this.camera.position).addScaledVector(this.tmp, best - 0.8);
    this.lampGoal.copy(hit);
    const pu = sh.uPtr.value as Vector4;
    // the lamp is put down for the long outdoor shots: a function of the route, never of the clock
    const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    const far = 1 - sm(6.4, 6.6, T) + sm(7.8, 8.0, T);
    // the idle lamp stages the opening; once the site has its own light it drops back
    const want = (idle ? (T < 1.7 ? 0.8 : 0.3) : 0.95) * far;
    if (this.freeze && idle) { this.lampPos.copy(this.lampGoal); pu.w = want; }
    else { this.lampPos.lerp(this.lampGoal, 1 - Math.pow(0.004, dt)); pu.w += (want - pu.w) * Math.min(1, dt * 3); }
    pu.set(this.lampPos.x, this.lampPos.y, this.lampPos.z, pu.w);

    // post uniforms
    const fm = this.finalMat.uniforms;
    fm.uTime.value = this.time;
    (fm.uCam.value as Vector4).set(this.camera.near, this.camera.far, 0.5 / Math.tan((c.fov * Math.PI) / 360), this.camera.aspect);
    // contact shading is the first thing the quality controller sheds
    fm.uAo.value = !this.phone && this.quality >= 3 ? 0.6 : 0;
    fm.uReveal.value = 0.02 + 0.98 * introE;
    fm.uChroma.value = this.quality >= 2 ? Math.min(1, STATE.chroma(T) * 0.7 + Math.min(speed, 2) * 0.3) : 0;
    const sc = fm.uScrim.value as Vector4;
    if (portrait > 0.5) sc.set(0, 0, PORTRAIT_SCRIM(T), 0);
    else {
      scrim(T, this.scrimV);
      if (short > 0) { SHORT_SCRIM(T, this.scrimS); for (let i = 0; i < 4; i++) this.scrimV[i] += (this.scrimS[i] - this.scrimV[i]) * short; }
      sc.set(this.scrimV[0], this.scrimV[1], this.scrimV[2], this.scrimV[3]);
    }
    const warm = sh.uWarm.value as number;
    (fm.uShade.value as Vector3).copy(sh.uNight.value as Vector3).multiplyScalar(0.55 - 0.1 * warm);
    fm.uDoor.value = this.portal;
    fm.uFlat.value = this.push * this.push;
    this.rawMs = rawDt * 1000;
    if (this.portal > 0) this.room.update(dt, this.portal, this.push, this.width / this.height);
  }

  render(): void {
    if (!this.ready || this.lost) return;
    const r = this.renderer;
    const door = this.portal;
    const fu = this.finalMat.uniforms;
    if (door > 0.001) {
      const s = this.site, st = this.stage, e = this.room.eye;
      if (s) {
        // one site is drawn per frame, whichever the visitor is looking at
        const q = this.push * this.push, hopping = this.hop > 0 && st.held >= 0;
        const z = hopping ? 1 + 0.8 * (1 - this.hop) : e[2];
        st.draw(s.index, s.frame, hopping ? [s.lean[0] * this.hop, s.lean[1] * this.hop, z] : [e[0] * (1 - q) + s.lean[0] * q, e[1] * (1 - q) + s.lean[1] * q, z], this.rawMs);
      }
      const hop = st.held >= 0 ? this.hop : 0;
      if (door > 0.999 && this.push > 0.9995 && (hop > 0 || (s && st.live === s.index))) {
        const still = s ? this.room.stillOf(s.index) : null;
        const im = still?.image as HTMLImageElement | undefined;
        st.present(hop, this.grow, 0.35 * hop, still, [im?.naturalWidth || 1, im?.naturalHeight || 1]);
        return;
      }
      this.room.setLive(st.live === this.room.index ? st.texture : null, st.size[0], st.size[1], this.rawMs / 1000);
      // the library is its own scene; it is the only thing drawn once the doorway has passed
      r.setRenderTarget(this.rtRoom);
      r.setClearColor(this.roomClear, 1);
      r.clear();
      r.render(this.room.scene, this.room.camera);
      r.setClearColor(0x000000, 1);
      fu.tRoom.value = this.rtRoom.texture;
    } else fu.tRoom.value = null;
    if (door < 0.999) {
      r.setRenderTarget(this.rtScene);
      r.clear();
      r.render(this.scene, this.camera);
      if (this.quality >= 1) {
        const two = this.quality >= 2 && !this.phone;
        this.pass(this.brightMat, this.rtA, (u) => { u.tScene.value = this.rtScene.texture; u.uTexel.value.set(1 / this.rtScene.width, 1 / this.rtScene.height); });
        this.pass(this.blurMat, this.rtB, (u) => { u.tMap.value = this.rtA.texture; u.uDir.value.set(1 / this.rtA.width, 0); });
        this.pass(this.blurMat, this.rtA, (u) => { u.tMap.value = this.rtB.texture; u.uDir.value.set(0, 1 / this.rtA.height); });
        if (two) {
          this.pass(this.blurMat, this.rtC, (u) => { u.tMap.value = this.rtA.texture; u.uDir.value.set(1.5 / this.rtC.width, 0); });
          this.pass(this.blurMat, this.rtD, (u) => { u.tMap.value = this.rtC.texture; u.uDir.value.set(0, 1.5 / this.rtC.height); });
          this.pass(this.blurMat, this.rtC, (u) => { u.tMap.value = this.rtD.texture; u.uDir.value.set(2.5 / this.rtC.width, 0); });
          this.pass(this.blurMat, this.rtD, (u) => { u.tMap.value = this.rtC.texture; u.uDir.value.set(0, 2.5 / this.rtC.height); });
        }
        fu.tBloomA.value = this.rtA.texture;
        fu.tBloomB.value = two ? this.rtD.texture : this.rtA.texture;
        fu.uBloom.value = two ? 0.9 : 0.6;
      } else {
        fu.tBloomA.value = null; fu.tBloomB.value = null;
        fu.uBloom.value = 0;
      }
      fu.tScene.value = this.rtScene.texture;
      fu.tDepth.value = this.rtScene.depthTexture ?? null;
    } else {
      // while the scene pass is skipped none of its textures is bound, so a size change in the room cannot touch them
      fu.tScene.value = null; fu.tDepth.value = null; fu.tBloomA.value = null; fu.tBloomB.value = null;
    }
    this.quad.material = this.finalMat;
    r.setRenderTarget(null);
    r.render(this.quadScene, this.quadCam);
  }

  /** where the sample is on screen, so its label can step in only when its own chip cannot be read */
  private measureSample(T: number): void {
    const onModel = T > 3.6 && T < 5.84;
    const m = onModel ? this.model.children[0].children[0] : this.hinge;
    if (onModel) this.model.updateMatrixWorld(); else this.hinge.updateMatrixWorld();
    const at = (x: number, y: number, z: number) => { this.tmp.set(x, y, z).applyMatrix4(m.matrixWorld).project(this.camera); return this.tmp.z > 1 ? null : [this.tmp.x * 0.5 + 0.5, this.tmp.y * 0.5 + 0.5]; };
    const a = at(-PAGE_W / 2, PAGE_H / 2, 0), b = at(PAGE_W / 2, PAGE_H / 2, 0);
    const lo = a ? Math.max(0, Math.min(1, a[0])) : 0, hi = b ? Math.max(0, Math.min(1, b[0])) : 1;
    const behind = !a && !b;
    // the model turns and comes apart, so its face alone says too little about how much of the screen it takes
    this.sampleShare = behind ? 0 : Math.abs(hi - lo) * (onModel ? 1.6 : 1);
    const [c0, c1, y0, y1] = RECT.sample, ly = onModel ? LAYER.NAV * World.SPREAD * (this.explodeUser ?? STATE.explode(T)) : 0;
    const p = at((c0 - 6) * 2, (y0 + y1) / 2, ly + 0.5), q = at((c1 - 6) * 2, (y0 + y1) / 2, ly + 0.5);
    const seen = p && q && p[0] > 0 && q[0] < 1 && p[1] > 0 && p[1] < 0.93 && q[0] > p[0];
    this.chipPx = seen ? (q![0] - p![0]) * this.width : 0;
    // inside the hall, over its roof and behind the wall the page's face is not in view
    if ((T > 3.05 && T < 3.6) || (!onModel && this.camera.position.z < 0.5)) this.sampleShare = 0;
  }

  /** the library's programs, textures and target, ahead of the first visit */
  warmRoom(): void {
    if (!this.ready || this.lost) return;
    this.renderer.compile(this.room.scene, this.room.camera);
    this.renderer.initRenderTarget(this.rtRoom);
    this.warmDraw(this.room.scene, this.room.camera, this.rtA);
  }

  private pass(mat: ShaderMaterial, target: WebGLRenderTarget, set: (u: U) => void): void {
    set(mat.uniforms);
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCam);
  }

  dispose(): void {
    this.disposeTargets();
    this.disposables.forEach((d) => d.dispose());
    this.room?.dispose();
    this.stage?.dispose();
    this.renderer.dispose();
  }
}
