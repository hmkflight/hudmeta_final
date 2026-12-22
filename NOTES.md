# Notes from looking at the captures

Every entry below was found in a screenshot, then fixed, then captured again.

## Stage 1: signature beat alone (shots/s1)

Looked at: d-b0, d-b1, d-t01a/b/c.

- The plan hinging upright works as an idea on the first capture. It is the right signature.
- Weak: the see-through wireframe is a mess of back edges. A real drafting view hides hidden lines. Changed the pre-cladding state to a hidden-line drawing: faces fill with the base colour through a dithered fade, edges stay chalk.
- Weak: chalk lines were mid grey, not chalk. Raised line brightness and width.
- Bug: the weekday type showed through the plan in the hero. Tied it to the hall being built.
- Weak: the hero plan sat under the headline. Moved the camera back and used a lens shift to put the plan in the upper right.
- Bug: `.steps span` also matched the rolling-digit spans, so step numerals were 26 px, not 73 px.

## Stage 2: whole route in rough (shots/s1 sheet)

- b2 truck: far too dark. Clad blocks were albedo times light, and the tokens are dark, so everything landed under 15% grey. Replaced the lighting model: one scalar of light mapped through a ramp of the tokens (night, slate, dust, chalk). Key light moved to a grazing angle so the relief reads.
- b3 hall: the weekday words as hanging lintels overlapped each other and blew out to white. Thrown away. All type in the world is now paint on the ground (step numerals, weekdays, YOURS). One rule, and no overlap because the ground foreshortens them.
- b3: aisle widened (rows at x = -3, -1, 1 and 9, 11, 13) so the words fit between pillars.
- b5: model was edge-on, left of centre and behind a pillar. Pillars now stop at z = -40; camera re-posed with a lens shift so the model sits in the right half.
- b6 to b8: the warm palette was a full orange wash. Rebuilt: dark ember sky, glow only near the sun's azimuth, fog falls to dark, structure keeps cool shadows.
- b8: email collided with the heading. Reduced size, more space.

## Round 1: first full capture, desktop and phone (shots/r1)

Looked at both contact sheets, then full-size frames of every beat that looked wrong.

- d-t23c / p-t23c: the chromatic shift at the aperture is a rainbow smear across the whole frame. The offset was thirty times too large. Scaled to a few pixels at the corners.
- d-b5 after dragging: the lit slot sits directly behind the header's start button and washes it out. Moved the model left with the lens shift and added a quiet strip under the header in the grade.
- d-b4, rm-d-b4: the "04 Price" label is covered by the dollar sign. More space above the number.
- d-b6: the half orbit is in the dark. The sun was behind the camera's subject for the whole move. Sun moved to the west-north-west and the warm-up starts earlier, so the long side of the building is lit while you travel it.
- d-footer, p-footer: the wordmark runs off the right edge and the footer email overflows at 390. Both now sized from measured glyph widths so they span margin to margin exactly.
- p-t01, p-b1: on the phone the raise is too close to read as a page. Portrait camera pulled back 16 m.
- p-b5: the slider's caption lands on the section label. Caption hidden visually at phone widths (still read to screen readers); slider moved up.
- p-b8: email clipped at the right edge. Size now derived from the measured string width.
- b2: painted step numerals sat under the HTML step numerals and said the same thing twice. Removed the painted ones.
- Text search flagged banned words inside the gsap and lenis library code. Split libraries into their own chunks so our own built code can be searched cleanly.

## Round 2: after the first fixes (shots/r2, shots/ao)

Looked at: d-b0, d-b1, d-b2, d-b4, d-b5, d-b6, d-b8, d-t23a, d-t23c, d-t67a, d-footer, p-b1, p-b5, p-footer, all d-state frames, rm and nogl frames.

- d-b0: the hero had no light source in it. The visitor's lamp was meant to idle over the plan but the capture showed nothing. Cause, found by looking: the ray to the ground was capped at 26 m and the hero camera is 40 m away, so the lamp hung in mid-air. Fixed the cap. The lamp now makes a pool on the plan and chalk lines are brighter inside it, so moving the cursor reveals the drawing.
- d-b5, d-b6: surfaces looked like fur. The grit noise was low frequency. Replaced with fine, board-marked grit stretched along each face.
- d-b2, d-b5: blocks floated on the sheet with no contact. Added contact shading from the depth buffer in the final pass (desktop only): opposite taps predict the depth of a flat surface; a centre behind that is in a crease. First version drew a black line on the horizon because the tolerance did not grow with distance. Fixed, and faded out past 60 m.
- d-b8 with the pointer at the left: the flag pole swung across the last letters of the email. Pole moved 3 m further off and to the right.
- d-footer: wordmark fits margin to margin now. Legal row was sitting on the letters; moved above them with a hairline.
- Behaviour run (scripts/behave.mjs): 31 of 33 passed. Failures: footer links 37 px wide (now 44), and a false alarm from my own test reading opacity on the child instead of the animated parent (test fixed).
- p-b1: still dim on the phone. Left for the next round.

