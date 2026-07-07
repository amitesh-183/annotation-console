import { configureStore } from "@reduxjs/toolkit";
import tasksReducer, {
  selectFilteredTasks,
  selectSortedTasks,
  selectTaskById,
} from "@/lib/features/tasks/tasksSlice";
import { Task, TaskStatus } from "@/types";

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: `Task ${overrides.id}`,
    type: "text" as const,
    status: TaskStatus.Todo,
    assignee: null,
    annotationCount: 0,
    updatedAt: 1719600000000,
    meta: {},
    ...overrides,
  } as Task;
}

function adapterState(tasks: Task[]) {
  return {
    ids: tasks.map((t) => t.id),
    entities: Object.fromEntries(tasks.map((t) => [t.id, t])),
  };
}

describe("task selectors", () => {
  function createStore(tasks: Task[]) {
    return configureStore({
      reducer: { tasks: tasksReducer },
      preloadedState: {
        tasks: {
          ...adapterState(tasks),
          summaries: {},
          page: 1,
          pageSize: 20,
          total: tasks.length,
          loading: false,
          error: null,
          summaryLoading: false,
          summaryError: null,
          summaryId: null,
          cached: false,
        },
      },
    });
  }

  describe("selectFilteredTasks", () => {
    it("returns all tasks with no filters", () => {
      const tasks = [makeTask({ id: "t1" }), makeTask({ id: "t2" })];
      const store = createStore(tasks);
      const result = selectFilteredTasks(store.getState(), {});
      expect(result).toHaveLength(2);
    });

    it("filters by type", () => {
      const tasks = [
        makeTask({ id: "t1", type: "image" }),
        makeTask({ id: "t2", type: "text" }),
      ];
      const store = createStore(tasks);
      const result = selectFilteredTasks(store.getState(), { type: "image" });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t1");
    });

    it("filters by status", () => {
      const tasks = [
        makeTask({ id: "t1", status: TaskStatus.Done }),
        makeTask({ id: "t2", status: TaskStatus.InProgress }),
      ];
      const store = createStore(tasks);
      const result = selectFilteredTasks(store.getState(), { status: "done" });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t1");
    });

    it("searches by title", () => {
      const tasks = [
        makeTask({ id: "t1", title: "Alpha" }),
        makeTask({ id: "t2", title: "Beta" }),
      ];
      const store = createStore(tasks);
      const result = selectFilteredTasks(store.getState(), { search: "alpha" });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t1");
    });

    it("returns empty for no match", () => {
      const tasks = [makeTask({ id: "t1", type: "image" })];
      const store = createStore(tasks);
      const result = selectFilteredTasks(store.getState(), { type: "audio" });
      expect(result).toHaveLength(0);
    });
  });

  describe("selectSortedTasks", () => {
    it("sorts by updatedAt descending", () => {
      const tasks = [
        makeTask({ id: "t1", updatedAt: 100 }),
        makeTask({ id: "t2", updatedAt: 200 }),
      ];
      const store = createStore(tasks);
      const result = selectSortedTasks(store.getState(), {}, "updatedAt");
      expect(result[0].id).toBe("t2");
      expect(result[1].id).toBe("t1");
    });

    it("sorts by title", () => {
      const tasks = [
        makeTask({ id: "t2", title: "Beta" }),
        makeTask({ id: "t1", title: "Alpha" }),
      ];
      const store = createStore(tasks);
      const result = selectSortedTasks(store.getState(), {}, "title");
      expect(result[0].id).toBe("t1");
      expect(result[1].id).toBe("t2");
    });
  });

  describe("selectTaskById", () => {
    it("returns the matching task", () => {
      const tasks = [makeTask({ id: "t1" }), makeTask({ id: "t2" })];
      const store = createStore(tasks);
      const result = selectTaskById("t1")(store.getState());
      expect(result).not.toBeNull();
      expect(result!.id).toBe("t1");
    });

    it("returns null for missing task", () => {
      const store = createStore([]);
      const result = selectTaskById("t1")(store.getState());
      expect(result).toBeNull();
    });
  });
});
