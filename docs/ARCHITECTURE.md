# Architecture

How the portfolio is put together. For the chat, see `RAG_PIPELINE.md`; for the visual system and the reasons behind it, see `DESIGN.md`.

## Page composition

`src/app/page.tsx` composes a single page: `Navbar → Hero → Experience → Projects → DavidAI → (Contact + Footer inside an .on-brand .grain field)`. Sections live in `src/components/sections/`, the navbar in `src/components/navbar/`.

`src/app/layout.tsx` holds:

- Fonts: `Archivo` (`--font-display`, `wdth` axis loaded) and `JetBrains_Mono` (`--font-mono-code`).
- Metadata, OpenGraph and `viewport.themeColor`.
- A skip link to `#main`.
- Providers, in order: `ThemeProvider` (class strategy, `defaultTheme="dark"`) → `I18nProvider`, which wraps `SmoothScroll` and the page.
- Vercel `Analytics` and `SpeedInsights`.

## Rendering

`layout.tsx` and `page.tsx` are Server Components. The sections, navbar and `craft/` primitives are Client Components because they rely on `useTranslation`, GSAP or browser state; Next.js still server-renders their initial HTML. The only server endpoint is the streaming Route Handler at `src/app/api/chat/route.ts`. There are no Server Actions.

## Styling

`src/app/globals.css` is the only stylesheet and holds the entire system:

- The Tailwind v4 `@theme inline` mapping and the `:root` / `.dark` token sets.
- `.on-brand`, a scope that re-points `background`/`foreground`/`primary`/`hairline` so the contact and footer field inverts wholesale instead of through per-component overrides.
- Classes to reuse rather than re-invent: `type-display` (+ `-xl/-lg/-md/-sm`), `type-label`, `type-body`, `type-lead`, `gutter`, `rule`, `grain`, `chat-scroll` / `compose-scroll`, `streamdown-chat`.
- `--wdth`, registered with `@property` so it can be animated.

Corner radius is effectively `0` everywhere, so there is no `--radius` token. The two rounded corners that exist (`streamdown-chat` code and `pre`) are hard-coded literals.

The token set is deliberately narrow: `background`, `foreground`, `surface`, `card`, `primary(-foreground)`, `muted(-foreground)`, `border`, `hairline`, `ring`, `brand-field(-foreground)`, `grain-opacity`. Don't re-add shadcn's `popover`/`accent`/`secondary`/`destructive`/`input` tokens unless something actually renders with them.

## Motion

GSAP + ScrollTrigger (`src/lib/motion/gsap.ts`, which also exports the shared `EASE` / `DUR` constants) with Lenis smooth scroll (`src/components/providers/smooth-scroll.tsx`).

**Every animation sits inside `gsap.matchMedia()` gated on `(prefers-reduced-motion: no-preference)` and returns its cleanup.** Match that pattern in new work.

- `Projects` runs a pinned horizontal track above 768px with `containerAnimation` parallax on the image plates.
- `Experience` and `Navbar` drive active state from `ScrollTrigger.create` toggles.
- Composition primitives (`Reveal`, `SplitText`, `Magnetic`, `Marquee`, `SectionHeader`) live in `src/components/craft/`.
- The vendored `src/components/kokonutui/` components import `motion/react`, which is the only reason `motion` is a dependency. Don't reach for Motion in new work.

## Content and i18n

Content data lives in `src/lib/info/` (`experience-info.tsx`, `projects-info.tsx`, `logos-info.tsx`). The first two export `getExperiences(t)` / `getProjects(t)` so copy stays translated.

EN/ES strings are in a single `src/lib/translations/translations.ts`, wired through `src/lib/translations/i18n.ts` + `i18next-browser-languagedetector` and persisted in `localStorage`. Any new copy must ship in both languages: a missing `es` key renders the raw key path.

## Component sources

The redesign left no shadcn/ui components behind: `src/components/ui/` is gone and so are Radix, `class-variance-authority` and `tw-animate-css`. `components.json` is kept only so the shadcn CLI can still install from the kokonutui registry; adding a shadcn component back means re-adding its Radix dependency too.
