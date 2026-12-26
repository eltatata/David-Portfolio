# Sections

What each part of the page shows, where its content comes from and how it behaves. Shared primitives are explained in `FRONTEND.md`; visual rules are in `DESIGN.md`.

| Order | Section | Anchor | File in `src/components/` | Copy namespace | Data |
|---|---|---|---|---|---|
| – | Navbar | – | `navbar/navbar.tsx` | `nav` | `NAV_ITEMS` in `src/lib/sections.ts` |
| 1 | Hero | `#about-me` | `sections/hero.tsx` | `about` | `logosInfo` |
| 2 | Experience | `#experience` | `sections/experience.tsx` | `experience` | `getExperiences(t)` |
| 3 | Projects | `#projects` | `sections/projects.tsx` | `projects` | `getProjects(t)` |
| 4 | Contact | `#contact` | `sections/contact.tsx` | `contact` | `CHANNELS` in the file |
| 5 | Footer | – | `sections/footer.tsx` | `footer` | – |

Anchors are a contract: the navbar, the footer's "back to top" link and the scroll handler all depend on them. The hero's anchor is `about-me`, not `hero`.

## How the journey works

Hero, Experience, Projects and Contact are **pinned**: each section is several screens tall and holds a sticky stage while the scroll moves what is on it. How long each one lasts, and where every stop falls, is in `src/lib/ascii/score.ts`, measured in screens. The text and the canvas read the same numbers.

The page is pinned when scripting is on, motion is allowed and the window is at least 30rem tall. Otherwise the same markup flows as a normal page and each block shows a still picture of its scene. The scenes themselves are described in `ASCII_ENGINE.md`.

## Navbar

Fixed 64px header with three blocks: the name, the section links and, on the right, the pause button and the language switcher. From `lg` up they sit in a `1fr auto 1fr` grid, so the links stay centered on the page however wide the side blocks are, and those keep the same gutter at each edge.

- **Active link:** the last section whose start has been passed. A pinned section starts when it reaches the top; on a page that flows, when it crosses 45% of the viewport.
- **Pause:** stops the marquee and the canvas; see "Pausing" in `FRONTEND.md`. Below `lg` it is inside the menu.
- **Language switcher:** two links, `/` and `/es`. A plain click changes the language in place, without losing the moment of the journey; see `CONTENT_I18N.md`.
- **Below `lg`:** the links move into a full-screen `role="dialog"` menu. It locks body scroll, traps Tab, and closes on Escape, on link click or when the window grows to `lg`. Escape returns the focus to the button that opened it; a link takes it to its section. It lives in `mobile-menu.tsx`.
- **Adding a section:** give it an `id`, add `{ key, id }` to `NAV_ITEMS` in `src/lib/sections.ts`, and add `nav.<key>` in both languages. If it is pinned, it also needs a scene; see `ASCII_ENGINE.md`.

## Hero

The headline, a short pitch, the CV download, LinkedIn and GitHub links, and a marquee with the stack. Behind them, Korea: a hanok pavilion, ridges with Namsan tower and a skyline.

- The headline comes from `about.display`: `lines` is an array and `accent` is the index of the green line. Both languages put the role first, in green, and the specialities below. The CV opens with the same titles, separated by `|`, and the social preview image and the page title repeat them: change them together.
- A butterfly opens the page. It has the screen to itself for 1.3 s from its first frame: the wings uncover only the scene, and the navbar and all the text fade in when it ends. Any scroll, click or key hurries it. If the script is late, CSS opens the page on its own.
- The CV link points to a file in `public/docs/` by its exact name. See `CONTENT_I18N.md` before replacing it.

## Experience

Six roles, newest first, each with its own instrument in the order of `STUDIO`: synthesizer, oscilloscope, modular, drum machine, vocoder and tape recorder. One cable joins them.

- **From `lg` up, when pinned:** an index along the bottom lists every company; clicking an entry travels to it.
- **Below `lg`:** there is no index. The instrument has the stage first and the details follow. It always keeps some room of its own; details that don't fit scroll in theirs.
- The "Current" badge appears in the roles marked `current` in `experience-info.ts`.
- React keys use `company`, so two roles at the same company need a different key.

## Projects

Four projects and a closing panel that links to GitHub, travelled in depth. Each has a phenomenon, in the order of `PHENOMENA`: particles that settle into a crystal (Felipe), a collider (e-commerce), a black hole that bends a calendar (Reume) and orbits (Tasktraker).

- `link` is optional. Without it only "Source code" is shown, as in the e-commerce project.
- Screenshots show in a 2:1 plate. When pinned, a taller one pans from top to bottom as the stop is read; in flow, it shows whole.
- React keys use `image`, because titles are translated and a new key would drop the still figure.

## Contact

A short invitation and two large rows, LinkedIn and GitHub, next to a network that calms down as they arrive. There is no form, and the email address is not on the page: it appears only in the CV.

To add a channel, add an entry to `CHANNELS`. Labels and handles are not translated.

## Footer

Copyright, a "built with" line (from `lg` up) and a link back to `#about-me`. It sits at the bottom of Contact's stage. `page.tsx` passes it to Contact as `children`, with the copyright year of the build: it can't change between server and browser, and every deploy brings it up to date.
