# Known issues

Gaps between what the portfolio should do and what it does. Checked against the code and a local production build on 2026-12-25. Delete an entry when you fix it, and correct any document that mentions it.

## Affects visitors

### Language is not detected or remembered

A visitor with a Spanish browser gets English, and choosing Spanish lasts until the next reload. Nothing reads the browser's language or stores the choice.

- **Where:** `src/lib/translations/i18n.ts`.
- **Direction:** the server HTML is English, so the first client render must be too. In an effect of `I18nProvider`, read the saved choice or `navigator.language` and call `changeLanguage`. It needs no package.

### The CV contradicts the page

The downloadable PDF has no Lovelytics role and lists Tres Pi as "Present"; the page shows Lovelytics as current and Tres Pi as ended in 2026/07.

- **Where:** `public/docs/`; see "Update the CV" in `CONTENT_I18N.md`.

## Minor

- **No social preview image.** The Twitter card is `summary_large_image`, but no image is defined for it or for OpenGraph.
- **Some labels are English only;** they are listed in `CONTENT_I18N.md`.
- **The footer year is fixed at 2025** in both languages.
- **Next.js and React Hooks lint rules don't run.** See `DEPENDENCIES.md`.
