import {
  createSlice,
  createAsyncThunk,
  createSelector,
  createEntityAdapter,
  PayloadAction,
  EntityState,
} from "@reduxjs/toolkit";
import type { RootState } from "../../store";
import { Task, TaskStatus, RawTask, WSEvent } from "@/types";
import { normalizeTask } from "@/utils/normalize";
import {
  getCachedTasks,
  setCachedTasks,
  getCachedSummary,
  setCachedSummary,
} from "@/utils/cache/taskCache";

const API_BASE = "/api";

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (
    params: { page?: number; pageSize?: number } = {},
    { rejectWithValue },
  ) => {
    try {
      const search = new URLSearchParams();
      if (params.page) search.set("page", String(params.page));
      if (params.pageSize) search.set("pageSize", String(params.pageSize));

      const res = await fetch(`${API_BASE}/tasks?${search.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data as {
        page: number;
        pageSize: number;
        total: number;
        items: RawTask[];
      };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "fetch failed",
      );
    }
  },
);

export const fetchTaskById = createAsyncThunk(
  "tasks/fetchTaskById",
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return normalizeTask(data as RawTask);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "fetch failed",
      );
    }
  },
);

export const loadCachedTasks = createAsyncThunk(
  "tasks/loadCached",
  async () => {
    const cached = await getCachedTasks();
    return cached;
  },
);

export const fetchTaskSummary = createAsyncThunk(
  "tasks/fetchTaskSummary",
  async (id: string, { rejectWithValue }) => {
    try {
      const cached = await getCachedSummary(id);
      if (cached !== null) return { id, summary: cached, fromCache: true };

      const res = await fetch(`${API_BASE}/tasks/${id}/summary`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const reader = res.body?.getReader();
      if (!reader) throw new Error("no body");

      const decoder = new TextDecoder();
      let result = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const parsed = JSON.parse(line.slice(6));
              result += parsed;
            } catch {
              result += line.slice(6);
            }
          }
        }
      }

      await setCachedSummary(id, result);
      return { id, summary: result, fromCache: false };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "summary failed",
      );
    }
  },
);

const tasksAdapter = createEntityAdapter<Task>();

interface TasksStateExtra {
  summaries: Record<string, string>;
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  error: string | null;
  summaryLoading: boolean;
  summaryError: string | null;
  summaryId: string | null;
  cached: boolean;
}

type TasksState = EntityState<Task, string> & TasksStateExtra;

const initialState: TasksState = tasksAdapter.getInitialState({
  summaries: {},
  page: 1,
  pageSize: 20,
  total: 0,
  loading: false,
  error: null,
  summaryLoading: false,
  summaryError: null,
  summaryId: null,
  cached: false,
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    applyWSEvent(state, action: PayloadAction<WSEvent>) {
      const ev = action.payload;
      if (ev.kind === "task.updated") {
        if (state.entities[ev.payload.id]) {
          tasksAdapter.updateOne(state, {
            id: ev.payload.id,
            changes: {
              status: normalizeStatusFromString(ev.payload.status),
              updatedAt: ev.payload.updatedAt,
            },
          });
        }
      } else if (ev.kind === "task.assigned") {
        if (state.entities[ev.payload.id]) {
          tasksAdapter.updateOne(state, {
            id: ev.payload.id,
            changes: {
              assignee: ev.payload.assignee
                ? { id: ev.payload.assignee.id, name: ev.payload.assignee.name }
                : null,
            },
          });
        }
      } else if (ev.kind === "annotation.created") {
        const task = state.entities[ev.payload.taskId];
        if (task) {
          tasksAdapter.updateOne(state, {
            id: ev.payload.taskId,
            changes: { annotationCount: task.annotationCount + 1 },
          });
        }
      }
    },
    setTasksFromCache(state, action: PayloadAction<Task[]>) {
      tasksAdapter.setAll(state, action.payload);
      state.cached = true;
    },
    clearSummary(state) {
      state.summaries = {};
      state.summaryId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCachedTasks.fulfilled, (state, action) => {
        if (action.payload.length > 0) {
          tasksAdapter.setAll(state, action.payload);
          state.cached = true;
        }
      })
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        tasksAdapter.setAll(state, action.payload.items.map(normalizeTask));
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
        state.total = action.payload.total;
        state.cached = false;
        setCachedTasks(action.payload.items.map(normalizeTask));
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        tasksAdapter.upsertOne(state, action.payload);
      })
      .addCase(fetchTaskSummary.pending, (state, action) => {
        state.summaryLoading = true;
        state.summaryError = null;
        state.summaryId = action.meta.arg;
        state.summaries[action.meta.arg] = "";
      })
      .addCase(fetchTaskSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.summaries[action.payload.id] = action.payload.summary;
      })
      .addCase(fetchTaskSummary.rejected, (state, action) => {
        state.summaryLoading = false;
        state.summaryError = action.payload as string;
      });
  },
});

function normalizeStatusFromString(raw: string): TaskStatus {
  const map: Record<string, TaskStatus> = {
    todo: TaskStatus.Todo,
    TODO: TaskStatus.Todo,
    in_progress: TaskStatus.InProgress,
    inprogress: TaskStatus.InProgress,
    InProgress: TaskStatus.InProgress,
    done: TaskStatus.Done,
    DONE: TaskStatus.Done,
    qa: TaskStatus.QA,
    QA: TaskStatus.QA,
    blocked: TaskStatus.Blocked,
    BLOCKED: TaskStatus.Blocked,
  };
  return map[raw] ?? TaskStatus.Todo;
}

export const { applyWSEvent, setTasksFromCache, clearSummary } =
  tasksSlice.actions;
export default tasksSlice.reducer;

const adapterSelectors = tasksAdapter.getSelectors<RootState>(
  (state) => state.tasks,
);

export const selectTasks = adapterSelectors.selectAll;
export const selectTaskEntities = adapterSelectors.selectEntities;
export const selectTaskIds = adapterSelectors.selectIds;
const { selectById: adapterSelectById } = adapterSelectors;

export const selectPagination = createSelector(
  [
    (state: RootState) => state.tasks.page,
    (state: RootState) => state.tasks.pageSize,
    (state: RootState) => state.tasks.total,
  ],
  (page, pageSize, total) => ({ page, pageSize, total }),
);

export const selectLoading = (state: RootState) => state.tasks.loading;
export const selectError = (state: RootState) => state.tasks.error;
export const selectSummaryLoading = (state: RootState) =>
  state.tasks.summaryLoading;
export const selectSummaryError = (state: RootState) =>
  state.tasks.summaryError;
export const selectSummaryId = (state: RootState) => state.tasks.summaryId;
export const selectCached = (state: RootState) => state.tasks.cached;

export const selectTaskById = (id: string) => (state: RootState) =>
  adapterSelectById(state, id) ?? null;

export const selectSummary = (id: string) => (state: RootState) =>
  state.tasks.summaries[id] ?? null;

export const selectFilteredTasks = createSelector(
  [
    selectTasks,
    (
      _state: RootState,
      filters: { type?: string; status?: string; search?: string },
    ) => filters,
  ],
  (tasks, filters) => {
    return tasks.filter((t) => {
      if (filters.type && t.type !== filters.type) return false;
      if (filters.status && t.status !== filters.status) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !t.id.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  },
);

export const selectSortedTasks = createSelector(
  [
    selectFilteredTasks,
    (_state: RootState, _filters: unknown, sortBy: "updatedAt" | "title") =>
      sortBy,
  ],
  (tasks, sortBy) => {
    return [...tasks].sort((a, b) => {
      if (sortBy === "updatedAt") return b.updatedAt - a.updatedAt;
      return a.title.localeCompare(b.title);
    });
  },
);
