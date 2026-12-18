15 findings: 1 blocker, 6 major, 8 minor.

All captures and logs are under `/home/claude/hudmeta-dry/debug/robust/`. Paths below are relative to that folder. Everything was run against `dist/index.html`.

## Findings, worst first

### 1. BLOCKER. Library is cut off the right edge at every window 900 to 1199 px wide
- **Visitor sees:** the style name is cropped ("KILN" loses its last stroke, "SIG…"), the text wraps one word per line, "Pick this style" is cropped, the Next arrow is off screen and "Go to the email" is entirely off screen (x 1073 to 1297 in a 1024 window). A mouse or touch visitor cannot move to the next style or leave for the email.
- **Reproduce:** 1024x768, click LIBRARY (or `__library(true, 0)`), then pick a style. Same at 960x600 (150% browser zoom on a 1440 screen) and in a 1000x600 sandboxed frame.
- **Evidence:** `viewports/w1024x768-lib-sheet.png`, `viewports/w1024x768.json` (lib0/lib2 "cut"), `viewports/zoom150-sheet.png`, `sandbox/srcdoc-frame1000x600-sheet.png`.
- **Cause:** `src/styles/main.css:428` puts `.gl .lib__list, .gl .lib__foot` at `grid-column: 8 / -1` inside `@media (min-width: 900px)`, but the grid only has 8 columns until 1200 px (`main.css:54-55`), so the whole panel gets one column.
- **Fix:** `grid-column: 5 / -1` from 900 px, and `8 / -1` only inside `@media (min-width: 1200px)`.

### 2. MAJOR. The sample site reads as a real client
- **Visitor sees:** a finished site for "Pindle & Wren, a good place, open daily" on the facade (beats 2, 6, 7) and on the model (beat 5). No frame a visitor reaches by scrolling shows the word "sample". The only readable label is on the back of the model, after dragging it half a turn, in small type. The page's own facts say no clients are named.
- **Reproduce:** 1440x900, `__seekT(2.53)`, `__seekT(5.46)`, `__seekT(6.35)`. Then `__spin(Math.PI)` to find the label.
- **Evidence:** `final/sample-b2-crop.png` (full resolution, no label), `final/sample-sheet.png` (front views against the back view).
- **Cause:** `src/world/sample.ts:126` paints "Sample site" at 0.2 units in the sample's footer, which sits behind the page's own heading or is too small; `sample.ts:162-165` puts the clear wording only on the back board.
- **Fix:** add a real HTML caption in beats 2 and 5 ("Sample site. Not a client."), and paint SAMPLE beside the wordmark or kicker on the front so it is legible at rest.

### 3. MAJOR. A screen reader does not hear "$1,500" or "$500"
- **Visitor hears:** "$ 8 5 2 1 , 5 2 9 6 5 3 0 7 4 1 0 6 3 0 0" for the price, "$ 2 9 6 5 0 7 4 1 0 3 0 7 4 1 0" for the care plan, and the same noise on step numbers 01 to 05. Copy and `innerText` are correct; only the accessibility tree is wrong.
- **Reproduce:** load at 1440x900, dump the accessibility tree (`Accessibility.getFullAXTree`).
- **Evidence:** `final/ax-price.txt`, `words/ax.txt`.
- **Cause:** `src/styles/main.css:308` `.roll__s::before { content: attr(data-pre) }`. Generated content is exposed to assistive technology. Built in `src/ui.ts:4-32`.
- **Fix:** in `buildRoll`, set `aria-hidden="true"` on the rolling spans and add one visually hidden span with the plain text, or use the alt form `content: attr(data-pre) / ""`.

