8 findings at 1440x900 on the main journey: 1 blocker, 2 major, 5 minor.

All paths below are under /home/claude/hudmeta-dry/debug/scroll/. Captures were taken from dist/index.html, Chromium with software WebGL, deviceScaleFactor 1. "Hook" means window.__seek / __seekT in `?shot&q=3` (frozen capture mode); "live" means `?q=3` or `?q=0` with real input.

## Findings

### 1. BLOCKER. The hero chalk plan drops out and comes back as you scroll or just move the mouse
- What a visitor sees: on the first screen, most of the drawn website plan vanishes and reappears. At some positions only two rectangles are left. It flips every 10 to 20 px of scroll, and also with no scroll at all when the pointer moves (the camera leans with the pointer).
- Reproduce:
  - Scroll: `?shot&q=3`, `__seek(p)` for p = 0 to 0.04 in 81 steps (scroll 0 to 819 px). 20 of 81 positions lose large parts of the plan: scrollY 41, 61, 102, 113, 235, 246, 256, 266, 399, 461, 491, 512, 553, 573, 594, 614, 635, 676, 696, 706. Worst is scrollY 266 (T 0.188).
  - Pointer only: `?shot&q=3`, `__seek(0)`, then `__pointer(0.6, 0.3)`, `(-0.3, 0.5)`, `(0.5, -0.5)`, `(0.1, 0.7)`: 4 of 10 pointer positions tried lose the plan.
  - Live page: `?q=3`, no scroll, move the real mouse from (300,250) in steps of (80,30): 2 of 12 frames lose the plan.
- Evidence: `sheets/hero-zfight-22-23-26-27.png` (scrollY 225 full, 235 partial, 266 almost gone, 276 full); `hero/0022.png` to `hero/0027.png`; `heroptr/ptr-3.png`, `ptr-7.png`, `ptr-8.png`, `heroptr/live-7.png`, `live-8.png`; first seen in `sweep/0004.png` against `0003.png` and `0005.png`.
- Cause: depth fighting between the flattened page blocks and the ground. While the page lies flat, each block is squashed to 1.4% of its depth (`src/world/shaders.ts:125`, `dz = mix(.014, 1., e)`), so top faces sit only 3 to 13 mm above y = 0 (depths 0.2 to 0.95 in `src/world/layout.ts:45-73`), and the board pieces sit at or below y = 0. The ground is one 5000 x 5000 m quad at y = 0 (`src/world/World.ts:214-222`), seen from 45 m with near = 0.3 and far = 2400 (`World.ts:28`). The thinnest blocks lose first and the thickest (0.8, 0.95) survive, which is the pattern in the captures. The chalk plot lines survive because they are lifted 16 mm (`shaders.ts:476`).
- Caveat: the exact positions depend on the GPU's depth precision, and this was a software renderer. The margin is a few millimetres at 45 m on any hardware, so it needs a check on a real GPU after the fix.
- Fix: lift the page while it is flat, in `World.update` next to line 568: `this.hinge.position.y = 0.08 * (1 - raise);`. Also push the ground back in depth: add `polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8` to the ground material (`World.ts:217`). Optional extra margin: near = 1.0 while T < 1.

### 2. MAJOR. Changing the window width mid-journey throws the visitor back several beats
- What a visitor sees: reading "What you get" (beat 5), they resize the window and end up on the wireframe wall between Studio and Process with no text. Resizing back does not return them.
- Reproduce (live, `?q=1`, 1440x900): `window.scrollTo(0, __info().beats[5].rest)` (y 12647, T 5.46). Set the viewport to 1100x900: y becomes 5807 (T 2.57, beat 2). Back to 1440x900: y 3557 (T 1.84, a hand-off, no heading visible). Same from beat 3 (7672 to 3262 to 2272) and beat 7 (17100 to 6930 to 4688). Height only, 900 to 700: scrollY keeps its pixel value while every beat shrinks, so T moves (y 2272: T 1.212 to 1.573). The canvas is not stretched and text and scene stay in step with each other; only the position is lost.
- Evidence: `resize/log.txt`; `sheets/resize-b5.png` (before, after width round trip, after height round trip); `resize/b5-1-1100x900.png`, `resize/b5-2-1440x900.png`.
- Cause: `src/main.ts:264-267` calls `buildScroll()` on a width change. `buildScroll` (`main.ts:122-137`) runs `ctx.revert()`, which removes all pin spacers, so the document collapses and the scroll position is clamped and lost; nothing puts it back. For height changes ScrollTrigger's own refresh keeps pixels, not progress.
- Fix: carry T across the rebuild. In the resize handler: `const keep = yToT(window.scrollY); buildScroll(); const y = tToY(keep); if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); snap = true;`. Do the same when only the height changes by more than a few px (save T on ScrollTrigger `refreshInit`, restore on `refresh`).

