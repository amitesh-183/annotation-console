import localforage from "localforage";
import type { Task } from "@/types";

const taskListCache = localforage.createInstance({
  name: "task-cache",
  storeName: "taskList",
});
const summaryCache = localforage.createInstance({
  name: "task-cache",
  storeName: "summaries",
});

const TASK_LIST_KEY = "task_list";
const CACHE_META_KEY = "task_list_meta";

export async function getCachedTasks(): Promise<Task[]> {
  try {
    const tasks = await taskListCache.getItem<Task[]>(TASK_LIST_KEY);
    return tasks ?? [];
  } catch {
    return [];
  }
}

export async function setCachedTasks(tasks: Task[]): Promise<void> {
  try {
    await taskListCache.setItem(TASK_LIST_KEY, tasks);
    await taskListCache.setItem(CACHE_META_KEY, {
      cachedAt: Date.now(),
      count: tasks.length,
    });
  } catch {
    // Non-critical; silently fail
  }
}

export async function getCachedSummary(taskId: string): Promise<string | null> {
  try {
    const summary = await summaryCache.getItem<string>(taskId);
    return summary;
  } catch {
    return null;
  }
}

export async function setCachedSummary(
  taskId: string,
  summary: string,
): Promise<void> {
  try {
    await summaryCache.setItem(taskId, summary);
  } catch {
    // Non-critical; silently fail
  }
}

export async function getCacheMeta(): Promise<{
  cachedAt: number;
  count: number;
} | null> {
  try {
    const meta = await taskListCache.getItem<{
      cachedAt: number;
      count: number;
    }>(CACHE_META_KEY);
    return meta;
  } catch {
    return null;
  }
}
