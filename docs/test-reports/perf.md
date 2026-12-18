8 findings: 0 blocker, 3 major, 5 minor. Main-thread JavaScript, garbage collection, heap and draw-call counts are all fine; the risks are the quality controller, GPU setup work landing inside visible frames, and resize handling.

Everything below was run against `dist/index.html` with Chromium on software GL, on a machine shared with the other testers. No frame rate is reported. Timings are main-thread times or ratios; where a number includes waiting on the software rasteriser I say so. Scripts, logs and captures are in `/home/claude/hudmeta-dry/debug/perf/`.

## Findings, worst first

### 1. Major. The quality controller can cycle for the whole visit on 120 Hz and 144 Hz screens, and can never step back up on 60 Hz screens
- **What a visitor sees.** On a 120 Hz laptop or phone whose GPU cannot hold the top tier: about every 6.5 seconds the picture sharpens, stutters for about 1.5 seconds, hitches, and softens again, for as long as the page is open. On a 60 Hz screen: after one stall of a few seconds (another tab loading, a thermal dip) the scene drops to the lowest tier (0.7 pixel ratio, no bloom) and stays blurry until reload.
- **Reproduce.** `node debug/perf/adapt-sim.mjs`. It is the logic of `World.adapt()` copied verbatim and fed vsync-quantised frame times, because there is no GPU here to drive it. Results in `debug/perf/adapt-sim.txt`:
  - 120 Hz, tier 3 needs 22 ms, tier 2 needs 7 ms: 37 tier changes in 120 s (down at 1.3 s, up at 6.4 s, down at 7.9 s, and so on).
  - 120 Hz phone, tier 2 needs 21 ms: 37 changes in 120 s. 144 Hz: 41 changes.
  - 60 Hz, fast GPU, one 3 s stall at t = 5 s: tier 3 to 0 by 7.3 s, still 0 after 300 s.
  - 60 Hz, 1.2 s of long frames during load: drops a tier and never returns.
- **Cause.** `src/world/World.ts` 518 to 526.
  - "Fast" means the average is under 13 ms (line 522). A 60 Hz display delivers 16.7 ms at best, so `fastFrames` never counts and line 525 can never run.
  - On 120 Hz a step up is retried after 600 fast frames (5 s) with no memory that the last try failed. Each change calls `setQuality`, which reallocates the canvas and every render target (lines 494 to 506).
  - The average and both counters are per frame, not per second, so every delay is halved at 120 Hz.
- **Fix.** Replace `adapt` with a time-based version that compares against the display's own interval, ignores the load, and backs off after a failed step up. Add fields `refreshMs = 16.7`, `slowMs = 0`, `fastMs = 0`, `upWaitMs = 10000`, `lastUpAt = -1e9`.
  ```ts
  private adapt(dtMs: number): void {
    if (this.lockQuality !== null || dtMs > 250 || this.time < 2) return;   // stalls, tab returns, the load
    const k = 1 - Math.exp(-dtMs / 200);
    this.frameEma += (dtMs - this.frameEma) * k;
    this.refreshMs = Math.max(6.9, Math.min(this.refreshMs, this.frameEma));
    const slow = this.frameEma > 20, fast = this.frameEma < this.refreshMs * 1.15;
    this.slowMs = slow ? this.slowMs + dtMs : 0;
    this.fastMs = fast ? this.fastMs + dtMs : 0;
    if (this.slowMs > (this.frameEma > 40 ? 400 : 900) && this.quality > 0) {
      if (this.time - this.lastUpAt < 8) this.upWaitMs = Math.min(this.upWaitMs * 4, 600000);   // the step up did not hold
      this.setQuality(this.quality - 1); this.slowMs = 0; this.frameEma = this.refreshMs;
    }
    if (this.fastMs > this.upWaitMs && this.quality < (this.phone ? 2 : 3)) { this.setQuality(this.quality + 1); this.fastMs = 0; this.lastUpAt = this.time; }
  }
  ```
  The same cases through this version (`debug/perf/adapt-fix-sim.txt`): the 120 Hz boundary case retries at 13 s, 54 s, 215 s instead of every 6.5 s; the 60 Hz stall recovers to tier 3 by 39 s; the load stall changes nothing.

