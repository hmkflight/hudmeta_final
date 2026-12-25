# Hudmeta landing page

The landing page for Hudmeta, a website design studio in Irvine, California. A chalk drawing of a website rises into a building as you scroll, ending at dawn on an empty plot marked YOURS, where the email address waits.

Built by Claude Code from a single master prompt, then revised over five rounds.

The header's **Nonprofits** tab walks straight into the Library's seventh frame, where eight painted tin boxes each open a 3D website concept for a different kind of cause. A visitor can add their nonprofit's name, colors and cause, and the concept they choose is carried into the email. The nonprofits inside are made up, and say so.

The header's **Library** opens a chalk doorway into a room of six framed websites you can walk into: Kiln, Tideline, Signal, Atrium, Orchard and Brass. Each is a full, scrolling sample design with its own type, layout, artwork and entrance, and each can be picked and carried into the email. They are samples, not past clients, and say so. So does Pindle & Wren, the invented site that gets built on the main page.

## Use it

- **Host it:** upload everything in `dist/` to anywhere that serves static files. It is two pages: `index.html` and `nonprofits/index.html`. On Vercel, `vercel.json` has the settings.
- **Work on it:** `npm install`, then `npm run dev` to preview and `npm run build` to rebuild `dist/`.
- **Check it:** `node scripts/check.mjs` (banned words, word budget, bundle size), `node scripts/behave.mjs` (browser checks of the landing page and Library), `node scripts/frame.mjs` (hosting checks), and `scripts/nonprofits/{join,behave,faults}.mjs` (where the two pages meet, the nonprofit page, and what happens when something fails). These need Playwright with Chromium.

## Stack

Vite, TypeScript, three.js with hand-written shaders, GSAP ScrollTrigger and Lenis. Two pages share one build: three.js, GSAP and Lenis are fetched once, and nothing of the nonprofit page is fetched until a visitor reaches for it. Fonts are self-hosted: Big Shoulders Display and Archivo on the main page, and a pair of its own for each Library site. No React, no Tailwind, no outside requests at runtime.

## What is in here

| Path | Contents |
| --- | --- |
| `src/` | Page logic, the 3D world, the Library room and its six sites (`src/sites/`), styles |
| `index.html` | Page markup and copy |
| `src/nonprofits/`, `nonprofits/index.html` | The nonprofit page: the row of boxes, eight worlds, research and rules. `docs/nonprofits/CONTRACT.md` explains how it is built |
| `src/row.ts` | How that page hangs in the Library's seventh frame, and what the two pages say to each other |
| `scripts/` | Screenshot capture and checks |
| `dist/` | Built site |
| `DESIGN.md` | Concept, storyboard, colour tokens, type and spacing system |
| `LIBRARY-DIRECTION.md` | Art direction for the six Library sites |
| `NOTES.md` | Look-and-fix log from every round |
| `REVIEW.md` | Review rounds and scores |
| `docs/master-prompt.md` | The one-shot prompt the site was built from |
| `docs/test-reports/` | The five debugging reports (capture paths in them point to files not kept here) |
| `screenshots/` | Contact sheets of the main page and each Library site, desktop and phone |

## Not yet verified

Scroll smoothness and frame rate on a real laptop and phone, Safari and Firefox, and real screen readers.
