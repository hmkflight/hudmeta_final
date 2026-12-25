# Coinbox: how a world is built

**The site.** An index of eight nonprofit website concepts, by Hudmeta. The home page is a shelf of painted tin collection boxes. A coin drops into one and you fall into that nonprofit's world: a full-screen 3D scene driven by scroll, five chapters long. You are building worlds. Someone else builds the shelf, page, text and form.

**The bar.** Awwwards-level. Someone should want to screenshot any frame. Each world is a crafted object world with one idea, not a set of primitives on a plane. Bold flat backdrop colour, rich saturated materials, real shadows, chunky confident shapes, small witty details. Art reference: enamel tin toys, hand-made stop-motion sets, good paper craft, museum dioramas.
Banned: dark-blue-with-glow, purple gradients, particles for their own sake, floating blobs, glassmorphism, grids of generic boxes, lens flare, grey emptiness, unfinished filler props, people drawn as pitiful. If a prop reads as a primitive, model it better or delete it.

## Files
You own only `src/worlds/<yours>.ts` (and `src/worlds/<yours>-*.ts` if you split). Do not edit anything else. If the shared kit has a bug or is missing something, work around it in your file and say so in your report. Copy and palettes are in `src/worlds/defs.ts`: read your world's entry, the 3D must fit the words. Types in `src/core/types.ts`, helpers in `src/core/kit.ts`.
No git commands. No npm installs. Only three.js and `three/addons`. No image, model or sound files: everything is made in code.

## The interface (`World`)
- `make(ctx)` returns the world synchronously. `ctx.low` = phone or weak machine: use fewer instances and simpler geometry. `ctx.palette`, `ctx.cause`.
- `frame(s)` sets the picture from `s` only: `p` 0..4 (0 opening, 1 story, 2 your turn, 3 proof, 4 give; fractions are the moves between), `acts` (times the visitor did the thing), `since` (seconds since the last act, for the act's own animation), `t` (seconds, for idle life; 0 when motion is off), `px, py` (pointer -1..1, use for slight parallax). **Same state in, same picture out**: scrolling backwards must work, jumping to any p must work. No accumulated state, except where a note below allows it.
- `alive(s)`: true only while something moves by itself at that p.
- `paint(p)`: recolour everything live from a new palette. `cause(i)`: swap props for cause 0/1/2 so the world really changes meaning (see your notes). Both can be called at any time.
- `touch(x, y, drag)`: chapter 2 only. x,y are NDC over the whole window: `raycaster.setFromCamera` works as normal. Return true if it counted as an act. The page also has a plain button that adds an act with no pointer, so `acts` alone must be enough to draw the result.
- `scene.background` must be exactly `palette.bg` in feel at the edges where words sit. IMPORTANT: tone mapping would shift it, so set it with `scene.background = null` + `renderer.setClearColor(bg, 1)` inside `frame` (clear colour is not tone-mapped). If you want a floor, make it melt into that colour (a shadow-catcher `ShadowMaterial` plane is ideal) so there is never a visible horizon line or colour step. Words are drawn straight on that colour, so the word side must stay calm: nothing busy and nothing of a clashing brightness behind them.

## Framing
The engine turns the part of the window that has no words into the camera's own frame, and draws the rest as bleed. So compose for a **centred square** and let things run off the edges as bleed. Do not try to dodge the text yourself. On phones the frame is the top half of the screen; at chapter 4 it is only a shallow strip at the top, so the subject at p=4 must read when small and wide. Never put the camera inside an object. Keep the whole move from p=0 to p=4 one continuous, elegant camera path with real changes of distance and angle: at least one breathtaking move, at least one close-up with crafted detail.
Chapters 0 and 4 need a strong single silhouette. Chapter 2 must leave big, easy targets. Every half-way frame (0.5, 1.5, 2.5, 3.5) must look as composed as the stops.

## Budget
Under 60 draw calls (InstancedMesh, merged geometry), under 90k triangles on desktop and 45k with `low`, nothing allocated inside `frame`. Shadow map is already on; do not add more shadow lights. Prefer `MeshStandardMaterial` with the shared env (looks like enamel, card or cloth depending on roughness). `onBeforeCompile` is fine for vertex motion. No post-processing.

## Working method
The dev server is already running on port 5190. Do not start another, do not kill it.
`scripts/slot node scripts/look.mjs <world>` draws nine moments at desktop and phone size and makes `shots/<world>/desk.jpg` and `phone.jpg`. Options: `pal=1 cause=2 acts=5 since=0.3 only=phone ps=1.8,2,2.2`. Always go through `scripts/slot` (two cores are shared by several builders). **Look at the pictures with Read**, critique them like a hard-to-please art director, fix, repeat. Expect six or more rounds. Then check all three palettes and all three causes, and `acts=0`, `1`, and many.
Never write a frame-rate claim: this machine has no graphics card.
Finish with `npx tsc --noEmit` clean for your files.

## Report (short)
What the world does, what `touch` accepts, triangles and draw calls at p=0..4, anything still weak, anything the page must know.

## Changes after the start
- Tone mapping is now `NeutralToneMapping` (truer, more saturated colours than before). Judge colours again.
- The dev server was restarted so that edits show up. If a picture ever looks stale, add a blank line to your file and draw again.
