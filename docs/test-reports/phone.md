15 findings on phone and tablet: 0 blockers, 5 major, 10 minor.

All paths below are under `/home/claude/hudmeta-dry/debug/phone/`. All runs used Chromium mobile emulation (isMobile, hasTouch, deviceScaleFactor 1) against `dist/index.html`. "Rest T" means `__seekT(i + 0.7 * REST[i])`, the same position a menu link lands on.

## Findings, worst first

### 1. MAJOR. Phone in landscape (844x390): copy collides with the logo and with the scene in six of nine beats
- **What a visitor sees:** "PRICE" and "WHAT YOU GET" labels are printed on top of the HUDMETA logo. "Five steps from your email to live" runs across the white sample site. "At most." sits on the painted MON. The included list runs across the model and the slider line cuts through "Every page." "Then I keep it running." sits on the sample board. On the closing beat the Write the email button and the support line sit on the orange YOURS paint, and "gmail.com" runs into the sun.
- **Steps:** 844x390, `?shot&q=2`, `__seekT` at 2.532, 3.336, 4.35, 5.462, 6.35, 8.434.
- **Captures:** `cap/sheets/l844-grid-b2b4b5b8.png`, `cap/sheets/l844-grid-b0b1b3b6.png`, all frames in `cap/sheets/l844-0.png` to `l844-4.png`. Numbers in `logs/analysis-l844.txt` (29 UNDER-HDR hits).
- **Cause:** below 1200 px the CSS uses the bottom-aligned full-width phone layout (`src/styles/main.css:184`, `align-content: end`), and at 390 px tall the copy block is taller than the space under the header, so it grows up into it. The camera does the opposite: `src/world/World.ts:557` gives `portrait = 0` for any aspect above 1.05, so the scene uses desktop framing, which expects the copy in a side column.
- **Fix:** add a `@media (orientation: landscape) and (max-height: 520px)` block: copy in the left 4 of 8 columns, `align-content: center`, type capped lower (display about 9svh, list at `--t2`), the stage and slider moved to the right half. Add a left-to-right scrim for that case (CSS gradient on `.view`, or a landscape-small branch next to `PORTRAIT_SCRIM` in `src/world/route.ts:172`).

### 2. MAJOR. Phone in landscape: Library and Start a project cannot be reached from the menu
- **What a visitor sees:** the menu shows Studio, Process, Price and the top of Care. Library, Start a project and the footer line are below the screen and the menu does not scroll.
- **Steps:** 844x390, tap Menu. Menu content is 542 px tall in a 390 px box; Library is at y 391 to 459, Start a project at 459 to 526.
- **Captures:** `cap/menu/l844-open.png`, `logs/menu-l844.json` (`inView: false`, `hitOk: false` for both).
- **Cause:** `.menu` is `position: fixed; inset: 0` with no overflow (`main.css:135`), each link is at least 64 px (`main.css:138`), and touch scrolling is blocked while it is open (Lenis is stopped).
- **Fix:** `.menu { overflow-y: auto; overscroll-behavior: contain; }` plus `data-lenis-prevent` on the element, and a short-screen rule: two columns of links, `font-size: min(var(--t-display), 9svh)`, `min-height: 44px`, smaller top padding.

### 3. MAJOR. Phone in landscape: the library cannot be used
- **What a visitor sees:** the style name and description are printed over the sample, the "Pick this style" button is squashed to a 2 px line so nothing can be picked by touch, and in the picked state "PICKED ATRIUM" and the Go to the email button lie across the sample.
- **Steps:** 844x390, `__library(true, 0)`, then 2 and 3 (the menu link is out of reach, see finding 2). Pick button measures `[32,194]` to `[144,196]`.
- **Captures:** `cap/sheets/landlib-safe.png` (top row and bottom left), `logs/misc-still_landlib.json`.
- **Cause:** the phone layout applies to every width under 900 px (`main.css:431-444`), and the item is a flex column inside a 140 px track so its children shrink. The room uses desktop framing for any aspect above 0.9 (`src/world/room.ts:317`, lens shift 0.44), which expects the words in columns 8 and up (`main.css:427`).
- **Fix:** apply the side-column rule to landscape too (`@media (min-width: 900px), (orientation: landscape)`, list and foot in the right half), `flex-shrink: 0` on `.lib__pick`, and for heights under 520 px drop the swatches and cap the name size.

