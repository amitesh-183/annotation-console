import { normalizeTask } from "@/utils/normalize";
import { TaskStatus, TaskType } from "@/types";

describe("normalizeTask", () => {
  it("normalizes a standard task", () => {
    const raw = {
      id: "t1",
      title: "Task 1",
      type: "image",
      status: "in_progress",
      assignee: { id: "u1", name: "Asha" },
      annotationCount: 5,
      updatedAt: 1719600000000,
      meta: { priority: "high" },
    };
    const task = normalizeTask(raw);
    expect(task.id).toBe("t1");
    expect(task.type).toBe("image");
    expect(task.status).toBe(TaskStatus.InProgress);
    expect(task.assignee).toEqual({ id: "u1", name: "Asha" });
    expect(task.annotationCount).toBe(5);
    expect(task.updatedAt).toBe(1719600000000);
  });

  it("normalizes inconsistent status casing", () => {
    const cases: [string, TaskStatus][] = [
      ["todo", TaskStatus.Todo],
      ["TODO", TaskStatus.Todo],
      ["in_progress", TaskStatus.InProgress],
      ["InProgress", TaskStatus.InProgress],
      ["done", TaskStatus.Done],
      ["DONE", TaskStatus.Done],
      ["QA", TaskStatus.QA],
      ["BLOCKED", TaskStatus.Blocked],
    ];
    for (const [raw, expected] of cases) {
      expect(
        normalizeTask({
          id: "t1",
          title: "x",
          type: "text",
          status: raw,
          assignee: null,
          annotationCount: 0,
          updatedAt: 0,
        }).status,
      ).toBe(expected);
    }
  });

  it("normalizes unknown type to unknown", () => {
    const task = normalizeTask({
      id: "t1",
      title: "x",
      type: "video",
      status: "todo",
      assignee: null,
      annotationCount: 0,
      updatedAt: 0,
    });
    expect(task.type).toBe("unknown");
  });

  it("normalizes string annotationCount to number", () => {
    const task = normalizeTask({
      id: "t1",
      title: "x",
      type: "text",
      status: "todo",
      assignee: null,
      annotationCount: "42",
      updatedAt: 0,
    });
    expect(task.annotationCount).toBe(42);
  });

  it("normalizes ISO timestamp to epoch ms", () => {
    const task = normalizeTask({
      id: "t1",
      title: "x",
      type: "text",
      status: "todo",
      assignee: null,
      annotationCount: 0,
      updatedAt: "2024-06-28T12:00:00.000Z",
    });
    expect(task.updatedAt).toBe(1719576000000);
  });

  it("handles null assignee", () => {
    const task = normalizeTask({
      id: "t1",
      title: "x",
      type: "text",
      status: "todo",
      assignee: null,
      annotationCount: 0,
      updatedAt: 0,
    });
    expect(task.assignee).toBeNull();
  });

  it("handles garbage status gracefully", () => {
    const task = normalizeTask({
      id: "t1",
      title: "x",
      type: "text",
      status: "garbage!!",
      assignee: null,
      annotationCount: 0,
      updatedAt: 0,
    });
    expect(task.status).toBe(TaskStatus.Todo);
  });

  it("handles missing meta", () => {
    const task = normalizeTask({
      id: "t1",
      title: "x",
      type: "text",
      status: "todo",
      assignee: null,
      annotationCount: 0,
      updatedAt: 0,
    });
    expect(task.meta).toEqual({});
  });

  it("does not crash on missing fields", () => {
    const task = normalizeTask({} as any);
    expect(task.id).toBe("");
    expect(task.title).toBe("");
    expect(task.type).toBe("unknown");
    expect(task.status).toBe(TaskStatus.Todo);
    expect(task.annotationCount).toBe(0);
    expect(task.updatedAt).toBe(0);
  });
});
