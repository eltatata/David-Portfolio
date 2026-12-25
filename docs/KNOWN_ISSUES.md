# Known issues

Gaps between what the portfolio should do and what it does. Checked against the code and a local production build on 2026-12-25. Delete an entry when you fix it, and correct any document that mentions it.

## Affects visitors

### Language is not detected or remembered

A visitor with a Spanish browser gets English, and choosing Spanish lasts until the next reload. `lng: 'en'` disables detection and overwrites the saved choice on each load.

- **Where:** `src/lib/translations/i18n.ts`.
- **Direction:** removing `lng` alone would make the first client render differ from the English server HTML. Keep the first render in English and switch after mounting.

### The CV contradicts the page

The downloadable PDF has no Lovelytics role and lists Tres Pi as "Present"; the page shows Lovelytics as current and Tres Pi as ended in 2026/07.

- **Where:** `public/docs/`; see "Update the CV" in `CONTENT_I18N.md`.

## Security

### `.env.local` is not ignored by Git

Next.js reads it, but `.gitignore` lists only `.env`. Use `.env`, or add `.env*.local` to `.gitignore`.

## Minor

- **No social preview image.** The Twitter card is `summary_large_image`, but no image is defined for it or for OpenGraph.
- **Some labels are English only;** they are listed in `CONTENT_I18N.md`.
- **The footer year is fixed at 2025** in both languages.
- **Next.js lint rules don't run.** See `DEPENDENCIES.md`.
