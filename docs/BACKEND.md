# Backend

The backend is one Route Handler, `src/app/api/chat/route.ts`, and one data module, `src/database/db-connection.ts`. This document covers the HTTP contract, the connection and failure modes. For how answers are produced, see `RAG_PIPELINE.md`.

## `POST /api/chat`

**Request.** Sent by `useChat`:

```json
{
  "id": "kjRnKVN25OPp63m4",
  "messages": [
    { "id": "m1", "role": "user", "parts": [{ "type": "text", "text": "What did you build at Microsoft?" }] }
  ],
  "trigger": "submit-message"
}
```

| Field | Use |
|---|---|
| `id` | Conversation key; becomes the agent's `thread_id` |
| `messages` | Only the first text part of the **last** message is read |
| `trigger` | Ignored |

The client sends the full history each time, but the server ignores it and relies on its own memory.

**Success.** `200` with a server-sent event stream in the AI SDK's UI message format:

```
data: {"type":"start"}
data: {"type":"text-start","id":"…"}
data: {"type":"text-delta","id":"…","delta":"At Microsoft I "}
data: {"type":"text-end","id":"…"}
data: {"type":"finish"}
```

Tool activity can appear in the same stream. The UI renders only text parts.

**Failure.** Depends on when it happens:

| When | Result |
|---|---|
| Before streaming: invalid body, or a failed embedding or vector search | `500` with `{ "error": "Failed to process chat request" }`; detail goes to the server log |
| After streaming starts: the model call fails | The status is already `200`; the error travels in the stream or the stream stalls while LangChain retries |

A local check with an OpenAI account out of credits stayed open for more than 45 seconds in both cases before returning anything useful.

Try it without the UI (a bare greeting skips retrieval, so this isolates OpenAI from Atlas):

```bash
curl -N -H 'content-type: application/json' \
  -d '{"id":"test","messages":[{"id":"1","role":"user","parts":[{"type":"text","text":"hola"}]}]}' \
  http://localhost:3000/api/chat
```

## Database

`src/database/db-connection.ts` exports one shared `client`, `collection` and `vectorStore`. The route and the ingest script both import them; don't open a second client.

- It **throws on import** if `MONGODB_ATLAS_URI`, `DATABASE_NAME` or `COLLECTION_NAME` is missing. Next.js imports the route during the build, so `bun run build` fails too.
- The driver connects on first use, so a wrong URI only shows up on the first query.

Each stored document has this shape:

| Field | Content |
|---|---|
| `text` | One résumé section, or one job |
| `embedding` | 1536-dimension vector |
| `section` | Section name, for example `PROFESSIONAL EXPERIENCE` |

`@langchain/mongodb` stores metadata at the top level and returns it under `metadata`.

**Vector index.** Create it in Atlas by hand, named `vector_index`:

```json
{
  "fields": [
    { "type": "vector", "path": "embedding", "numDimensions": 1536, "similarity": "cosine" }
  ]
}
```

The code requires the name, the path and the dimensions. `cosine` is the usual choice for OpenAI embeddings; the live index was not inspected for this document. A missing index appears when a question is asked, not at startup.

## Environment variables

| Variable | Used by | Value |
|---|---|---|
| `OPENAI_API_KEY` | Chat model and embeddings; read by `@langchain/openai` | Secret |
| `MONGODB_ATLAS_URI` | Database | Secret |
| `DATABASE_NAME` | Database | `portfolio-rag` |
| `COLLECTION_NAME` | Database | `data` |

All are server only; there are no `NEXT_PUBLIC_*` variables. When you add one, add it to `.env.template` too.

## State and limits

- Conversation memory is a `MemorySaver` in process memory. It is lost on restart and not shared between instances. That is intentional.
- The endpoint is public. It has no rate limit, no body validation and no message length limit, and each question costs an OpenAI call. See `KNOWN_ISSUES.md`.
