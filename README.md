# Hudmeta landing page

The landing page for Hudmeta, a website design studio in Irvine, California. A chalk drawing of a website rises into a building as you scroll, ending at dawn on an empty plot marked YOURS, where the email address waits.

Built in one run by Claude Code from a single master prompt, then revised with brighter colour, a designed sample site (Pindle & Wren, invented, labelled "Sample site. Not a client."), a Library room of six design directions, and fixes from five debugging testers.

## Use it

- **Host it:** `dist/index.html` is the whole site in one file. Upload it anywhere that serves static files.
- **Normal hosting with code splitting:** use `dist/split/` instead.
- **Work on it:** `npm install`, then `npm run dev` to preview and `npm run build` to rebuild `dist/`.
- **Check it:** `node scripts/check.mjs` (banned words, word budget, bundle size), `node scripts/behave.mjs` (51 browser checks), `node scripts/frame.mjs` (hosting checks). These need Playwright with Chromium.

## Stack

Vite, TypeScript, three.js with hand-written shaders, GSAP ScrollTrigger and Lenis. Fonts are Big Shoulders Display and Archivo, self-hosted. No React, no Tailwind, no outside requests at runtime.

## What is in here

| Path | Contents |
| --- | --- |
| `src/` | Page logic, the 3D world, the Library room, styles |
| `index.html` | Page markup and copy |
| `scripts/` | Screenshot capture, checks, and the single-file build step |
| `dist/` | Built site |
| `DESIGN.md` | Concept, storyboard, colour tokens, type and spacing system |
| `NOTES.md` | Look-and-fix log from every round |
| `REVIEW.md` | Review rounds and scores |
| `docs/master-prompt.md` | The one-shot prompt the site was built from |
| `docs/test-reports/` | The five debugging reports (capture paths in them point to files not kept here) |
| `screenshots/` | Contact sheets of the final build at desktop, phone, 1024x700, 1366x700, phone landscape, and the Library |

## Not yet verified

Scroll smoothness and frame rate on a real laptop and phone, Safari and Firefox, and real screen readers.