### 2. Major. All GPU setup lands in the first rendered frame, in the middle of the headline's entrance
- **What a visitor sees.** The headline's 1.2 s entrance freezes part way and then jumps to its end (`gsap.ticker.lagSmoothing(0)` at `src/main.ts` 211 makes tweens skip the lost time). Wheel scrolling is dead during the block, because Lenis scrolls on the main thread.
- **Reproduce.** `node debug/perf/load.mjs` (1440x900 and 390x844, CPU throttle 1x and 4x). Log `debug/perf/load.json`, GL call list `debug/perf/stats.json`.
  - The first frame callback that draws took 1237 ms at 1x, 2731 ms at 4x (desktop) and 1330 ms at 4x (phone). The median frame callback during scrolling is 1.0 ms.
  - What is inside it, from the GL log at 1x: upload of the 4096x2560 sample-site canvas 344 ms plus mipmaps 36 ms; the 2048x1280 board 51 ms; five text canvases about 32 ms; ten `getProgramInfoLog` calls 220 ms; `bufferData` 70 ms; and the three post programs (bright, blur, final) are linked here, 1.3 s after the other ten.
  - These times include waiting on the software rasteriser, so the real figure will be smaller. The share is the point: one frame carries about a thousand times the normal work.
- **Cause.**
  - `World.build()` sets `ready = true` (`World.ts` 160), so the shared ticker starts drawing during `await world.compile()` and every texture uploads on that first draw.
  - `compile()` (479 to 484) only covers `this.scene`, not the post quad.
  - three's `checkShaderErrors` is left on, which adds a blocking round trip per program on first use.
  - The page texture is 4096 wide on every desktop (166), including 1x screens where the wall never covers more than about 1700 of those pixels.
- **Fix.**
  - Constructor: `this.renderer.debug.checkShaderErrors = import.meta.env.DEV;`
  - Line 166: `const w = Math.min(this.phone || window.devicePixelRatio <= 1.25 ? 2048 : 4096, max);`
  - `compile()`: also compile the post programs. `for (const m of [this.brightMat, this.blurMat, this.finalMat]) { this.quad.material = m; this.renderer.compile(this.quadScene, this.quadCam); }`
  - Move `this.ready = true` out of `build()` to the end of a new warm-up step that `bootWorld` awaits before `root.classList.add('gl')`, one upload per frame:
    ```ts
    async warm(): Promise<void> {
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      for (const t of this.textures) { this.renderer.initTexture(t); await frame(); }   // collect every CanvasTexture in build
      this.warmDraw(); await frame();                                                  // see finding 4
      this.ready = true;
    }
    ```

### 3. Major. Every resize event rebuilds all scroll triggers and reallocates the canvas; nothing is debounced
- **What a visitor sees.** Dragging the window edge freezes the page for the length of the drag, with text re-splitting on every step. On a phone, each resize event from the address bar showing or hiding reallocates the canvas twice although its size has not changed, which costs a frame at the moment scrolling starts.
- **Reproduce.** `node debug/perf/misc.mjs`, log `debug/perf/misc.json`.
  - 800x500, width grown in twelve steps of 14 px: each step cost 76 to 133 ms of script, 33 to 100 ms of layout, 35 to 68 ms of style, with **221 to 225 forced layouts per step**, plus a render-target reallocation.
  - Five `resize` events with no size change: `canvas.width` was assigned 10 times and no render target changed.
