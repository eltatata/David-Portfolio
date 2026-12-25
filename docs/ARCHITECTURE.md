# Architecture

The map of the whole portfolio: what the pieces are, how they connect and where each one is documented. Start here.

## In one paragraph

One statically prerendered page: a stack of client-rendered sections with bilingual copy and GSAP motion over an ASCII canvas. There is no backend, database, CMS, authentication or user data.

## System overview

```mermaid
flowchart LR
  subgraph Vercel["Next.js on Vercel"]
    Static["/ (static)"]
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
| `/` | Static, prerendered at build | `src/app/page.tsx` |

There are no Route Handlers, Server Actions, middleware or dynamic segments.

## Page composition

`src/app/page.tsx` renders `AsciiStage` (the canvas behind everything) and `Navbar`, then `<main id="main">` with `Hero → Experience → Projects → Contact`. The footer is inside Contact.

`src/app/layout.tsx` wraps the page:

```
<html lang="en">
  I18nProvider           importing it initialises i18next
    SmoothScroll         Lenis + ScrollTrigger; renders nothing
    skip link → #main
    {children}
  Analytics, SpeedInsights   only on Vercel
```

It also owns the font, the metadata (title, description, OpenGraph, Twitter) and the viewport colours.

## Server and client boundary

`layout.tsx` and `page.tsx` are Server Components. Everything they render from `src/components/` is a Client Component, because it needs `useTranslation`, GSAP or browser state. Next.js still server-renders the initial HTML, always in English.

## Folder map

| Path | Contents | Documented in |
|---|---|---|
| `src/app/` | Layout, page, `globals.css`, icons | This file, `DESIGN.md` |
| `src/components/sections/` | `hero`, `experience`, `projects`, `contact`, `footer` | `SECTIONS.md` |
| `src/components/navbar/` | `navbar`, `language-switcher` | `FRONTEND.md` |
| `src/components/providers/` | i18n, smooth scroll | `FRONTEND.md` |
| `src/components/craft/` | `Magnetic`, `Marquee`, `JourneyTitle`, `TechList` | `FRONTEND.md` |
| `src/components/ascii/` | `AsciiStage`, the canvas; `Still`, a scene as a picture | `ASCII_ENGINE.md` |
| `src/hooks/` | `use-journey` (pinned sections) | `FRONTEND.md` |
| `src/lib/info/` | Experience, projects and logo data | `CONTENT_I18N.md` |
| `src/lib/translations/` | i18next setup and all EN/ES copy | `CONTENT_I18N.md` |
| `src/lib/motion/` | GSAP registration, `EASE`; the state and text of the journey | `FRONTEND.md` |
| `src/lib/ascii/` | The score, the drawing engine and the scenes | `ASCII_ENGINE.md` |
| `src/lib/sections.ts` | Order and anchors of the sections | `SECTIONS.md` |
| `src/lib/interfaces.ts`, `utils.ts` | `Experience`, `Project`, `TechStack` types; `cn()` | `CONTENT_I18N.md`, `FRONTEND.md` |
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
