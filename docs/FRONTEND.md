# Frontend

The shared machinery behind the page: providers, styling, motion and reusable components. For section behaviour see `SECTIONS.md`; for the canvas, `ASCII_ENGINE.md`; for the visual rules and their reasons see `DESIGN.md`.

## Providers

| Component | File in `src/components/providers/` | Role |
|---|---|---|
| `I18nProvider` | `i18n-provider.tsx` | Provides the i18next instance of the address's language. Keeps `<html lang>` and the title in step when the switcher changes it |
| `SmoothScroll` | `smooth-scroll.tsx` | Starts Lenis and refreshes ScrollTrigger |

`SmoothScroll` does four things:

1. Refreshes `ScrollTrigger` when the fonts are ready and after a language change, since both change the layout.
2. Keeps the visitor at the same moment of the journey when the window is resized.
3. Runs Lenis on GSAP's ticker, so scroll and animation share one clock.
4. Intercepts clicks on `a[href^="#"]`, updates the URL, scrolls to the target, honouring its `scroll-margin-top`, and moves the keyboard focus there, as the native jump would. A far target jumps to one screen away and travels only the rest, so the scenes in between don't flash by.

With reduced motion, steps 3 and 4 are skipped and anchors use the browser's native jump.

## Styling

Tailwind CSS v4 has no config file. `src/app/globals.css` is the only project stylesheet. It looks for classes only in `src/`, so names mentioned in docs or skills don't reach the build.

| Block | Purpose |
|---|---|
| `@custom-variant pinned` | `pinned:` utilities, for when sections are pinned. Must match `PINNED` in `lib/motion/voyage.ts` |
| `@theme inline` | Exposes the CSS variables as Tailwind utilities |
| `:root` | Token values. There is one theme, dark |
| `@layer components` | `type-*` classes, `gutter`, `rule`, and the journey: `journey`, `stage`, `panel`, `curtain`, `veiled` (hidden during the entrance), `curtained` (the same, for text the curtain covers) |
| Unlayered rules | Reduced-motion reset |

**Tokens:** `background`, `foreground`, `surface`, `primary(-foreground)`, `muted-foreground`, `hairline`, `ring`, and the canvas inks `tone-*`. The set is narrow on purpose. Don't add one unless something renders with it.

Not every token has a utility. `ring` and `tone-*` are missing from `@theme inline`, so use `var(--…)` or map them first.

**Classes to reuse:** `type-display` with `-xl`, `-lg` or `-md`; `type-label`; `type-body`; `gutter`; `rule`. There is no default border colour: pair every `border` with `border-hairline`.

**Font:** `next/font` loads JetBrains Mono (`--font-mono-code`). The canvas uses the same file.

Merge conditional classes with `cn()` from `src/lib/utils.ts`.

## Motion

Import `gsap`, `ScrollTrigger`, `EASE` and `MOTION_OK` from `@/lib/motion/gsap`, never from `gsap` directly: that file registers the plugin.

Every animation follows this pattern:

```tsx
useGSAP(
  () => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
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

`useJourney(section, root, score)` in `src/hooks/use-journey.ts` ties a section to the scroll. `score` receives the position in screens and returns what the text does; `titleOpacity`, `frameOpacity` and `progress` are only for sections that have them. The section itself is a `JourneySection`, which takes its height from the score. Mark the parts of the stage with attributes:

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

`voyage` in `src/lib/motion/voyage.ts` holds the position inside every section, the areas that need calm and whether motion is paused. The sections write it, and once per frame the canvas reads it and asks `whereabouts()` which section is on stage.

### Pausing

The marquee and the canvas move on their own, so the navbar has a button that stops them (WCAG 2.2.2). It sets `voyage.paused`; whatever moves without the visitor asking must stop while it is true. What the scroll moves keeps working. The button is hidden under reduced motion, where nothing moves by itself.

## Craft primitives

In `src/components/craft/`. Check here before writing a new animation.

| Component | Use it for | Props (default) |
|---|---|---|
| `JourneySection` | A pinned section, as tall as its score says | `ref`, `id`, `section`, `titleAt` (0) |
| `JourneyTitle` | The `h2` and legend that open a pinned section | `title`, `legend` |
| `TechList` | The technologies of a role or a project | `items` |
| `Marquee` | Endless band that reacts to scroll speed | – |
| `Magnetic` | Pointer attraction on buttons; mouse only | – |

`Marquee` is `aria-hidden`, so never put unique information or focusable elements in it. The server sends its content once; the copies that make it endless are added in the browser, only if it is going to move.

## Accessibility already in place

Keep these working when you change the UI:

- Skip link to `#main`, visible on focus. Like every anchor, it takes the keyboard focus with it.
- A button that pauses everything that moves by itself.
- A `:focus-visible` outline drawn from `--ring`.
- A CSS reset neutralises CSS animations and transitions under reduced motion. It does not affect JavaScript animations.