### 4. MAJOR. Rotating the phone loses the visitor's place
- **What a visitor sees:** reading "One week at most" (beat 3), they rotate. The page jumps to the empty hand-off between beats 1 and 2 with no words. Rotating back lands at the end of the hero, not where they were.
- **Steps:** 390x844, `?q=2`, `__seekT(3.336)`, set viewport 844x390, wait 2 s, set 390x844. T goes 3.336, then 1.955, then 0.974 (scrollY 7195, then 1697, then 1697).
- **Captures:** `cap/misc/o-b3-to-landscape.png`, `cap/misc/o-back-to-portrait.png`, `logs/misc-targets_resize_boot_safe.json` (`o_before`, `o_landscape`, `o_backToPortrait`).
- **Cause:** `src/main.ts:264-267` rebuilds every pin on a width change but never restores the position; all pin lengths scale with the new height.
- **Fix:** in the resize handler read `const keep = yToT(window.scrollY)` before `buildScroll()`, then `lenis.scrollTo(tToY(keep), { immediate: true, force: true })` (or `window.scrollTo`) and `snap = true`.

### 5. MAJOR. Reduced motion on a phone: every section's words scroll through the logo and Menu button
- **What a visitor sees:** with Reduce Motion on, the page is a normal scrolling document under a see-through fixed header, so headings pass straight through "HUDMETA" and "MENU" as they scroll.
- **Steps:** 390x844 with `reducedMotion: 'reduce'` (or `?rm`), scroll to `#process` offsetTop + 420.
- **Capture:** `cap/misc/rm-b2-mid.png` (also first frame of `cap/sheets/rm-extra.png`).
- **Cause:** `.hdr` has no background (`main.css:96`) and still mode adds none (`main.css:340-342`).
- **Fix:** `.still .hdr { background: linear-gradient(var(--night) 70%, transparent); }` or a solid `var(--night)` bar.

### 6. MINOR. Closing beat on phones: the painted "YOURS" reads "OUR"
- **What a visitor sees:** the big orange word is cropped on both sides. It reads "OUR" at 360, 390 and 430 wide and "YOUR" at 768.
- **Steps:** 390x844, `?shot&q=2`, `__seekT(8.434)`. Same at 360x740, 430x932, 768x1024, and in the reduced-motion still.
- **Captures:** `cap/sheets/p390-row-hdr-b8.png` (right frame), `cap/sheets/p360-rests.png`, `cap/sheets/t768-rests.png`.
- **Cause:** the portrait camera for beat 8 (`src/world/route.ts:69-72`, `pp` position `[46.5, 12, 42]`, fov 56) is too close for a 13.5 m tall word (`src/world/World.ts:387`).
- **Fix:** pull the portrait key back or raise it until the word spans at most 90% of the width at aspect 0.46, or paint a smaller word for `phone`.

