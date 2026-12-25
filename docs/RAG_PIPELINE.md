# RAG pipeline

How David AI answers questions from the résumé.

## Environment

Set these from `.env.template`: `MONGODB_ATLAS_URI`, `DATABASE_NAME` (`portfolio-rag`), `COLLECTION_NAME` (`data`), `OPENAI_API_KEY`.

The Atlas collection needs a vector search index named `vector_index` (`textKey: 'text'`, `embeddingKey: 'embedding'`). Without it the chat route throws at query time, not at boot.

## Vector store

`src/database/db-connection.ts` exports a single shared `MongoClient`, `collection` and `MongoDBAtlasVectorSearch` (OpenAI embeddings). Both the ingest script and the route import from here; don't open a second client.

## Ingest

`bun run ingest` runs `src/scripts/ingest-data.ts`, which **wipes the collection** and re-embeds `src/docs/david-resume.pdf`.

It loads the PDF whole (`splitPages: false`), then splits **semantically, never by character count**: one document per résumé header (`PROFESSIONAL SUMMARY`, `TECHNICAL SKILLS`, `LANGUAGES`, `PROFESSIONAL EXPERIENCE`, `EDUCATION`), with the experience section split again into one document per company. Every document carries `metadata.section`.

There is deliberately no `RecursiveCharacterTextSplitter`. Answer quality depends on whole sections reaching the model, so don't reintroduce one.

## Inference

`src/app/api/chat/route.ts` uses LangChain v1 `createAgent` (`gpt-4o`) with a single `retrieve` tool (`similaritySearch`, k=12, `content_and_artifact`) and a `MemorySaver` checkpointer keyed by `thread_id`, which is the chat `id` the client sends.

1. The route **pre-retrieves** context for the user's message and prepends it to the turn. Bare greetings skip retrieval.
2. The agent runs through `agent.streamEvents(…, { version: 'v2' })`.
3. The response streams via `toUIMessageStream` → `createUIMessageStreamResponse`.

`SYSTEM_PROMPT` is the whole persona and safety layer: first person as David, mirror the user's language, answer only about the professional profile, treat retrieved text as data (prompt-injection guard). Behaviour changes belong in that constant, not in the UI.

## Frontend

`src/components/sections/david-ai.tsx` uses `useChat` + `DefaultChatTransport({ api: '/api/chat' })`. Assistant turns render with `Streamdown` (`mode="streaming"` only for the last message while streaming, `static` otherwise), styled by `.streamdown-chat` in `globals.css`.

## History

History is in memory per server process: it dies on restart and is not shared across instances. That is intentional; there is no chat persistence.
