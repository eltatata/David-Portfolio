# Dependencies

What each package does here, where it is used and what to know before upgrading or removing it. Versions are the ones installed in December 2026; `package.json` and `bun.lock` are the source of truth.

Use **bun** for everything: `bun add`, `bun remove`, `bun install`.

## Framework

| Package | Version | Role |
|---|---|---|
| `next` | 16.5.3 (pinned) | App Router, build, fonts, images, metadata |
| `react`, `react-dom` | 19.3.1 (pinned) | UI; the theme toggle uses `flushSync` |
| `typescript` | 6.0.3 | Strict type checking, run by the build |

## AI and data

| Package | Version | Role | Used in |
|---|---|---|---|
| `langchain` | 1.2.39 | `createAgent`, `tool` | Chat route |
| `@langchain/langgraph` | 1.2.6 | `MemorySaver` | Chat route |
| `@langchain/core` | 1.1.38 | `Document` types; shared base of every LangChain package | Route, ingest |
| `@langchain/openai` | 1.4.1 | Chat model and embeddings | Route, database |
| `@langchain/mongodb` | 1.1.0 | Atlas vector store | Database |
| `@langchain/community` | 1.1.27 | `PDFLoader` | Ingest |
| `pdf-parse` | 1.1.4 | Loaded by `PDFLoader` at run time; no direct import | Ingest |
| `mongodb` | 6.21.0 | Database driver | Database |
| `ai` | 6.0.143 | Message types, stream response, chat transport | Route, David AI |
| `@ai-sdk/react` | 3.0.145 | `useChat` | David AI |
| `@ai-sdk/langchain` | 2.0.149 | Converts agent events to the AI SDK stream | Route |
| `streamdown` | 2.5.0 | Renders Markdown while it streams | David AI |
| `zod` | 4.3.6 | Schema of the `retrieve` tool | Route |

## Interface

| Package | Version | Role | Used in |
|---|---|---|---|
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.5 | Styling; configured in CSS | `globals.css`, PostCSS |
| `gsap`, `@gsap/react` | 3.15.1, 2.1.2 | Animation, `ScrollTrigger`, `useGSAP` | Sections, navbar, craft |
| `lenis` | 1.3.32 | Smooth scroll | `SmoothScroll` |
| `motion` | 15.0.3 | Vendored components only | `AITextLoading`, `SlicedText` |
| `next-themes` | 0.4.6 | Dark and light theme | Provider, toggle |
| `i18next`, `react-i18next` | 27.2.16, 18.0.4 | Translations | Everything with copy |
| `i18next-browser-languagedetector` | 8.3.2 | Stores the language; detection is currently off | `i18n.ts` |
| `lucide-react` | 1.96.0 | Interface icons | Sections, navbar |
| `react-icons` | 5.7.0 | Brand and technology icons | Sections, `lib/info` |
| `clsx`, `tailwind-merge` | 2.1.1, 3.7.3 | The `cn()` helper | `lib/utils.ts` |

## Monitoring

`@vercel/analytics` (2.0.1) and `@vercel/speed-insights` (2.1.1) are mounted in `layout.tsx`. Their scripts exist only on Vercel, so a local production server logs two harmless 404s.

## Tooling

| Package | Role |
|---|---|
| `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react`, `globals` | Lint rules in `eslint.config.mts` |
| `jiti` | Lets ESLint load that TypeScript config; no direct import |
| `prettier`, `eslint-plugin-prettier`, `eslint-config-prettier` | Formatting as a lint rule. The last one is required by the plugin; no direct import |
| `@types/node`, `@types/react`, `@types/react-dom` | Types |

The three Prettier packages are listed under `dependencies` but are only needed in development.

## Before you upgrade

- **`pdf-parse` stays on v1.** The installed `PDFLoader` rejects v2, even though `@langchain/community` lists 2.4.5 as its peer version. Ignore that warning.
- **LangChain packages move together.** They share `@langchain/core`; two copies of it cause type errors and failed `instanceof` checks.
- **AI SDK packages move together.** `ai`, `@ai-sdk/react` and `@ai-sdk/langchain` share the stream format.
- **`@langchain/openai` sets the default embedding model.** If it changes, stored vectors stop matching and need a re-ingest. See `RAG_PIPELINE.md`.
- **`next` and `eslint-config-next`** are pinned to the same version.
- **TypeScript stays on 6.0.** The app builds with 7, but `typescript-eslint` 8.77 refuses to load with it, so `bun lint` stops working.
- **ESLint is on v10,** with `@eslint/js` on the same major. `eslint-plugin-react` 7.37.5 declares support only up to v9, but its rules work here; ignore the peer warning.
- **`i18next` and `react-i18next` move together.** `react-i18next` 18 requires `i18next` 27, and both ask for Node.js 22 or later.
- **`@types/node` follows the Node.js version in use** (26), not the newest release. Vercel sets its own Node.js version, so check it there too.
- **`react-icons` drops brand icons in minor versions.** 5.7 removed `SiOpenai`; the page uses `BsOpenai`, which has the same drawing. The build fails on a missing icon, but a redrawn one goes unnoticed.
- **Next.js can write an `AGENTS.md` during `next dev`.** `agentRules` and `experimental.agentUpgrade` are off in `next.config.ts` to prevent it.
- **Known vulnerabilities:** run `bun audit`. In December 2026 every remaining advisory came from the "AI and data" packages, which are upgraded separately. The command groups paths by package name, so it also lists tools that already use a patched copy.

## Not used

A search of the source and config files found no use of these, directly or through a peer:

- `eslint-config-next`: installed but not part of `eslint.config.mts`, so Next.js lint rules don't run.
- `@eslint/eslintrc`: left over from the older config format.

Neither affects the app. Enabling the Next.js rules may be better than removing the package.