### 7. MINOR. Library picked state: Kiln and Signal overlap the floor number, and without `:has()` the name lands on the sample
- **What a visitor sees:** after picking, "KILN" is printed over "01" and "SIGNAL" over "03". In a browser without `:has()` (Safari before 15.4, Firefox before 121) the swatches stay and "SIGNAL" sits yellow on the yellow poster.
- **Steps:** 390x844, open the library, go to Signal, tap Pick. For the no-`:has()` case the test re-applies the unpicked values of the two rules.
- **Captures:** `cap/sheets/lib-p390-c.png` (frames 2 and 3), `cap/sheets/lib-p390-d.png` (frame 1), `logs/lib-p390.json` (`signalPicked` name y 395 to 489, `signalPickedNoHas` y 347 to 441). Same overlap at 768 in `cap/sheets/tabletlib-d2.png`.
- **Cause:** `main.css:441-443`. The footer grows by two rows; hiding swatches is not enough for the two tallest names (`main.css:415`, `417`), and the whole fix depends on `:has()`.
- **Fix:** have `applyPick()` (`src/library.ts:50`) toggle a `has-pick` class on `.lib` and use that in place of `:has()`; in that state cap the name (`font-size: var(--t-display)`), or put "Picked + name" on the same row as the arrows so the footer grows by one row only.

### 8. MINOR. A swipe that starts on the slider does not scroll, and changes the slider
- **What a visitor sees:** in "What you get", a thumb that lands on the slider strip (294 x 44 px across the middle of the screen, y 324 to 368) cannot scroll the page, and the model jumps apart (value 62 to 88).
- **Steps:** 390x844, rest T 5.462, touch drag from (300, 346) up 200 px. scrollY stays 11861. The same drag starting on the model or the text scrolls normally.
- **Log:** `logs/touch2.json` (`D4_verticalOnSlider`).
- **Cause:** `.scrub { touch-action: none; }` (`main.css:260`).
- **Fix:** `touch-action: pan-y` on `.scrub`.

### 9. MINOR. Section labels are hard to read on phones, worst at 360 wide
- **What a visitor sees:** the 11.5 px grey labels land on the scene. At 360x740 "THE STUDIO" has drawing lines and a stake through it, and "HOW A PROJECT GOES" sits on the bottom edge of the pale wall.
- **Steps:** 360x740, `?shot&q=2`, rest T 1.315 and 2.532. Measured contrast of the label against the scene behind it: "How a project goes" 2.61:1 at rest and 1.97:1 at T 2.6 (360), 2.80:1 (390); "Timeline" 2.97:1 (360), 3.35:1 (390); "Care plan" 3.47:1 (360).
- **Captures:** `cap/sheets/p360-row-b1b2b8b5.png`, `cap/sheets/p390-row-b1b2b3.png`, numbers in `logs/analysis-p360.txt` and `logs/analysis-p390.txt`.
- **Cause:** `.label` is `var(--dust)` at `--t0` (`main.css:73`); it is the top line of the copy block, so it is the first thing to leave the bottom scrim (`src/world/route.ts:172`).
- **Fix:** on phones give beat labels the chalk colour and start the scrim above the copy block (drive its height from the measured block), or put a short dark backing behind the label.

### 10. MINOR. On load the camera starts at a later beat and rewinds while the scene fades in
- **What a visitor sees:** the first frames of the scene are the sample wall (beat 2) and the raised drawing, sliding back to the hero during the fade.
- **Steps:** 390x844, load `?q=2`, log `__info().T` every frame. T is 8 before the pins exist, then 4.28, 2.29, 1.23, 0.66, 0.19, 0.05 after the canvas is shown. The canvas was at 63% opacity when T was 0.66.
- **Captures:** `cap/sheets/boot-canvas.png` (canvas frames with their T), `logs/misc-targets_resize_boot_safe.json` (`boot`).
- **Cause:** before `buildScroll()` every beat has start 0 and end 0, so `yToT(0)` falls through to the last beat and returns 8 (`src/main.ts:39-50`). The one `snap` (`main.ts:150`) is used up on that first tick, so T then eases from 8 to 0.
- **Fix:** set `snap = true` right after `buildScroll()` in the boot block (`main.ts:277`) and again when the world becomes ready; also return 0 from `yToT` while `beats[0].end` is 0.

