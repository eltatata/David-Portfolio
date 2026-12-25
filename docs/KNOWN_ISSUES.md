# Known issues

Gaps between what the portfolio should do and what it does. Checked against the code and a local production build on 2026-12-24. Delete an entry when you fix it, and correct any document that mentions it.

## Affects visitors

### Most projects are unreachable with reduced motion on desktop

From 768px with `prefers-reduced-motion: reduce`, the horizontal scroll isn't created but the layout stays horizontal inside `overflow: clip`. At 1440px the track is 3744px wide, and neither the wheel nor keyboard focus moves it: one project is fully visible, the second is cut off, and the rest can't be seen.

- **Where:** `src/components/sections/projects.tsx`, the `md:` classes on the stage and track.
- **Direction:** apply the horizontal layout only when motion is allowed (Tailwind's `motion-safe:`), so the panels stack otherwise.

### Language is not detected or remembered

A visitor with a Spanish browser gets English, and choosing Spanish lasts until the next reload. `lng: 'en'` disables detection and overwrites the saved choice on each load.

- **Where:** `src/lib/translations/i18n.ts`.
- **Direction:** removing `lng` alone would make the first client render differ from the English server HTML. Keep the first render in English and switch after mounting.
- **Related:** `<html lang>` always says `en`, which misleads screen readers and translators when the page is in Spanish.

### Chat failures are silent

If a request fails, the question stays on screen with no reply and no message. `useChat` exposes `error`, but the section doesn't use it. With an exhausted OpenAI account the wait lasts over 45 seconds.

- **Where:** `src/components/sections/david-ai.tsx`; also the model's retry and timeout settings in the route.
- **Direction:** show a translated error with a retry button.

### The chatbot contradicts the page

The résumé PDF has no Lovelytics role and lists Tres Pi as "Present"; the page shows Lovelytics as current and Tres Pi as ended in 2026/07. The downloadable CV has the same gap.

- **Where:** both PDFs; see "Update the CV" in `CONTENT_I18N.md`.

### Scroll positions go stale after switching language

The new text changes the page height (122px at 1440px wide), but the triggers keep their old positions until the window is resized. The navbar then highlights the wrong section near a boundary.

- **Direction:** call `ScrollTrigger.refresh()` after `languageChanged`, once the new text has rendered.

## Security and cost

### The chat endpoint is open

Anyone can call `/api/chat`. It has no rate limit and no length limit, and every question costs an OpenAI call. The body is typed with an annotation rather than validated with `zod`, so a malformed request ends as a `500` instead of a `400`.

- **Where:** `src/app/api/chat/route.ts`.

### `.env.local` is not ignored by Git

Next.js reads it, but `.gitignore` lists only `.env`. Use `.env`, or add `.env*.local` to `.gitignore`.

## Minor

- **"Clear conversation" doesn't clear the model's memory.** The conversation `id` stays the same until reload.
- **No social preview image.** The Twitter card is `summary_large_image`, but no image is defined for it or for OpenGraph.
- **Some motion ignores the reduced-motion setting:** `AITextLoading`, `SlicedText`, the chat's smooth auto-scroll and the Experience index's smooth scroll.
- **Some labels are English only;** they are listed in `CONTENT_I18N.md`.
- **The footer year is fixed at 2025** in both languages.
- **`themeColor` follows the system theme,** not the one chosen on the page.
- **The ingest deletes before it reads the PDF,** so a failed run leaves the chatbot empty.
- **Next.js lint rules don't run.** See `DEPENDENCIES.md`.
