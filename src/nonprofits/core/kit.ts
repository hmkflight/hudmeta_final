/** Shared parts so eight worlds stay small. Everything here is cheap and reusable; worlds may add their own. */
import { BufferGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, HemisphereLight, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Path, Scene, Shape, SRGBColorSpace, type Material, type Texture } from 'three';

export const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const outCubic = (t: number) => 1 - (1 - t) ** 3;
export const outBack = (t: number, s = 1.4) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
/** a landing with one small bounce, 0..1 */
export const drop = (t: number) => t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.10 * Math.sin((t - 0.62) / 0.38 * Math.PI);
/** the same number for the same seed, always */
export const rnd = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 11.3) * 43758.5453; return s - Math.floor(s); };
/** value of a track at chapter position p: keys[0] at p=0 … keys[4] at p=4, eased between */
export const track = (p: number, keys: number[]) => { const q = clamp(p, 0, keys.length - 1), i = Math.min(keys.length - 2, Math.floor(q)); return lerp(keys[i], keys[i + 1], smooth(q - i)); };

/** painted, slightly glossy: the default surface */
export const paint = (c: string | Color, rough = 0.45, metal = 0) => new MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });

/** key light with a soft shadow that covers a box of `r` around the origin, plus sky and ground fill */
export function lights(scene: Scene, env: Texture, low: boolean, r = 6, sky = '#ffffff', ground = '#b98', key = 2.6) {
  scene.environment = env; scene.environmentIntensity = 0.45;
  const h = new HemisphereLight(sky, ground, 1.1), d = new DirectionalLight('#fff4e2', key);
  d.position.set(-r * 0.7, r * 1.5, r * 0.9); d.castShadow = true;
  d.shadow.mapSize.setScalar(low ? 1024 : 2048); d.shadow.camera.left = d.shadow.camera.bottom = -r; d.shadow.camera.right = d.shadow.camera.top = r;
  d.shadow.camera.near = 0.1; d.shadow.camera.far = r * 5; d.shadow.normalBias = 0.03; d.shadow.radius = 5;
  scene.add(h, d, d.target);
  return { hemi: h, sun: d };
}
/** box with rounded edges, centred */
export function rbox(w: number, h: number, d: number, r = 0.08, seg = 3): BufferGeometry {
  const s = new Shape(), x = w / 2 - r, y = h / 2 - r, b = Math.min(r, d / 2 - 0.001);
  s.moveTo(-x, -y - r + b); s.absarc(x, -y, r - b, -Math.PI / 2, 0, false); s.absarc(x, y, r - b, 0, Math.PI / 2, false); s.absarc(-x, y, r - b, Math.PI / 2, Math.PI, false); s.absarc(-x, -y, r - b, Math.PI, Math.PI * 1.5, false);
  const g = new ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: seg * 2 });
  g.translate(0, 0, -(d - b * 2) / 2); return g;
}
export { Path, Shape };
/** a drawing used as paint; redraw(fn) when colours or words change */
export function drawn(w: number, h: number, fn: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const redraw = (f = fn) => { g.clearRect(0, 0, w, h); f(g, w, h); tex.needsUpdate = true; };
  redraw(); return Object.assign(tex, { redraw });
}
const o = new Object3D();
/** place one instance */
export function put(m: InstancedMesh, i: number, x: number, y: number, z: number, s: number | [number, number, number] = 1, rx = 0, ry = 0, rz = 0) {
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
}
export const mesh = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, cast = true, get = true) => { const k = new Mesh(g, m); k.position.set(x, y, z); k.castShadow = cast; k.receiveShadow = get; return k; };
export function sweep(root: Scene) {
  root.traverse(k => { if ((k as DirectionalLight).isLight) (k as DirectionalLight).dispose(); const m = k as Mesh; m.geometry?.dispose(); for (const a of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) { for (const v of Object.values(a)) if (v && (v as Texture).isTexture && v !== root.environment) (v as Texture).dispose(); a.dispose(); } (k as InstancedMesh).isInstancedMesh && (k as InstancedMesh).dispose(); });
  root.environment = null;
}
