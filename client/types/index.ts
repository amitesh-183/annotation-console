export type TaskType = "image" | "audio" | "text" | "unknown";

export enum TaskStatus {
  Todo = "todo",
  InProgress = "in_progress",
  Done = "done",
  QA = "qa",
  Blocked = "blocked",
}

export interface Assignee {
  id: string;
  name: string;
}

export interface TaskMeta {
  priority?: string;
  note?: string;
  [key: string]: string | undefined;
}

export interface BaseTask {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  assignee: Assignee | null;
  annotationCount: number;
  updatedAt: number;
  meta: TaskMeta;
}

export type ImageTask = BaseTask & { type: "image" };
export type AudioTask = BaseTask & { type: "audio" };
export type TextTask = BaseTask & { type: "text" };
export type UnknownTask = BaseTask & { type: "unknown" };

export type Task = ImageTask | AudioTask | TextTask | UnknownTask;

export interface RawTask {
  id: string;
  title: string;
  type: string;
  status: string;
  assignee: { id: string; name: string } | null;
  annotationCount: string | number;
  updatedAt: string | number;
  meta?: Record<string, string>;
}

export interface TasksResponse {
  page: number;
  pageSize: number;
  total: number;
  items: RawTask[];
}

export type WSEventKind =
  | "task.updated"
  | "task.assigned"
  | "annotation.created";

export interface WSTaskUpdated {
  kind: "task.updated";
  payload: { id: string; status: string; updatedAt: number };
}

export interface WSTaskAssigned {
  kind: "task.assigned";
  payload: { id: string; assignee: { id: string; name: string } | null };
}

export interface WSAnnotationCreated {
  kind: "annotation.created";
  payload: { taskId: string; by: string; at: number };
}

export type WSEvent = WSTaskUpdated | WSTaskAssigned | WSAnnotationCreated;
