15 findings: 2 blockers, 2 major, 11 minor (library and the model on the plinth; 1440x900 with checks at 1024x700).

All captures and logs are in /home/claude/hudmeta-dry/debug/library/cap/ and /home/claude/hudmeta-dry/debug/library/*.log. Scripts are /home/claude/hudmeta-dry/debug/library/t*.mjs. Most runs used `?q=2` (quality locked) once finding 1 was understood, so that it would not mask everything else.

## Findings, worst first

### 1. BLOCKER: after closing the library the whole 3D scene is black, for the rest of the visit
- What a visitor sees: they open the library, come back, and every beat is white text on a black canvas (no plan, no building, no model). It stays black until the window is next resized.
- When: whenever the render size changes while the room is open. Two triggers, both reproduced: (a) the window is resized while the library is open; (b) the adaptive quality steps to a level with a different pixel size while the library is open. Library alone is fine, a quality change alone is fine, a resize alone is fine; only the combination breaks.
- Steps (1440x900, `dist/index.html`, no query): load, wait about 3 s, `__library(true,0)`, wait 4 s, `__library(false)`. Quality had stepped 1 to 0 (buffer 1440x900 to 1008x630) while open; canvas mean brightness went 19.5 to 2.5 and stayed there. Same with `?q=2`: `__library(true)`, `__quality(0)`, `__library(false)`; or `__library(true)`, resize to 1300x800, `__library(false)`. It also happened on its own in my first real-click run: beat 0 had the plan before the first open and was black after it, and every later beat was black.
- Console, every frame once it has happened: `GL_INVALID_FRAMEBUFFER_OPERATION: glBlitFramebuffer: Framebuffer is incomplete: Attachments are not all the same size.`
- Evidence: t5.log (E1 to E7 isolate it), cap/e-E7-adaptive-after.png, cap/e-E3-quality-while-open-after.png, cap/e-E5-resize-while-open-after.png, cap/c-sheet.png (before and after per beat), cap/c-mid-after.png, t3.log (252 warnings).
- Why it matters outside this machine (inferred from the code, not measured): at device pixel ratio 2 the steps 3 to 2 and 2 to 1 change the buffer size, and the quality counter keeps running inside the room (World.ts 518 to 526). A laptop that dropped a level on the heavy page will step back up after 600 fast frames in the cheap room, which is about ten seconds of browsing samples.
- Suspected cause: src/world/World.ts. `applySize()` (494 to 510) resizes `rtScene`, which disposes it and its depth texture. While the door is at 1, `render()` (689) skips the scene pass, but the final pass still binds `tDepth = rtScene.depthTexture` (663) and `tScene` (711). The depth texture is re-created by that uniform upload at the old size, so when the scene pass runs again the multisample resolve has attachments of two sizes.
- Fix: do not bind scene textures while the scene pass is skipped: in `update()`, `fm.tDepth.value = this.portal < 0.999 ? (this.rtScene.depthTexture ?? null) : null`, and in `render()` only set `fu.tScene` inside the `door < 0.999` branch. Belt and braces: in `applySize()` also set `this.rtScene.depthTexture.image.width/height = w/h; needsUpdate = true`, and force one scene pass on the first frame after any resize. Also pause `adapt()` while `portal > 0`.

### 2. BLOCKER: at window widths 900 to 1199 px the library's text column is pushed off the right edge
- What a visitor sees at 1024x700: the name is cut off ("SIG"), the swatches run off screen, the Next arrow is off screen, "Go to the email" is entirely off screen (x 1040 to 1263 on a 1024 window), and "Pick this style" is squashed to a 2 px line for Kiln and Signal.
- Steps: 1024x700, open the library, any sample; pick one.
- Evidence: cap/b-1024x700-s3-picked.png, cap/b-1024x700-s1-plain.png, all twelve cap/b-1024x700-*.png, t2.log (every 1024 row lists the issues with rectangles).
- Cause: src/styles/main.css 428 `.gl .lib__list, .gl .lib__foot { grid-column: 8 / -1; }` from 900 px, but `--cols` is 8 until 1200 px (line 54/55), so the column is the last one only (about 106 px wide).
- Fix: `@media (min-width: 900px) and (max-width: 1199px) { .gl .lib__list, .gl .lib__foot { grid-column: 5 / -1; } }`, keep `8 / -1` from 1200 px, and let `.lib__note` wrap in that range. Recheck with finding 4's fix.

### 3. MAJOR: at 1024x700 the model beat is a pile-up
- What a visitor sees: the take-apart slider is drawn straight through the "WHAT YOU GET" label; "THE WHOLE BUILD." and "EVERY REVISION, UNTIL IT IS FINAL." run across the model (white text on the white sample page once it is apart or turned to the front); the model leaves the frame on the right.
- Steps: 1024x700, beat 5 at rest (`__seek(rest/max)`); worst with the slider at 100 and `__spin(0)`.
- Evidence: cap/g-1024-apart-front.png, cap/g-1024-rest.png, cap/g-sheet-1024.png; t9-1024.log gives stage 32,72 to 992,324 and copy starting at y 292 while the slider sits at 280 to 324.
- Cause: main.css 257 to 259 uses the phone layout (stage as a 36svh band on top) below 1200 px, but the camera uses the landscape framing because that is chosen from aspect (World.ts 557).
- Fix: use the side-by-side stage rules (main.css 273/274) from 900 px for landscape windows, or give 900 to 1199 its own lens shift so the model sits right of the copy; move the slider below the label band.

### 4. MAJOR: "Picked" button squashed on the main viewport
- What a visitor sees: at 1440x900 with Signal picked, the pick button is 31 px high instead of 48 (text cramped against the border). At 1024x700 it collapses to 2 px (part of finding 2).
- Steps: 1440x900, sample 3, pick it.
- Evidence: cap/b-1440x900-s3-picked.png, cap/a-sample-3-picked.png, t2.log line "1440x900 sample 3 picked ISSUES: pick button height 31".
- Cause: main.css 390, the item is a fixed-height flex column and every child may shrink; the button has `overflow: hidden`, so it is the one that gives. The picked footer row takes 64 px and Signal's name is 1.5 times the display size (line 417).
- Fix: `.lib__item > * { flex-shrink: 0; }` and cap the names, for example `font-size: min(calc(var(--t-display) * 1.5), 15svh)`.

### 5. MINOR: opening the library during a nav scroll strands the page between two beats
- What a visitor sees: click Care, click Library half a second later, close it. The page is stopped at y 14035 (T 5.94, between beats 5 and 6) with no text on screen, the address says #care, and nothing moves until they scroll.
- Evidence: t3.log "mid-transition" line; cap/c-mid-after.png (text-free frame; the scene is also black there because of finding 1).
- Cause: `stopScroll` calls `lenis.stop()` (main.ts 199), which cancels the eased `scrollTo` from `goTo` (72); `startScroll` does not resume it.
- Fix: remember the pending target in `goTo`; on open, jump to it (`lenis.scrollTo(target, { immediate: true, force: true })` then `snap = true`), or re-issue it on close.

### 6. MINOR: the model keeps spinning after a drag that ended at rest, and the throw depends on frame rate
- What a visitor sees: drag the model, hold the pointer still, let go: the model turns on by itself (here about a quarter turn, from edge-on to showing its back).
- Steps: 1440x900 beat 5, pointer down on the stage, one 40 px move, hold still for three frames, release, wait six frames.
- Evidence: cap/g-hold-pair.png (left before release, right after), cap/g-1440-hold-before-release.png, cap/g-1440-hold-after-release.png.
- Cause: World.ts 539 to 543 stores the last move's `dx` in `spinVel` and nothing clears it while the pointer is held; 587 adds `spinVel` once per frame without `dt`, so the same flick throws twice as far at 120 Hz as at 60.
- Fix: track velocity in radians per second from a short window of timestamped moves, zero it if the last move is older than about 80 ms at release, and integrate with `spin += spinVel * dt`.

### 7. MINOR: the page's progress rail stays visible inside the library
- What a visitor sees: the nine tick marks at the right edge, with the current beat lit, sit over the room in every sample.
- Evidence: cap/a-sample-1.png, cap/a-sample-6-picked.png (right edge, y 400 to 500); t2.log reports computed opacity 1 with inline `opacity: 1`.
- Cause: the intro tween in src/beats.ts 107 and 113 leaves an inline `opacity: 1` on `.rail`, which beats `.lib-open .rail { opacity: 0 }` (main.css 424). The same inline style defeats `.on-paper .rail` (372).
- Fix: add `clearProps: 'opacity'` to that tween, or hide the rail with `visibility: hidden` under `.lib-open`.

### 8. MINOR: the model cuts into the plinth at both tilt limits
- What a visitor sees: drag up or down as far as it goes and a corner of the board passes through the top of the plinth; the plinth's top edge shows a notch.
- Steps: 1440x900 beat 5, drag 200 px up (or down) with some sideways movement, hold.
- Evidence: cap/g-tilt-pair.png, cap/g-1440-drag-held-up.png, cap/g-1440-drag-held-down.png.
- Cause: board is 4.08 m wide on a 2.3 m plinth with 0.22 m clearance (World.ts 404 to 406, 280), and tilt is allowed from -0.5 to 0.6 rad (543).
- Fix: narrow the tilt range to about plus or minus 0.2, or raise the model 0.6 m, or pivot the tilt about the bottom edge.

### 9. MINOR: sample-page text is mirrored on the backs of the layers
- What a visitor sees: turned past side-on with the layers apart, the backs of the page layers show "Made slowly, nearby" and the "Pindle & Wren" wordmark in mirror writing. The back of the board itself is correct.
- Steps: 1440x900 beat 5, slider to 100, `__spin(2.4)`.
- Evidence: cap/g-crop-mirrored.png, cap/g-tilt-pair.png (right half), cap/g-1440-apart-back34.png.
- Cause: the page texture is sampled from `vPage` on both faces (src/world/shaders.ts, BLOCK_FRAG; material is DoubleSide, World.ts 394).
- Fix: on back faces of page kinds (`!gl_FrontFacing`) paint the plain board tone instead of the page texture.

### 10. MINOR: keyboard focus is dropped inside the library
- What a visitor sees: Tab to "Pick this style", press the right arrow to look at the next sample, press Enter: nothing is picked, because focus fell to the page body when the old item was hidden. Pressing Enter on Next at 5 / 6 disables the focused button and drops focus the same way.
- Evidence: t6.log lines "focus on Pick this style of Kiln, ArrowRight -> active element is BODY ... Enter then picks: []" and "Enter on Next at 5/6 ... active element BODY".
- Cause: src/library.ts 41 to 48 swaps `display` on the items and sets `disabled` without moving focus.
- Fix: in `focus()`, if the active element was in the old item, focus the new item's pick button; use `aria-disabled` plus an ignored click instead of `disabled` on the step buttons. Related, same lines: the live region announces only "2 / 6" and never the style name; include the name in it.

### 11. MINOR: without WebGL, the "Picked ... Go to the email" row lies on top of the grid
- What a visitor sees: after picking, the confirmation row is drawn across the middle of the sample grid, over Signal's "Pick this style" button at 1440; at 1024 it is more than a screen away from the sample just picked, so nothing visible confirms the pick except the button label.
- Steps: `?nogl`, open the library, scroll to Orchard, pick it.
- Evidence: cap/h-nogl-1440-picked.png, cap/h-sheet-nogl-1440.png (lower left), cap/h-sheet-nogl-1024.png; t7.log gives the row at y 102 to 150 at 1440 and y -1113 at 1024.
- Cause: `.lib__list { min-height: 0 }` (main.css 388) inside the fixed-height grid of `.no-gl .lib` (447) lets the list's row be shorter than its content, so the footer row lands over the overflow.
- Fix: `.no-gl .lib__list { min-height: auto; }` (or `.no-gl .lib { display: block; }`) and make `.no-gl .lib__foot { position: sticky; bottom: 0; background: var(--night); }`.

### 12. MINOR: the browser Back button leaves the site instead of closing the room
- What a visitor sees: open the library from the header, press Back: the tab goes to the previous site (about:blank in the test). Back does close the room when #library was reached through the address bar.
- Evidence: t7.log "opened by click (history length 3), browser Back -> about:blank"; "address bar to #library ... browser Back" closes correctly.
- Cause: `open()` uses `history.replaceState` (src/library.ts 67, 79).
- Fix: `pushState` on open by click, and close with `history.back()` when the room pushed the entry; keep the try/catch for the sandboxed frame.

### 13. MINOR: floor numbers are sheared and squashed
- What a visitor sees: 01 to 06 read as heavy italics about 40 px tall, with soft edges. They are readable.
- Evidence: cap/a-number-06-zoom.png, cap/a-sample-1.png, cap/a-sample-6-picked.png.
- Cause: the numerals lie flat on the floor, 1.5 m left of the panel, under a 0.44 lens shift (src/world/room.ts 283 to 287, 341), seen at about 17 degrees.
- Fix: stand the number upright on the lower border of the board, or pre-shear the plane against the lens shift and deepen it from 1.1 m to about 2 m.
- Not reproduced: a number under "Go to the email". At 1440x900, 1024x700 and 1920x1080 the neighbour's number is off screen (cap/b-1920-s2-picked-foot-bright.png). By the camera maths it only enters at aspect ratios above about 1.75 and reaches that button on ultrawide windows, which I did not capture.

### 14. MINOR: on a direct load of #library the home page shows through for the first third of a second
- What a visitor sees (reduced motion, 1440x900): the hero headline and the Hudmeta header under the library's bar, "Back to the page" printed over "Start a project", then it clears.
- Evidence: cap/h-rm-direct-250.png (also top right of cap/h-sheet-rm-direct.png).
- Cause: the room is only opened after fonts are ready (main.ts 282) and the page then fades over 320 ms (main.css 423).
- Fix: in the inline head script add `lib-open` when `location.hash === '#library'`, and skip the transition for that first paint.

### 15. MINOR: the "Picked" toggle states its state twice
- What a screen reader gets: the button's name changes to "Picked" and `aria-pressed` becomes true, so it is read as "Picked, pressed"; the six buttons also share one name in the no-WebGL grid ("Pick this style" six times in the Tab order).
- Evidence: t6.log accessibility tree; t7.log "nogl tab stops".
- Cause: src/library.ts 52 to 55; index.html pick buttons.
- Fix: keep the visible label change but give each button `aria-label="Pick Kiln"` and so on, leaving `aria-pressed` to carry the state.

## Tested and found fine
- Real mouse click on the header link from all nine beats and from the footer; closed by the button and by Escape alternately. Scroll position, T, the pinned text state and the hash were identical before and after, wheel and keys did not move the page while open, and focus returned to the Library link every time (t3.log).
- Doorway stepped with `__door` from beats 0, 1, 5 and 8, including values either side of 0.001 and 0.999: no hard cut, no wrong-scene flash, the frame never sits over the header (the header has faded before the frame is a tenth drawn), no main scene inside the room (cap/d-sheet-b1.png, cap/d-sheet-beats.png).
- Twenty real open and close cycles: textures 24, programs 21, buffers 104, framebuffers 10 from the fifth cycle on; heap 6.04 to 6.33 MB; while open only the room and the final pass draw (5 calls a frame against 22 on the page) (t8.log).
- Double click on the link, click then Escape at once, three Escape and open pairs in a burst, arrow keys hammered, a pick during a move, tab hidden and shown while open and during the close: always ended in a consistent state with scrolling restored (t6.log).
- Arrow keys clamp at 1 and 6; Tab order is Back to the page, Pick this style, Previous or Next; every control shows the 2 px outline; the page behind is inert.
- Picking: mark, footer row and the "Style / Name" line under the address agree; changing and clearing work (clicking Picked again clears); the pick survives close and reopen; "Go to the email" lands on the closing beat with focus on its heading. Decoded links, both the closing beat and the footer: subject `A website for my business (Brass style)`, body `Style: Brass\n\nMy business:\nWhat I need:\n`; with nothing picked, subject `A website for my business` and no body.
- Reduced motion: opens and closes instantly, scroll kept, direct load works apart from finding 14. No WebGL: six samples as a grid, scrolls inside, page behind does not, Escape and focus return work, direct load works.
- Model at 1440x900: slider 0 to 100 by keyboard, back of the board, edges, closest view sharp with no seams, wheel over the model and over the slider scrolls the page, state and slider value agree after leaving and returning (cap/g-sheet-1.png, cap/g-sheet-2.png, cap/g-crop-front.png).

## Could not test
- Real-time feel of the 1.9 s doorway and of the model's throw: this machine drew about one frame a second, so real-time frames were useless and only stepped frames were judged.
- Touch (swipe in the room, touch drag on the model), a device pixel ratio above 1 (the likely real-world trigger of finding 1), ultrawide windows, and how a mail client treats the `%0A` line breaks in the body.
- The sandboxed-iframe delivery for the Back button and hash behaviour.
