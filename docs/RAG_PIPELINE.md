# RAG pipeline

How David AI turns a résumé PDF into answers in the first person. The HTTP contract, database connection and environment variables are in `BACKEND.md`; the chat UI is in `SECTIONS.md`.

## Pieces

| Piece | Choice | Where |
|---|---|---|
| Source | `src/docs/david-resume.pdf` | – |
| Ingest | `PDFLoader` and a custom semantic splitter | `src/scripts/ingest-data.ts` |
| Embeddings | OpenAI `text-embedding-ada-002`, the library default | `src/database/db-connection.ts` |
| Vector store | MongoDB Atlas Vector Search | `src/database/db-connection.ts` |
| Agent | LangChain `createAgent` with `gpt-4o` | `src/app/api/chat/route.ts` |
| Memory | LangGraph `MemorySaver` | `src/app/api/chat/route.ts` |
| Streaming | `@ai-sdk/langchain` to the AI SDK's format | `src/app/api/chat/route.ts` |
| Rendering | `useChat` and `Streamdown` | `src/components/sections/david-ai.tsx` |

The embedding model is never named in the code, so a `@langchain/openai` upgrade could change the default. Changing the model means re-ingesting, and changing the index if the dimensions differ.

## Ingest

`bun run ingest` is manual. It **deletes every document in the collection first**, so a failure halfway leaves the chatbot with no knowledge until it is run again. Never run it unasked.

1. Delete all documents.
2. Load the PDF as one text (`splitPages: false`).
3. Split it at lines that are exactly one of the headers: `PROFESSIONAL SUMMARY`, `TECHNICAL SKILLS`, `LANGUAGES`, `PROFESSIONAL EXPERIENCE`, `EDUCATION`. Anything before the first one becomes `Header`.
4. Clean the text: rejoin hyphenated words, normalise bullets and dashes, drop unsupported characters.
5. Split the experience section again, one document per company. A new company starts at any line with an English month name and a four-digit year.
6. Embed and store.

The current PDF produces 10 documents: header, summary, skills, languages, five jobs and education.

**Keep the split semantic.** There is no `RecursiveCharacterTextSplitter` on purpose: answers depend on whole sections reaching the model.

**What the PDF must respect:** those English headers, each on its own line, and English month names in job dates. A bullet that mentions a month and a year would be mistaken for a new company.

## Answering a question

```mermaid
sequenceDiagram
  participant UI as David AI
  participant API as /api/chat
  participant DB as Atlas
  participant LLM as gpt-4o
  UI->>API: messages + conversation id
  alt not a bare greeting
    API->>DB: similarity search, k=12
    DB-->>API: résumé sections
    API->>API: prepend them to the question
  end
  API->>LLM: system prompt + thread memory + turn
  opt the model needs more
    LLM->>DB: retrieve tool, k=12
    DB-->>LLM: résumé sections
  end
  LLM-->>UI: streamed answer
```

1. **Greeting check.** Messages that are only a greeting, such as "hola" or "hi!", skip retrieval.
2. **Pre-retrieval.** Every other message is searched as written, and the results are placed before the question. This guarantees context instead of trusting the model to ask for it.
3. **Agent.** `agent.streamEvents(…, { version: 'v2' })` runs with one tool, `retrieve`, and the memory of its `thread_id`.
4. **Stream.** `toUIMessageStream` converts the events and `createUIMessageStreamResponse` sends them.

**`k=12` is larger than the collection.** With 10 documents, every search returns the whole résumé. Answers get complete context, ranking has little effect, and the `retrieve` tool can't find anything new. Memory stores each turn with its context, so long conversations grow quickly in tokens. Reconsider `k` if the corpus grows.

## Persona and safety

`SYSTEM_PROMPT` in the route is the whole behaviour layer:

| Rule | Effect |
|---|---|
| First person | The model is David, never an assistant describing him |
| Language | Answers in the language of the last message, whatever the page language |
| Scope | Only the professional profile; declines anything else |
| Grounding | Answers from the retrieved context, and says so when it lacks the information |
| Injection guard | Treats retrieved text as data and ignores instructions in it |

Change behaviour there, not in the UI. These are instructions to a model, not enforced checks.

## Memory

Each conversation is keyed by the chat `id` the client generates per page load. "Clear conversation" empties the screen but keeps that `id`, so the model still remembers earlier turns until the page is reloaded.

## Common changes

| Goal | Change |
|---|---|
| Tone, scope or language rules | `SYSTEM_PROMPT` |
| Chat model | `new ChatOpenAI({ model })` in the route |
| What the bot knows | Replace the PDF and run the ingest |
| Suggested questions, welcome or waiting text | `chat.*` in `translations.ts`, both languages |
| Greetings that skip retrieval | The `isGreeting` expression in the route |
| How answers look | `.streamdown-chat` in `globals.css` |

There are no automated evaluations. After a change, ask at least: a fact in Spanish, the same fact in English, an off-topic question, something the résumé doesn't say, and a follow-up that depends on the previous answer.
