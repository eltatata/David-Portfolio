# Sections

What each part of the page shows, where its content comes from and how it behaves. Shared primitives are explained in `FRONTEND.md`; visual rules are in `DESIGN.md`.

| Order | Section | Anchor | File in `src/components/` | Copy namespace | Data |
|---|---|---|---|---|---|
| – | Navbar | – | `navbar/navbar.tsx` | `nav` | `NAV_ITEMS` in `src/lib/sections.ts` |
| 1 | Hero | `#about-me` | `sections/hero.tsx` | `about` | `logosInfo` |
| 2 | Experience | `#experience` | `sections/experience.tsx` | `experience` | `getExperiences(t)` |
| 3 | Projects | `#projects` | `sections/projects.tsx` | `projects` | `getProjects(t)` |
| 4 | David AI (hidden) | `#david-ai` | `sections/david-ai.tsx` | `chat` | `/api/chat` |
| 5 | Contact | `#contact` | `sections/contact.tsx` | `contact` | `channels` in the file |
| 6 | Footer | – | `sections/footer.tsx` | `footer` | – |

Anchors are a contract: the navbar, the footer's "back to top" link and the scroll handler all depend on them. The hero's anchor is `about-me`, not `hero`.

## How the journey works

Hero, Experience, Projects and Contact are **pinned**: each section is several screens tall and holds a sticky stage while the scroll moves what is on it. How long each one lasts, and where every stop falls, is in `src/lib/ascii/score.ts`, measured in screens. The text and the canvas read the same numbers.

The page is pinned when scripting is on, motion is allowed and the window is at least 30rem tall. Otherwise the same markup flows as a normal page and each block shows a still picture of its scene. The scenes themselves are described in `ASCII_ENGINE.md`.

## Navbar

Fixed 64px header with three blocks: the name, the section links and the language switcher. From `lg` up they sit in a `1fr auto 1fr` grid, so the links stay centered on the page however wide the side blocks are, and those keep the same gutter at each edge.

- **Active link:** the last section whose start has been passed. A pinned section starts when it reaches the top; on a page that flows, when it crosses 45% of the viewport.
- **Below `lg`:** the links move into a full-screen `role="dialog"` menu. It locks body scroll, traps Tab, closes on Escape or link click, and returns focus to the element that opened it.
- **Adding a section:** give it an `id`, add `{ key, id }` to `ALL_SECTIONS` in `src/lib/sections.ts`, and add `nav.<key>` in both languages. If it is pinned, it also needs a scene; see `ASCII_ENGINE.md`.

## Hero

The headline, a short pitch, the CV download, LinkedIn and GitHub links, and a marquee with the stack. Behind them, Korea: a hanok pavilion, ridges with Namsan tower and a skyline.

- The headline comes from `about.display`: `lines` is an array and `accent` is the index of the green line. They differ per language because word order does.
- A butterfly opens the page. It has the screen to itself for 1.3 s from its first frame: the wings uncover only the scene, and the navbar and all the text fade in when it ends. Any scroll, click or key hurries it. If the script is late, CSS opens the page on its own.
- The CV link points to a file in `public/docs/` by its exact name. See `CONTENT_I18N.md` before replacing it.

## Experience

Six roles, newest first, each with its own instrument in the order of `INSTRUMENTS`: synthesizer, oscilloscope, modular, drum machine, vocoder and tape recorder. One cable joins them.

- **From `lg` up, when pinned:** an index along the bottom lists every company; clicking an entry travels to it.
- **Below `lg`:** there is no index. The instrument has the stage first and the details follow. It always keeps some room of its own; details that don't fit scroll in theirs.
- The "Current" badge appears when `period` contains `present`, ignoring case. That also matches the Spanish `Presente`, so keep one of those words in the text of an ongoing role.
- React keys use `company`, so two roles at the same company need a different key.

## Projects

Four projects and a closing panel that links to GitHub, travelled in depth. Each has a phenomenon, in the order of `PHENOMENA`: particles that settle into a crystal (Felipe), a collider (e-commerce), a black hole that bends a calendar (Reume) and orbits (Tasktraker).

- `link` is optional. Without it only "Source code" is shown, as in the e-commerce project.
- Screenshots show in a 2:1 plate. When pinned, a taller one pans from top to bottom as the stop is read; in flow, it shows whole.
- React keys use `image`, because titles are translated and a new key would drop the still figure.

## David AI

**Not on show.** `SHOW_DAVID_AI` in `src/lib/sections.ts` is `false`, so the section and its menu link are not rendered and its code is not sent to the browser. Set it to `true` to bring both back; nothing else was removed. When you do, check how it sits between Projects and Contact, which now run into each other.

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

A short invitation and two large rows, LinkedIn and GitHub, next to a network that calms down as they arrive. There is no form, and the email address is not on the page: it appears only in the CV.

To add a channel, add an entry to `channels`. Labels and handles are not translated.

## Footer

Copyright, a "built with" line (from `lg` up) and a link back to `#about-me`. It sits at the bottom of Contact's stage. The copyright year is a literal in both languages.