### 4. MAJOR. After a WebGL context loss the page can turn white or lose its scene for good
- **Visitor sees, case A:** context lost and not yet restored, visitor opens the library: the whole screen goes white, the room's text is chalk on white and unreadable, and the page stays white after closing until the context returns.
- **Visitor sees, case B:** context lost and restored (anywhere), visitor opens and closes the library: the 3D scene is black for the rest of the visit, every beat. Console repeats `GL_INVALID_FRAMEBUFFER_OPERATION: glBlitFramebuffer: Framebuffer is incomplete: Attachments are not all the same size`.
- Plain loss mid-journey only blanks the canvas (text stays readable) and a plain restore recovers. Restore then quality change or window resize is fine.
- **Reproduce:** 1440x900, `__seekT(2.53)`, `canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`, click LIBRARY (case A). For B: `restoreContext()`, wait 3 s, open the library, Escape.
- **Evidence:** `ctxloss/sheet2.png` (row A and C end black, row B is white), `ctxloss/sheet.png`, `ctxloss/result2.json`, `ctxloss/sheet3.png` (the cases that are fine).
- **Cause:** nothing in `src/main.ts` or `src/world/World.ts` listens for `webglcontextlost` / `webglcontextrestored`. The render targets made in `World.ts:440-457` (multisampled `rtScene` with a shared `DepthTexture`, and `rtRoom`) are not rebuilt consistently after a restore, and the portal path in `World.ts:674-716` is the first thing to use them together.
- **Fix:** on `webglcontextlost`: stop rendering, drop `gl`, add `no-gl` so the drawn plan shows and the library uses its grid. On `webglcontextrestored`: dispose and recreate all render targets and the depth texture at the current size (or rebuild the World), then put `gl` back.

### 5. MAJOR. In short windows the text is laid over the bright sample and controls cross each other
- **Visitor sees:** at 200% zoom (720x450), 150% zoom (960x600), frames of 1000x600 and 700x500, and a phone on its side (844x390): the process steps sit on top of the sample facade and are hard to read; the model's slider runs through the "One price covers" heading and the list runs over the model; "$500 every six months" sits on the lit facade; the email and both buttons sit on the orange YOURS paint; the labels "Price", "What you get" and "Start" slide under the header logo; in the library the name, text and controls sit on the panel and the floor number.
- **Reproduce:** set the viewport, `__seekT(2.53)`, `(5.46)`, `(6.35)`, `(8.43)`; `__library(true, 2)` and pick.
- **Evidence:** `viewports/zoom200-sheet.png`, `viewports/zoom150-sheet.png`, `viewports/land-844x390-sheet.png`, `sandbox/srcdoc-frame700x500-sheet.png`, `sandbox/srcdoc-frame1000x600-sheet.png`; overlaps listed in `viewports/zoom200-720x450.json`, `viewports/land-844x390.json`.
- **Cause:** below 1200 px wide the layout assumes a tall screen: `.stage` is `top: var(--hdr); height: 36svh` (`main.css:257`), views are bottom aligned (`main.css:184`), and the portrait camera and scrim only engage when width/height is under about 1.05 (`World.ts:557`, `:667`). A wide, short window gets the phone layout with the landscape camera.
- **Fix:** add a `(max-height: 640px)` rule set for widths under 1200: text in a left column of about half the width with the scrim behind it, slider moved below the copy, smaller display sizes; and give the camera the lens shift it uses on desktop whenever the window is landscape.

### 6. MAJOR. The phone menu does not scroll, so its last links cannot be reached in a short window
- **Visitor sees:** at 720x450, 700x500 and 844x390 the menu shows Studio, Process, Price, Care and a cropped Library; "Start a project" is below the fold and the menu will not scroll. Keyboard focus moves onto those off-screen links.
- **Reproduce:** 720x450, press Menu. `scrollHeight` 581 against `clientHeight` 450, `overflow-y: visible`.
- **Evidence:** `viewports/zoom200-720x450-menu.png`, `viewports/land-844x390-sheet.png`, `sandbox/srcdoc-frame700x500-menu.png`, `keyboard/z-menu-tab5.png`, `keyboard/result.json` (zoomMenu, `inView=false`).
- **Cause:** `src/styles/main.css:135` `.menu` is fixed with no overflow rule; links are `min-height: 64px` at display size (`main.css:138`).
- **Fix:** `overflow-y: auto; overscroll-behavior: contain` on `.menu`, and scale the link size with `svh` in short windows.

