# Debug brief (shared by all testers)

You are one of five testers working at the same time on a finished website. Find real defects and report them. You do not fix anything.

## The site
- Project: /home/claude/hudmeta-dry (Vite, TypeScript, three.js, GSAP ScrollTrigger, Lenis). Source in src/, design intent in DESIGN.md, build notes in NOTES.md.
- Built output: dist/index.html (one self-contained file) and dist/split/ (same page, code-split).
- It is a scroll-driven 3D landing page with nine beats, plus a LIBRARY link in the header that opens a separate 3D room as a modal.
- Test hooks on window (read src/main.ts and src/library.ts for exact behaviour): __seek(progress 0..1), __seekT(t 0..9, beat index plus fraction), __info(), __library(open, index), __door(v).
- The page is delivered to the client as dist/index.html inside a sandboxed iframe.

## Hard rules
- Do NOT edit anything in src/, dist/, scripts/, index.html, package.json, DESIGN.md or NOTES.md. Do NOT run `npm run build`, `npm install`, or any git command that changes the repo. Other testers are reading the same files right now.
- Write only inside your own folder: /home/claude/hudmeta-dry/debug/<your-name>/ (scripts, captures, logs) and your report /home/claude/hudmeta-dry/debug/<your-name>.md.
- Serve dist/ with your own small static server on an ephemeral port (port 0), and stop it when you finish. Leave nothing running.
- Playwright is preinstalled: import from '/opt/npm-tools/node_modules/playwright/index.mjs'. Never run `playwright install`. Chromium only. Launch with args ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']. Use deviceScaleFactor 1.
- WebGL here is software rendered and slow (a few frames per second at 1440x900). Absolute frame rates measured here mean nothing about a real laptop or phone, so never report one as a finding. Relative cost, main-thread JavaScript time, allocations, draw calls and visual defects are all valid.
- No network beyond localhost. You can open images with the Read tool to look at your captures. Look at your captures; do not report a visual defect you have not seen in an image.
- Ignore the console message "GPU stall due to ReadPixels"; it comes from taking screenshots.

## Report format: /home/claude/hudmeta-dry/debug/<your-name>.md
- First line: one sentence with the count of findings by severity.
- Then at most 15 findings, worst first. For each: severity (blocker, major, minor), what a visitor would see, exact steps to reproduce (viewport, hook call or input, scroll value), path to the capture or log that shows it, the suspected cause with file and line, and a concrete proposed fix.
- Then a short list of what you tested and found fine, and what you could not test.
- Report only defects you reproduced. No style opinions unless something is broken, unreadable or misaligned.
Your final message to me should be the same first line plus the three worst findings in one line each.
