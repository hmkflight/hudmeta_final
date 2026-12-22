# Hudmeta landing page

The landing page for Hudmeta, a website design studio in Irvine, California. A chalk drawing of a website rises into a building as you scroll, ending at dawn on an empty plot marked YOURS, where the email address waits.

Built by Claude Code from a single master prompt, then revised over five rounds.

The header's **Library** opens a chalk doorway into a room of six framed websites you can walk into: Kiln, Tideline, Signal, Atrium, Orchard and Brass. Each is a full, scrolling sample design with its own type, layout, artwork and entrance, and each can be picked and carried into the email. They are samples, not past clients, and say so. So does Pindle & Wren, the invented site that gets built on the main page.

## Use it

- **Host it:** `dist/index.html` is the whole site in one file. Upload it anywhere that serves static files.
- **Normal hosting with code splitting:** use `dist/split/` instead.
- **Work on it:** `npm install`, then `npm run dev` to preview and `npm run build` to rebuild `dist/`.
- **Check it:** `node scripts/check.mjs` (banned words, word budget, bundle size), `node scripts/behave.mjs` (65 browser checks), `node scripts/frame.mjs` (hosting checks). These need Playwright with Chromium.

## Stack

Vite, TypeScript, three.js with hand-written shaders, GSAP ScrollTrigger and Lenis. Fonts are self-hosted: Big Shoulders Display and Archivo on the main page, and a pair of its own for each Library site. No React, no Tailwind, no outside requests at runtime.

## What is in here

| Path | Contents |
| --- | --- |
| `src/` | Page logic, the 3D world, the Library room and its six sites (`src/sites/`), styles |
| `index.html` | Page markup and copy |
| `scripts/` | Screenshot capture, checks, and the single-file build step |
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