- **Cause.**
  - `src/main.ts` 264 to 267 calls `sizeWorld()` and `buildScroll()` straight from the event. `buildScroll` reverts and recreates nine pinned ScrollTriggers and four SplitTexts, then refreshes. ScrollTrigger's own debounced refresh then runs again.
  - `World.applySize()` (`World.ts` 494 to 500) calls `setPixelRatio(1)` and then `setSize`. Each one assigns `canvas.width`, which discards the drawing buffer even when the value is the same. `resize()` (488) has no same-size check.
- **Fix.**
  ```ts
  // main.ts
  let sizeRaf = 0, rebuildTimer = 0;
  window.addEventListener('resize', () => {
    if (!sizeRaf) sizeRaf = requestAnimationFrame(() => { sizeRaf = 0; sizeWorld(); });
    if (still || Math.abs(window.innerWidth - lastW) <= 2) return;
    window.clearTimeout(rebuildTimer);
    rebuildTimer = window.setTimeout(() => { lastW = window.innerWidth; buildScroll(); snap = true; }, 180);
  });
  // World.ts
  resize(width: number, height: number): void { if (width === this.width && height === this.height) return; this.width = width; this.height = height; this.applySize(); }
  ```
  In `applySize`, call `setPixelRatio(1)` once in the constructor instead, and skip `setSize` when `w` and `h` equal the last values.

### 4. Minor. Two first-use hitches in the middle of the scroll
- **What a visitor sees.** A dropped frame or two the first time through the aperture (beat 2 to 3, the fastest camera move) and a smaller one as the camera rises out of the hall (beat 5 to 6).
- **Reproduce.** One wheel pass from top to bottom; `debug/perf/misc.json` key `firstPass`, and `scroll-desktop.json`, `scroll-phone.json`.
  - At T = 2.65 the frame callback took 44.8, 55.3 and 66 ms in three separate runs, against a 1.0 ms median. In it: two blocking `getProgramInfoLog` calls (7.7 and 27.9 ms) and 11 new buffers and 2 vertex arrays.
  - At T = 6.04 the YOURS texture (1731x620 on desktop) is created and uploaded: 24 ms at 1440x900.
  - Over the pass: 15 buffers, 3 vertex arrays and 1 texture are created after load.
- **Cause.** The model group is hidden until T > 2.6 (`World.ts` 601), so its two programs and buffers are first used then. The YOURS plane is frustum-culled until the camera turns toward it (377 to 387), and three uploads a texture on first draw.
- **Fix.** One hidden warm-up draw before the reveal, into the small bloom target so it costs setup and not pixels:
  ```ts
  private warmDraw(): void {
    const was = this.model.visible; this.model.visible = true;
    const culled: Object3D[] = [];
    this.scene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; culled.push(o); } });
    this.renderer.setRenderTarget(this.rtA); this.renderer.render(this.scene, this.camera);
    culled.forEach((o) => { o.frustumCulled = true; }); this.model.visible = was;
    this.renderer.setRenderTarget(null);
  }
  ```
  Do the same for `room.scene` inside `warmRoom()` and add `this.renderer.initRenderTarget(this.rtRoom)`. Today the first library open allocates that target and uploads the floor numbers one by one as each sample comes into view (small, but in view).