### 11. MINOR. Focus is not held by the phone menu, and is lost when the library opens on a phone
- **What a visitor sees (keyboard, switch or screen reader):** with the menu open, Tab leaves it for the slider, buttons and footer behind it, and the page scrolls there unseen; closing the menu shows the footer (scrollY 0 became 16731). Opening the library on a phone leaves focus on `<body>`.
- **Steps:** 390x844, tap Menu, press Tab 12 times, tap Close. Then Menu, Library, read `document.activeElement`.
- **Logs:** `logs/menu-p390.json` (`tabOrderWhileOpen`, `inertWhileOpen`, `afterClose`), `logs/lib-p390.json` (`opened.active` is `BODY`).
- **Cause:** `initMenu` only toggles `inert` on the menu itself (`src/ui.ts:38-46`). The library focuses `.lib__h` (`src/library.ts:83`), which is `display: none` under 900 px (`main.css:433`).
- **Fix:** set `inert` on `main`, `.ftr` and `.rail` while the menu is open, as the library already does (`library.ts:77`). Hide `.lib__h` with the clip pattern used at `main.css:259`, or focus `.lib__close`.

### 12. MINOR. No-WebGL library on a phone: the "Picked / Go to the email" bar sits on top of the first card
- **What a visitor sees:** after picking, the bar is drawn over the first sample's button and scrolls away with it. Someone who picks sample 5 or 6 never sees it.
- **Steps:** 390x844, `?nogl`, open the library, pick. Grid rows compute to `90.9px 545px 48px` while the list is 3939 px tall.
- **Captures:** `cap/sheets/nogl-extra.png` (frames 2 and 3).
- **Cause:** `.lib__list { min-height: 0 }` (`main.css:388`) lets the middle `auto` row shrink inside the fixed-height box (`main.css:447`).
- **Fix:** `.no-gl .lib { grid-template-rows: auto max-content auto; }` and make `.no-gl .lib__foot` sticky at the bottom with a `var(--night)` background.

### 13. MINOR. Safe areas are not handled although `viewport-fit=cover` is set
- **What a visitor sees:** on a notched phone in landscape the logo (x 32) and the first letters of the headline (x 28) are inside the 59 px notch inset. In portrait the library's Go to the email button ends 24 px from the bottom, inside a 34 px home-indicator inset.
- **Steps:** `grep env( src index.html` returns nothing. With CDP `Emulation.setSafeAreaInsetsOverride` (left 59, bottom 21), `env()` resolves to 59 px and the layout does not move.
- **Captures:** `cap/misc/safe-landscape-hero.png`, `cap/misc/safe-portrait-library.png` (the inset bands are drawn on by the test), `logs/misc-targets_resize_boot_safe.json` (`safe`).
- **Cause:** `index.html:5` and no `env(safe-area-inset-*)` anywhere in `main.css`.
- **Fix:** `--mar: max(var(--s5), env(safe-area-inset-left), env(safe-area-inset-right))`, add `env(safe-area-inset-top)` to the header and `env(safe-area-inset-bottom)` to the bottom padding of `.view`, `.menu` and `.lib`. Or remove `viewport-fit=cover`. Inside the sandboxed frame the host decides this; it matters once the page is served on its own.

### 14. MINOR. Putting a finger on the screen does not stop a menu jump
- **What a visitor sees:** after tapping a menu link the page travels for up to 2.6 s. A resting finger does not stop it (T went 0.67 to 8.43 under a held touch). A real fling stops within 80 ms of a touch, so the two feel different.
- **Steps:** 390x844, Menu, Start a project, after 700 ms hold a touch for 500 ms. A touch that moves does cancel it.
- **Log:** `logs/touch3.json` (`F_holdDuringMenuJump`, `F_dragDuringMenuJump`, `C_flingStoppedByTouch`).
- **Cause:** Lenis ignores a touchstart with no movement when `syncTouch` is false; `goTo` (`src/main.ts:68-76`) adds no cancel.
- **Fix:** while a `goTo` is running, listen for `touchstart` (passive) and call `lenis.stop(); lenis.start()` or `lenis.scrollTo(lenis.scroll, { immediate: true })`.

