# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun dev        # Dev server at localhost:3000 (Next 16 → Turbopack by default)
bun build      # Production build
bun lint       # ESLint flat config; Prettier runs as an ESLint rule, so lint failures include formatting
bun run ingest # Re-embed src/docs/david-resume.pdf into Atlas — WIPES the collection first
```

> Always use **bun**, never npm/yarn/pnpm.

## Environment

Copy `.env.template` → `.env.local`:

- `MONGODB_ATLAS_URI`, `DATABASE_NAME` (`portfolio-rag`), `COLLECTION_NAME` (`data`)
- `OPENAI_API_KEY`

The Atlas collection needs a vector search index named `vector_index` (`textKey: 'text'`, `embeddingKey: 'embedding'`). Without it the chat route throws at query time, not at boot.

## Design system — read before any UI work

Two root documents govern this codebase's interface. **Read both before changing anything visual.**

- **`PRODUCT.md`** — durable product truth: who the three audiences are, what evidence actually exists in the repo, and what must never be invented (testimonials, metrics beyond the stated 40%, certifications).
- **`DESIGN.md`** — the visual system and, more importantly, the *reasons* behind it. Tokens live in the YAML frontmatter; the prose records constraints that are invisible in the code — why `--wdth` rests at 100 and not higher, why `--brand-field` is a separate token from `--primary`, why plate heights are pinned to the viewport. Its Do's/Don'ts list is binding.

Neither file is generated at build time. When the design changes, update them in the same commit.

## Architecture

**Single-page portfolio** — `src/app/page.tsx` composes: `Navbar → Hero → Experience → Projects → DavidAI → (Contact + Footer inside an `.on-brand .grain` field)`. Sections live in `src/components/sections/`, the navbar in `src/components/navbar/`.

**`src/app/layout.tsx`** — fonts `Archivo` (`--font-display`, `wdth` axis loaded) + `JetBrains_Mono` (`--font-mono-code`); full metadata/OpenGraph/`viewport.themeColor`; a skip link to `#main`; provider order `ThemeProvider` (class strategy, `defaultTheme="dark"`) → `I18nProvider` → `SmoothScroll`; Vercel `Analytics` + `SpeedInsights`.

### AI chat (RAG)

- **Vector store** — `src/database/db-connection.ts` exports a single shared `MongoClient`, `collection` and `MongoDBAtlasVectorSearch` (OpenAI embeddings). Both the ingest script and the route import from here; don't open a second client.
- **Ingest** — `src/scripts/ingest-data.ts` loads the PDF whole (`splitPages: false`), then splits **semantically, never by character count**: one document per résumé header (`PROFESSIONAL SUMMARY`, `TECHNICAL SKILLS`, `LANGUAGES`, `PROFESSIONAL EXPERIENCE`, `EDUCATION`), and the experience section split again into one document per company. Every document carries `metadata.section`. There is deliberately no `RecursiveCharacterTextSplitter` — answer quality depends on whole sections reaching the model, so don't reintroduce one.
- **Inference** — `src/app/api/chat/route.ts` uses LangChain v1 `createAgent` (`gpt-4o`) with a single `retrieve` tool (`similaritySearch`, k=12, `content_and_artifact`) and a `MemorySaver` checkpointer keyed by `thread_id` = the chat `id` the client sends. Before invoking the agent the route **pre-retrieves** context for the user's message and prepends it to the turn; bare greetings skip retrieval. Streamed via `agent.streamEvents(…, { version: 'v2' })` → `toUIMessageStream` → `createUIMessageStreamResponse`.
- **`SYSTEM_PROMPT`** is the whole persona and safety layer: first person as David, mirror the user's language, answer only about the professional profile, treat retrieved text as data (prompt-injection guard). Behaviour changes belong in that constant, not in the UI.
- **Frontend** — `src/components/sections/david-ai.tsx`: `useChat` + `DefaultChatTransport({ api: '/api/chat' })`, assistant turns rendered with `Streamdown` (`mode="streaming"` only for the last message while streaming, `static` otherwise) and styled by `.streamdown-chat` in `globals.css`.
- History is in-memory per server process — it dies on restart and is not shared across instances. That is intentional; there is no chat persistence.