### 3. MAJOR. The closing heading and email scroll straight through the header on the way to the footer
- What a visitor sees: after the last beat, "START WITH ONE EMAIL." and the email address slide up over the logo and the nav links. Two layers of text are on top of each other for about 250 px of scroll.
- Reproduce: `?shot&q=3`, `__seek(350/360)`, `__seek(351/360)`, `__seek(353/360)` (scrollY 19903, 19960, 20074). Also with a plain wheel scroll past y = 19800.
- Evidence: `sheets/c-0350-0353-header.png`; `sweep/0350.png`, `0351.png`, `0353.png`.
- Cause: beat 8 has no exit in its timeline (`src/beats.ts:98-104`). Its view unpins at y = 19800 and scrolls natively under the fixed, transparent header (`src/styles/main.css:96`, z-index 40). Every other beat fades its copy before its pin ends.
- Fix: fade the closing copy by scroll after the pin ends. In the ticker (`main.ts:212-229`): `const b8 = beats[8]; b8copy.style.opacity = String(1 - Math.min(1, Math.max(0, (y - b8.end) / (0.22 * innerHeight))));`. Alternative: give the header a solid `--night` backing while `y > beats[8].end` and the footer has not reached it (same pattern as the `on-paper` class at `main.ts:222`).

### 4. MINOR. The blue grid lines of the model sparkle while everything is still
- What a visitor sees: on "What you get", where they are invited to look at the model closely, pixels along the blue column lines switch between blue and near black every frame.
- Reproduce: `?shot&q=3`, `__seekT(5.45)`, capture, `__settle(3)`, capture. Nothing moves in this mode, yet 473 pixels change by more than 150 (sum of RGB) and 132 by more than 250, all inside the model (x 688 to 1088, y 253 to 745). At beat 8 the same test gives a maximum of 128, which is the film grain alone.
- Evidence: `sheets/ao-flicker.png` (same crop, two consecutive frames, 3x); `probe5/shot-5.45-0.png`, `probe5/shot-5.45-1.png`.
- Cause: the contact shading picks a new random kernel rotation every frame (`src/world/shaders.ts:669`, `fract(uTime) * 61.`) and is applied at full strength on dark and saturated pixels (`shaders.ts:696`). The grid layer is thin lines with discarded pixels around them, so the depth taps land on or off a line at random.
- Fix: remove the time term (`hash(gl_FragCoord.xy)`), so the pattern is fixed, or skip contact shading where the centre depth is nearer than both taps by more than about 0.1 m.

### 5. MINOR. The last zero of "$1,500" merges with the lit slot late in the price beat
- What a visitor sees: the cream digit's right edge sits on the pale yellow light strip, so the edge of the number disappears; the hairline after "per website" is lost where it crosses the strip.
- Reproduce: `?shot&q=3`, `__seekT(4.46)` or `__seekT(4.55)` (scrollY about 10010 to 10170; the digits are fully opaque until T 4.52). Measured contrast of the digit against the scene behind its right edge (x 1019 to 1043): 1.2:1 at T 4.46 and 4.55, 1.85:1 at the rest position T 4.35.
- Evidence: `sheets/c-0176.png` (= `sweep/0176.png`); `contrast/T4.46-text.png` and `contrast/T4.46-scene.png`; rest position in `sheets/c-price-zero-rest.png`.
- Cause: the dolly zoom (`src/world/route.ts:67-68`) sweeps the slot (`World.ts:279`, x = 10.2) from right to left behind the price; the left grade for this beat is only 0.25 (`route.ts:156`).
- Fix: move the slot to x = 11.8 (and `SLOT` in `shaders.ts:39` with it), or cap the price at a width that ends before x = 960 px.

### 6. MINOR. "AT MOST." is thin type over lit pillars
- What a visitor sees: the hairline half of "ONE WEEK AT MOST." crosses bright pillars and is noticeably harder to read than the bold half.
- Reproduce: `?shot&q=3`, `__seekT(3.336)` (rest of beat 3; also 3.2 and 3.45). Contrast of the text colour against the brightest part of the scene behind the word: 2.2:1 to 2.3:1 for weight 200 strokes about 6 px wide.
- Evidence: `sheets/c-0135-top.png` (= `sweep/0135.png`); `contrast/T3.336-text.png`, `contrast/T3.336-scene.png`.
- Cause: the top grade for beat 3 is 0.6 (`route.ts:156`, fourth value of the fourth entry) and the pillars on the right are lit by the slot.
- Fix: raise that value to 0.85, or set "at most." in a heavier weight.

