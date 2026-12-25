# Known issues

Gaps between what the portfolio should do and what it does. Checked against the code and a local production build on 2026-12-25. Delete an entry when you fix it, and correct any document that mentions it.

## Affects visitors

### Language is not detected or remembered

A visitor with a Spanish browser gets English, and choosing Spanish lasts until the next reload. `lng: 'en'` disables detection and overwrites the saved choice on each load.

- **Where:** `src/lib/translations/i18n.ts`.
- **Direction:** removing `lng` alone would make the first client render differ from the English server HTML. Keep the first render in English and switch after mounting.

### Chat failures are silent

Not visible while David AI is hidden (`SHOW_DAVID_AI`).

If a request fails, the question stays on screen with no reply and no message. `useChat` exposes `error`, but the section doesn't use it. With an exhausted OpenAI account the wait lasts over 45 seconds.

- **Where:** `src/components/sections/david-ai.tsx`; also the model's retry and timeout settings in the route.
- **Direction:** show a translated error with a retry button.

### The page mentions an assistant that is not on show

David AI is hidden, but the metadata description invites visitors to "ask the portfolio directly", OpenGraph and Twitter mention the assistant, and the footer says the page is built with a RAG. They were kept because the section is meant to come back.

- **Where:** `src/app/layout.tsx`, `footer.builtWith`.

### The chatbot contradicts the page

The résumé PDF has no Lovelytics role and lists Tres Pi as "Present"; the page shows Lovelytics as current and Tres Pi as ended in 2026/07. The downloadable CV has the same gap.

- **Where:** both PDFs; see "Update the CV" in `CONTENT_I18N.md`.

## Security and cost

### The chat endpoint is open

Anyone can call `/api/chat`. It has no rate limit and no length limit, and every question costs an OpenAI call. The body is typed with an annotation rather than validated with `zod`, so a malformed request ends as a `500` instead of a `400`.

- **Where:** `src/app/api/chat/route.ts`.

### `.env.local` is not ignored by Git

Next.js reads it, but `.gitignore` lists only `.env`. Use `.env`, or add `.env*.local` to `.gitignore`.

## Minor

- **"Clear conversation" doesn't clear the model's memory.** The conversation `id` stays the same until reload.
- **No social preview image.** The Twitter card is `summary_large_image`, but no image is defined for it or for OpenGraph.
- **Some motion ignores the reduced-motion setting:** `AITextLoading` and the chat's smooth auto-scroll.
- **Some labels are English only;** they are listed in `CONTENT_I18N.md`.
- **The footer year is fixed at 2025** in both languages.
- **The ingest deletes before it reads the PDF,** so a failed run leaves the chatbot empty.
- **Next.js lint rules don't run.** See `DEPENDENCIES.md`.
