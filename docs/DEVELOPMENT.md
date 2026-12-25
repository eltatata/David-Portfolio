# Development

Setting up, checking, deploying and troubleshooting.

## Setup

You need [Bun](https://bun.sh), a MongoDB Atlas cluster and an OpenAI key with available credit.

```bash
bun install
cp .env.template .env   # then fill in the values
bun dev                 # http://localhost:3000
```

Use `.env`, not `.env.local`: `.gitignore` covers only `.env`, so `.env.local` could be committed with your secrets.

The page renders without working credentials; only the chat needs them. The variables must still exist or `bun run build` fails. See `BACKEND.md` for each one and for the Atlas index.

On an empty database, run `bun run ingest` once. It wipes the collection, so don't run it against a populated one without meaning to.

## Commands

| Command | What it does |
|---|---|
| `bun dev` | Development server with Turbopack |
| `bun run build` | Type check and production build. `bun build` is a different tool |
| `bun run start` | Serves the last build |
| `bun lint` | ESLint, including Prettier formatting |
| `bun lint --fix` | Also fixes formatting |
| `bun run ingest` | Rebuilds the chatbot's knowledge; destructive |

## Checking a change

There are no automated tests and no CI. Before calling a code change done:

1. `bun lint` and `bun run build` pass.
2. For interface changes, look at the page in:
   - English and Spanish
   - 1920×1080, 1440×900, 1366×768, 390×844 and 360×800, scrolling down and back up
   - reduced motion, emulated in the browser's rendering tools
   - keyboard only
3. For chat changes, ask the questions listed at the end of `RAG_PIPELINE.md`.
4. For changes to the canvas, the entrance, fonts or layout, run Lighthouse against `bun run build` and `bun run start`, never the dev server. The target is 100 in the four categories on mobile, desktop and a 1366×768 desktop viewport, taking the median of five runs. Don't add Lighthouse to the project.
5. Update the document that describes what you changed.

Documentation-only changes need none of the first four.

## Code conventions

`CLAUDE.md` holds the rules. The formatter uses single quotes, semicolons, trailing commas and two spaces. Import across folders with `@/`, which maps to `src/`.

Commits follow the `type: description` form, for example `fix: …`, `feat: …` or `docs: …`, one logical change each.

## Deployment

The site runs on Vercel at `https://david-portfolio-eltatata.vercel.app`, the address set as `SITE_URL` in `src/app/layout.tsx`. The repository has no `vercel.json` or workflow files, so build settings and variables live in the Vercel dashboard.

- Set the four environment variables there before building.
- The ingest is not part of a deploy. Run it by hand after changing the résumé; production uses the new data at once if it shares the database.
- If the domain changes, update `SITE_URL`.

## Troubleshooting

| Symptom | Cause |
|---|---|
| Build fails with `Missing MONGODB_ATLAS_URI, DATABASE_NAME or COLLECTION_NAME` | A variable is missing; the build imports the chat route |
| Chat "thinks" for a long time, then nothing | Read the server log. `credit_balance_exhausted` means the OpenAI account has no credit; the UI doesn't show errors |
| "hola" works but real questions fail | Atlas or embeddings: check the URI, network access and that `vector_index` exists |
| Chat says it has no information about something on the page | The résumé PDF is older than the page |
| Raw text such as `chat.title` on screen | The key is missing in `translations.ts` |
| Scroll animations fire at the wrong place | Something changed the page height without `ScrollTrigger.refresh()` |
| Analytics don't load in local builds | Expected; they are mounted only when `VERCEL` is set |
| `EPERM` errors on `.next` in Windows | Another process is holding the folder; stop the other server |

## Agent skills

`.agents/skills/` holds the agent skills and `.claude/skills/` exposes them to Claude Code. Some entries in `.claude/skills/` are committed as symbolic links. With `core.symlinks` off, common on Windows, Git writes them as small text files and those skills don't load. If an entry there is a file instead of a folder, read the skill from `.agents/skills/`.
