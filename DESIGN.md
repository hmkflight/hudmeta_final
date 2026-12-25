# Hudmeta landing page: design

## 1. Three concepts

### A. The Proof Sheet
- Idea: a website comes off a press as one long printed sheet, and the visitor rides the sheet through the rollers.
- World: a dark print room, paper web running between cylinders, ink trays, registration marks.
- Signature moment: the camera goes between two rollers and comes out on the printed side.
- Palette: press black, newsprint, cyan registration marks.
- Type: a slab display face with a book face.
- Swap test: fails. A printer, a magazine or a packaging firm fits it better than a web studio. Websites are not printed. Rejected.

### B. The Viewport Corridor
- Idea: every screen size is a standing frame, and the visitor flies through phone, tablet and desktop frames in a row.
- World: a black void with lit rectangles at 390, 768 and 1440 proportions.
- Signature moment: the frame widens around the visitor as they pass each breakpoint.
- Palette: black, white, one signal colour.
- Type: a neutral grotesque with tabular labels.
- Swap test: half fails. Any software company with "responsive" in its pitch could use it, and it says nothing about one week, one price, or ordinary businesses. It is a portal tunnel with a web label on it. Rejected.

### C. The Plot (chosen)
- Idea: a web**site** is a site. Hudmeta stakes out your plot, drafts the page on the ground in chalk, and raises it upright into a building in one week, for one price.
- World: a night-time building plot. Chalk lines on dark wet ground, survey stakes and strings, a page layout drawn flat like a foundation plan. The plan hinges off the ground and becomes a facade fifteen metres tall: header band, headline bars, the hero image as an open aperture. Behind the facade a hall of pillars and beams stands on the page's own column lines, with the weekdays painted down its aisle. Around it, a district of empty staked plots waiting for owners.
- Signature moment: the flat chalk drawing of a page lifts off the ground on a hinge while the camera cranes down, and the visitor ends up standing at the foot of a towering relief wall that a moment ago was a drawing. Later they pass through its hero aperture.
- Palette: cold petrol night that warms to ember dawn once the site is live. Chalk for line and type. One fluorescent survey-stake orange.
- Type: Big Shoulders Display (condensed signage capitals, the lettering of site boards and ground paint) with Archivo for reading.
- Swap test: passes. "Site", a page you walk into, one week at most, a fixed price per plot, the next empty plot being yours: none of it fits a company that does not build websites, and the one-week, one-price facts are structural (the weekdays on the hall floor, one price beat, one plot).

**Committed to C.**

## 2. Scroll storyboard (9 beats)

T is the route parameter. Beat *i* occupies T in [i, i+1). The view is pinned for the first 0.7 of each beat; the last 0.3 is the hand-off, where no text is on screen and the camera makes its move.

| # | Anchor | Camera | On screen | Words | Hand-off |
|---|---|---|---|---|---|
| 0 | `#top` | Slow push in from a high three-quarter view | Chalk plan of a page draws itself on dark ground inside a staked plot | "Websites you can walk into." + "Website design studio" | Camera starts to fall as the plan's far edge lifts |
| 1 | `#studio` | Crane down to head height while tilting up | The plan hinges upright into a facade of outlined blocks | "Hudmeta designs and builds your whole website." + founder line | Camera slides left along the wall's foot |
| 2 | `#process` | Lateral truck along the facade at a raking angle | A cladding front travels with the camera: solid relief behind it, outline ahead; the column ruler passes underfoot; the hall grows behind; at step 05 the aperture lights | "Five steps from your email to live." + five two-to-five word steps, one at a time | Camera swings out, squares up to the aperture and accelerates |
| 3 | `#week` | Pass through the aperture, then glide down the aisle | Hall of pillars and beams on the column lines, MON to FRI painted on the floor in depth, warm lamp | "A few business days. One week at most." | The paint ends, the back wall fills the frame |
| 4 | `#price` | Dolly zoom: camera backs away while the lens narrows | Back wall with a lit slot; pillars compress around the number | "$1,500" + "per website" | Camera sinks toward the plinth |
| 5 | `#included` | Locked off. The visitor moves the object instead | A model of the page on a plinth, in layers; drag to spin, slider to take apart | "One price covers the whole build." + four inclusions in sequence | Camera rises through the roof grid, looking back along the week |
| 6 | `#care` | Low arc round the far side of the building, from the east to the south, with the sun behind it | The finished site at dawn, lit from within; wet ground catching the glow; the YOURS plot in the foreground; sky turns from petrol to ember | "Then I keep it running." + "$500 every six months" + one line | The arc unwinds into a climb |
| 7 | `#plot` | Pull back and up to reveal scale | The building is one lit plot in a district of empty chalk plots. One neighbouring plot carries a flag and the ground paint YOURS | "So far, built for nonprofit organisations." + one line | Camera drops toward the flagged plot |
| 8 | `#start` | Descent and touch-down | Standing on the empty plot at dawn, flag in the foreground, the lit site behind | "Start with one email." + address + copy + mailto | Footer rises as a normal document end |

