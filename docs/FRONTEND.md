# Frontend

The shared machinery behind the page: providers, styling, motion and reusable components. For section behaviour see `SECTIONS.md`; for the canvas, `ASCII_ENGINE.md`; for the visual rules and their reasons see `DESIGN.md`.

## Providers

| Component | File in `src/components/providers/` | Role |
|---|---|---|
| `I18nProvider` | `i18n-provider.tsx` | Importing it runs the i18next setup |
| `SmoothScroll` | `smooth-scroll.tsx` | Starts Lenis and refreshes ScrollTrigger |

`SmoothScroll` does four things:

1. Refreshes `ScrollTrigger` when the fonts are ready and after a language change, since both change the layout. It also keeps `<html lang>` in step with the language.
2. Keeps the visitor at the same moment of the journey when the window is resized.
3. Runs Lenis on GSAP's ticker, so scroll and animation share one clock.
4. Intercepts clicks on `a[href^="#"]`, updates the URL and scrolls to the target, honouring its `scroll-margin-top`. A far target jumps to one screen away and travels only the rest, so the scenes in between don't flash by.

With reduced motion, steps 3 and 4 are skipped and anchors use the browser's native jump.

## Styling

Tailwind CSS v4 has no config file. `src/app/globals.css` is the only project stylesheet:

| Block | Purpose |
|---|---|
| `@custom-variant pinned` | `pinned:` utilities, for when sections are pinned. Must match `PINNED` in `lib/motion/voyage.ts` |
| `@theme inline` | Exposes the CSS variables as Tailwind utilities |
| `:root` | Token values. There is one theme, dark |
| `@layer components` | `type-*` classes, `gutter`, `rule`, and the journey: `journey`, `stage`, `panel`, `curtain`, `veiled` (hidden during the entrance), `curtained` (the same, for text the curtain covers) |
| Unlayered rules | Reduced-motion reset |

**Tokens:** `background`, `foreground`, `surface`, `primary(-foreground)`, `muted-foreground`, `border`, `hairline`, `ring`, and the canvas inks `tone-*`. The set is narrow on purpose. Don't add one unless something renders with it.

Not every token has a utility. `ring` and `tone-*` are missing from `@theme inline`, so use `var(--…)` or map them first.

**Classes to reuse:** `type-display` with `-xl`, `-lg` or `-md`; `type-label`; `type-body`; `gutter`; `rule`. Numbers that must align take `data-numeric`.

**Font:** `next/font` loads JetBrains Mono (`--font-mono-code`). The canvas uses the same file.

Merge conditional classes with `cn()` from `src/lib/utils.ts`.

## Motion

Import `gsap`, `ScrollTrigger` and `EASE` from `@/lib/motion/gsap`, never from `gsap` directly: that file registers the plugin.

Every animation follows this pattern:

```tsx
useGSAP(
  () => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-thing]', { opacity: 0, y: 20, ease: EASE.out });
    });
    return () => mm.revert();
  },
  { scope: root },
);
```

- Animate **from** hidden, so the content is still there if the script fails or motion is reduced.
- Select elements with `data-*` attributes inside a `scope`, not by class name.
- If you listen to events or add ticker callbacks, return a cleanup from `mm.add`.
- State triggers that move nothing, such as the active nav link, run without the motion gate.
- Whatever you hide or rearrange for an animation needs a usable layout when the animation doesn't run.

### Pinned sections

`useJourney(section, root, score)` in `src/hooks/use-journey.ts` ties a section to the scroll. `score` receives the position in screens and returns what the text does. Mark the parts of the stage with attributes:

| Attribute | Meaning |
|---|---|
| `data-stage` | The sticky box everything is measured against |
| `data-title` | The section title, shown first |
| `data-panel` | One stop of the journey, in order |
| `data-details` | Part of a panel that arrives after the figure on small screens |
| `data-window` | Clips the details. When they don't fit, they move inside it as the scroll advances, so they never cover the figure |
| `data-calm` | Where the canvas goes quiet with the panel, besides the details |
| `data-frame` | What stays for the whole journey, such as an index |
| `data-figure` | Where the scene draws its figure |
| `data-stop` | Position, in screens, where this content is on stage. Keyboard focus travels there |

`data-curtain`, in the hero, and `data-still`, set by `Still`, belong to the canvas; see `ASCII_ENGINE.md`.

`voyage` in `src/lib/motion/voyage.ts` holds the current section and position. The sections write it and the canvas reads it once per frame.

## Craft primitives

In `src/components/craft/`. Check here before writing a new animation.

| Component | Use it for | Props (default) |
|---|---|---|
| `Magnetic` | Pointer attraction on buttons; mouse only | `strength` (14) |
| `Marquee` | Endless band that reacts to scroll speed | `speed` (42), `repeat` (3 copies) |
| `JourneyTitle` | The `h2` and legend that open a pinned section | `title`, `legend` |
| `TechList` | The technologies of a role or a project | `items` |

All of them except `JourneyTitle` accept `className`. `Marquee` is `aria-hidden`, so never put unique information or focusable elements in it.

## Accessibility already in place

Keep these working when you change the UI:

- Skip link to `#main`, visible on focus.
- A `:focus-visible` outline drawn from `--ring`.
- A CSS reset neutralises CSS animations and transitions under reduced motion. It does not affect JavaScript animations.