### 15. MINOR. Beat 1 and the hand-offs around it are close to black on phones
- **What a visitor sees:** from T 0.95 to 2.2 the scene is a thin drawing in the top third and an almost empty lower 60%.
- **Steps:** 390x844, `?shot&q=2`, T from 0.95 to 2.2. Scene-only mean brightness 21 to 26 of 255, with 60% to 72% of pixels under 24 (beat 1 at rest: mean 21.0, 72%). Same at 360, 430 and 768. Also at T 2.95 the header sits on the pale wall with the sample site's own nav text ("Visit", "Notes") between the logo and Menu.
- **Captures:** `cap/sheets/p390-0.png` (rows 2 and 3), `cap/sheets/p390-row-b1b2b3.png` (right frame), `cap/sheets/p390-row-hdr-b8.png` (third frame); brightness tables at the end of `logs/analysis-*.txt`.
- **Cause:** portrait framing lifts the subject into the upper half and `PORTRAIT_SCRIM` (`route.ts:172`) darkens the lower half, which holds only two stakes at this point.
- **Fix:** between T 0.7 and 2.1 lower the scrim strength, and carry the blue ground grid and its lit patch into the lower half; add the quiet strip under the header for phones too.

## Tested and fine
- **Portrait layout at 360, 390, 430 and 768:** no horizontal scroll in any of 112 frames per size; no clipped or overlapping copy at rest apart from the findings above; the footer fits.
- **Touch scrolling at 390x844 (timestamped CDP touch events, real inertia):** slow drag tracks the finger (345 px for a 360 px drag); flings run and settle; 12 flings down and 12 up never moved a pinned section off the top as seen by the page; a fling stops within 80 ms of a touch and stays stopped; scrollX stayed 0 throughout.
- **The model:** a vertical drag starting on it scrolls the page both ways; a horizontal or diagonal drag turns it and does not scroll in either axis; dragging the slider thumb changes the value without scrolling.
- **Viewport height changes (emulated, minus 80 and plus 100 px mid-beat, minus 80 near the end):** T did not move mid-beat (3.336 before and after), pins kept their length, the canvas resized without stretching, and T moved only 8.900 to 8.879 at the very end. The unit choice is sound for a hiding address bar: canvas `100lvh`, sections `100svh`, pin lengths frozen by `ignoreMobileResize`.
- **Phone menu in portrait:** opens and closes, touch drag and fling inside it do not scroll the page, all five links land on the right rest position (T within 0.001), focus moves to the section heading.
- **Tap targets at 390 wide:** every link, button and input in the header, menu, beats 5 and 8, footer and library (including picked state) is at least 44 x 44.
- **Library in portrait:** opens from the menu, swipes move one sample at a time, a swipe past the end and a mostly vertical swipe are ignored, a swipe starting on the Pick button does not pick, a vertical drag does not scroll the page behind, the pick reaches the email (style line and mailto subject and body), and both ways out return scrolling.
- **Reduced motion and no-WebGL at 390:** one held frame or the drawn plan per section, no horizontal scroll, menu links land on the section top, the library works (apart from finding 12).
- No console errors or page errors in any run.

## Could not test
- A real address bar: emulation changes `svh`, `lvh` and `innerHeight` together, so the checks above cover the page's logic only. A height change in the middle of a fling was not run.
- Pinned sections during compositor-driven scrolling on a real phone (a pin can lag by a frame at its start and end); the page can only be observed from the main thread here.
- iOS Safari behaviour: `overflow: hidden` on `<html>` as the library's scroll lock, rubber-banding, and real notch insets.
- `Input.synthesizeScrollGesture` produced no scrolling in this setup, so all touch tests used `Input.dispatchTouchEvent`.
- The library could not be opened by touch in landscape because of finding 2; it was opened with `__library()`.