### 7. MAJOR. On a slow device the hero appears, vanishes, freezes half cut, then comes back
- **Visitor sees (CPU 4x, 1440x900):** blank until about 1.0 s; header and label at 1.3 s; the complete hero at 1.75 s; at 2.3 s the header and label disappear and the headline drops to a half-clipped position and stays frozen there; complete again at 4.3 s. At 6x on 390x844 the label shows at 1.9 s, the screen is empty at 2.65 s, then everything fades in with the label 62 px lower. At 1x the script runs before first paint and there is no flash.
- **What is on screen at each mark:** 4x: 100 ms blank, 500 ms blank, 1 s blank, 2 s full hero, 4 s header gone and headline cut. 6x desktop: blank through 1 s, 2 s logo mark only, 4 s header without headline.
- **Reproduce:** `Emulation.setCPUThrottlingRate {rate: 4}`, navigate, record a screencast.
- **Evidence:** `throttle/x4-1440x900-sheet.png` (frames 1748 ms and 2398 ms), `throttle/x6-390x844-sheet.png`, `throttle/x6-1440x900-sheet.png`, `throttle/x4-1440x900.json` (events, layout shifts, long tasks 1.7 s, 1.8 s and 7.1 s; the last includes software shader work so its length is not a claim about real hardware).
- **Cause:** the CSS shows everything in its final state; `playIntro` in `src/beats.ts:105-116` then sets the hidden start state when the 980 kB module finally runs, and the long tasks that follow (`buildScroll`, `bootWorld`, `src/main.ts:273-285`) freeze the tween it has just started.
- **Fix:** set the start state in CSS from the class the inline head script already writes (`.motion .b0__h .li { transform: translateY(108%) }`, `.motion .hdr > *, .motion .b0__label { opacity: 0 }`), or skip the intro when `performance.now()` is past about 600 ms at script start; start the intro only after `buildScroll` has finished.

### 8. MINOR. Scrolling while the page loads makes it jump back
- **Visitor sees (4x):** they wheel down during loading, the hero slides up about 230 px and the studio section comes into view; at 3.7 s the hero snaps back down and the studio section disappears. State afterwards is correct (y 6000, T 2.63, matching the beat table).
- **Reproduce:** `node throttle.mjs 4 1440 900 scroll`.
- **Evidence:** `throttle/x4-1440x900-scroll-sheet.png`, `throttle/x4-1440x900-scroll.json` (layout shift 0.18 at 3730 ms, `SECTION.beat b1 … -> [0,0,0,0]`).
- **Cause:** pins are built only after fonts are ready (`src/main.ts:275-277`), so the document is 8,772 px tall first and 21,372 px after.
- **Fix:** build the pins straight away with the CSS already holding `.motion .view` at 100svh, and re-measure after fonts; or hold scroll at 0 until `buildScroll` has run.

### 9. MINOR. The open menu does not hold keyboard focus
- **Visitor sees:** at 720x450 with the menu open, Tab after "Start a project" lands on the slider and then the Copy button behind the menu (opacity 0, covered by a menu link) while the page scrolls underneath to beat 5 and beat 8.
- **Evidence:** `keyboard/result.json` (zoomMenu, last two rows), `keyboard/z-menu-tab7.png`, `keyboard/z-menu-tab8.png`.
- **Cause:** `initMenu` in `src/ui.ts:34-51` makes the menu inert when closed but never makes `main` and `.ftr` inert when open; the `focusin` handler in `src/main.ts:95-105` then scrolls.
- **Fix:** toggle `inert` on `main, .ftr` in `set(open)`, as the library already does.

### 10. MINOR. Opening the library under 900 px wide drops focus on the body
- **Visitor sees:** nothing focused after opening; a screen reader gets no announcement of the dialog.
- **Evidence:** `keyboard/result.json` (zoomLibraryFocus = BODY), `sandbox/srcdoc-390x844.json` (library.open.active = "").
- **Cause:** `src/library.ts:83` focuses `.lib__h`, which `main.css:433` sets to `display: none` at that width.
- **Fix:** hide the heading visually instead of with `display: none`, or focus the close button when the heading has no box.

