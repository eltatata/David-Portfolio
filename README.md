![David Tabares Seguro — portfolio](public/images/preview.png)

# David Tabares Seguro — Portfolio

Single-page portfolio built with Next.js 16 + React 19 on Bun. A journey travelled by scroll over a living ASCII canvas: Korea, a music studio, physics and code. It also holds **David AI**, a RAG chatbot trained on my own résumé, built but not on show at the moment.

## Features

- **David AI (RAG)** — LangChain v1 / LangGraph agent (`gpt-4o`) over MongoDB Atlas Vector Search with OpenAI embeddings, streamed into the UI with the AI SDK.
- **ASCII engine** — every scene is drawn in characters by a Web Worker on an `OffscreenCanvas`, with no graphics library.
- **Motion system** — GSAP + ScrollTrigger with Lenis: pinned sections whose text and canvas follow the same reversible timeline. With `prefers-reduced-motion` the page flows and each scene is a still picture.
- **EN/ES i18n** — i18next with a language switcher. All copy ships in both languages.
- Vercel Analytics + Speed Insights.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + Lenis · LangChain v1 / LangGraph · AI SDK v6 · MongoDB Atlas Vector Search · i18next · Bun

## Quick start

> Always use **bun** — never npm/yarn/pnpm.

1. Install

```bash
bun install
```

2. Env vars — copy `.env.template` → `.env`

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
    navbar/            navbar, language switcher
    craft/             reusable composition and motion pieces
    ascii/             the canvas and its still pictures
    providers/         i18n, smooth scroll
  database/            shared Mongo client + vector store
  lib/                 info (content data), translations, motion, ascii (engine and scenes)
  scripts/             ingest-data.ts
```

Key files: chat API `src/app/api/chat/route.ts` · vector store `src/database/db-connection.ts` · ingest `src/scripts/ingest-data.ts` · design system `src/app/globals.css` · i18n `src/lib/translations/`.

## Documentation

Start with the architecture; it links to everything else.

| Document | Covers |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | System diagram, routes, folder map |
| [Sections](docs/SECTIONS.md) | What each section shows and how it behaves |
| [Frontend](docs/FRONTEND.md) | Providers, styling, motion, shared components |
| [ASCII engine](docs/ASCII_ENGINE.md) | The canvas, the score and the scenes |
| [Content and i18n](docs/CONTENT_I18N.md) | Changing copy, roles, projects or the CV |
| [Backend](docs/BACKEND.md) | Chat API, database, environment variables |
| [RAG pipeline](docs/RAG_PIPELINE.md) | Ingest, retrieval, agent and persona |
| [Dependencies](docs/DEPENDENCIES.md) | What each package is for |
| [Development](docs/DEVELOPMENT.md) | Setup, checks, deployment, troubleshooting |
| [Known issues](docs/KNOWN_ISSUES.md) | Verified gaps and how to approach them |
| [Product](docs/PRODUCT.md) | Audience, positioning, what may be claimed |
| [Design](docs/DESIGN.md) | Visual system and its rules |

## Notes

- Chat history lives in an in-memory `MemorySaver` keyed per thread — it resets on server restart and is not shared across instances. That's intentional; there is no chat persistence.
- The agent's persona and prompt-injection guard live in the `SYSTEM_PROMPT` constant in the chat route; behaviour changes belong there, not in the UI.

## Deploy

Deploy on Vercel and set the env vars above.