### 5. Minor (risk, reasoned from the code; not measurable here). The desktop top tier is heavy for integrated graphics
- **What a visitor would see.** On a high-density laptop with integrated graphics, the first seconds run slow until the controller steps down, and with finding 1 it may not settle.
- **Evidence.** Allocations recorded in `debug/perf/stats.json`, scaled to a 2880x1800 canvas: 4x multisampled colour and depth 83 MB each, their resolve textures 21 MB each, the library target and its depth 21 MB each, the page texture with mipmaps 56 MB, the board 14 MB. About 325 MB of GPU memory before the canvas itself. An ablation run (`ablate-desktop.json`) was too noisy on this shared machine to rank materials; its only stable result is that the final pass alone is 15 to 34 percent of a frame.
- **Cause and fix, in order of expected saving.**
  1. `World.ts` 447: 4x multisampling at pixel ratio 2, although the block and line shaders already antialias their own edges with `fwidth`. Use `mk(this.phone || window.devicePixelRatio > 1.25 ? 0 : 4)`.
  2. `World.ts` 206 to 209 and 219: the sky (4 noise octaves, full screen) is drawn first with no depth test and the ground (11 noise lookups, two sky evaluations, two page lookups) second, so both are shaded under everything that later covers them. The sky vertex shader already puts it on the far plane. Give the sky `depthTest: true, depthFunc: LessEqualDepth, depthWrite: false` and `renderOrder = 6`, and the ground `renderOrder = 5`.
  3. `World.ts` 662 and `shaders.ts` 665 to 681: contact shading reads depth 9 times per pixel at full resolution with a random rotation and a radius up to 7 percent of the screen. Enable it at tier 3 only (`this.quality >= 3`), so the first step down sheds it.
  4. `World.ts` 173: maximum anisotropy (usually 16) on the 4096 page texture, which the ground also samples at a grazing angle for a reflection that is blurred on purpose. Use `Math.min(4, getMaxAnisotropy())`.

### 6. Minor. The scene keeps drawing at full rate under the opaque phone menu
- **What a visitor sees.** Nothing directly; the phone keeps working and heating with the menu open, which brings thermal slowdown sooner.
- **Reproduce.** 390x844, tap Menu. `debug/perf/misc.json` key `menu`: 17 draw calls per frame before, 17 per frame with the menu open. Capture `debug/perf/shots/menu-open.png` shows the menu covers the whole screen.
- **Cause.** `src/main.ts` 224 to 228 renders whenever `world` exists; the menu callback at line 63 only stops Lenis.
- **Fix.** `let covered = false;` set it in the `initMenu` callback (`covered = open`), and change line 224 to `if (world && !covered)`. Delay the pause by the 520 ms the menu takes to slide in.

### 7. Minor. The first frames are drawn part way along the route, not at the start
- **What a visitor sees.** As the scene fades in, the camera is still travelling back to its opening position, and the beat rail on the right steps through 8, 4, 2, 1, 0 while it fades in.
- **Reproduce.** Load at 1280x720. `node debug/perf/firstframes.mjs` grabs the canvas inside the first frames. `debug/perf/load.json` has the trace for five loads: T is 8 from the first tick, then 4.282, 2.292, 1.227, 0.657, and the rail index follows it.
  - `shots/first-desktop-3-T1.227.jpg`: the canvas holds the upright wall of beat 1 (drawn while the canvas is still transparent in that run).
  - `shots/first12-desktop-7-T0.657.jpg`: the first frame drawn with the canvas visible, camera lower and closer than the settled opening in `shots/load-settled.png`.
  - Frames are slow here, so each step lasts longer than it would on a GPU. There the decay takes about 0.8 s and overlaps the 0.5 s fade.
- **Cause.** Until `buildScroll()` has run, every beat has `start = end = 0`, so `yToT(0)` falls through to the last beat and returns 8 (`src/main.ts` 39 to 50). The first tick consumes `snap` (line 220), so `Tsmooth` then eases from 8 to 0 with the 0.16 s filter instead of jumping.
- **Fix.** `let measured = false;` set it at the end of `buildScroll()`. Line 218: `T = still ? stillT() : measured ? yToT(y) : 0;`. After the first `buildScroll()` at line 277 add `snap = true;`.

### 8. Minor. About 57 MB of painted canvases are kept after upload on desktop
- **What a visitor sees.** Nothing directly; more memory pressure on small devices, which is what makes a browser drop a WebGL context.
- **Evidence.** `debug/perf/stats.json` uploads: 4096x2560 (42 MB), 2048x1280 (10.5 MB), six text canvases 826 to 1731 px wide by 620 (about 4.5 MB). Phone: 2048x1280 twice plus text, about 22 MB.
- **Cause.** `World.ts` 167 to 179 and 344 to 366: each `CanvasTexture` keeps its source canvas for the life of the page.
- **Fix.** After the warm-up upload, set `canvas.width = canvas.height = 0` for each source, and repaint from `buildTextures()` on `webglcontextrestored`. Also upload the board as two channels (it only uses red and green) to save 7 MB of GPU memory.