### 11. MINOR. Two collisions in wide, short windows
- **Visitor sees:** at 1280x600 and 1920x700 the end of "per website" lands on the lit slot and washes out; at 1280x600 and 960x600 a picked style's name runs into "Back to the page".
- **Evidence:** `viewports/w1280x600-b4-crop.png`, `viewports/w1280x600-sheet.png`, `viewports/w1280x600.json` (lib2 overlap 25x22).
- **Cause:** `.b4__unit` is pinned to columns 8 to 13 (`main.css:247`) regardless of where the slot falls; `.lib__item.is-focus` is bottom aligned with no top limit (`main.css:390`).
- **Fix:** move the unit under the numeral in short windows; cap the name size with `svh` and reserve the bar height.

### 12. MINOR. An internal build note ships in the page head
- **Visitor sees:** nothing on screen, but view-source and any crawler read `<meta name="claude:search" content="Hudmeta landing page, built as a blind one-shot test of plain Claude Code against the Website Factory. …">`.
- **Evidence:** `words/dom.json` (metas), `index.html:7`.
- **Fix:** rewrite it as a neutral description or remove it.

### 13. MINOR. Copy feedback in the sandboxed frame
- **Visitor sees:** copying works (label "Copied", the address is on the clipboard), but the address stays selected as a solid orange block afterwards, and the label change is not announced to a screen reader.
- **Evidence:** `sandbox/srcdoc-frame700x500-sheet.png` (bottom right), `sandbox/srcdoc-390x844-sheet.png` (last tile), `sandbox/srcdoc-1440x900.json`.
- **Cause:** the fallback in `src/ui.ts:77-81` selects and never clears; the button has no live region.
- **Fix:** `getSelection().removeAllRanges()` when `execCommand` returns true; add `aria-live="polite"` to the label span.

### 14. MINOR. Text ignores the reader's default font size
- **Visitor sees:** with the browser default at 20 px the body stays 18.4 px and labels 13 px. Nothing breaks; nothing grows.
- **Evidence:** `viewports/font20-1440x900.json` (rootFont), `viewports/font20-sheet.png`.
- **Cause:** `--base: clamp(11.5px, …, 13px)` at `main.css:40` is in px.
- **Fix:** express the clamp in rem (`clamp(.72rem, .684rem + .1429vw, .8125rem)`).

### 15. MINOR. Three lines go beyond the supplied facts
- "I do the work myself", the five named steps, and "Any kind of business is welcome" are not in the fact list I was given. No typo or wrong number was found anywhere else. Evidence: `words/dom.json` (mainText). Fix: confirm each with the owner or cut it.

## Tested and fine
- Sandboxed frame (`sandbox="allow-scripts"`), by URL and by srcdoc, 1440x900 and 390x844: no console error or warning, storage and cookies throw and the page never touches them, copy succeeds through the fallback, no dialog or popup is ever requested, hash links scroll without navigating the frame (srcdoc keeps an empty hash, by design), library opens, picks, goes to the email and closes. Logs in `sandbox/*.json`.
- Network: one request, `index.html`. Fonts and icon are inline.
- No WebGL and reduced motion at 1440 and 390: every fact readable, every anchor lands on its section, no pin spacers, document 8,772 px, library falls back to the grid or to cuts. `nogl/sheet-nogl.png`, `nogl/*.json`. Late failure (probe succeeds, renderer fails) falls back to the plan and stays usable.
- 2560x1080: framing and type fine. 1920x700: fine apart from finding 11.
- Keyboard at 1440x900: sensible order, a visible 2 px outline on every stop, the page travels to the focused beat, skip link lands on the studio heading, library focus goes in and returns to the LIBRARY link. `keyboard/result.json`, `final/result.json`.
- Words: title, description, one h1, heading order, alt and aria references, both mailto links (`mailto:hudsonmyung63@gmail.com?subject=A%20website%20for%20my%20business`, with style in subject and body after a pick), copied text, $1,500, $500 every six months, timeline, Irvine, founder, nonprofit line all match.

## Could not test
- Whether the mailto link opens a mail app from inside the sandboxed frame. Headless Chromium aborts every `mailto:` navigation, sandboxed or not. Chrome blocks external-protocol navigation from a frame that has only `allow-scripts`, so this needs a check in a real browser; if it is blocked, "Write the email" does nothing there and Copy address is the only working action.
- Real screen readers, real phones, Safari and Firefox.
- The container restarted once mid-run; the URL-mode runs at 390x844 and in a 1000x600 frame were not repeated (the srcdoc runs of both sizes were).
