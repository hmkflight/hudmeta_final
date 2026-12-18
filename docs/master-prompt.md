You are building one website, alone, in this empty folder, in a single run. Do not ask me questions. Make every decision yourself and keep going until the site is finished, checked in a real browser, and reviewed.

ISOLATION
- Work only inside this folder. Do not read ~/Developer, ~/clients or any other project on this machine.
- Do not use installed design skills, plugins, templates, starter kits, component libraries, recipes or any earlier work of mine, even if they are available to you. This run measures what you can do from a blank page.
- No paid services, no API keys, no stock photo or video sites, no AI image generators. Every visual is made by you in code: shaders, geometry, canvas, SVG and type.

THE JOB
Hudmeta is a website design studio. This is its own landing page, so the page is the sales pitch. A business owner lands here to judge what Hudmeta can build, and this page is the only proof on offer. If it looks like a template, or like something an AI produced on its defaults, the studio has no pitch. A visitor should reach the end thinking "I want one of these", knowing the price and how to start.

The bar is work that wins Site of the Day on Awwwards and FWA, from studios like Active Theory, Lusion, Resn, Immersive Garden, Locomotive and Obys. Reach that level of finish. Do not imitate any one of their sites.

FACTS
These are the only facts you may state. Invent no clients, testimonials, team members, awards, logos or statistics.
- Studio: Hudmeta. Founder: Hudson Myung. Irvine, California.
- Audience: owners of any kind of business deciding who should build their website.
- Price: $1,500 per website. Covers every page, the revisions needed to reach the final product, and help with hosting. The domain is not included.
- Care plan: $500 every six months for repairs, maintenance, and any updates or changes the client wants.
- Timeline: a few business days, one week at most.
- Experience so far: nonprofit organisations. Name none.
- The one action: email hudsonmyung63@gmail.com to start a project. No backend, no form that posts anywhere.

CLIENT TASTE (taste, not a concept)
- Leans dark and technical.
- Very few words. One idea per view. Information is presented in sequence, never dumped.
- Hates basic type: wants big size contrast and deliberate spacing.
- It must still be a real website with a header, navigation, sections and a footer. A slideshow of effects fails.

PRIORITIES, IN ORDER
1. Immersive, three-dimensional scrolling. Scrolling moves the visitor through a space. It does not slide a document past a background.
2. Visual richness and art direction: many made visual elements, all belonging to one world.
3. Cohesion: type, colour, spacing, motion and 3D read as one designed system. Earlier attempts failed hardest here.
4. A working landing page: clear, fast, good on a phone.
Items 2 to 4 are not optional. Item 1 breaks ties.

1. CONCEPT BEFORE CODE
Write DESIGN.md first.
- Three different concepts. For each: the idea in one sentence, its world, its signature moment, its palette and its type. Each must be a physical or spatial idea that comes from what Hudmeta does (it makes websites, quickly, for a fixed price, for ordinary businesses). A generic "tech" backdrop is not a concept.
- Test each one: if another company's name were swapped in, would the concept still fit? If yes, it is generic. Replace it.
- Pick one and commit. Then specify the scroll journey as a storyboard of 6 to 9 beats (what the camera does, what is on screen, the few words shown, how the beat hands off to the next), the colour tokens, the type system, the spacing scale and the motion language (easings, durations, what moves and what never moves).

2. THE SCROLL WORLD
- One persistent WebGL scene behind and around the page for the whole journey, driven by scroll. A camera travels a designed path (a spline with look-at targets, eased per beat) through real depth: foreground occluders, a midground subject, a far field and atmospheric falloff. Parallax comes from true 3D, not from layered divs.
- Every beat has its own set piece and its own camera behaviour: push in, orbit, crane, pass through, pull back to reveal scale. No two beats use the same move. Include at least one transition where the visitor passes through something and one reveal of scale.
- Scrubbed, not triggered. Scroll position maps to scene state forwards and backwards, with smoothing. Use Lenis for smooth scroll and GSAP ScrollTrigger for timelines and pinning. Never hijack: a flick of the wheel must not skip or trap the visitor, and the native scrollbar, keyboard and anchor links must all work.
- Content lives in the world. Each heading and fact arrives with the camera move that belongs to it, rests in a calm reading zone while it is readable, and leaves with the next move. Text is real HTML over the canvas and stays legible on the busiest frame behind it.
- The pointer matters. The scene responds to the cursor with weight and lag, and to touch drag on phones, so it feels physical.
- An opening under two seconds that makes the first frame feel staged. A closing beat where the email action is the destination of the journey.
- Write your own GLSL. Custom ShaderMaterial on the hero surfaces with lighting you designed: fresnel, gradients by depth or normal, noise-driven displacement, whatever the concept needs. Post-processing only where it serves the look: fine grain, depth fade, restrained bloom on true light sources, a small chromatic shift at speed.

