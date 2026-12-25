![David Tabares Seguro — portfolio](public/images/preview.png)

# David Tabares Seguro — Portfolio

Single-page portfolio built with Next.js 16 + React 19 on Bun. Monumental variable type, GSAP scroll choreography, and **David AI** — a RAG chatbot trained on my own résumé that answers questions about my experience in the visitor's language.

## Features

- **David AI (RAG)** — LangChain v1 / LangGraph agent (`gpt-4o`) over MongoDB Atlas Vector Search with OpenAI embeddings, streamed into the UI with the AI SDK.
- **Motion system** — GSAP + ScrollTrigger with Lenis smooth scroll: pinned horizontal projects track, scroll-driven reveals, magnetic hovers. Every animation is gated on `prefers-reduced-motion`.
- **EN/ES i18n** — i18next with browser detection, a language switcher, and `localStorage` persistence. All copy ships in both languages.
- **Dark / light theme** — `next-themes` over a narrow OKLCH token set, fully resolved in both modes.
- Vercel Analytics + Speed Insights.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + Lenis · LangChain v1 / LangGraph · AI SDK v6 · MongoDB Atlas Vector Search · i18next · Bun

## Quick start

> Always use **bun** — never npm/yarn/pnpm.

1. Install

```bash
bun install
```

2. Env vars — copy `.env.template` → `.env.local`

```bash
OPENAI_API_KEY=your_openai_api_key
MONGODB_ATLAS_URI=your_mongodb_connection_string
DATABASE_NAME=portfolio-rag
COLLECTION_NAME=data
```

The Atlas collection needs a vector search index named `vector_index` (`textKey: 'text'`, `embeddingKey: 'embedding'`). Without it the chat route throws at query time, not at boot.

3. Ingest the résumé for RAG

Place the PDF at `src/docs/david-resume.pdf` and run:

```bash
bun run ingest
```

> This **wipes the collection** before re-embedding. The PDF is split semantically — one document per résumé header, and the experience section split again per company — never by character count.

4. Dev server

```bash
bun dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `bun dev` | Dev server at `localhost:3000` (Turbopack) |
| `bun run build` | Production build |
| `bun lint` | ESLint flat config — Prettier runs as a rule, so formatting errors fail lint |
| `bun run ingest` | Re-embed the résumé PDF into Atlas (wipes the collection first) |

## Structure

```
src/
  app/                 layout, page, globals.css, api/chat/route.ts
  components/
    sections/          hero, experience, projects, david-ai, contact, footer
    navbar/            navbar, theme toggler, language switcher
    craft/             Reveal, SplitText, Magnetic, Marquee, SectionHeader
    providers/         theme, i18n, smooth scroll
  database/            shared Mongo client + vector store
  lib/                 info (content data), translations, motion/gsap
  scripts/             ingest-data.ts
```

Key files: chat API `src/app/api/chat/route.ts` · vector store `src/database/db-connection.ts` · ingest `src/scripts/ingest-data.ts` · design system `src/app/globals.css` · i18n `src/lib/translations/`.

Project documentation lives in `docs/`:

- `docs/ARCHITECTURE.md` — page composition, styling, motion, content and i18n
- `docs/RAG_PIPELINE.md` — ingest, vector store and chat route
- `docs/PRODUCT.md` and `docs/DESIGN.md` — govern any UI work; read both before changing anything visual

## Notes

- Chat history lives in an in-memory `MemorySaver` keyed per thread — it resets on server restart and is not shared across instances. That's intentional; there is no chat persistence.
- The agent's persona and prompt-injection guard live in the `SYSTEM_PROMPT` constant in the chat route; behaviour changes belong there, not in the UI.

## Deploy

Deploy on Vercel and set the env vars above.
