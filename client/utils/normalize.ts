import {
  Task,
  TaskStatus,
  TaskType,
  RawTask,
  Assignee,
  TaskMeta,
} from "../types";

const KNOWN_TYPES = new Set<string>(["image", "audio", "text"]);

function normalizeType(raw: unknown): TaskType {
  if (typeof raw === "string" && KNOWN_TYPES.has(raw)) {
    return raw as TaskType;
  }
  return "unknown";
}

const STATUS_MAP: Record<string, TaskStatus> = {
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

function normalizeStatus(raw: unknown): TaskStatus {
  if (typeof raw === "string") {
    const mapped = STATUS_MAP[raw];
    if (mapped) return mapped;
  }
  return TaskStatus.Todo;
}

function normalizeAssignee(raw: unknown): Assignee | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id === "string" && typeof obj.name === "string") {
    return { id: obj.id, name: obj.name };
  }
  return null;
}

function normalizeAnnotationCount(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw === "string") {
    const n = parseInt(raw, 10);
    if (!isNaN(n)) return n;
  }
  return 0;
}

function normalizeTimestamp(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw === "string") {
    const parsed = Date.parse(raw);
    if (!isNaN(parsed)) return parsed;
  }
  return 0;
}

function normalizeMeta(raw: unknown): TaskMeta {
  if (raw === null || raw === undefined) return {};
  if (typeof raw !== "object") return {};
  const result: TaskMeta = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") {
      result[key] = value;
    }
  }
  return result;
}

export function normalizeTask(raw: RawTask): Task {
  return {
    id: raw.id ?? "",
    title: raw.title ?? "",
    type: normalizeType(raw.type),
    status: normalizeStatus(raw.status),
    assignee: normalizeAssignee(raw.assignee),
    annotationCount: normalizeAnnotationCount(raw.annotationCount),
    updatedAt: normalizeTimestamp(raw.updatedAt),
    meta: normalizeMeta(raw.meta),
  } as Task;
}
