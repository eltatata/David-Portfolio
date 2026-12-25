# Dependencies

What each package does here, where it is used and what to know before upgrading or removing it. Versions are the ones installed in December 2026; `package.json` and `bun.lock` are the source of truth.

Use **bun** for everything: `bun add`, `bun remove`, `bun install`.

## Framework

| Package | Version | Role |
|---|---|---|
| `next` | 16.5.3 (pinned) | App Router, build, fonts, images, metadata |
| `react`, `react-dom` | 19.3.1 (pinned) | UI |
| `typescript` | 6.0.3 | Strict type checking, run by the build |

## Interface

| Package | Version | Role | Used in |
|---|---|---|---|
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.5 | Styling; configured in CSS | `globals.css`, PostCSS |
| `gsap`, `@gsap/react` | 3.15.1, 2.1.2 | Animation, `ScrollTrigger`, `useGSAP` | Sections, navbar, craft |
| `lenis` | 1.3.32 | Smooth scroll | `SmoothScroll` |
| `i18next`, `react-i18next` | 27.2.16, 18.0.4 | Translations | Everything with copy |
| `lucide-react` | 1.96.0 | Interface icons | Sections, navbar |
| `react-icons` | 5.7.0 | Brand and technology icons | Sections, `lib/info` |
| `clsx`, `tailwind-merge` | 2.1.1, 3.7.3 | The `cn()` helper | `lib/utils.ts` |

## Monitoring

`@vercel/analytics` (2.0.1) and `@vercel/speed-insights` (2.1.1) are mounted in `layout.tsx` only when the `VERCEL` variable is set, which Vercel does during its builds. Their scripts don't exist anywhere else.

## Tooling

| Package | Role |
|---|---|
| `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react`, `globals` | Lint rules in `eslint.config.mts` |
| `jiti` | Lets ESLint load that TypeScript config; no direct import |
| `prettier`, `eslint-plugin-prettier`, `eslint-config-prettier` | Formatting as a lint rule. The last one is required by the plugin; no direct import |
| `@types/node`, `@types/react`, `@types/react-dom` | Types |

## Before you upgrade

- **TypeScript stays on 6.0.** The app builds with 7, but `typescript-eslint` 8.77 refuses to load with it, so `bun lint` stops working.
- **ESLint is on v10,** with `@eslint/js` on the same major. `eslint-plugin-react` 7.37.5 declares support only up to v9, but its rules work here; ignore the peer warning.
- **`i18next` and `react-i18next` move together.** `react-i18next` 18 requires `i18next` 27, and both ask for Node.js 22 or later.
- **`@types/node` follows the Node.js version in use** (26), not the newest release. Vercel sets its own Node.js version, so check it there too.
- **`react-icons` drops brand icons in minor versions.** 5.7 removed `SiOpenai`; the page uses `BsOpenai`, which has the same drawing. The build fails on a missing icon, but a redrawn one goes unnoticed.
- **Next.js can write an `AGENTS.md` during `next dev`.** `agentRules` and `experimental.agentUpgrade` are off in `next.config.ts` to prevent it.
- **Known vulnerabilities:** run `bun audit`. In December 2026 it reports none.

## Lint rules for Next.js

Neither the Next.js nor the React Hooks lint rules are installed, so `bun lint` doesn't check them. Both sets were run once from outside the project on 2026-12-25 and nothing was left to fix. To enable them, add `@next/eslint-plugin-next` and `eslint-plugin-react-hooks` to `eslint.config.mts`.

The React version is written in that file because `detect` makes `eslint-plugin-react` 7.37.5 crash with ESLint 10. Change it with each major of React.
