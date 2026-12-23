# Unicorn Stable

A felt storybook stable for a bright five-year-old. A shy foal called Thimble is left at the door in the rain. Over six days, each in its own place and weather, Audrey looks after her, and after Clover, Biscuit and old Maple, by reading their bodies, hanging patterns, balancing scales, sorting a tack room, finishing a quilt and sharing water. Every day is sewn into a quilt square from what she actually did. The look is hand-sewn felt and embroidery on a quilted landscape, all drawn in code.

Standalone iPad web game (PWA), split out from the [Sparkle Games launcher](https://sparkle-games.vercel.app). Tapping Home returns to the launcher.

## What is in it

* **Story**: six days, a choice a day (each one safe and mendable), 19 designed puzzles, a title that shows the barn as she left it, a resting scene after every day, and a last stitch.
* **Puzzles**: care sequences, patterns (AB, ABB, ABC, growing, many ways), balance (level, order, weigh with weights on both pans), sorting by two facts (a covered label, choosing the labels), symmetry in a quilt (fold, two folds, fold or turn), capacity (pails) and the heavy apple in two weighings. Every puzzle has Undo, Start over and a three-step Help. Each is proved solvable by a test.
* **Builds**: a quilt in which each square is a day, drawn live from her choices and work. Free squares she stitches herself hang beside them.
* **Free play**: the sewing room (dress Plum, keep outfits on pegs) and the patch bench (thread, felt shapes, buttons, sequins).
* **Grown-ups note**: on the title (a small corner button, or long-press it).

Nothing is timed, scored, counted or locked. Reloading in the middle of a puzzle brings back the same puzzle with the same pieces.

## Develop

```bash
npm install
npm run dev
```

## Test, build, play

```bash
npm test            # logic, solvability of all 19 puzzles, save and migration, lines, art helpers
npm run build
npm run icons       # re-draws the app icons from scripts/icon.svg (needs sharp)
node scripts/play.mjs   # exports play(); the studio gate runs it in Chrome and WebKit
```

`window.__sparkleTest` gives a script the current screen, the visible buttons with their positions, and the single next step of the current puzzle (the same solver as the Help button). It changes nothing for a player.

## How it is built

Vanilla JS and Vite, no runtime dependencies. All art is code: SVG built from felt, thread and button recipes (`src/games/unicorn-stable/art/felt.js`), posed in parts by a small rig (`rig.js`), with canvas weather. Pure modules (`puzzles/`, `save.js`, `story.js`, `hint.js`, `input/`) import no DOM and are tested with `node --test`. The full design, including what changed while building, is in `docs/DESIGN.md`.

Fonts are Sniglet and Andika (SIL Open Font Licence, `public/fonts/OFL-*.txt`). The voices are made by a computer (Supertonic 3).
