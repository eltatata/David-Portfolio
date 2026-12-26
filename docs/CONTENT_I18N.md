# Content and i18n

Where every word and fact on the page lives, and how to change it. `PRODUCT.md` decides what may be claimed.

## Where content lives

| Content | File |
|---|---|
| All copy, EN and ES | `src/lib/translations/translations.ts` |
| Role order, job titles, tech stacks and which role is current | `src/lib/info/experience-info.ts` |
| Project order, links, images and tech stacks | `src/lib/info/projects-info.ts` |
| Name and icon of every technology | `src/lib/info/tech.ts` |
| Logos in the hero marquee | `src/lib/info/logos-info.ts` |
| Name, site address, GitHub and LinkedIn | `src/lib/info/profile.ts` |
| Contact channels | `src/components/sections/contact.tsx` |
| Page title and SEO description | `meta` in `translations.ts` |
| Image shown when the link is shared | `src/app/[[...lang]]/share-en.png` and `share-es.png`; their text is `meta.shareAlt` |
| Structured data (JSON-LD) | `src/lib/structured-data.ts`, built from the content above |
| Project screenshots | `public/images/*.webp` |
| Downloadable CV | `public/docs/CV David Tabares Seguro 2027.pdf` |

The `info` files hold structure and icons; the text comes from translations. That is why roles and projects are functions, `getExperiences(t)` and `getProjects(t)`, instead of constants. Technologies are plain constants because brand names aren't translated: add one to `TECH` and refer to it from every list that needs it.

## How translation works

`src/lib/translations/i18n.ts` creates one i18next instance per language, with one namespace, `common`. An instance never changes language, so the two pages can't mix on the server.

```tsx
const { t } = useTranslation();
t('contact.title');
t('about.display.lines', { returnObjects: true }); // arrays and objects
```

- `es` has the type of `en`, so a key that is missing or extra in one language fails the build.
- `i18n.ts` gives those types to `t()`: it only accepts keys that exist and it returns the right type. Never cast its result.
- The types can't tell whether a text is really translated, so check both languages in the browser.

### The language is the address

`/` is English and `/es` is Spanish (`PATHS` in `languages.ts`). Each one is a complete page, with its own title, description, canonical and share image, and names the other through `hreflang` and the sitemap.

- **The switcher** is two links. A plain click replaces the address with `history.replaceState`, so the page changes language without reloading or losing its place. Opened in a new tab, or without scripts, they are normal links.
- **Nobody is redirected** by the language of their browser. It is on purpose: Google advises against it, since its crawler might never see the other version. Share `/es` with Spanish speakers.

## Recipes

### Change copy

Edit the key under both `en` and `es`. Spanish usually runs longer, so check headlines and buttons on mobile. The hero headline is sized so that its second line, 15 characters, fits a phone without wrapping.

### Add a role

Roles are numbered newest first: `job1` is the most recent.

1. In `translations.ts`, renumber the existing jobs and add the new `job1` in **both** languages with `company`, `period` and `description`.
2. If the job title is new, add it as a key directly under `experience`, in both languages.
3. In `experience-info.ts`, add the entry at the top of `ROLES` and renumber the `jobN` references below it.
4. For an ongoing role, end `period` with `Present` / `Presente` and set `current: true`, which shows the "Current" badge. Close the previous role if it ended.
5. Update the evidence list in `PRODUCT.md` and the employers named in `meta.description`, in both languages. Keep it under 160 characters.
6. Change `EXPERIENCE.count` in `src/lib/ascii/score.ts` and add the role's instrument in the same position (see "Change or add a scene" in `ASCII_ENGINE.md`). In `experience.tsx`, the index has one column per role: change `grid-cols-6`.
7. Update the CV (below), or it will contradict the page.

### Add a project

1. Add `projects.items.<key>` with `title` and `description` in both languages.
2. Put a `.webp` screenshot in `public/images/`. It shows in a 2:1 plate: a taller image pans from top to bottom when the page is pinned and shows whole when it flows, so nothing needs cropping.
3. Add the entry to `projects-info.ts`. `github` is required and `link` is optional.
4. Update `PRODUCT.md`.
5. Change `PROJECTS.count` in `src/lib/ascii/score.ts` and add its phenomenon to `PHENOMENA`, in the same order (`ASCII_ENGINE.md`).

### Update the CV

Replace `public/docs/CV David Tabares Seguro 2027.pdf`, the file behind the hero's download button. If you rename it, update the `href` in `hero.tsx`, with the spaces written as `%20`.