Reveal of scale: beat 7. Pass-through: beat 3. No two beats share a move. (Beat 6 was first built as a strict half orbit on the west side. The reviews showed it front-lit and flat, so it became a backlit arc of about 130 degrees.)

## 3. Colour tokens

| Token | Hex | Job |
|---|---|---|
| `--night` | `#0A1216` | Cold base. Sky zenith, page background at the start. Tinted toward petrol. |
| `--slate` | `#1D2B31` | Structure. Clad faces, ground sheen, hairlines. |
| `--ember` | `#1C110B` | Warm base. Replaces night from beat 6 onward. |
| `--dust` | `#8C9896` | Secondary text and quiet linework. |
| `--chalk` | `#ECE7DB` | Lines, type, light on surfaces. |
| `--stake` | `#FF4B14` | The one accent: the flag on your plot, the page's own button, the start action. |

The lamp inside the site is chalk warmed with stake in the shader, so it is derived, not a seventh colour. All six tokens are declared once in CSS and read into shader uniforms at boot. The temperature change happens across the hand-off from beat 5 to beat 6 (`uWarm` 0 to 1).

## 4. Type system

- Display: **Big Shoulders Display** variable, weights 200 and 900 only. Uppercase, tracking -0.01em to -0.02em, leading 0.86. In every heading the thin weight carries the set-up and the black weight carries the fact.
- Text: **Archivo** variable (weight and width axes). Body at width 100, labels at width 112 and tracking +0.14em.
- No monospace.
- Ratio: **√2** (1.4142), the proportion of a drafting sheet. Base step is a fluid 11.5 to 13 px.

| Step | Multiplier | 390 | 1440 | Use |
|---|---|---|---|---|
| -0 `label` | 1 | 11.5 | 13 | labels, footer small print |
| 1 `body` | √2 | 16.3 | 18.4 | supporting lines |
| 2 `lead` | 2 | 23 | 26 | steps, nav in phone menu |
| 3 | 2.83 | 32.5 | 36.8 | inclusions |
| 4 | 4 | 46 | 52 | h2 on phone |
| 5 | 5.66 | 65 | 73.5 | h2 desktop low end |
| display | 4 → 8 | 52 | 104 | h2 (travels two steps across the viewport range) |
| hero | 5.66 → 16 | 74 | 208 | h1 |
| price | 11.3 → 32 | 130 | 416 | "$1,500", footer wordmark |

Largest to smallest: 11.3x on a phone, 32x on a desktop.

Type as image: (1) the weekdays painted down the hall floor, (2) the price at 416 px, (3) YOURS painted across a plot and read from the air, (4) the footer wordmark cropped by the page edge.

## 5. Spacing and grid