3. VISUAL DENSITY
Beyond the 3D world, fill the page with small made things in the same visual language:
- a drawn mark for Hudmeta, and a custom pointer state on desktop;
- line work that draws itself, numerals that roll into place, a diagram of how a project goes;
- at least one object the visitor can play with directly (drag, spin, throw or scrub), connected to the idea of a website being built;
- the craft of website-making shown somewhere in the world, built by you. Never a fake screenshot or a fake dashboard;
- hover, focus and press states on every interactive element, and a footer that is designed, not left over.
Rich does not mean busy. Every element must be traceable to the concept. If you cannot say why it is there, remove it.

4. TYPE
- Two families at most, chosen for this concept, self-hosted through Fontsource from npm. A display face with real character and a text face that reads well small. Banned as display faces: Inter, Roboto, Geist, Arial, Helvetica, system-ui, Space Grotesk, Poppins, Montserrat. Monospace only if it has a real job.
- A modular scale from one ratio you choose and state. Fluid with clamp(). Extreme contrast: the largest type on the page is at least ten times the smallest. At least two moments where type itself is the image: huge, cropped, set into the 3D depth or masked by the scene.
- Set it properly: tight tracking and leading at display sizes, looser on labels, body at 60 to 70 characters, text-wrap: balance on headings, no widows, tabular figures for prices, real quotation marks and apostrophes, optical alignment on the left edge of large headlines.

5. SPACE AND LAYOUT
- One spacing scale as tokens. Every gap comes from it.
- A real grid. State columns, gutters and margins at 390, 768 and 1440. Every text block sits on it.
- Compose each beat: decide where the eye lands first, second and third. Use asymmetry, scale and empty space on purpose. Not every block centred, not every block left-aligned.
- Be generous. When unsure, choose more space, bigger type and fewer elements per view.

6. COLOUR
- Five or six named tokens. Darks tinted toward a hue, never #000 and never plain grey. One accent, used rarely enough that it means something.
- The scene, the interface and the type all draw from the same tokens. Pass them into the shaders as uniforms.
- The palette changes temperature or value at least once across the journey, so the end does not look like the start.

7. WORDS
- Budget: the hero has at most 8 words. Each later view carries one idea in at most 14 words, plus one supporting line of at most 20 if needed. The whole page stays under about 250 words, not counting navigation and footer.
- Every fact above appears, each in its own moment. The price is shown large and plainly.
- Plain, specific and confident. Write like a person who builds things.

8. IT IS STILL A WEBSITE
- Fixed header: the mark, three or four anchor links, and a "Start a project" action. A phone menu. A footer with the email, the city and the year.
- Sections reachable from the navigation: what Hudmeta does, how a project goes, what you get and the price, the care plan, and start. Each anchor lands on the right beat of the journey.
- The email appears as selectable text with a copy button, as well as a mailto link. The copy button must fail quietly if the browser refuses.
- The phone version is first class, not a fallback: the same world, tuned (fewer draw calls, lower pixel ratio, simpler post-processing), touch friendly, no horizontal scroll, tap targets at least 44px. Check every beat at 390 wide.
- prefers-reduced-motion: no smooth scroll and no scrubbing. The scene holds a designed still frame per section and all content is readable. No WebGL: a designed static version, never a blank page.
- Semantic HTML, one h1, headings in order, visible focus styles, a decorative canvas marked aria-hidden.