## Tested and found fine
- **Draw calls and geometry.** Desktop 19 to 25 draw calls and 3,400 to 3,980 triangles per frame at every beat; phone 13 to 20 and 2,650 to 3,230. Library 4 to 5 draw calls and 8 to 10 triangles; doorway half open 25. Programs: 21 desktop, 20 phone, none created after load. (`stats.json`)
- **Main-thread JavaScript while scrolling.** Median frame callback 1.0 ms desktop, 0.8 ms phone; 90th percentile 8.3 and 7.1 ms; 99th 15.8 and 15.5 ms. The only outlier is finding 4. (`scroll-desktop.json`, `scroll-phone.json`)
- **Garbage collection.** 7 ms in a 20 s profiled scroll. The per-frame allocations exist (`route.ts` 77 to 91 and 110 allocate about ten small objects per frame in `sampleCam`; `World.ts` 695 to 702 creates up to seven closures) but they do not show up as pauses.
- **Layout work per frame.** 0.19 layouts and about 1 style recalculation per frame, 0.08 ms and 0.30 ms. The reads at `main.ts` 222 (`getBoundingClientRect` every frame) and 37 (`scrollHeight` every frame in the last beat) are cheap in practice; caching them is optional.
- **Heap.** Ten full passes: 5.93 to 6.26 MB desktop, 5.89 to 6.17 MB phone, flattening. Twenty library open and close cycles through the real controls: 6.22 to 6.44 MB, DOM nodes constant (843), listeners constant (69), GL objects constant after the first open. No leak.
- **Library.** At door = 1 only the room is drawn. A library frame took 108 to 167 ms against 592 to 925 ms for a page frame on the same rasteriser. The room's eight programs are linked 2.5 s after load without a blocking call; the first open links nothing.
- **Damping.** Every smoother uses delta time: the scene filter (`main.ts` 220), the pointer ring (`ui.ts` 116), the lamp, the room, and Lenis itself. No smoother can overshoot, so there is no rubber-banding.
- **Listeners.** `pointermove`, `touchmove`, `touchstart`, `touchend` are passive. The one non-passive wheel listener is Lenis's own and is needed.
- **Twelve resizes.** Listener count unchanged; nothing is left behind by `ctx.revert()`.

## Notes that are not defects
- **Stacked smoothing on the wheel.** Lenis (time constant 0.15 s) feeds the scene filter (0.16 s), so the scene settles about 0.75 s after the wheel stops while pinned text settles in about 0.45 s. On touch only the 0.16 s filter applies. If the scene feels late on a laptop, apply the 0.16 s filter only when Lenis is not smoothing (touch and keyboard).
- **Time to text, 4x CPU throttle, single runs on a busy machine.** First contentful paint 2,240 ms (single file, desktop), 3,116 ms (split, desktop), 1,324 ms (single file, phone), 304 ms (split, phone); 492 ms unthrottled. The spread is too wide to conclude from. In the single-file build the 950 KB inline module sits in the head before the body; moving it to the end of the body would let text paint before it is parsed.

## Could not test
- **Hidden tab.** Headless Chromium would not report the page as hidden (`document.hidden` stayed false with another tab in front), so the pause could not be observed. The code path reads correctly: `main.ts` 215 returns before any work and 232 resets the clock on return.
- **Real GPU cost, shader compile time on Windows, and the feel of the scroll.** No GPU here. Finding 5 is reasoning plus recorded allocations; per-material shares could not be measured reliably.
- **Address-bar resize on a real phone.** Reproduced only as a synthetic same-size resize event.
- **Context loss and restore.** Not exercised.
