![David Tabares Seguro — portfolio](public/images/preview.png)

# David Tabares Seguro — Portfolio

Single-page portfolio built with Next.js 16 + React 19 on Bun. A journey travelled by scroll over a living ASCII canvas: Korea, a music studio, physics and code.

## Features

- **ASCII engine** — every scene is drawn in characters by a Web Worker on an `OffscreenCanvas`, with no graphics library.
- **Motion system** — GSAP + ScrollTrigger with Lenis: pinned sections whose text and canvas follow the same reversible timeline. With `prefers-reduced-motion` the page flows and each scene is a still picture.
- **EN/ES i18n** — one static page per language, `/` and `/es`, with a switcher that keeps your place. All copy ships in both languages.
- Vercel Analytics + Speed Insights.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + Lenis · i18next · Bun

## Quick start

> Always use **bun** — never npm/yarn/pnpm.

1. Install

```bash
bun install
```

2. Dev server

```bash
bun dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `bun dev` | Dev server at `localhost:3000` (Turbopack) |
| `bun run build` | Type check and production build |
| `bun run start` | Serves the last build |
| `bun lint` | ESLint flat config — Prettier runs as a rule, so formatting errors fail lint |

## Structure

```
src/
  app/                 layout, page, 404, sitemap, robots, globals.css
  components/
    sections/          hero, experience, projects, contact, footer
    navbar/            navbar, mobile menu, language switcher, pause button
    craft/             reusable composition and motion pieces
    ascii/             the canvas and its still pictures
    providers/         i18n, smooth scroll
  hooks/               pinned sections tied to the scroll
  lib/                 info (content data), translations, motion, ascii (engine and scenes), math
```

Key files: section order `src/lib/sections.ts` · design system `src/app/globals.css` · i18n `src/lib/translations/`.

## Documentation

Start with the architecture; it links to everything else.

| Document | Covers |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | System diagram, routes, folder map |
| [Sections](docs/SECTIONS.md) | What each section shows and how it behaves |
| [Frontend](docs/FRONTEND.md) | Providers, styling, motion, shared components |
| [ASCII engine](docs/ASCII_ENGINE.md) | The canvas, the score and the scenes |
| [Content and i18n](docs/CONTENT_I18N.md) | Changing copy, roles, projects or the CV |
| [Dependencies](docs/DEPENDENCIES.md) | What each package is for |
| [Development](docs/DEVELOPMENT.md) | Setup, checks, deployment, troubleshooting |
| [Known issues](docs/KNOWN_ISSUES.md) | Verified gaps and how to approach them |
| [Product](docs/PRODUCT.md) | Audience, positioning, what may be claimed |
| [Design](docs/DESIGN.md) | Visual system and its rules |

## Deploy

Deploy on Vercel. The site needs no environment variables.