9. BANNED: ANYTHING THAT READS AS AI-MADE
Visual
- purple, indigo or violet gradients; blue-to-purple or pink-to-purple; gradient-filled text; aurora blobs; blurred orbs
- glass panels, neon glow, glowing text, a 1px border with a large soft shadow, rounded soft-shadow cards as the default container
- three equal feature cards with icons; bento grids; a pill badge above the headline; the hero formula of badge, vague headline, subline and two buttons
- icon-library line icons; emoji as icons
- fake dashboards, fake charts, fake terminal or code text, fake coordinates, "system online" readouts, monospace used only to look technical
- stock three.js: a torus knot, a wireframe icosahedron, a floating low-poly blob, a starfield or drifting particles as background, a grid floor running to the horizon, default MeshStandardMaterial under default lights, bloom over everything
- the same fade-up on every element; a bouncing mouse icon telling people to scroll; a marquee of words filling a gap
- the stock size ladder 12/14/16/18/24/30/36/48/60/72; Tailwind's default colours
- a page that would fit any company once the name was changed
Copy
- elevate, seamless, unlock, unleash, empower, leverage, utilize, robust, holistic, cutting-edge, transformative, delve, harness, streamline, next-level, game-changer, bespoke, crafted, journey, reimagine, "digital experiences", "bring your vision to life"
- "It's not X, it's Y"; "not only, but also"; reflexive lists of three; em dashes; questions as headings; promises with no specifics
Before you finish, search the source and the built page for every item that text search can detect, and fix each hit.

10. ENGINEERING
- Vite, TypeScript, three.js, GSAP (ScrollTrigger and SplitText are free) and Lenis. No React, no Tailwind, no UI kit. A static build in dist/ with base "./" so it runs from any path, and zero network requests at runtime.
- One canvas and one render loop. Cap pixel ratio at 2 on desktop and 1.5 on phones. Pause when the tab is hidden. Adaptive quality: measure frame time and step effects down before frames drop. Target a steady 60 fps on an M-series MacBook and at least 30 on a mid-range phone. Dispose what you create. Animate transform and opacity only.
- Text and layout paint before the scene finishes compiling. Keep JavaScript under about 350 KB gzipped.
- No console errors or warnings.
- git init and commit locally as you go. No push, no deploy.

11. HOW TO WORK
You cannot judge a visual site by reading its code. Look at it.
- Set up Playwright with Chromium and write scripts/shots.mjs. It builds, serves dist/, and captures every beat at 1440x900 and 390x844, three in-between frames for every transition, the phone menu open, hover and focus states, the reduced-motion version, and one contact sheet of the whole journey. Add a test hook, window.__seek(progress), so captures are repeatable.
- Order of work: DESIGN.md, then the signature beat alone until it would stop someone mid-scroll, then the whole journey in rough, then type and layout, then detail and polish. Do not polish a journey that is not working.
- After each stage, open your own screenshots as images and study them. Write what is weak in NOTES.md, fix it, and capture again. At least four full look-and-fix rounds. Expect to throw work away: if the signature beat is not strong after two attempts, change the concept instead of decorating it.
- Find these in the screenshots, never by reasoning from the code: text over bright parts of the scene, clipped or overflowing text at 390, uneven gaps, elements off the grid, moments with nothing interesting on screen, and moments with too much.

12. FINAL REVIEW BY PEOPLE WHO DID NOT BUILD IT
When you believe the site is finished, launch two subagents with fresh context. Give each only the screenshots, the contact sheet, the visible text of the page and the FACTS block. Not DESIGN.md, not your notes, not the code. If you cannot launch subagents, write both reviews yourself in a separate pass, working only from the screenshots.
- Reviewer A is a business owner who has just been sent this page as a sample of what a web designer can build, and is deciding whether to pay $1,500. Report the reaction in the first five seconds, what impressed, where they got lost or bored, whether they know the price, the timeline and the next step, whether it looks like every other site, and whether they would send the email. Score 1 to 10.
- Reviewer B is a senior art director at a technology company who reviews agency work and is hard to please. Harsh and specific on concept, composition, typography, spacing, colour, 3D and lighting quality, motion, cohesion between the scene and the layout, and every trace of AI defaults. Each criticism names the beat, the element and what to do instead. Score each area 1 to 10.
Fix everything they rate as a real problem. Run both reviewers again, fresh, on new captures. Stop when no area is below 8, or after three rounds. Do not soften their findings, summarise them away or argue with them.

13. HAND OVER
- Serve the production build locally and give me one URL.
- REVIEW.md: both reviewers' final reports in full, their scores for each round, what you changed in response, and what is still weak. Be blunt about what is still weak.
- Final report: the concept in two sentences, the stack and bundle size, the measured frame rate and how you measured it, what you could not verify, and the three things you would do with another day.