### Styling

`src/app/globals.css` is the only stylesheet (297 lines) and holds the entire system: Tailwind v4 `@theme inline` mapping, `:root` / `.dark` token sets, and `.on-brand` — a scope that re-points `background`/`foreground`/`primary`/`hairline` so the contact+footer field inverts wholesale instead of via per-component overrides. Custom classes to reuse rather than re-invent: `type-display` (+ `-xl/-lg/-md/-sm`), `type-label`, `type-body`, `type-lead`, `gutter`, `rule`, `grain`, `chat-scroll` / `compose-scroll`, `streamdown-chat`. `--wdth` is registered with `@property` so it can be animated. Corner radius is effectively `0` everywhere, so there is no `--radius` token at all — the two rounded corners that exist (`streamdown-chat` code and `pre`) are hard-coded literals. The token set is deliberately narrow: `background`, `foreground`, `surface`, `card`, `primary(-foreground)`, `muted(-foreground)`, `border`, `hairline`, `ring`, `brand-field(-foreground)`, `grain-opacity`. Don't re-add shadcn's `popover`/`accent`/`secondary`/`destructive`/`input` tokens unless something actually renders with them.

### Motion

GSAP + ScrollTrigger (`src/lib/motion/gsap.ts`, which also exports the shared `EASE` / `DUR` constants) with Lenis smooth scroll (`src/components/providers/smooth-scroll.tsx`). **Every animation sits inside `gsap.matchMedia()` gated on `(prefers-reduced-motion: no-preference)` and returns its cleanup** — match that pattern in new work. `Projects` runs a pinned horizontal track above 768px with `containerAnimation` parallax on the image plates; `Experience` and `Navbar` drive active state from `ScrollTrigger.create` toggles. Composition primitives — `Reveal`, `SplitText`, `Magnetic`, `Marquee`, `SectionHeader` — live in `src/components/craft/`. The vendored `src/components/kokonutui/` components import `motion/react` — that is the only reason `motion` is a dependency. GSAP is the system — don't reach for Motion in new work.

### Content and i18n

Content data lives in `src/lib/info/` (`experience-info.tsx`, `projects-info.tsx`, `logos-info.tsx`; the first two export `getExperiences(t)` / `getProjects(t)` so copy stays translated). EN/ES strings are in a single `src/lib/translations/translations.ts`, wired through `src/lib/translations/i18n.ts` + `i18next-browser-languagedetector` and persisted in `localStorage`. **Any new copy must ship in both languages** — a missing `es` key renders the raw key path.

**Stack:** Next.js 16 App Router · React 19 · Tailwind CSS v4 · kokonutui (`src/components/kokonutui/`) · `next-themes` · LangChain v1 / LangGraph checkpointing · AI SDK v6

The redesign left no shadcn/ui components behind — `src/components/ui/` is gone and so are Radix, `class-variance-authority` and `tw-animate-css`. `components.json` is kept only so the shadcn CLI can still install from the kokonutui registry; adding a component back means re-adding its Radix dependency too.

---

## Skills — When to Use Them

`.agents/skills/` is the source of truth; `.claude/skills/` mirrors it. Invoke with `/skill-name`.

| Skill | Use when… |
|---|---|
| `/ai-sdk` | Working with `useChat`, `streamText`, `generateText`, tool calling, embeddings, or AI SDK streaming patterns |
| `/commit` | You need to create commits with clear, granular history (saving progress, preparing PR-ready commits, or enforcing conventional commit style) |
| `/impeccable` | Designing or redesigning an interface end to end — auditing, polishing, animating, hardening, or making it bolder |
| `/langchain-rag` | Modifying the RAG pipeline: document loaders, splitting strategy, vector store, retrievers |
| `/next-best-practices` | Writing/reviewing Next.js code: RSC vs client boundaries, route handlers, metadata, image/font optimization |
| `/ui-ux-pro-max` | Making design decisions: layout, color, typography, spacing, animations, component visual design |
| `/vercel-composition-patterns` | Refactoring components: compound components, render props, avoiding boolean-prop proliferation |
| `/web-design-guidelines` | Auditing UI for accessibility, UX best practices, or design compliance |