## Round 3: full capture with contact shading (shots/r3)

Looked at both sheets and at d-b3, d-b4, d-t56a, p-b1, p-t01b, p-t56a full size.

- d-t56a / p-t56a: one hand-off frame was nothing but floor. The camera tilted down while rising. Re-keyed so it rises looking forward along the roof; the first frame of the move now looks back down the aisle over the weekdays.
- d-b3: MON had already passed under the camera at the reading position, so only four weekdays were on screen. Moved the paint 6 m further down the aisle; all five read at rest.
- p-t01a to c: on the phone the raise had become a thin band at the top with 55% of the screen empty. Camera brought back in; the lower-screen grade now lifts between beats so the scene fills the phone during hand-offs.
- Found while debugging a capture, not in a picture: seeking straight after load landed one beat early because Lenis had measured the page before the pins were added. Lenis is now re-measured after the pins are built. This would also have broken a nav click in the first quarter second.
- Copying the price gave "$" and each digit on its own line, because the rolling columns were blocks. They are inline-blocks now; `innerText` of the price is "$1,500".

## Round 4: fixes from review round 1 (shots/f1)

Looked at d-b1, d-b5, d-b6, d-b7, d-b8, d-t67b, p-b6, p-b7.

- Dawn rebuilt. Orbit moved to the east side so the sun is behind the building; camera dropped from 24 m to 10 m so the horizon is in frame; wet ground now catches the glow; a low fill along the aisle shows between the wall panels. d-t67b is now one of the strongest frames; before it was the weakest stretch.
- d-b7: camera brought in from 190 m to 150 m and round to the south-east. The building is about a quarter of the frame and has the horizon behind it.
- The horizon glow clipped to a flat yellow-green band. Added a soft shoulder to the sky.
- Thin weight now carries the set-up half of every heading and black carries the fact.
- Section index numbers removed (they collided with step numbers on the process beat).
- "$500" and "every six months" stacked.
- d-b6: the copy still sat on the end of the building after the first re-key. Orbit radius increased from 94 to 112 m with a larger lens shift so the building ends before column 8.

## Rounds 5 to 7: the three review rounds (shots/review1, review2, review3)

The findings and what changed are in REVIEW.md. Each round was a full capture, a look at both sheets and the weak frames full size, fixes, and a new capture.

## Round 8: after the last review (shots/f3, then shots/final)

Looked at d-b6, d-b8, p-b1, p-t01c, then both final sheets.

- p-b1: my first fix for the empty lower half on the phone was a 3.4 m range pole. In the capture it stood dead centre and cut the wall in two. Thrown away. Two 1.25 m stakes instead: below eye level, so they stay in the ground half of the frame.
- d-b8: support line moved beside the buttons, off the painted letters. Two far stakes still cross the second button.
- d-b6: label clear of the end wall.
- Sandbox test, not a picture: the split build failed inside a sandboxed frame (module files blocked for an opaque origin). `dist/index.html` is now a single file; the split build lives in `dist/split/`.
- Final set: 102 captures in shots/final, taken from the shipped single file.


# Round 2 (colour, sample site, library)

## Look 1 (shots/n1): first render with the sample site and the new tokens
- The page texture works straight away: the model on the plinth and the facade read as a real site.
- Process beat: the camera was so close that the wall was a crop of "y." and a 7, with the heading on top of it. Re-keyed 35 m back so the whole wall sits above the words; the heading became one line in a low band.
- Dawn: the whole frame went yellow. The sun term was multiplying the ground and fog. Rebuilt the sky as blue overhead, pale toward the horizon, hot only near the sun, and cut the sun's weight on the ground.
- Care beat: YOURS upside down again. Arc moved, paint turned.
- Contact shading drew grey speckle around the headline blocks on the white page. It now backs off on bright surfaces.

## Look 2 (shots/n2): library first render
- The six samples read as six different designs on the first capture. Kiln's arches needed nothing.
- Neighbouring samples were too close and too bright: the name sat on top of the next panel. Spacing raised twice (7.4, 9.4, 11.5 m) and out-of-focus panels dimmed to 26%.
- The room's text appeared while the doorway was still a small frame. Tied its opacity to the doorway.
- Closing frame: the flag pole crossed the email. Moved the flag; later made it rise during the pull-back.

