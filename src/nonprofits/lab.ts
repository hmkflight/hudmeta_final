/** One frame of one world, by address: lab.html?w=table&p=2&acts=3&since=9&t=1&pal=0&cause=0&px=0&py=0 */
import { Engine, type Rect } from './core/engine';
import { bySlug } from './worlds/defs';
import { clearAt } from './core/layout';
const q = new URLSearchParams(location.search), num = (k: string, d: number) => q.has(k) ? +q.get(k)! : d;
const d = bySlug(q.get('w') ?? 'table')!, pal = d.palettes[num('pal', 0)], e = new Engine(document.querySelector('canvas')!);
e.manual = true;
void d.font.css();
const s = { p: num('p', 0), acts: num('acts', 0), since: num('since', 99), t: num('t', 1), px: num('px', 0), py: num('py', 0) };
const w = (await d.load()).make({ renderer: e.renderer, env: e.env, low: innerWidth < 700, reduced: false, palette: pal, cause: num('cause', 0) });
document.body.style.background = pal.bg;
const show = (o: Partial<typeof s> = {}) => {
  Object.assign(s, o); const clear: Rect = clearAt(d, s.p, innerWidth, innerHeight);
  e.view = { scene: w.scene, camera: w.camera, fov: w.fov, tick: () => false, clear: () => clear }; e.aim(e.view); w.frame(s); e.draw();
  const i = Math.round(s.p), tall = innerHeight > innerWidth, c = d.causes[num('cause', 0)], el = document.querySelector<HTMLElement>('#t')!;
  const h = [c.head, d.story.head, d.turn.head, d.proof.head, d.give.head][i], b = [c.lede, d.story.body, d.turn.body, d.proof.body, ''][i];
  el.innerHTML = `<b>${h}</b>${b}`; el.style.cssText = `color:${pal.ink};font-family:"${d.font.text}";` + (tall ? `left:20px;right:20px;top:${clear.y + clear.h + 12}px` : `${d.sides[i]}:5vw;width:36vw;top:32vh`);
  el.querySelector('b')!.style.fontFamily = `"${d.font.display}"`; if (d.font.display.includes('Variable')) el.querySelector('b')!.style.fontWeight = '800'; else el.querySelector('b')!.style.fontWeight = '400';
  const i2 = e.renderer.info.render; return { calls: i2.calls, tris: i2.triangles };
};
Object.assign(window, { show, world: w, engine: e });
await document.fonts.ready; show(); (window as unknown as { ready: boolean }).ready = true;