### 7. MINOR. The instruction "Drag to turn. Slide to take it apart." is hard to read
- What a visitor sees: a 13 px grey label over the grey plinth.
- Reproduce: `?shot&q=3`, `__seekT(5.462)`. Label colour rgb(140,152,150); contrast against the scene behind it is 3.3:1 over the whole label and 1.95:1 at its worst part.
- Evidence: `sheets/c-drag-label.png`; `contrast/T5.462-text.png`.
- Cause: beat 5 has no bottom grade (`route.ts:157`, first entry: `[0.66, 0, 0, 0]`) and the label uses the dim label colour.
- Fix: give the label the chalk colour, or add a bottom grade of about 0.4 for beat 5.

### 8. MINOR. The visitor's lamp switches by time, not by scroll, at T 6.5 and T 7.9
- What a visitor sees: on the descent to the last beat the plot and the painted YOURS brighten by themselves over about a second, also if scrolling has stopped. In capture mode it is a one-step jump.
- Reproduce: `?shot&q=3`, `__seekT(7.899)` then `__seekT(7.901)`: 1080 of 12960 blocks change by more than 8 levels (largest 92). The pairs at 2.599/2.601 and 6.399/6.401 (model show and hide) show camera motion only.
- Evidence: `sheets/pairs.png` (bottom row); `pairs/T7.8990.png`, `pairs/T7.9010.png`.
- Cause: `src/world/World.ts:651`, `const far = T > 6.5 && T < 7.9 ? 0 : 1;`, then a time-based ease at line 655 (a snap when frozen, line 654).
- Fix: make it a track of T, for example 1 to 0 over T 6.4 to 6.6 and 0 to 1 over 7.8 to 8.0.

## Tested and found fine
- Dense sweep: 361 positions with the hook, all viewed as contact sheets (`sheets/a-*.png`) with neighbour differences in `sweep/diff.tsv`. Apart from finding 1, no object appears or vanishes in one step, no camera cut, no light or colour switching. The large difference at T 5.73 to 5.75 is the roof exit and at T 2.96 to 3.07 the pass-through; both are continuous.
- Pass-through and roof exit at fine steps (`sheets/pass-fine.png`, `sheets/roof-fine.png`): no wall or beam is cut by the near plane. By the route maths the camera clears the nearest cross beam by about 1.2 m and stays inside the aperture.
- Reversibility: 18 positions forward, coming back from the end, and jumping from the top. Every comparison is at the noise level of the film grain (largest block difference 4.4 of 255; `revers/`).
- Wheel in small steps, large steps, a fast flick through five beats and back: scroll and T move in one direction, and the text ends in exactly the state the hook gives at the same position (0 differences; `input/results-wheel.json`).
- Header anchors: 24 clicks (Studio, Process, Price, Care, Start a project, the mark, from the top, beat 3, beat 7 and the footer) all land on the rest position to the pixel with the right heading shown. A second click mid-travel and a wheel against a travelling anchor both behave (`input/anchors.log`).
- window.scrollTo jumps to six positions, then a wheel notch: scene and text agree, and the wheel continues from the new place.
- Keyboard on a quiet machine: Space, Page Down, arrows, End, Home, Page Up all move the page the normal amounts (`input/keys-quiet.log`).
- Tab hide and show during a travelling anchor scroll: rendering pauses, then the scroll finishes on the right beat with the scene in step.
- Facade from the chalk plan, the hero iris opening, objects on the ground, flag and paint: no gaps, floating or misalignment seen in the sweep.

## Could not test, or not settled
- Real GPU. Finding 1 depends on depth precision, and the sparkle in finding 4 may look milder or stronger at 60 frames a second.
- Keyboard scrolling failed in an earlier run while four other testers were loading the machine (also in the no-Lenis mode, so it was the environment). It passed when the machine was quiet. Not a finding.
- Six consecutive frames of the first sweep (`sweep/0222.png` to `0227.png`, beat 5) are pixel-identical, with no grain change. A direct retest at the same position rendered new frames each time (`probe5/`). I could not reproduce or explain it.
- Three anchor clicks from beat 7 timed out in the test tool's "wait until stable" step, yet the scroll landed correctly. I read that as slow frames in that beat, not a page fault.
- Text of a leaving beat during a very fast flick (the 0.25 s scrub tail while the view unpins) was checked by end state only, not frame by frame.
- Other viewports. In passing: at 1100x900 and 1440x700 the process heading sits on the facade (`sheets/resize-b5-mid.png`); that belongs to another tester's area.

No server or browser of mine is still running.
