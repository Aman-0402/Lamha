# Agent.md: Lamha

Sample watch shop website, one of the portfolio demos. React, TypeScript, Vite 8, three.js, lucide-react, plain CSS in `src/index.css`. No Tailwind. Look: a watchmaker's bench at night. Midnight blue, brass and ivory, one signal red (the seconds hand), Bodoni Moda headings, Manrope for text, pill buttons, a ring of minute ticks behind each 3D picture.

## Rules

- **Commit and push to `origin/main` after every change**, without waiting to be asked.
- **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
- Add an entry to "Progress" below with every change, and keep "Still to do" current.
- Keep `noindex`. No real shop's name, brand, prices or photos, no invented reviews or ratings. No online payment. The water guide and service dates are a sample guide, not a promise.
- This repository is public: no lead data, no secrets.
- Respect `prefers-reduced-motion`. Keep the page free of sideways scroll from 320px to 2560px.
- Content width is 1450px (`.wrap` in `src/index.css`). Phones matter most: check every change at 390px.

## Commands

`npm run dev` (:5199), `npm test`, `npm run check`, `npm run build`. To preview the build: `npx vite preview --base /Lamha/` (in Git Bash put `MSYS_NO_PATHCONV=1` first). A push to `main` deploys through `.github/workflows/pages.yml`.

## Map

| File | What |
|---|---|
| `src/site.ts` | All content: cases, metals, dials, straps, sizes, movements, glass, water, occasions, care, FAQ |
| `src/logic.js` | The watch price and ready day (Sundays skipped), time on the dial, wrist and case fit, strap hole, service dates, shareable address, engraving text rules, the sample diary, WhatsApp messages (tests in `test/`) |
| `src/home3d/watch.ts` | A watch built from curves and canvas drawings: `outline` gives each case's shape; dial and caseback are drawn on canvases; hands, crown, lugs and a closed strap (ribbon or bracelet links). Lume: `drawDial(..., lume)` draws only the marks, on black, the first time the lights go out; it becomes the dial's `emissiveMap` and the hour and minute hands glow too (an LCD lights its own picture) |
| `src/home3d/piece.ts` | The watch as a model: hands keep real time (or a held minute) and turn to the back with the strap going away (bracelet and curb chain are drawn link by link) |
| `src/home3d/shop.ts` | The shop as a cut-away room; its wall clock keeps real time |
| `src/home3d/studio.ts`, `view.ts` | Renderer and lights (`setMood(k, night)` dims the room as the lights go out); one model on screen with drag to turn, `nudge`, `auto`, `zoom`, `reset` (draws only while on screen) |
| `src/home3d/stills.ts`, `film.ts` | Dev only: the pictures in `public/photos/` (`case-*`, `chain-*`, hero, back, shop) |
| `src/pick.ts`, `Summary.tsx` | The buyer's choices (kept in the address bar) and the price card shared by the builder and the moment page |
| `src/Stage.tsx` | A model in a frame: a picture first, live 3D on wide screens, "Turn it in 3D" on phones, and live as soon as the watch is changed. `tools` adds the bar (turn left and right, turn by itself, closer, further, Lights off, reset); Lights off lives in Stage state and reaches the model as `look.night` |
| `src/Finder.tsx`, `findWatch` in `src/logic.js` | The home page finder: what it is for, budget, look and wrist in; one watch out, drawn live with its price and why. Cases are tried in the order of the use, one inside the budget that fits the wrist wins; sports watches always go on nylon or a bracelet |
| `src/Home.tsx`, `Watches.tsx` (builder), `Moment.tsx`, `Fit.tsx`, `Visit.tsx`, `Collection.tsx` (group chips, cards, a dialog with live 3D), `Pages.tsx` (About), `Widgets.tsx` (clock setter, wrist drawing), `Calendar.tsx` | The pages |
| `src/Intro.tsx` | Loading page, SVG and text only: sixty marks light up round a dial as the page loads, the hands wind to 10:10, the name settles, then the screen lifts like a curtain. Waits for fonts and the hero still (4.2 s at most); once per visit; `?intro` replays it; skipped with reduced motion |

Each page is its own HTML file (`data-page` picks what to show). After changing how a model looks, redraw the pictures (`shoot()` in `stills.ts`, run from the dev server).


## Progress

- 2026-12-23: upgrade. **Lights off** on every 3D watch: the room goes dark and the lume on the dial and the hour and minute hands glows green (the diver now shows what its blurb says). A bar under each watch (turn left and right, turn by itself, closer, further, lights, reset). A **finder** on Home (use, budget, look, wrist) with tests. A facts band counted from the data (styles, dials, straps and the number of ways to build one), two made-up team badges on About, the address and Call/WhatsApp in the footer, bigger text, and the last card of a row of three now spans the row on tablets and phones. The About text says six straps, not five.
- 2026-12-22: `recover.ts` (a build plugin) adds `recover.js` to every page: if a script or stylesheet of the site 404s after a deploy (old cached HTML), the page reloads once by itself instead of staying blank.
- 2026-12-22: first version: opening film, home, builder with live price, set-a-moment page with engraved back, fit and care, try-on booking, gallery, about.
- 2026-12-22: collection upgrade: diver, chronograph, digital (seven-segment LCD) and smart styles, a curb-chain strap, a Collection page replacing Gallery, home groups and a chain section, and a coded loading page replacing the film.

## Still to do

- A real shop's name, phone, address, prices and its own photos before use.

## Copyright header

Every source file starts with the copyright notice from LICENSE (`/*! ... */` in ts, tsx, js, mjs and css; an HTML comment in html). Put the same notice at the top of every new file and never remove it. Keep `LICENSE`, the README section and the package.json author and license fields.
