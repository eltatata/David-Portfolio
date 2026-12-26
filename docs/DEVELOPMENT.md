# Development

Setting up, checking, deploying and troubleshooting.

## Setup

You need [Bun](https://bun.sh). There are no environment variables to set.

```bash
bun install
bun dev   # http://localhost:3000
```

## Commands

| Command | What it does |
|---|---|
| `bun dev` | Development server with Turbopack |
| `bun run build` | Type check and production build. `bun build` is a different tool |
| `bun run start` | Serves the last build |
| `bun lint` | ESLint, including Prettier formatting |
| `bun lint --fix` | Also fixes formatting |

## Checking a change

There are no automated tests and no CI. Before calling a code change done:

1. `bun lint` and `bun run build` pass.
2. For interface changes, look at the page in:
   - English (`/`) and Spanish (`/es`), and changing between them halfway down
   - 1920×1080, 1440×900, 1366×768, 390×844 and 360×800, scrolling down and back up
   - reduced motion, emulated in the browser's rendering tools
   - keyboard only
3. For changes to the canvas, the entrance, fonts or layout, run Lighthouse against `bun run build` and `bun run start`, never the dev server. The target is 100 in the four categories on mobile, desktop and a 1366×768 desktop viewport, taking the median of five runs. Don't add Lighthouse to the project.
4. After removing or moving code, `bunx knip` lists unused files, exports and packages. Ignore what it says about `.agents/`, and don't add it to the project.
5. Update the document that describes what you changed.

Documentation-only changes need none of the first four.

## Code conventions

`CLAUDE.md` holds the rules. The formatter uses single quotes, semicolons, trailing commas and two spaces. Import across folders with `@/`, which maps to `src/`.

Commits follow the `type: description` form, for example `fix: …`, `feat: …` or `docs: …`, one logical change each.

## Deployment

The site runs on Vercel at `https://david-portfolio-steel.vercel.app`, the address set as `SITE_URL` in `src/lib/info/profile.ts`. The repository has no `vercel.json` or workflow files, so build settings live in the Vercel dashboard. If the domain changes, update `SITE_URL`: the canonical addresses, the sitemap and the share images come from it.

## Troubleshooting

| Symptom | Cause |
|---|---|
| The build rejects a key passed to `t()`, or the `es` object | The key is missing in `translations.ts`, in one language or in both |
| Scroll animations fire at the wrong place | Something changed the page height without `ScrollTrigger.refresh()` |
| Analytics don't load in local builds | Expected; they are mounted only when `VERCEL` is set |
| `EPERM` errors on `.next` in Windows | Another process is holding the folder; stop the other server |

## Agent skills

`.agents/skills/` holds the agent skills and `.claude/skills/` is a full copy of it for Claude Code. When you add, update or remove a skill, do it in both. `skills-lock.json` records the ones installed from other repositories.
