# Architecture

The map of the whole portfolio: what the pieces are, how they connect and where each one is documented. Start here.

## In one paragraph

One statically prerendered page plus one streaming endpoint. The page is a stack of client-rendered sections with bilingual copy and GSAP motion. The endpoint, `/api/chat`, runs a LangChain agent that answers as David using the résumé stored as vectors in MongoDB Atlas. There is no CMS, no authentication, no user data and no other backend.

## System overview

```mermaid
flowchart LR
  subgraph Browser
    Page["Page: navbar, sections<br/>and ASCII canvas"]
    Chat["David AI section<br/>useChat (hidden)"]
  end
  subgraph Vercel["Next.js on Vercel"]
    Static["/ (static)"]
    Route["/api/chat (dynamic)<br/>LangChain agent"]
  end
  subgraph External
    Atlas[("MongoDB Atlas<br/>vector_index")]
    OpenAI["OpenAI<br/>gpt-4o + embeddings"]
  end
  PDF["src/docs/david-resume.pdf"] -- "bun run ingest (manual)" --> Atlas
  Static --> Page
  Chat -- "POST messages" --> Route
  Route -- "UI message stream (SSE)" --> Chat
  Route -- "similarity search" --> Atlas
  Route -- "embed query, generate" --> OpenAI
```

The ingest also calls OpenAI to embed the résumé.

## Routes

| Route | Rendering | Source |
|---|---|---|
| `/` | Static, prerendered at build | `src/app/page.tsx` |
| `/api/chat` | Dynamic, `POST` only | `src/app/api/chat/route.ts` |

There are no Server Actions, middleware or dynamic segments.

## Page composition

`src/app/page.tsx` renders `AsciiStage` (the canvas behind everything) and `Navbar`, then `<main id="main">` with `Hero → Experience → Projects → Contact`. The footer is inside Contact. `DavidAI` goes between Projects and Contact when `SHOW_DAVID_AI` is on; it is off now.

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

`src/database/` is server only. It is imported by the chat route and the ingest script, and by nothing else.

## Folder map

| Path | Contents | Documented in |
|---|---|---|
| `src/app/` | Layout, page, `globals.css`, `api/chat/route.ts` | This file, `BACKEND.md` |
| `src/components/sections/` | `hero`, `experience`, `projects`, `david-ai`, `contact`, `footer` | `SECTIONS.md` |
| `src/components/navbar/` | `navbar`, `language-switcher` | `FRONTEND.md` |
| `src/components/providers/` | i18n, smooth scroll | `FRONTEND.md` |
| `src/components/craft/` | `Magnetic`, `Marquee`, `JourneyTitle`, `TechList`, `Reveal`, `SplitText`, `SectionHeader` | `FRONTEND.md` |
| `src/components/ascii/` | `AsciiStage`, the canvas; `Still`, a scene as a picture | `ASCII_ENGINE.md` |
| `src/components/kokonutui/` | Vendored `background-paths`, `ai-text-loading` | `FRONTEND.md` |
| `src/hooks/` | `use-journey` (pinned sections), `use-auto-resize-textarea` (chat composer) | `FRONTEND.md` |
| `src/lib/info/` | Experience, projects and logo data | `CONTENT_I18N.md` |
| `src/lib/translations/` | i18next setup and all EN/ES copy | `CONTENT_I18N.md` |
| `src/lib/motion/` | GSAP registration, `EASE`, `DUR`; the state and text of the journey | `FRONTEND.md` |
| `src/lib/ascii/` | The score, the drawing engine and the scenes | `ASCII_ENGINE.md` |
| `src/lib/sections.ts` | Order of the sections and the David AI switch | `SECTIONS.md` |
| `src/lib/interfaces.ts`, `utils.ts` | `Experience`, `Project`, `TechStack` types; `cn()` | `CONTENT_I18N.md`, `FRONTEND.md` |
| `src/database/` | Shared Mongo client and vector store | `BACKEND.md` |
| `src/scripts/` | `ingest-data.ts` | `RAG_PIPELINE.md` |
| `src/docs/` | The résumé PDF the RAG ingests; not documentation | `RAG_PIPELINE.md` |
| `public/` | Project images, README preview, downloadable CV | `CONTENT_I18N.md` |

Imports point one way: `app → components → hooks / lib`, and `app/api → database`.

## Documentation map

| Question | Document |
|---|---|
| What does each section show, and how does it behave? | `SECTIONS.md` |
| How do providers, styling, motion and shared components work? | `FRONTEND.md` |
| How does the ASCII canvas work, and how do I add a scene? | `ASCII_ENGINE.md` |
| How do I change copy, a job, a project or the CV? | `CONTENT_I18N.md` |
| What is the API contract, and how does it fail? | `BACKEND.md` |
| How does the AI answer, and how do I re-ingest the résumé? | `RAG_PIPELINE.md` |
| Why is this package here, and can I upgrade or remove it? | `DEPENDENCIES.md` |
| How do I set up, verify, deploy or troubleshoot? | `DEVELOPMENT.md` |
| What is already known to be broken or missing? | `KNOWN_ISSUES.md` |
| What may the page claim? | `PRODUCT.md` |
| What must it look like? | `DESIGN.md` |

Each fact lives in one document and the others link to it. Keep it that way when you edit them.
