# Frontend

The shared machinery behind the page: providers, theme, styling, motion and reusable components. For section behaviour see `SECTIONS.md`; for the visual rules and their reasons see `DESIGN.md`.

## Providers

| Component | File in `src/components/providers/` | Role |
|---|---|---|
| `ThemeProvider` | `theme-provider.tsx` | Wraps `next-themes` |
| `I18nProvider` | `i18n-provider.tsx` | Importing it runs the i18next setup |
| `SmoothScroll` | `smooth-scroll.tsx` | Starts Lenis and refreshes ScrollTrigger |

`SmoothScroll` does three things:

1. Refreshes `ScrollTrigger` when the fonts are ready and on `load`, since both change the layout.
2. Runs Lenis on GSAP's ticker, so scroll and animation share one clock.
3. Intercepts clicks on `a[href^="#"]` and scrolls with a −72px offset to clear the fixed header.

With reduced motion, steps 2 and 3 are skipped and anchors use the browser's native jump.

## Theme

`next-themes` sets `.dark` on `<html>`, defaults to dark and stores the visitor's choice in `localStorage` under `theme`. The toggle only ever sets `light` or `dark`.

`AnimatedThemeToggler` reveals the new theme as a growing circle with the View Transitions API. Without API support, or with reduced motion, it switches instantly.

## Styling

Tailwind CSS v4 has no config file. `src/app/globals.css` is the only project stylesheet:

| Block | Purpose |
|---|---|
| `@property --wdth` | Registers Archivo's width axis so it can be animated |
| `@theme inline` | Exposes the CSS variables as Tailwind utilities |
| `:root`, `.dark` | Token values for each theme |
| `.on-brand` | Re-points the tokens inside the emerald field |
| `@layer components` | `type-*` classes, `gutter`, `rule` |
| `@layer utilities` | `grain`, `dot-cycle`, `path-drift-*` |
| Unlayered rules | View transitions, chat scrollbars, `.streamdown-chat`, reduced-motion reset |

**Tokens:** `background`, `foreground`, `surface`, `card`, `primary(-foreground)`, `muted(-foreground)`, `border`, `hairline`, `ring`, `brand-field(-foreground)`, `grain-opacity`. The set is narrow on purpose. Don't restore shadcn's `popover`, `accent`, `secondary`, `destructive` or `input` unless something renders with them.

Not every token has a utility. `muted`, `ring` and `brand-field` are missing from `@theme inline`, so use `var(--…)` or map them first.

**Classes to reuse:** `type-display` with `-xl`, `-lg`, `-md` or `-sm`; `type-label`; `type-body`; `type-lead`; `gutter`; `rule`. Numbers that must align take `data-numeric`.

**Streamdown:** `node_modules` is not scanned by Tailwind and there is no `@source` line for Streamdown, so the utility classes in its own markup are not generated. Style chat Markdown in `.streamdown-chat`.

**Fonts:** `next/font` loads Archivo (`--font-display`, with the `wdth` axis) and JetBrains Mono (`--font-mono-code`).

Merge conditional classes with `cn()` from `src/lib/utils.ts`.

## Motion

Import `gsap`, `ScrollTrigger`, `EASE` and `DUR` from `@/lib/motion/gsap`, never from `gsap` directly: that file registers the plugin.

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

Changing the language changes text length, but nothing refreshes ScrollTrigger afterwards; see `KNOWN_ISSUES.md`.

## Craft primitives

In `src/components/craft/`. Check here before writing a new animation.

| Component | Use it for | Props (default) |
|---|---|---|
| `Reveal` | Fade and rise on entering the viewport | `as` (`div`), `delay` (0), `distance` (28), `stagger` (off; when set, animates each child) |
| `SplitText` | Word-by-word headline reveal | `text`, `as` (`span`), `delay` (0), `immediate` (false; plays on mount), `widthAxis` (false), `translate` |
| `Magnetic` | Pointer attraction on buttons; mouse only | `strength` (14) |
| `Marquee` | Endless band that reacts to scroll speed | `speed` (42), `repeat` (3 copies) |
| `SectionHeader` | The `h2` and legend that open every section | `title`, `legend` |

All of them accept `className`. `Marquee` is `aria-hidden`, so never put unique information or focusable elements in it.

## Vendored components

`src/components/kokonutui/` comes from the kokonutui registry and has been adapted.

| Component | Used by | Uses `motion/react` |
|---|---|---|
| `BackgroundPaths` | David AI | No; CSS drift, paused off screen |
| `AITextLoading` | David AI | Yes |
| `SlicedText` | Contact | Yes |

They are the only reason `motion` is installed. Use GSAP for new work. There are no shadcn/ui components; `components.json` remains only so the shadcn CLI can install from the registry.

## Accessibility already in place

Keep these working when you change the UI:

- Skip link to `#main`, visible on focus.
- A `:focus-visible` outline drawn from `--ring`.
- `SplitText` exposes the full string through `aria-label` and hides the pieces.
- The chat log is `aria-live="polite"`, and its input has a real label.
- A CSS reset neutralises CSS animations and transitions under reduced motion. It does not affect JavaScript animations.
