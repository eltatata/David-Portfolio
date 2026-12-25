# Content and i18n

Where every word and fact on the page lives, and how to change it. `PRODUCT.md` decides what may be claimed.

## Where content lives

| Content | File |
|---|---|
| All copy, EN and ES | `src/lib/translations/translations.ts` |
| Role order, job titles and tech stacks | `src/lib/info/experience-info.tsx` |
| Project order, links, images and tech stacks | `src/lib/info/projects-info.tsx` |
| Logos in the hero marquee | `src/lib/info/logos-info.tsx` |
| Contact channels | `src/components/sections/contact.tsx` |
| Page title and SEO description (English only) | `src/app/layout.tsx` |
| Project screenshots | `public/images/*.webp` |
| Downloadable CV | `public/docs/CV David Tabares Seguro 2025-3.pdf` |
| Résumé the chatbot reads | `src/docs/david-resume.pdf` |

The `info` files hold structure and icons; the text comes from translations. That is why they export functions, `getExperiences(t)` and `getProjects(t)`, instead of constants. `logosInfo` is a plain constant because brand names aren't translated. Its `href` values are not rendered.

## How translation works

`src/lib/translations/i18n.ts` registers both languages under one namespace, `common`, with English as the fallback.

```tsx
const { t } = useTranslation();
t('contact.title');
t('chat.suggestions', { returnObjects: true }) as string[]; // arrays and objects
```

- `en` and `es` must have the same shape. TypeScript does not check this.
- A key missing in `es` falls back to English. A key missing in both renders its own path on screen.
- `fallbackLng` can hide a forgotten translation, so check both languages in the browser.

**Current language behaviour:** every page load starts in English. `lng: 'en'` in the setup turns off browser detection and overwrites the stored choice, so the switcher only lasts until the next reload. `<html lang>` follows the switcher. See `KNOWN_ISSUES.md`.

Some strings are not translated today: the "Language" and "Sections" labels, the skip link and the image `alt` suffix.

## Recipes

### Change copy

Edit the key under both `en` and `es`. Spanish usually runs longer, so check headlines and buttons on mobile.

### Add a role

Roles are numbered newest first: `job1` is the most recent.

1. In `translations.ts`, renumber the existing jobs and add the new `job1` in **both** languages with `company`, `period` and `description`.
2. If the job title is new, add it as a key directly under `experience`, in both languages.
3. In `experience-info.tsx`, add the entry at the top and renumber the `jobN` references below it.
4. For an ongoing role, end `period` with `Present` / `Presente`; that shows the "Current" badge. Close the previous role if it ended.
5. Update the evidence list in `PRODUCT.md`.
6. Change `EXPERIENCE.count` in `src/lib/ascii/score.ts` and add the role's instrument in the same position (see "Change or add a scene" in `ASCII_ENGINE.md`). In `experience.tsx`, the index has one column per role: change `grid-cols-6`.
7. Update both PDFs and re-ingest (below), or the chatbot will contradict the page.

### Add a project

1. Add `projects.items.<key>` with `title` and `description` in both languages.
2. Put a `.webp` screenshot in `public/images/`. It shows in a 2:1 plate: a taller image pans from top to bottom when the page is pinned and shows whole when it flows, so nothing needs cropping.
3. Add the entry to `projects-info.tsx`. `github` is required and `link` is optional.
4. Update `PRODUCT.md`.
5. Change `PROJECTS.count` in `src/lib/ascii/score.ts` and add its phenomenon to `PHENOMENA`, in the same order (`ASCII_ENGINE.md`).

### Update the CV

There are two PDFs with different jobs, and nothing keeps them in sync:

| File | Used for |
|---|---|
| `public/docs/CV David Tabares Seguro 2025-3.pdf` | The hero's download button |
| `src/docs/david-resume.pdf` | The chatbot's knowledge |

1. Replace both files. If you rename the public one, update the `href` in `hero.tsx`.
2. Keep the section headers the ingest expects (`RAG_PIPELINE.md`).
3. Run `bun run ingest`. It wipes the vector collection first, so agents must not run it unless asked.
