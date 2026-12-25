# Sections

What each part of the page shows, where its content comes from and how it behaves. Shared primitives are explained in `FRONTEND.md`; visual rules are in `DESIGN.md`.

| Order | Section | Anchor | File in `src/components/` | Copy namespace | Data |
|---|---|---|---|---|---|
| – | Navbar | – | `navbar/navbar.tsx` | `nav` | `NAV_ITEMS` in the file |
| 1 | Hero | `#about-me` | `sections/hero.tsx` | `about` | `logosInfo` |
| 2 | Experience | `#experience` | `sections/experience.tsx` | `experience` | `getExperiences(t)` |
| 3 | Projects | `#projects` | `sections/projects.tsx` | `projects` | `getProjects(t)` |
| 4 | David AI | `#david-ai` | `sections/david-ai.tsx` | `chat` | `/api/chat` |
| 5 | Contact | `#contact` | `sections/contact.tsx` | `contact` | `channels` in the file |
| 6 | Footer | – | `sections/footer.tsx` | `footer` | – |

Anchors are a contract: the navbar, the footer's "back to top" link and the scroll handler all depend on them. The hero's anchor is `about-me`, not `hero`.

## Navbar

Fixed 64px header with the name, section links, language switcher, theme toggle and a 1px page-progress line.

- **Active link:** one `ScrollTrigger` per section, switching when the section crosses 45% of the viewport height.
- **Below `lg`:** the links move into a full-screen `role="dialog"` menu. It locks body scroll, traps Tab, closes on Escape or link click, and returns focus to the element that opened it.
- **Adding a section:** give it an `id`, add `{ key, id }` to `NAV_ITEMS`, and add `nav.<key>` in both languages.

## Hero

The headline, a short pitch, the CV download, LinkedIn and GitHub links, and a marquee with the stack.

- The headline comes from `about.display`: `lines` is an array and `accent` is the index of the green line. They differ per language because word order does.
- `SplitText` reveals the headline word by word. The first line also animates its width axis, and the whole headline drifts up on scroll.
- The CV link points to a file in `public/docs/` by its exact name. See `CONTENT_I18N.md` before replacing it.

## Experience

Six roles, newest first.

- **From `lg` up:** a sticky index on the left lists every company while the details scroll on the right. A trigger at 55% of the viewport sets the active role; clicking an entry scrolls to `#experience-<i>`.
- **Below `lg`:** the index is hidden and each block shows its own company name.
- The "Current" badge appears when `period` contains `present`, ignoring case. That also matches the Spanish `Presente`, so keep one of those words in the text of an ongoing role.
- React keys use `company`, so two roles at the same company need a different key.

## Projects

Four projects and a closing panel that links to GitHub.

- **From 768px, with motion allowed:** the stage is pinned and vertical scroll moves the track sideways. Images shift inside their frames through `containerAnimation`, and a line shows progress.
- **Below 768px:** panels stack vertically and nothing is pinned.
- **From 768px, with reduced motion:** the pin is not created but the layout stays horizontal, which hides most projects. This is a bug; see `KNOWN_ISSUES.md`.
- `link` is optional. Without it only "Source code" is shown, as in the e-commerce project.
- This section uses `refreshPriority: 1` because its pin adds page height that later triggers must account for.

## David AI

The RAG chat, on the page rather than behind a floating button, because it is the evidence for the AI claim (`PRODUCT.md`). The left column holds the pitch and three suggested questions; the right column holds the conversation.

| Behaviour | Implementation |
|---|---|
| State and transport | `useChat` with `DefaultChatTransport({ api: '/api/chat' })` |
| Sending | Enter or the button; Shift+Enter adds a line. Blocked while `submitted` or `streaming` |
| Waiting | `AITextLoading` cycles `chat.thinkingStages` until the assistant message starts |
| Answers | Markdown through `Streamdown`, in `streaming` mode only for the last message while it streams |
| Auto-scroll | Follows new text only if the reader is within 48px of the end |
| Clear conversation | `setMessages([])`; clears the screen, not the server's memory |
| Welcome message | Static copy; it is never sent to the model |

The input grows from 52px to 160px with `useAutoResizeTextarea`. `BackgroundPaths` draws the background and only moves while visible.

Request failures are not shown to the visitor yet; see `KNOWN_ISSUES.md`. For what happens on the server, see `RAG_PIPELINE.md`.

## Contact

Two large rows, LinkedIn and GitHub, with a sliced-text hover. There is no form, and the email address is not on the page: it appears only in the CV.

To add a channel, add an entry to `channels`. Labels and handles are not translated.

## Footer

Copyright, a "built with" line (from `lg` up) and a link back to `#about-me`. It sits inside `<main>`, sharing the emerald field with Contact. The copyright year is a literal in both languages.
