# ASCII engine

How the canvas behind the page works: the timeline it follows, how a drawing becomes characters and how to change or add a scene. For what each section shows see `SECTIONS.md`; for the visual rules, `DESIGN.md`.

## The pieces

| File in `src/lib/ascii/` | Role |
|---|---|
| `score.ts` | The timeline: how many screens each section lasts and what happens where. Pure functions shared by the text and the canvas |
| `conductor.ts` | Main thread. Creates the worker, reads tokens and font and sends one frame per tick |
| `entrance.ts` | Main thread. When the butterfly plays, how long it lasts and what skips it |
| `worker.ts` | Web Worker. Receives frames and draws them. Loads each scene when it is needed and the next one ahead of time |
| `engine.ts` | Paints, moves and shows grids of characters |
| `pen.ts` | What scenes draw with: lines, shapes, arcs, in the units of a box |
| `ink.ts`, `glyphs.ts`, `grid.ts` | Colours, characters and the grid they live in |
| `scenes/` | One file per scene, plus the figures they share |

`src/components/ascii/ascii-stage.tsx` mounts all of it after hydration, in a separate chunk. If the browser has no `OffscreenCanvas`, the page works without scenes.

The conductor has two modes, and `AsciiStage` picks one with the `PINNED` media query:

- **`conduct`**, when the page is pinned: one canvas behind everything, a frame per tick, plus the entrance.
- **`exhibit`**, when it flows: fills each `Still` with its scene, drawn once as it comes near and again if its width changes.

## From drawing to characters

1. A scene draws vectors on a very small raster, 2×4 samples per character.
2. Each cell compares its eight samples with the shapes of the characters and takes the closest. A flat cell takes a character from the scene's texture instead: jamo in About me, signal marks in Experience, and so on.
3. Colour travels in the raster as one of seven key colours, one per ink, and its strength as eight levels.
4. Only the cells that changed are copied to the visible canvas, from an atlas of characters already tinted.

Characters measure 5×9, 7×13 or 8×15 pixels depending on the width of the window (`cellFor` in `engine.ts`), and the pixel ratio is capped at 2.

A frame costs between 2 and 7 ms of worker time at 1440×900, and none of it is on the main thread.

## The clock

`gsap.ticker` drives everything: Lenis moves the scroll, the sections place their text and write `voyage`, and the conductor posts the frame. A new frame is sent only when the worker has finished the previous one, so a slow device skips frames instead of falling behind. With nothing moving, it goes down to 20 frames per second. With the tab hidden, it stops.

The conductor keeps its own time, `engine.time`, which stands still while the visitor has paused the motion. Frames are then sent only when the scroll or the pointer moves, or when the layout changes.

## The entrance

The butterfly (`scenes/butterfly.ts`) is drawn on a second canvas, inside the hero's `data-curtain`, and only when the page loads at the top. `CURTAIN_SECONDS` in `entrance.ts` is its length and `HURRIED_SECONDS` the most that is left of it after a scroll, click or key.

`openEntrance` marks its state on `<html>` and `globals.css` does the rest: `data-opening` hides the `veiled` and `curtained` text while the wings move, and `data-open` brings it back. If the script is late, CSS animations open the page by themselves at 2.2 s.

## Transitions

Scenes don't fade. The engine offers:

- `scatter(grid, amount, direction)`: the characters let go and drift.
- `morph(from, to, progress)`: the characters of one picture fly to the places of another.
- Each instrument lets go in its own way (its `exit` in `STUDIO`, `scenes/experience.ts`), and the last one unwinds its tape into the stars of Projects.
- `cutOutIon(grid)`: opens the canvas wherever the grid was painted in `ion`, which is how the butterfly uncovers the page.

All of them depend only on the position, so they run backwards when the visitor scrolls up.

## Calm zones

The sections report the boxes of the text on stage and the engine dims the canvas under them (`hush`). On small screens, `roomIn` also fits a figure into the space left between the heading and the details. Without text, the figure sits lower, in the middle of the screen. An element that the current screen hides has no box and asks for no calm.

## Change or add a scene

A scene is a function `(engine, x) => void`, where `x` is the position in screens inside its section. It must depend only on `x` and `engine.time`.

- **Place it:** the figure's box is the element with `data-figure` in the section. Read it from `engine.boxes`.
- **Draw it** in its own units with `pen.fit(box, width, height, draw)`. Then it works in every format.
- **An instrument** is drawn in `scenes/instruments.ts` and gets its place in `STUDIO` (`scenes/experience.ts`), with how it lets go (`exit`) and, if it makes rings, its `echo`.
- **A phenomenon** is drawn in `scenes/phenomena.ts` and gets its place in `PHENOMENA`, in the same file.
- Both lists follow the order of the page, and their length must match `count` in `score.ts`.
- **A new pinned section** needs its key in `SECTIONS` and `LENGTH` (`score.ts`), a loader in `worker.ts`, its box in both functions of `conductor.ts`, a start in `voyage.at`, and a `JourneySection` with a call to `useJourney`.
- **A longer or shorter section** is a change in `score.ts` and nowhere else.
- Check it at the five sizes, scrolling up as well as down, and with reduced motion, where the scene is drawn once at the `at` of its `Still`.
