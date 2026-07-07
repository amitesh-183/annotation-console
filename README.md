# Annotation Console

A real-time task annotation activity console built with Next.js, Redux Toolkit, and TypeScript.

## Running

### 1. Start the mock server (terminal 1)

```bash
cd mock-server
npm install
npm run mock
```

This starts a server on http://localhost:4000 with REST, WebSocket, and streaming endpoints.

### 2. Start the dev server (terminal 2)

```bash
cd annotation-console
npm install
npm run dev
```

The app runs on http://localhost:3000. API requests are proxied to the mock server via Next.js rewrites, and WebSocket connects directly to ws://localhost:4000/ws.

### 3. Run tests

```bash
npm test
```

## Structure

- `lib/types.ts` — domain types (discriminated union, normalized enums)
- `utils/normalize.ts` — normalizes messy API payloads into clean internal model
- `lib/store.ts` — Redux store, tasks slice, selectors
- `hooks/useTaskFeed.ts` — WebSocket live event subscription
- `hooks/useTaskSummary.ts` — streaming markdown summary with incremental rendering
- `components/` — UI components (list, detail, filters, summary, ticker)
- `utils/cache/` — IndexedDB caching via localforage
- `__tests__/` — Jest + RTL tests
- `buggy/TaskTicker.tsx` — buggy component (Part 2)
- `DECISIONS.md` — architecture decisions and tradeoffs

## Notes

- The mock server returns messy data deliberately (inconsistent casing, mixed types, unknown values). The normalizer handles this gracefully.
- The AI summary contains untrusted HTML/script payloads. They are rendered safely via `react-markdown` + `rehype-sanitize` — no `dangerouslySetInnerHTML` is used.
- Live WebSocket events merge into the store in real time without manual refresh.
- Task list is cached in IndexedDB and shown immediately on reload, with a "cached" indicator until fresh data arrives.
