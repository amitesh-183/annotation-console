# DECISIONS.md

## Key Decisions and Tradeoffs

### RTK Thunks vs. RTK Query
I chose plain thunks (`createAsyncThunk`) over RTK Query because the mock server's streaming endpoint for summaries doesn't fit RQ's cache/mutation model well, and the incremental rendering of the summary requires managing the stream manually in a custom hook. RTK Query would be overkill for this since we only have two basic endpoints (list, detail). Thunks give simpler error handling and let me dispatch into the same slice that handles WebSocket events, keeping all task state in one reducer.

### Normalization Approach
The raw API data is intentionally messy: inconsistent status casing, mixed timestamp formats, string vs number annotationCount. The normalizer handles each field independently with a narrow function per concern. Unknown statuses fall back to `Todo` (default to most common, non-blocking status). Unknown types map to `"unknown"` — we preserve the fact that we saw something unexpected rather than crashing or guessing. The discriminated union on `TaskType` (`ImageTask | AudioTask | TextTask | UnknownTask`) is in place even though the fields are currently identical; this sets up the pattern for future type-specific fields.

### Real-time Merge Strategy
The WebSocket hook (`useTaskFeed`) is disconnected from React's render cycle — it dispatchs actions directly into the Redux store. This avoids stale-state bugs that would come from reading WebSocket messages inside a component's `useEffect` with missing dependencies. The reducer handles each event kind (task.updated, task.assigned, annotation.created) by finding the task by ID and applying the change immutably. If a task hasn't been loaded yet (events reference tasks beyond the current page), the event is silently dropped — the task will appear when the user navigates to its page.

### Pagination
The server-side pagination is simple: pass page/pageSize, get a slice. The UI shows prev/next buttons. Filtering and sorting are client-side since we only have at most 100 items at a time.

## Safe Markdown Rendering

The `/api/tasks/:id/summary` endpoint returns markdown containing deliberate XSS payloads: `<img src=x onerror="alert('xss-img')">` and `<script>alert('xss-script')</script>`.

I use `react-markdown` with `rehype-sanitize`. The safety chain is:

1. `react-markdown` parses the markdown into an AST — it does NOT render raw HTML by default. Tags like `<img>` and `<script>` are treated as text nodes, not HTML.
2. `rehype-sanitize` is added as a defense-in-depth plugin. If `react-markdown`'s behavior changes or if a configuration option like `rehype-raw` is later added, the sanitizer will strip dangerous tags and attributes.

The content is never passed to `dangerouslySetInnerHTML`. There is no `rehype-raw` plugin in the pipeline, so raw HTML is never interpreted as HTML. The rendering path is: markdown string → react-markdown parser → rehype-sanitize → React elements. No evaluated HTML.

## IndexedDB Caching

### What Is Cached
- The most recently loaded task list (array of `Task` objects) is stored in IndexedDB via `localforage`.
- AI summaries are cached per task ID for offline/instant revisit.

### When It Is Loaded
On app mount, `loadCachedTasks` is dispatched, which reads from IndexedDB and populates the Redux state with `cached: true`. Immediately after, `fetchTasks` is dispatched. When the server responds, the cached data is replaced and `cached` is set to `false`.

### When It Is Written
The task list cache is overwritten on every successful `fetchTasks` fulfillment. Summary cache is written when a stream completes.

### Staleness
The UI displays a yellow banner ("Showing cached data — revalidating…") while `cached` is true. This makes staleness visible to the user. We deliberately do NOT show stale data if the cache is empty — we show the loading state instead. There is no time-based cache invalidation; the next page load or manual refresh triggers revalidation.

## Messy Data Handling

- **Unknown types** → mapped to `"unknown"` (preserved, not dropped)
- **Unknown statuses** → default to `"todo"` (safe fallback)
- **String annotationCount** → parsed with `parseInt`, fallback to 0
- **Mixed timestamp formats** → `Date.parse()` for ISO strings, direct use for epoch numbers, fallback to 0
- **null assignee** → preserved as null
- **Garbage status values** → all mapped through a lookup table; anything unmapped → `"todo"`
- **Missing fields** → normalizer doesn't crash; uses optional chaining and defaults

## What I'd Do With More Time

- Virtualization for large lists (react-window)
- redux-persist for filter/sort UI state so it survives refresh
- Optimistic "assign to me" with rollback
- A tasks-per-status summary chart
- Summary abort controller cleanup if the component unmounts mid-stream (currently handled via the AbortController ref)
- Better error boundaries for individual components so one failure doesn't crash the whole panel

## Bug Analysis: TaskTicker.tsx

### Bug 1: Stale closure in tick counter

**Root cause:** `setTick(tick + 1)` captures `tick` from the closure at the time the effect runs. Since the dependency array is `[]`, `tick` is always `0`, so the counter stays at `1` forever.

**Fix:** Use functional update: `setTick(prev => prev + 1)`. This reads the current state from React's internal queue, not the closure.

### Bug 2: Direct state mutation via push

**Root cause:** `setTasks((prev) => { prev.push(t); return prev; })` mutates the previous state array in place. React's `useState` relies on reference identity — mutating `prev` and returning the same reference tells React nothing changed, so the component may not re-render.

**Fix:** Return a new array: `[...prev, t]`. This creates a new reference, triggering a correct re-render.

### Bug 3: Fetch fires with null selectedId

**Root cause:** `selectedId` starts as `null`, and the second `useEffect` depends on `[selectedId]`. On mount, `selectedId` transitions from `undefined` to `null`, so the effect fires a fetch to `/api/tasks/null`, which returns a 404 and pushes `{ error: "not found" }` into the tasks list.

**Fix:** Add an early return: `if (selectedId === null) return;` before the fetch.

### Bug 4: Array index used as React key

**Root cause:** `key={i}` uses the iteration index. When items are pushed to the array (via the fetch effect), indexes shift, causing React to mismatch DOM elements across renders. This leads to incorrect reordering, lost state, or extra renders.

**Fix:** Use `key={t.id}` which is a stable, unique identifier for each task.

### Bug 5: In-place sort mutation

**Root cause:** `tasks.sort()` mutates the state array directly instead of creating a copy. Combined with Bug 2 (which was already pushing via mutation), this corrupts the state.

**Fix:** Create a copy before sorting: `[...tasks].sort(...)`.

## AI Usage

I used AI to generate the initial structure of the normalizer, Redux slice, and component scaffolding. I verified everything by:
- Reading the mock server payload shapes and confirming types match
- Running the TypeScript build (`npm run build`) to catch type errors
- Writing and running tests (`npm test`) to confirm normalizer and selector behavior
- Manually reasoning through the buggy component before writing the fix

The decisions in this document (thunks vs RQ, caching approach, safe rendering pipeline) are my own. The AI generated boilerplate; I chose the architecture.