## Look 3 (shots/n3, n4): hand-offs and phone
- 5-to-6 hand-off: one frame was the inside face of the back wall, a flat beige field. Re-keyed the rise to start over the facade end and look down the roof.
- Care: the copy covered half the hall. Larger lens shift; building now in the left 55%.
- Phone week beat: "ONE WEEK AT / MOST." broke badly. Each half is its own line on phones.
- Phone closing beat: the heading sat on the orange paint. Portrait camera raised so YOURS is in the upper third.
- No-WebGL phone library: the close button was cut off by the heading. Bar wraps now.

## Look 4 (shots/r2a, round2): full sets
- Hero: plan lines ran under "WEBSITES,". Camera pulled back 20% and shifted; the plan now sits wholly to the right of the type.
- Studio: wall moved further right (lens shift 0.34 to 0.5) and the left grade made heavier.
- Library on a phone, picked state: the name collided with the floor number. Swatches give way when a pick is showing.


# Round 4 (six sites, portal, craft pass)

## Per site: what the captures showed, and the fix
- **Atrium.** Look 1: contour lines on the wall from sampled occlusion, and the colonnade was walled in. Occlusion is now worked out per surface and the side is open. Look 2: phone framing cut the stair; own camera offsets for tall screens. Also found here: an opaque bar over the canvas made Chromium cut 48 px off the bottom of the canvas. The bar is 98.5% opaque.
- **Tideline.** Look 1: horizon too low, light shafts banded. Look 2: the grip sat on the headline on a phone; the scale's labels crossed the text there, so only the current one shows.
- **Kiln.** Look 1: bottle necks closed up, drips were spikes. Look 2: rounded fingers with a bead; a pressed run came out in the wrong place and is now anchored to the glaze edge. The pour looked like flat blue; it has folds now.
- **Signal.** Look 1: words cropped to the point of being unreadable and flags covering the headline. Look 2: words fill the width, stack in two rows on a phone, and shadows of unseen flags cross them.
- **Orchard.** Look 1: the hero label was an arch too tall for its words. Look 2: label edges were measured before the page was laid out, so fruit fell through them.
- **Brass.** Look 1: brass read as olive and the valves fell off the left edge. Look 2: a hole in the bell from overstepping; more steps and a thicker wall.

## Look 3: other window shapes (scripts/shapes.mjs)
- 1366x700: Kiln's headline was cut by the bottom edge, Brass's valves touched the type, Signal's line sat under a flag. 844x390: most sites overlapped themselves. 768x1024: Orchard's sticker covered a word. All fixed in one block at the end of library.css.

## Defects found by the checks, not by looking
- Signal could not be scrolled by wheel or keyboard with the art on: its words were pinned outside the scroller and took the input. The first version of the check set scrollTop by script and passed. It now uses real wheel events and keys on all six.
- PageDown, End and the arrows were often ignored on the main page. Focus rests on a heading inside a pinned section. Round 3's build does the same. The keys now go through Lenis; six runs out of six.
- Changing the address from one site to another wrote #library over it. Fixed.
- The library's stills were counted as JavaScript in the single file. They are data beside the script now.

## Final run (round 4)
Build 2cc8f30e: text check clean, 62 of 62 behaviour checks, 5 of 5 hosting checks. Every sheet in shots/round4 was retaken from that build.

## Round 5: revision pass on transitions and the Library
Filmed every move frame by frame with a controlled clock, clicked every control at desktop and phone size, and reviewed each Library site as a client would.
- **Site to site:** the site being left went black in four of five moves (its held picture was resized and wiped). It is now held while the next opens inside it.
- **Doorway:** the room's controls flashed over the page for one frame, and framed headlines leaked outside the doorway. Both gone.
- **Room:** captions wait for their frame to arrive; picking a style no longer moves them.
- **Entering and leaving:** the drawn pointer goes on the click, blank holds are shorter, and leaving from further down a site clears the words before the page returns to its top.
- **Kiln:** clean pot edges, the last wall is painted red, the active tag is the only blue one. **Tideline:** a painted buoy, a shoal, taller weed. **Signal:** headline clear of the flags on phones, smaller corner flags in small windows. **Atrium:** Noon sits inside the light. **Orchard:** labels fall and are slapped back on solid, a drawn crate, fruit at the foot of phone screens. **Brass:** ends on a composed view; words fade before the valves on phones.
- **Checks:** 65 behavior, 5 hosting. Added: dragging selects no text, the held picture stays, the room never flashes.
- **Still unverified:** speed on real hardware, Safari and Firefox, real touch.
