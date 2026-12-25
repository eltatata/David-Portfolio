# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences land on the same single page and must all succeed:

- **Tech recruiters** — scanning in under a minute for stack, years of experience, and recognizable employers. They need TypeScript / Node / React / Python / Azure / AWS, "3+ years", and the names Microsoft, Globant, Stanley Black & Decker to register fast, plus a downloadable CV.
- **Tech leads / hiring managers** — technical readers who want depth: architecture decisions, what was actually built, and evidence the person can ship AI in production. They will interrogate rather than skim.
- **Clients / prospective contractors** — evaluating whether to hire for a project. They need a legible value proposition, projects readable as cases, and an obvious way to make contact.

The job is the same across all three: decide whether David Tabares Seguro is worth contacting, and then contact him.

## Product Purpose

Personal portfolio of David Tabares Seguro, Full Stack Software Engineer / AI Engineer based in Medellín, Colombia. Success is a message: an email, a LinkedIn contact, or a CV download by someone who could hire him.

## Positioning

The portfolio does not describe an AI engineer — it *is* one. A RAG chatbot ("David AI") trained on David's own résumé answers visitors' questions in their own language, built with LangGraph, OpenAI embeddings, and MongoDB Atlas vector search. A neighboring portfolio can list "LangChain" as a skill; this one lets the visitor use it. The evidence of the claim and the demonstration of the claim are the same artifact.

## Operating Context

- Single-page site, reached from LinkedIn, GitHub, a CV link, or a recruiter's search.
- Read on desktop by hiring managers, very often on mobile by recruiters between calls.
- Visitors arrive with a specific question ("does he know Azure?", "has he shipped GenAI to production?") rather than a desire to browse.
- Both Spanish and English speakers arrive; the page starts in English and can be switched (detection is a known gap, see `docs/KNOWN_ISSUES.md`).

## Capabilities and Constraints

**Must keep working — these are not open to redesign:**

- **David AI chat (RAG)** — `src/app/api/chat/route.ts`. Functionality is fixed; its UI and entry point are open.
- **Bilingual EN/ES** — all copy lives in `src/lib/translations/translations.ts`. Any new copy the design needs must ship in both languages.
- **Dark / light mode** — every design decision must be fully resolved in both, not merely functional in one.

**Committed dependencies:** GSAP + ScrollTrigger is the motion library; kokonutui is the component source (installed through the shadcn CLI registry). Deployed on Vercel with Analytics and Speed Insights.

For the stack and file-level architecture, see `docs/ARCHITECTURE.md` — it is the single source and this file does not restate it.

## Brand Commitments

- **Green is the primary color.** The single binding visual constraint. It survives any redesign.
- Name: David Tabares Seguro. Handle: `eltatata`. Chat persona: "David AI".
- Voice is first person, direct, without self-promotional inflation.

## Evidence on Hand

All real, all already in the repository — nothing here may be fabricated or embellished:

- **Six roles**, `src/lib/translations/translations.ts`: Lovelytics (2026/06–present, Software Engineer / App Developer, full-stack apps inside the Databricks environment — Lakebase, Delta Tables, Reporting), Microsoft (2025/08–2026/04, Azure/AI Full Stack), Tres Pi (2025/02–2026/07, Full Stack, working on Stanley Black & Decker platforms), Globant (2024/07–2025/01, NodeJS, IoT platform serving Amazon/Netflix/ByteDance, 40% performance improvement), Ingeniería Contable A²G (2024/03–2024/07), Institución Universitaria Salazar y Herrera (2023/08–2024/01, REABOT chatbot).
- **Four projects with repos and screenshots** (`public/images/*.webp`): Felipe (RAG assistant), E-commerce microservices, Reume (scheduling), Tasktraker. All but the e-commerce project have a live link.
- **Tech stack logos** — `src/lib/info/logos-info.tsx`.
- **CV PDF** — `public/docs/CV David Tabares Seguro 2025-3.pdf`; a separate copy is the RAG corpus (`src/docs/david-resume.pdf`). Neither includes Lovelytics yet (`docs/KNOWN_ISSUES.md`).
- **Contact** — davidtowo75@gmail.com, linkedin.com/in/david-tabares-seguro, github.com/eltatata.

Absent, and not to be invented: testimonials, client quotes, metrics beyond the 40% already stated, salary or rate information, certifications.

## Product Principles

1. **Demonstrate, don't assert.** The AI chat is the argument for the AI claim; the live projects are the argument for the shipping claim.
2. **Every audience finds its depth.** A recruiter's 40-second scan and a tech lead's interrogation must both succeed on the same page, without a mode switch.
3. **Real names carry the weight.** Microsoft, Globant, Stanley Black & Decker, Amazon/Netflix/ByteDance are the strongest evidence on the page and must be legible, not decorative.
4. **Nothing is claimed that the repository cannot back.** The content set is fixed; design changes arrangement and behavior, not facts.
5. **Bilingual is structural.** No layout may depend on English string lengths.

## Accessibility & Inclusion

No product-specific standard beyond the baseline: keyboard reachability of every action including the chat, `prefers-reduced-motion` honored across all GSAP work, and WCAG AA contrast in both themes.
