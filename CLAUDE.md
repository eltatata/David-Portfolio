# CLAUDE.md

Bilingual (EN/ES) single-page portfolio with a RAG chatbot that speaks as David.

**Stack:** Next.js 16 App Router · React 19 · TypeScript (strict) · Tailwind CSS v4 · GSAP + Lenis · i18next · AI SDK v6 · LangChain v1 / LangGraph · MongoDB Atlas Vector Search

## Commands

Always use **bun**, never npm/yarn/pnpm.

```bash
bun dev         # Dev server at localhost:3000 (Turbopack)
bun run build   # Production build (plain `bun build` invokes Bun's own bundler, not Next)
bun lint        # ESLint; Prettier runs as a rule, so formatting errors fail lint
bun run ingest  # Re-embed the résumé into Atlas — WIPES the collection first; never run unasked
```

There is no test suite. Before calling a code change done, run `bun lint` and `bun run build`.

## Documentation

Read the relevant document **before** working in its area, and update it in the same change when you alter what it describes.

| Document | Read it before… |
|---|---|
| `docs/ARCHITECTURE.md` | starting on an unfamiliar area; it maps the system and every other document |
| `docs/SECTIONS.md` | changing what a page section or the navbar shows or does |
| `docs/FRONTEND.md` | touching providers, styling, motion or shared components |
| `docs/ASCII_ENGINE.md` | touching the canvas, a scene or the length of a section |
| `docs/CONTENT_I18N.md` | changing copy, roles, projects, the CV or translations |
| `docs/BACKEND.md` | touching the API contract, database connection or environment variables |
| `docs/RAG_PIPELINE.md` | touching the agent, prompt, retrieval, embeddings or ingest |
| `docs/DEPENDENCIES.md` | adding, upgrading or removing a package |
| `docs/DEVELOPMENT.md` | setting up, verifying, deploying or troubleshooting |
| `docs/KNOWN_ISSUES.md` | fixing a bug, or relying on behaviour that looks wrong |
| `docs/PRODUCT.md` | writing copy or changing what the page claims; lists what must never be invented |
| `docs/DESIGN.md` | any visual change; its Do's/Don'ts are binding |

- All project documentation goes in `/docs`, flat, named `UPPER_SNAKE_CASE.md` (e.g. `EXAMPLE_TEST.md`). Only `README.md` and this file stay at the root.
- `CLAUDE.md` is the only agent instructions file. Never create an `AGENTS.md`.
- Keep this file to rules that apply to every task; put detail in `/docs`.

## Where code goes

Keep the current organization of `src/`. Don't add top-level folders or move files unless asked.

| Path | Responsibility |
|---|---|
| `src/app/` | Routes, layouts, metadata, `globals.css`. Composition only, no business logic |
| `src/app/api/*/route.ts` | HTTP boundary: parse, validate, delegate, respond |
| `src/components/sections/` | Page sections, one per file |
| `src/components/navbar/`, `providers/` | Navigation; app-wide client providers |
| `src/components/craft/` | Reusable composition and motion primitives |
| `src/components/ascii/` | The ASCII canvas and its still pictures |
| `src/components/kokonutui/` | Vendored from the registry; edit only when necessary |
| `src/database/` | The one shared Mongo client and vector store. Server only |
| `src/hooks/` | Reusable client hooks |
| `src/lib/` | Content data, types, translations, motion config, the ASCII engine, pure helpers |
| `src/scripts/` | CLI scripts run with bun, never imported by the app |
| `src/docs/` | The résumé PDF the RAG ingests. Not documentation |

## Code rules

**Simplicity**
- Write the simplest code that fully solves the problem. No speculative options, layers or abstractions; extract one when a second real use appears.
- Look for an existing component, hook, helper or CSS class before writing a new one.
- Prefer early returns to nested conditionals, and small functions with one job and a descriptive name.
- Keep changes scoped to the task. Delete the code your change leaves unused; don't refactor unrelated code.
- Don't add a dependency when the platform, Next.js or an installed package covers it.

**Separation of responsibilities**
- Components render, hooks hold reusable client behaviour, `lib/` holds data and pure logic, `database/` holds data access.
- Dependencies point one way: `app → components → hooks/lib`. `lib/` never imports from `components/` or `app/`.
- Split a component when it mixes unrelated concerns, not because it reached some line count.

**TypeScript**
- No `any` and no `as` casts to silence errors. Use `unknown` and narrow.
- Validate external input (request bodies, form data, third-party responses) with `zod` at the boundary, and infer types from the schema.
- Import across folders with `@/`. Files are `kebab-case`, components `PascalCase`, hooks `useX`.

**Errors and comments**
- Handle errors at boundaries. Log detail on the server and return a generic message to the client; never swallow an error silently.
- Comment only the *why* that the code cannot show.

## Next.js rules

**Server vs client rendering**
- Server Components are the default. Add `'use client'` only for state, effects, event handlers, browser APIs, or hooks that need them (`useTranslation`, GSAP, `useChat`).
- Put the client boundary as low in the tree as possible. Keep `page.tsx` and `layout.tsx` as Server Components, and pass server content into client wrappers through `children`.
- Client Components are still server-rendered on first load, so the first render must match the server: no `window`, `localStorage`, `Date.now()` or `Math.random()` during render. Read them in an effect or handler.
- Props that cross the server → client boundary must be serializable.
- The current sections are client components because they use i18n and GSAP. Don't convert them as a side effect of other work.

**Data fetching**
- Fetch in Server Components, directly from the data layer. Don't call your own Route Handlers from the server, and don't fetch initial data in `useEffect`.
- Run independent requests with `Promise.all`; wrap slow parts in `<Suspense>` so they don't block the page.
- Keep the page static unless it needs request data. `cookies()`, `headers()` and `searchParams` make rendering dynamic; they and `params` are async, so `await` them.
- Decide caching explicitly for each fetch or query, and revalidate after mutations.

**Server Actions vs Route Handlers**
- **Server Action** (`'use server'`): mutations triggered by this app's own UI, such as forms. Actions are public endpoints: validate input and check authorization inside each one, and return expected errors as values.
- **Route Handler** (`route.ts`): streaming, webhooks, or endpoints consumed over HTTP. The chat is one because `useChat` needs a stream.
- Never use a Server Action to read data, and don't build both for the same operation.
- Keep both thin; move logic that grows into `lib/` or `database/`.

**Secrets**
- Never import `src/database/` or read secrets from a client module. Only `NEXT_PUBLIC_*` variables may reach the browser.
- When you add a variable, add it to `.env.template` with a placeholder. Never commit real values.

**Platform**
- Use `next/image`, `next/font`, `next/link` and the Metadata API rather than raw equivalents.
- Load heavy, below-the-fold client code with `next/dynamic` when it measurably reduces the bundle.

## Project invariants

- New copy ships in **both** `en` and `es`; a missing key renders the raw key path.
- The site has one theme, dark. Every UI change works on mobile, by keyboard and with reduced motion.
- GSAP is the motion system. Every animation is gated on `prefers-reduced-motion` and cleans up after itself.
- Use the existing design tokens and `type-*` classes; no hard-coded colors.
- Never invent portfolio facts such as metrics, testimonials or certifications.

## Skills

`.agents/skills/` is the source of truth and `.claude/skills/` mirrors it. Use the matching skill when a task falls in its area, notably `next-best-practices` for Next.js code, `ai-sdk` for the chat, and `impeccable` for interface work. Where a skill conflicts with this file or `/docs`, the project's rules win.
