# Architecture

The map of the whole portfolio: what the pieces are, how they connect and where each one is documented. Start here.

## In one paragraph

One page, statically prerendered once per language: a stack of client-rendered sections with bilingual copy and GSAP motion over an ASCII canvas. There is no backend, database, CMS, authentication or user data.

## System overview

```mermaid
flowchart LR
  subgraph Vercel["Next.js on Vercel"]
    Static["/ and /es (static)"]
  end
  subgraph Browser
    Page["Page: navbar<br/>and sections"]
    Voyage["voyage<br/>current section and position"]
    Canvas["AsciiStage"]
    Worker["Web Worker<br/>ASCII engine and scenes"]
  end
  Static --> Page
  Page -- "scroll" --> Voyage
  Voyage --> Canvas
  Canvas -- "each frame" --> Worker
```

## Routes

| Route | Rendering | Source |
|---|---|---|
| `/` (English), `/es` (Spanish) | Static, prerendered at build | `src/app/[[...lang]]/page.tsx` |
| `/sitemap.xml`, `/robots.txt` | Static | `src/app/sitemap.ts`, `robots.ts` |
| Any other address | Static, with status 404 | `src/app/global-not-found.tsx` |

`[[...lang]]` is the root layout's segment, so each language is served with its own `<html lang>`. It only accepts the addresses listed in `generateStaticParams`. The 404 page needs `experimental.globalNotFound`, because no layout sits above that segment.

There are no Server Actions or middleware.

## Page composition

`page.tsx` renders the structured data, `AsciiStage` (the canvas behind everything) and `Navbar` (which opens with the skip link), then `<main id="main">` with `Hero → Experience → Projects → Contact`. The footer goes inside Contact, as its `children`.

`layout.tsx`, next to it, wraps the page:

```
<html lang>
  I18nProvider           the language of the address
    SmoothScroll         Lenis + ScrollTrigger; renders nothing
    {children}
  Analytics, SpeedInsights   only on Vercel
```

It also owns the metadata (title, description, canonical, `hreflang`, OpenGraph, Twitter) and the viewport colours. The font is in `src/app/font.ts`, which the 404 page shares.

## Server and client boundary

`layout.tsx`, `page.tsx` and `global-not-found.tsx` are Server Components. Everything they render from `src/components/` is a Client Component, because it needs `useTranslation`, GSAP or browser state. Next.js still server-renders the initial HTML, in the language of the address.

Links are plain `<a>`: anchors, other sites, the CV download and the other language, which the switcher changes without a navigation (`CONTENT_I18N.md`).

## Folder map

| Path | Contents | Documented in |
|---|---|---|
| `src/app/` | Layout, page, 404, sitemap, robots, font, `globals.css`, icons, share images | This file, `DESIGN.md` |
| `src/components/sections/` | `hero`, `experience`, `projects`, `contact`, `footer` | `SECTIONS.md` |
| `src/components/navbar/` | `navbar`, `mobile-menu`, `language-switcher`, `motion-toggle`, `icon-button` | `SECTIONS.md` |
| `src/components/providers/` | i18n, smooth scroll | `FRONTEND.md` |
| `src/components/craft/` | `JourneySection`, `JourneyTitle`, `TechList`, `Marquee`, `Magnetic` | `FRONTEND.md` |
| `src/components/ascii/` | `AsciiStage`, the canvas; `Still`, a scene as a picture | `ASCII_ENGINE.md` |
| `src/hooks/` | `use-journey` (pinned sections) | `FRONTEND.md` |
| `src/lib/info/` | Roles, projects, technologies, name, site address and profile links | `CONTENT_I18N.md` |
| `src/lib/translations/` | i18next setup, the address of each language and all EN/ES copy | `CONTENT_I18N.md` |
| `src/lib/motion/` | GSAP registration, `EASE`, `MOTION_OK`; the state and text of the journey | `FRONTEND.md` |
| `src/lib/ascii/` | The score, the drawing engine and the scenes | `ASCII_ENGINE.md` |
| `src/lib/structured-data.ts` | The JSON-LD that describes the page and its author | `CONTENT_I18N.md` |
| `src/lib/sections.ts` | Order and anchors of the sections | `SECTIONS.md` |
| `src/lib/math.ts` | `clamp`, `lerp`, `ramp` and the other pure helpers that text and canvas share | The file |
| `src/lib/interfaces.ts`, `utils.ts` | `Experience`, `Project`, `Tech` types; `cn()`, `twoDigits()` | `CONTENT_I18N.md`, `FRONTEND.md` |
| `public/` | Project images, README preview, downloadable CV | `CONTENT_I18N.md` |

Imports point one way: `app → components → hooks / lib`.

## Documentation map

| Question | Document |
|---|---|
| What does each section show, and how does it behave? | `SECTIONS.md` |
| How do providers, styling, motion and shared components work? | `FRONTEND.md` |
| How does the ASCII canvas work, and how do I add a scene? | `ASCII_ENGINE.md` |
| How do I change copy, a job, a project or the CV? | `CONTENT_I18N.md` |
| Why is this package here, and can I upgrade or remove it? | `DEPENDENCIES.md` |
| How do I set up, verify, deploy or troubleshoot? | `DEVELOPMENT.md` |
| What is already known to be broken or missing? | `KNOWN_ISSUES.md` |
| What may the page claim? | `PRODUCT.md` |
| What must it look like? | `DESIGN.md` |

Each fact lives in one document and the others link to it. Keep it that way when you edit them.
