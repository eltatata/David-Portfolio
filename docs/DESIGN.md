---
name: David Tabares Seguro — Portfolio
description: A dark page travelled by scroll over a living ASCII canvas, with green as the thread.
colors:
  background: "oklch(0 0 0)"
  foreground: "oklch(0.955 0.006 150)"
  surface: "oklch(0.185 0.014 156)"
  primary: "oklch(0.745 0.165 152)"
  primary-foreground: "oklch(0.145 0.02 156)"
  muted-foreground: "oklch(0.725 0.014 152)"
  hairline: "oklch(0.305 0.018 156)"
  tone-bone: "oklch(0.93 0.012 130)"
  tone-jade: "oklch(0.6 0.085 178)"
  tone-vermilion: "oklch(0.66 0.19 34)"
  tone-amber: "oklch(0.8 0.145 78)"
  tone-plum: "oklch(0.62 0.19 318)"
  tone-ion: "oklch(0.72 0.11 245)"
typography:
  display-xl:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "clamp(3.5rem, 6.4vw, 8rem); clamp(2.5rem, 12.2vw, 3.75rem) below 48rem"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.065em"
  display-lg:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "clamp(2.25rem, 5.6vw, 5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.055em"
  display-md:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "clamp(1.375rem, 2.3vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.055em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem; 0.875rem from 110rem"
    lineHeight: 1.35
    letterSpacing: "0.02em"
  body:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem; 1rem from 100rem"
    lineHeight: 1.6
rounded:
  none: "0px"
  code: "3px"
  code-block: "6px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 5rem)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.none}"
    height: "44px or 48px"
    typography: "{typography.label}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.none}"
    height: "44px or 48px"
    typography: "{typography.label}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.none}"
    size: "44px"
---

# Design

## Overview

One dark page that is travelled, not read from top to bottom. A single canvas of characters runs behind everything and the scroll moves it from one world to the next: a butterfly opens the page, Korea turns into sound waves, the waves plug into a studio of instruments, the last tape comes apart into space, and the planets become the nodes of a network that comes to rest around the contact links.

Three commitments:

- **The canvas is drawn, not decorated.** Every figure means something about its section. No generic particles, code rain or noise for its own sake.
- **Scenes transform into each other.** One figure becomes the next; nothing simply fades out and in.
- **Text always wins.** The canvas goes calm under anything that has to be read.

The page must survive a 40-second scan by a recruiter and a technical interrogation.

## Colors

One theme, dark. Tokens are authored in `oklch` in `src/app/globals.css`, which is the normative source.

**Interface:** `background` (flat black, with no pattern or texture where no figure is drawn), `foreground`, `surface` (chat and image plates), `hairline` for every rule and border, `muted-foreground` for secondary text and `primary`, the green, for names, actions and the current item.

**Canvas:** seven inks, the `--tone-*` tokens. Green and bone run through every scene. Each scene is led by one or two of its own, and may borrow another for a small detail:

| Scene | Led by | Details only |
|---|---|---|
| Butterfly, About me | jade and vermilion, from dancheong painting | amber: wing spots, lit windows, paper doors |
| Experience | amber and plum, the lights of a synthesizer | vermilion: lights, knobs, a cable; jade: the oscilloscope screen |
| Projects | amber and ion, the disc and the beam | vermilion: hot particles, the rim of the disc |
| Contact | jade | amber and ion: the lines of code |

The canvas tokens are never used for interface text. No gradients, glows or scanlines anywhere.

## Typography

**JetBrains Mono** for everything: the canvas and the interface are made of the same letter. Hierarchy comes from size, weight and colour.

The hero headline is the protagonist of the first screen. Its lines are set in the copy, one per language, because word order differs. Display type uses tight tracking to undo the airiness of a monospace at large sizes.

Body text never goes below 13px and is capped at 68ch.

## Layout

Everything sits on `.gutter` and is anchored to the page edges; there are no centred cards.

From `lg` up, text and figure share the stage side by side: figure right in About me, Experience and Contact, left in Projects. Below `lg` they stack: the figure takes the stage first and, when the text arrives, moves into the room left above it. Each scene is composed for 1920×1080, 1440×900, 1366×768, 390×844 and 360×800.

## Shapes and depth

Square corners and 1px hairlines. No shadows, glass or cards. Depth comes from the canvas. The rounded corners of code inside chat answers are the only exception.

## Icon

The favicon is the butterfly that opens the page, on a 16×16 grid with a transparent background, in the canvas inks converted to hex. In the SVG the body turns dark when the system theme is light, so it stays visible. `src/app/icon.svg` is the source; `favicon.ico` (16, 32 and 48px) and `apple-icon.png` (180px, over flat black because iOS does not keep transparency) are exports of it, so change all three together.

## Motion

- **The scroll is the timeline.** Every position has one picture, so going up undoes what going down did.
- **At rest the scene still breathes:** reels turn, planets orbit, signals travel. Slowly.
- **The pointer bends the characters near it,** on devices with a mouse.
- **The entrance lasts under two seconds**, shows no text or controls until it ends, and any scroll, click or key skips it.
- **Reduced motion:** no entrance, no pinning, no smooth scroll. Each scene is a still picture above its text.

## Do's and Don'ts

**Do**

- Draw figures that can be recognised without reading the text next to them.
- Mark text that sits over the canvas with `data-calm` or `data-details`, so the canvas goes quiet under it.
- Keep green as the thread between scenes.
- Check Spanish, which runs longer, at 360px and at 1366×768.
- Gate every animation on `prefers-reduced-motion` and give it a complete static layout.

**Don't**

- Add a light theme, a second typeface or a colour outside the tokens.
- Add cards, shadows, rounded corners, glass or gradients.
- Fake a terminal: no window frames, prompts, typing effects, glitches or scanlines.
- Write readable text on the canvas. It is hidden from screen readers.
- Cross-fade two scenes. Find what one can turn into.
- Use national flags, brand logos or artists' names in the scenes.