Spacing tokens (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. Every gap is one of these.

| Width | Columns | Gutter | Margin |
|---|---|---|---|
| 390 | 4 | 12 | 24 |
| 768 | 8 | 16 | 32 |
| 1440 | 12 | 24 | 48 |

Each beat's view is that grid at full viewport height with six rows. Text blocks are placed by column line, different for each beat: bottom left (0), right third (1), bottom band (2), top left (3), full width centre (4), left five columns (5), lower right (6), top left (7), top left above the horizon (8). On a phone every beat keeps its text in the lower 45% and the camera frames the subject above it.

## 6. Motion language

- Scroll is the clock. Scene state and text state are both pure functions of scroll position, scrubbed both ways. Lenis smooths the wheel; the scene adds its own damping (time constant about 0.16 s).
- Camera eases: `power2.inOut` between beats, linear drift inside reading zones, linear through multi-key moves (arc, pass-through).
- Text arrives with the move it belongs to, and repeats that move in small: push in (0) scales from 1.06; crane (1) hinges lines up from their baseline; truck (2) slides in along x; pass-through (3) comes from depth; dolly zoom (4) rolls numerals; locked-off (5) steps in sequence; arc (6) swings on y; pull back (7) settles from large; descent (8) lands from above.
- Arrive: `power3.out`. Leave: `power2.in`. Micro-interactions: 240 ms `cubic-bezier(.2,.7,.1,1)`.
- Pointer: the camera leans away from the cursor on a spring (visible lag and a small overshoot), and a chalk-white inspection lamp follows the cursor across the facade and ground. Touch drag does the same.
- Never moves: header, grid, labels' positions, the horizon line during reading zones.
- Only transform and opacity are animated in the DOM.

One rule for type in the world: it is always paint on the ground, in the display face, read in perspective. Nothing floats.

## 7. World inventory (everything is traceable)

| Thing | Why it is there |
|---|---|
| Chalk plan on the ground | A page layout before it is built |
| Stakes and strings | The plot is fixed, like the price |
| Hinged facade of blocks | The page, raised |
| One orange block high on the facade | The page's own button |
| Aperture | The hero image of the page, and the way in |
| Pillars on column lines | The 12-column grid as structure |
| MON to FRI floor paint | A few business days, one week at most |
| Roof beams and side panels | The grid closed into a building: a beam on every column line, panels of unequal height like blocks in a column |
| Lit slot and lamp | The site is live |
| Model on a plinth | What the price covers, in layers you can handle |
| Empty plots | Businesses not built yet. No invented clients |
| Flag and YOURS | The one action |

---

# Round 2: colour, a real sample site, and the library

Written before any of it was built. The concept, the nine beats, the type system, the grid, the spacing scale and the word budget do not change.

## A. Colour arrives with the build

**Rule.** The world starts as a drawing: chalk and one drafting colour on dark ground. Colour belongs to the finished website. As the page is clad, colour sweeps across it, and from then on the site is the brightest thing in the world and throws its colours onto the ground, the hall and the dawn.

**Tokens: four neutrals, three accents, each accent with one job.**

| Token | Hex | Job |
|---|---|---|
| `--night` | `#0A1216` | Base. Sky zenith at night, page background. |
| `--slate` | `#1D2B31` | Structure and hairlines. |
| `--dust` | `#8C9896` | Secondary text, quiet linework. |
| `--chalk` | `#ECE7DB` | Type, drawn lines, the paper of the sample site, the footer. |
| `--line` | `#2A7FFF` | **Draft.** Chalk-line blue: construction lines, rulers, the unbuilt outline, the blueprint on the back of the model. Anything measured but not yet built. |
| `--lamp` | `#FFC53D` | **Live.** The light a finished site gives off: the slot in the back wall, the lamp in the hall, FRI on the floor, the sun. |
| `--stake` | `#FF4B14` | **Yours.** The flag, the YOURS paint, the start action, the picked style. |

`--ember` is gone as a token. The dawn is no longer a warm wash over everything: it is a sky. Zenith stays night, the upper sky turns toward `--line`, the horizon burns through `--stake` to `--lamp`, and the building and the ground keep their own colours and take light from it. The footer flips to chalk with night type, so the page ends light after starting dark (the value change the brief asks for).

All seven tokens are read from CSS into shader uniforms at boot, as before. The sample site is painted only from these seven.

**One grab per beat.**

| Beat | What a person would screenshot |
|---|---|
| 0 hero | The chalk plan in a pool of lamplight with blue construction lines running off to the horizon |
| 1 studio | The drawing standing upright, blue outline against the night, its foot lit |
| 2 process | The colour front: half the wall is finished and bright, half is still drawing |
| 3 week | The hall lit yellow from within, weekdays on the floor, FRI painted in lamp yellow |
| 4 price | The number against the lit slot, the wall catching yellow |
| 5 included | The sample site on the plinth, in full colour, taken apart into finished layers |
| 6 care | The finished facade glowing under a blue-to-gold dawn, its colours on the wet ground, a long shadow |
| 7 plot | One coloured building in a district of blue-chalk plots, YOURS painted orange beside it |
| 8 start | The orange flag standing whole in frame, YOURS in orange across the foreground |

**Fixes folded into this pass.** A real cast shadow from the building (analytic box shadow in the ground shader, soft edge). Floor paint drawn at twice the resolution with full anisotropy. Thin weight never used under 28 px; "Not included" set in the regular weight. Hero and studio: the scene moves out from under the type (lens shift) and the grade under the type gets heavier, so lines and letters stop fighting. Three lockups change: beat 3 leads with a sentence in the text face then one giant line; beat 6 leads with the numeral; beat 7 is set bottom right, right aligned, line first. YOURS turned and the care arc moved south so the word reads upright. Closing frame recomposed: flag whole, YOURS across the lower half, no stakes behind the buttons. Phone hand-offs get the colour spill and a lighter grade.

## B. The thing being built is a real page

**Sample brand: Pindle & Wren.** Invented for this page; it stands for any small business ("a good place, open daily"). Two searches found no company of that name. It is labelled as a sample on its own footer and on the back of the model.

**The design.** One page at 24 by 15 units on the same 12 columns as the chalk plan:
- **Navigation:** wordmark, four links, one orange button.
- **Hero art:** a picture made in GLSL, a sun rising through concentric bands over a striped field, in lamp, stake, line and chalk. It moves slowly. No photographs.
- **Headline:** three lines in Archivo at its widest and heaviest (the page's own headings are condensed, so the sample has its own voice inside the same two families), a short paragraph, a button.
- **Content rows:** an image tile, a text column, a tall colour tile with one numeral, three list rows. Asymmetric, not three cards.
- **Footer:** night band, wordmark, three links, "Sample site".

**How it is made.** The page is painted once with canvas 2D into one texture (4096 by 2560 on desktop, 2048 by 1280 on phones, mipmapped, maximum anisotropy) and the existing relief blocks sample it by their position on the facade, so every block's front face is its piece of the page and its sides take the edge colour. The chalk plan on the ground is the same blocks lying flat in their outline state, so the drawing is this exact layout by construction. Cladding is the texture arriving.

**Layers on the plinth.** Back to front: blueprint board, 12-column grid, footer, content rows, hero art, headline, navigation. Each design layer carries its own slab of the page so it is a finished strip when pulled out. The board's front is the blue-line drawing of the layout; its back carries the wordmark and "Sample. Built by Hudmeta." so no side is blank.

**On the building.** The hero art fills the aperture as the colour front passes, opens like an iris when step 05 lands so the visitor can pass through it, and closes again at dawn so the finished facade is whole. The wet ground reflects the real page, and the ground in front takes a blurred wash of its colours.

## C. The library

**Idea inside the concept.** Builders stand mock-up panels on site so a client can choose a finish before the real wall goes up. The library is that mock-up room: six standing sample panels in a dark shed, each one a window into a different way a site could look and move.

**Getting there.** LIBRARY in the header and phone menu. It does not scroll. A doorway draws itself in chalk at the centre of whatever the visitor is looking at, the world camera pushes toward it, the doorway grows past the edges of the screen, and the room camera carries on through it down the row to the first panel. Closing runs it backwards. `#library` in the address opens it directly.

**The six directions.** Each has its own palette, type treatment, composition and motion signature. Type stays inside the page's two families and uses their axes (weight 100 to 900, width 62 to 125), so a pairing here is a treatment, not a new font.

| # | Name | One line | Palette | Type treatment | Composition | Motion signature |
|---|---|---|---|---|---|---|
| 1 | Kiln | Warm, slow, made by hand. | clay, cream, char, ochre | Big Shoulders 200, wide tracking | Arches receding in depth to a glowing disc | Slow breathing, heat shimmer |
| 2 | Tideline | Calm, wide and unhurried. | deep sea, teal, foam, coral | Archivo at full width, weight 300, lowercase | Wave bands stacked to a low sun | Lateral drift at different speeds |
| 3 | Signal | Loud, fast, high contrast. | yellow, black, white, red | Big Shoulders 900, tight, cropped | Diagonal stripes, a disc, a bar | Stepped time: hard snaps, no easing |
| 4 | Atrium | Quiet, bright, full of air. | stone, white, sage, ink | Archivo condensed 500, wide tracking | A colonnade in raking light | One long shadow sweep |
| 5 | Orchard | Friendly, colourful, bouncy. | leaf, tomato, butter, sky, cream | Archivo at full width, weight 900, lowercase | A grid of cut shapes | Quarter turns with overshoot, staggered |
| 6 | Brass | Dark, exact, a little gold. | black, brass, ivory, bottle green | Big Shoulders 300, very wide tracking | Fine rings and ticks, an instrument dial | Constant slow counter-rotation |

Each panel is one fragment shader with layered depth: the shader works out where the view ray through the panel lands on several planes behind it, so the picture has real parallax when the camera or the pointer moves. Only the panel in focus gets live time; the others hold a still frame. No textures.

**Room interface.** Real HTML beside the panel: position ("3 of 6"), the name set in that direction's type treatment, the line, four swatches, Pick this style, previous and next, Back to the page. Arrow keys move along the row, Escape leaves. It is a modal dialog: focus moves in, is held, and returns to the LIBRARY link.

**Picking.** One style can be picked. The pick is shown in the room, a line "Style: Name" appears beside the copyable address in the last beat, and the mailto subject and body carry it. The room then offers "Go to the email", which closes the room and travels to the last beat. The email stays the only action.

**Other versions.** Phone: same room, panel in the upper half, sheet below, swipe to move. Reduced motion: no doorway travel and no camera glide, cuts only, each panel a held frame. No WebGL: a plain grid of the six, each with a thumbnail built from its palette in CSS, the same names, lines and Pick buttons.

**Cost.** One extra scene, drawn alone when the room is open; both scenes are drawn only during the doorway move. Six small shader programs. No new libraries and no new fonts.

**Test hook.** `window.__library(open, index)`, and `scripts/shots.mjs` captures the doorway move, the room, all six panels, the picked state, and the phone, reduced-motion and no-WebGL versions.


## Round 2: what changed from this plan while building

- **Care arc.** Planned on the east side. Built on the west and south-west, because from there the camera sees the finished facade, the dawn behind the hall and YOURS in one frame. YOURS no longer reads upside down in any shot.
- **Sun.** Moved to the north-north-east so the closing frame has the sun, the horizon, the flag and the paint together, and the building's shadow falls toward the camera side at dawn.
- **Flag.** It is now 9.5 m tall and rises during the pull-back, so it is not in the care frame and is whole in the closing frame.
- **Layers.** The plan said each layer "carries its own slab of the page". Built that way: seven layers, with the twelve columns as a blue outline layer and the board carrying the blueprint (front) and a print (back).
- **Hero art.** On the building it opens like an iris when step 05 lands and closes again as the camera leaves the hall.
- **Library text.** Its opacity is tied to the doorway's progress instead of a timer, so the words never appear before the room does.
- **Lockups.** Changed in four beats, not three: process (one line, low band), week (sentence then one giant line), care (numeral first), plot (line first, bottom left, label as a caption).

---

# Round 4: six sites you can walk into, and a craft pass

This replaces section C of round 2 (the six posters) and any line above that it contradicts. The art direction is LIBRARY-DIRECTION.md; this is what was decided while building it.

## The portal
- Every frame in the room has the window's own proportions, so the one in focus can fill the view exactly. `push` 0 to 1 walks the camera in while the lens opens from 36 to 58 degrees.
- Each site's picture is drawn through a window camera (`siteRay` in src/sites/glsl.ts): the eye stands behind and to one side of the glass in the room and arrives at its own place at the end of the walk, so perspective carries on without a jump.
- The type in the frame is the site's real HTML, laid over the picture with a CSS matrix from the room camera. It is never a texture, so it stays sharp at any distance.
- `arr` runs -1 to 0 as the frame passes (the picture empties) and 0 to 1 as the site arrives in its own way. Going next holds the current picture and opens the next site in its own frame inside it.
- Rendering (src/world/stage.ts): one site per frame, into a texture with a pixel budget per tier divided by the site's own cost, then an edge-smoothed bicubic upscale. The time-based controller (src/pace.ts) is shared with the main page but judged separately. Shaders compile when a frame takes focus. Leaving the library frees the textures and keeps the compiled programs.

## The six
| Site | Skeleton | Picture | Touch |
|---|---|---|---|
| Kiln | Shelves scrolled sideways; words and tags hang under one line | Raymarched glazed pots | Press a pot and glaze runs |
| Tideline | One tall section; the waterline decides ink or pale | Swell above, light shafts, weed and sand below | Pull the waterline |
| Signal | Hard cuts between full-screen blocks; four corner flags | Real cloth geometry with a shadow map | Pull a flag |
| Atrium | Two columns of twelve, text where the sun falls; a plan as the menu | Raymarched white room, sun worked out analytically | Move the sun |
| Orchard | Overlapping printed labels at angles; stickers along the bottom | Shaded fruit over CPU circle physics | Throw the fruit |
| Brass | One tube down the page; text in the crook of each bend, titles set along it | Raymarched horn, velvet curtain | Press a valve and light runs the tube |

Signal was meant to snap. Snapping trapped the wheel, so the page under it scrolls freely and only the picture and words cut.

## Main page
- Length 24.95 screens at 1440x900 (was 23.7): the price holds for more than half of its scroll, and "what you get" gained 0.65 of a screen.
- Hand-offs: the colour front is a line of light that switches the page on; the weekdays light as they are walked over; the district draws itself outward and YOURS is painted left to right.
- Edges carry a shaded chamfer; raised parts throw painted shadows on their slab; pillars, walls and plinth darken the ground where they stand.
- The blue twelve-column layer is gone. The blueprint is the back board, which is what shows when the layers come apart: six layers.
- The lit slot is now a level line across the back wall, above the price and clear of the header button.
- Sample hero art: a shopfront with a striped awning in low sun.
- Labels with a square stay on hero, process, price and care only. Smallest text is 13 px.
- Sample label: the chip in the sample's header leads. The fixed line shows only while the sample is large and that chip is under about 82 px wide.
- Scrolling keys go through the same smoothing as the wheel.

# Round 7: the nonprofit row joins the Library

- **Why the seventh frame.** The Library is already the place where a visitor walks into other websites. The row is one more, so it needs no new idea on the landing page: one word in the header, one button beside "So far, built for nonprofit organizations.", one frame.
- **Why a page of its own.** It has its own type, colours, lighting and scroll. It hangs in the frame as an iframe laid over the picture with the room camera's matrix, so neither design touches the other, and closing the Library gives everything it used back.
- **What the two pages say to each other** is in `src/row.ts` and `src/nonprofits/host.ts`. The outer page owns the address, the way in and the way out.
- **One movement.** From the tab, the doorway and the walk overlap. If the row is slow, the visitor walks into its picture, and a bar with a way back and a plain link appears.
- **Leaving.** The row clears to the frame's mint, so the picture in the frame never shows through another scene.
- **Back.** Going in adds history entries, each carrying its depth. Leaving by a button goes back over them, so Back never leads into a place the visitor just left.
- **The pick.** The concept, the name and anything the visitor changed go into a short letter in the email link. Orange still means yours.

