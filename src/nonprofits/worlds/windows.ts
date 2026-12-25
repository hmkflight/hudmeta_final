import { AdditiveBlending, CircleGeometry, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry, Raycaster, Scene, ShaderMaterial, ShadowMaterial, Vector2, Vector3, type BufferGeometry, type WebGLProgramParametersWithUniforms } from 'three';
import type { Ctx, Palette, State, World } from '../core/types';
import { clamp, lerp, lights, outBack, rnd, smooth, span, sweep, track } from '../core/kit';
import { Build, lum, tint, type Roles } from './flock-build';
import { DOLL, DOOR, dolls, glass, house, interiors, LAMP, mass, props, SHOP, spill, STREET, street, WINS } from './windows-house';

const FOV = 32, LIGHTS = 26, T = Math.tan(FOV * Math.PI / 360);
type Kit = { rooms: BufferGeometry; props: BufferGeometry; dolls: { shell: BufferGeometry; inside: BufferGeometry; x: number; y: number }[] };

export function make(ctx: Ctx): World {
  const { low } = ctx, scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 0.5, 400);
  const { hemi, sun } = lights(scene, ctx.env, low, 13, '#ffffff', '#445', 2); sun.shadow.radius = 4;
  const clear = new Color(), roles: Roles = {}, uOn = { value: new Float32Array(LIGHTS) }, uRise = { value: new Float32Array(9).fill(1) }, uWarm = { value: new Color() }, uNight = { value: new Color() }, uT = { value: 0 }, uSheen = { value: new Color() }, uShow = { value: 1 };
  const HEAD = `attribute vec3 aB; uniform float uOn[${LIGHTS}]; uniform float uRise[9]; varying float vOn; varying float vGlow;\n`;

  // ---- walls: ordinary paint, plus the share of lamp light that was worked out for each part
  const paintwork = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: DoubleSide });
  paintwork.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, { uOn, uRise, uWarm });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', 'vec3 transformed=position; vOn=uOn[int(aB.x+.5)]; vGlow=aB.y; if(aB.z>7.5) transformed.x=6.2+(transformed.x-6.2)*uRise[8]; else if(aB.z>.5) { float r=uRise[int(aB.z+.5)]; transformed.y*=r; transformed*=step(.004,r); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uWarm; varying float vOn; varying float vGlow;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=(diffuseColor.rgb*.9+.06)*uWarm*vGlow*vOn*1.15;');
  };
  // ---- rooms: no lights at all, colours carry the lamp
  const inside = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false });
  inside.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uOn, uRise, uWarm, uNight });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', `vec3 transformed=position; vOn=uOn[int(aB.x+.5)]; vGlow=0.; float e=clamp(vOn,0.,1.);
      if(aB.y>2.5) { float r=uRise[int(aB.z+.5)]; transformed.y*=r; transformed*=step(.004,r); } else if(aB.y>1.5) transformed.y=aB.z+(transformed.y-aB.z)*smoothstep(.35,1.,e); else if(aB.y>.5) transformed.x=aB.z+(transformed.x-aB.z)*mix(1.,.30,smoothstep(.1,1.,e));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uWarm,uNight; varying float vOn;').replace('#include <color_fragment>', 'vec3 c=vColor.rgb; float l=dot(c,vec3(.3,.59,.11)); diffuseColor.rgb=mix(uNight*(.45+1.1*l),c*uWarm,clamp(vOn,0.,1.))*(1.+max(0.,vOn-1.)*.7);');
  };
  const paneMat = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uOn, uSheen }, vertexShader: `attribute vec3 aB; uniform float uOn[${LIGHTS}]; varying float vOn; varying vec3 vP; void main(){ vOn=uOn[int(aB.x+.5)]; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: 'uniform vec3 uSheen; varying float vOn; varying vec3 vP; void main(){ float d=fract((vP.x*.55+vP.y*.42)*.62+.1*floor(vP.y/2.9)); float a=smoothstep(.30,.31,d)*(1.-smoothstep(.52,.53,d))+.55*smoothstep(.60,.61,d)*(1.-smoothstep(.66,.67,d)); gl_FragColor=vec4(uSheen,(.05+a*.13)*(1.-.75*clamp(vOn,0.,1.))); \n#include <colorspace_fragment>\n }' });
  const spillMat = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uOn, uWarm, uShow }, vertexShader: `attribute vec3 aB; attribute vec2 aR; uniform float uOn[${LIGHTS}]; varying float vOn; varying vec2 vU, vR; varying float vK; void main(){ vOn=uOn[int(aB.x+.5)]; vK=aB.y; vU=uv; vR=aR; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: 'uniform vec3 uWarm; uniform float uShow; varying float vOn; varying vec2 vU, vR; varying float vK; void main(){ vec2 q=max(abs(vU)-vR,0.); float d=length(q); float a=(d<=0.&&vR.y>.2)?0.:pow(max(0.,1.-d/(vR.y<.2?1.45:.60)),2.); gl_FragColor=vec4(uWarm*vec3(1.,.62,.3)*a*vK*vOn*.20*uShow,1.); \n#include <colorspace_fragment>\n }' });

  const kits: (Kit | null)[] = [null, null, null], kit = (i: number) => { if (kits[i]) return kits[i]!; const pr = new Build(); props(pr, i); return kits[i] = { rooms: interiors(i, low).done(true), props: pr.done(true), dolls: dolls(i, low).map(d => ({ shell: d.shell.done(true), inside: d.inside.done(true), x: d.x, y: d.y })) }; };
  let cause = ctx.cause, K = kit(cause); const add = (g: BufferGeometry, m: Mesh['material'], cast = false, get = false) => { const k = new Mesh(g, m); k.castShadow = cast; k.receiveShadow = get; k.frustumCulled = false; scene.add(k); return k; };
  const block = add(house(low).done(true), paintwork, false, true), rooms = add(K.rooms, inside), stuff = add(K.props, paintwork, !low, true), st = street(low), near = add(st.b.done(true), paintwork, false, true), nearLit = add(st.lit.done(true), inside);
  const ghost = add(mass(), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), true); ghost.renderOrder = -1;
  const light = add(spill(), spillMat); light.renderOrder = 1; const panes = add(glass(), paneMat); panes.renderOrder = 2;
  const homes = K.dolls.map(d => { const g = new Group(), a = new Mesh(d.shell, paintwork), b = new Mesh(d.inside, inside); a.castShadow = !low; a.receiveShadow = true; g.add(a, b); scene.add(g); return { g, a, b }; });
  const floor = add(new PlaneGeometry(300, 300), new ShadowMaterial({ opacity: 0.3 }), false, true); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.64;
  const moon = add(new CircleGeometry(2.5, 48), new MeshBasicMaterial({ toneMapped: false })), dents = add(new CircleGeometry(1, 20), new MeshBasicMaterial({ toneMapped: false })), dent2 = add(new CircleGeometry(1, 20), dents.material); void dent2;
  // ---- steam: three ribbons of paper-white
  const steam = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uT, uC: { value: new Color('#fff6e2') }, uOn }, vertexShader: 'uniform float uT; varying vec2 vU; void main(){ vU=uv; vec3 p=position; float h=uv.y; p.x+=sin(h*7.-uT*2.2+p.z*40.)*.07*h+h*h*.10; p.x+=(uv.x-.5)*.10*h; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uOn[${LIGHTS}]; uniform float uT; varying vec2 vU; void main(){ float e=smoothstep(0.,.35,vU.x)*smoothstep(1.,.65,vU.x); float a=e*smoothstep(0.,.12,vU.y)*(1.-smoothstep(.35,1.,vU.y))*(.62+.25*sin(vU.y*9.-uT*3.)); gl_FragColor=vec4(uC,a*clamp(uOn[0],0.,1.)); \n#include <colorspace_fragment>\n }` });
  const puffs = [0, 1, 2].map(i => { const m = add(new PlaneGeometry(0.15, 0.62 + i * 0.12, 3, 16), steam); m.geometry.translate(0, 0.31 + i * 0.06, 0); m.position.set(WINS[0].x - 0.42 - i * 0.05 + (i === 2 ? 0.12 : 0), 4.6, -0.74 + i * 0.03); m.renderOrder = 1; return m; });

  const uVeil = { value: new Vector2(-1, -0.9) }, uBg = { value: clear };
  const veil = add(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uVeil, uBg }, vertexShader: 'varying float vY; void main(){ vY=position.y; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform vec2 uVeil; uniform vec3 uBg; varying float vY; void main(){ float a=1.-smoothstep(uVeil.x,uVeil.y,vY); if(a<=0.) discard; gl_FragColor=vec4(uBg,a); \n#include <colorspace_fragment>\n }' })); veil.renderOrder = 10;

  const colour = (p: Palette) => {
    const c = p.c.map(h => new Color(h)), bg = new Color(p.bg), day = lum(bg) > 0.4, mixc = (a: Color, b: Color | string, t: number) => a.clone().lerp(new Color(b as string), t); clear.copy(bg);
    const wallc = c[0], cream = c[5], red = c[2], teal = c[3], dark = c[4];
    Object.assign(roles, {
      wall: mixc(wallc, day ? cream : '#7d86a0', day ? 0.12 : 0.26), wall2: mixc(wallc, dark, 0.35), wall3: mixc(wallc, cream, 0.3), trim: mixc(cream, wallc, 0.12), sash: mixc(cream, dark, 0.15), roof: mixc(red, dark, 0.32), roof2: red, stone: mixc(wallc, dark, 0.42), stone2: mixc(cream, wallc, 0.45), iron: dark, shutter: teal, shutter2: mixc(teal, dark, 0.25), accent: c[1], bloom: red, leaf: mixc(teal, '#2f6b3a', 0.5), leaf2: mixc(teal, '#8fae4a', 0.5), wood: mixc(dark, '#9a5a30', 0.75), card: new Color('#c89a5e'), base: mixc(dark, wallc, 0.35), pave: mixc(wallc, cream, 0.28), lampglass: mixc(c[1], '#ffffff', 0.35),
      near1: mixc(red, dark, 0.2), near2: teal, near3: mixc(cream, wallc, 0.35),
      // indoors the colours are frank: they are already lit
      cream: new Color('#fff0d2'), red: new Color('#d2452e'), teal2: new Color('#6fb0a4'), mustard: new Color('#f0b03c'), orange: new Color('#ee8340'), green: new Color('#4f8a4c'), green2: new Color('#8db35a'), ink: new Color('#241a20'), brass: new Color('#d9a441'), glow: new Color('#fff3c8'), leather: new Color('#6d3c22'), lampred: new Color('#c33a2a'), boards: new Color('#b5703c'), boards2: new Color('#a8642f'), ceiling: new Color('#f3dcb4'), glass: c[5],
      wall0: new Color('#f2c27a'), wall0b: new Color('#e9a95c'), wall1: new Color('#8fc0ae'), wall1b: new Color('#4f8f86'), wall2x: cream, wall3x: cream, wall4: new Color('#e88a6a'), wall4b: new Color('#c75a45'), wall5: new Color('#f4dca6'), wall5b: new Color('#d98a5a'), wall2b: new Color('#7a9cc6'), wall3b: new Color('#e6b98f'), paneA: new Color('#ffc25a'), paneB: new Color('#ffd98a'), paneC: new Color('#f79a4e'),
    });
    roles.teal = new Color('#2f7f7c'); uWarm.value.set('#ffdba0'); uNight.value.copy(day ? mixc(dark, bg, 0.25) : mixc(dark, bg, 0.45)); uSheen.value.copy(day ? bg : mixc(bg, '#ffffff', 0.35));
    (moon.material as MeshBasicMaterial).color.copy(day ? mixc(c[1], '#ffffff', 0.55) : cream); (dents.material as MeshBasicMaterial).color.copy(day ? mixc(c[1], '#ffffff', 0.35) : mixc(cream, bg, 0.16)); (floor.material as ShadowMaterial).color.copy(bg).multiplyScalar(0.12);
    hemi.color.copy(mixc(bg, '#ffffff', day ? 0.7 : 0.45)); hemi.groundColor.copy(mixc(bg, dark, 0.3)); sun.color.set(day ? '#ffd9b0' : '#cfdcff'); bright = day ? 1.15 : 1;
  };
  let bright = 1;
  // rooms have their own wallpapers, so their "wall2" is not the brick outside
  const indoor = () => ({ ...roles, wall2: new Color('#a9c3e0'), wall3: new Color('#f7d2a8') });
  const dress = () => { for (const g of [block.geometry, stuff.geometry, near.geometry, ...homes.map(h => h.a.geometry)]) tint(g, roles); const r = indoor(); for (const g of [rooms.geometry, nearLit.geometry, ...homes.map(h => h.b.geometry)]) tint(g, r); };
  colour(ctx.palette); dress();

  // ---- which light comes on when: a fixed order, and a tapped window is moved to the front of it
  const order = [5, 12, 2, 9, 7, 0, 14, 11, 3, 6, 8, 15, 1, 10, 13, 4]; let count = 0;
  const ray = new Raycaster(), wallPlane = new Plane(new Vector3(0, 0, 1), 0), at = new Vector3(), ndc = new Vector2();
  const tour = [[0, 0], [1, 0.45], [2, 0.7], [4, 0.2], [5, 0.12], [6, 0.05], [9, 0.0]]; // lit along the way to chapter one: window, when
  const swell = (x: number) => x <= 0 ? 0 : smooth(clamp(x / 0.9)) * (1 + 0.55 * Math.exp(-((x - 0.95) ** 2) * 7));
  const cam = [[13, 2.3, -0.7, 2.4, 0], [6.2, 5.6, 9.3, 9.6, 6.6], [36, 9.6, 26.4, 28.4, 0]], aimAt = [[-0.2, 3.35, -0.55, 0, 0], [9.7, 5.4, 9.3, 7.2, 9.4], [-2, -0.4, 0, 5, -2]];
  const bow = [[[-1.2, 3.4, -9.5], [0.2, 0.8, 0]], [[-3.5, 0.5, 1.5], [0, 0, 0]], [[-3.5, 1.2, 1], [0, 0, 0]], [[4, -2, 0], [0, 0, 0]]];

  return {
    scene, camera, fov: FOV,
    paint(p) { colour(p); dress(); },
    cause(i) { if (i === cause) return; cause = i; K = kit(i); rooms.geometry = K.rooms; stuff.geometry = K.props; homes.forEach((h, k) => { h.a.geometry = K.dolls[k].shell; h.b.geometry = K.dolls[k].inside; }); dress(); },
    alive: s => (s.p > 0.2 && s.p < 1.75) || (s.since < 2.2 && s.p > 1.3 && s.p < 3.6),
    touch(x, y, drag) {
      if (drag) return false; ray.setFromCamera(ndc.set(x, y), camera); if (!ray.ray.intersectPlane(wallPlane, at)) return false; if (count >= order.length) return Math.abs(at.x) < 8 && at.y > 2.5 && at.y < 16;
      let best = -1, bd = 0.75; WINS.forEach((w, i) => { const d = Math.hypot(Math.max(0, Math.abs(at.x - w.x) - (w.x < -5 ? 1.8 : w.w / 2)), Math.max(0, Math.abs(at.y - w.y - w.h / 2) - w.h / 2)); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return false; const k = order.indexOf(best); if (k < count) return false; order[k] = order[count]; order[count] = best; return true;
    },
    frame(s: State) {
      ctx.renderer.setClearColor(clear, 1); const p = clamp(s.p, 0, 4), seg = Math.min(3, Math.floor(p)), f = p - seg, b4 = 4 * f * (1 - f), bump = b4 * b4 * (3 - 2 * b4), t = s.t; uT.value = t;
      const asp = camera.aspect || 1, far = clamp(41 / (2 * T * asp), 43, 72), aside = 5.5 * (1 - smooth(span(asp, 1.2, 2))); cam[2][4] = far; cam[0][4] = aimAt[0][4] = aside;
      const B = bow[seg]; for (let k = 0; k < 3; k++) { at.setComponent(k, track(p, cam[k]) + B[0][k] * bump); }
      const par = 1 - 0.6 * smooth(clamp(1 - Math.abs(p - 1))); camera.position.copy(at); camera.position.x += s.px * 0.9 * par; camera.position.y += s.py * 0.45 * par; camera.lookAt(track(p, aimAt[0]) + B[1][0] * bump, track(p, aimAt[1]) + B[1][1] * bump, track(p, aimAt[2]));

      // ---- lights
      const on = uOn.value; count = Math.min(s.acts, order.length); on.fill(0);
      const walk = 1 - smooth(span(p, 1.3, 1.75)); for (const [i, w] of tour) on[i] = (i === 0 ? 1 : smooth(span(p, w, w + 0.3))) * walk;
      const turn = smooth(span(p, 1.35, 1.8)), keep = 1 - 0.55 * smooth(span(p, 2.3, 2.9)) * (1 - smooth(span(p, 3.1, 3.5)));
      for (let k = 0; k < count; k++) { const last = k === s.acts - 1; on[order[k]] = Math.max(on[order[k]], turn * keep * (last ? swell(s.since) : 1)); } if (s.acts > order.length) { const g = 0.5 * Math.exp(-((s.since - 0.4) ** 2) * 8) * turn * keep; for (let k = 0; k < 16; k++) on[k] += g; }
      const all = span(p, 3.25, 3.95); for (let i = 0; i < 16; i++) on[i] = Math.max(on[i], smooth(clamp(all * 2.6 - rnd(i, 5) * 1.5)));
      on[SHOP] = Math.max(0.85 * smooth(span(p, 0.35, 0.8)) * walk, smooth(span(p, 3.3, 3.6))); on[DOOR] = Math.max(on[SHOP] * 0.9, smooth(span(p, 3.35, 3.65))); on[LAMP] = Math.max(on[SHOP], smooth(span(p, 3.2, 3.5)));
      for (let i = 0; i < 4; i++) on[STREET + i] = smooth(span(p, 3.45 + i * 0.07, 3.75 + i * 0.07));
      for (let i = 0; i < 3; i++) on[DOLL + i] = smooth(span(p, 2.1 + i * 0.07, 2.4 + i * 0.09)) * (1 - smooth(span(p, 3.28, 3.38)));

      // ---- three homes slide out like drawers
      const showHomes = p > 2.05 && p <= 3.36; for (let i = 0; i < 3; i++) { const h = homes[i], q = smooth(span(p, 2.08 + i * 0.07, 2.74 + i * 0.09)) * (1 - smooth(span(p, 3.04 + i * 0.03, 3.30 + i * 0.03))); h.g.visible = showHomes && q > 0.01; h.g.position.set(K.dolls[i].x, K.dolls[i].y, lerp(-4.2, [8.4, 7.6, 6.6][i], q)); }
      // ---- the street grows up on both sides
      uRise.value[8] = Math.max(0.001, 1 - smooth(span(p, 0.35, 0.8)) + smooth(span(p, 1.45, 1.8)) * (1 - smooth(span(p, 3.12, 3.4)))); near.visible = nearLit.visible = p > 3.36; for (let i = 0; i < 6; i++) { const q = (i === 2 || i === 5) && camera.view && camera.view.width > camera.view.height ? 0 : span(p, 3.36 + i * 0.025, 3.60 + i * 0.045); uRise.value[i + 1] = q <= 0 ? 0 : Math.max(0.001, outBack(q, 1.1)); } uRise.value[7] = 1; near.position.y = -0.8 * (1 - smooth(span(p, 3.34, 3.48)));

      const level = track(p, [0.5, 0.75, 0.85, 0.62, 0.85]) * bright; sun.intensity = 2.1 * level; hemi.intensity = 1.25 * level; scene.environmentIntensity = 0.3 * level; uShow.value = 1;
      const wide = p > 3.3, r = wide ? 27 : 14, sc = sun.shadow.camera; if (sc.right !== r) { sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix(); }
      sun.target.position.set(0, 8, 0); sun.position.set(-17, 34, 26); sun.target.updateMatrixWorld();
      moon.position.set(track(p, [-13.5, -12, -16, -20, -16]), track(p, [23.5, 26, 28, 30, 25]), -34); dents.position.set(moon.position.x + 0.8, moon.position.y + 0.7, -33.98); dents.scale.setScalar(0.55); dent2.position.set(moon.position.x - 0.7, moon.position.y - 0.75, -33.98); dent2.scale.setScalar(0.85);
      const steamy = p < 1.75; for (let i = 0; i < 3; i++) { puffs[i].visible = steamy; puffs[i].position.set((cause === 2 ? 4.42 : WINS[0].x - 0.42) - i * 0.05 + (i === 2 ? 0.12 : 0), cause === 2 ? 4.4 : 4.6, (cause === 2 ? -0.94 : -0.74) + i * 0.03); }
      // tall screens: the words sit under the picture, so the house melts into the backdrop there
      const vw = camera.view; veil.visible = !!vw && vw.enabled && vw.height > vw.width; if (veil.visible) { const b = (vw!.fullHeight - vw!.offsetY) / vw!.height; uVeil.value.set(1 - 2 * (b + 0.004), 1 - 2 * (b - 0.05)); }
    },
    dispose() { for (const k of kits) if (k) { k.rooms.dispose(); k.props.dispose(); for (const d of k.dolls) { d.shell.dispose(); d.inside.dispose(); } } sweep(scene); },
  };
}
