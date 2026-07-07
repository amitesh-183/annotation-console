import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import tasksReducer from "@/lib/features/tasks/tasksSlice";
import TaskList from "@/components/TaskList";
import { Task, TaskStatus } from "@/types";
import React from "react";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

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

function renderWithRedux(ui: React.ReactElement, { tasks }: { tasks: Task[] }) {
  const store = configureStore({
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

  return {
    store,
    ...render(<Provider store={store}>{ui}</Provider>),
  };
}

describe("TaskList", () => {
  const defaultProps = {
    selectedId: null,
    onSelectTask: jest.fn(),
    typeFilter: "",
    statusFilter: "",
    searchQuery: "",
    sortBy: "updatedAt" as const,
  };

  it("renders tasks from Redux state", () => {
    const tasks = [
      makeTask({ id: "t1", title: "Alpha" }),
      makeTask({ id: "t2", title: "Beta" }),
    ];
    renderWithRedux(<TaskList {...defaultProps} />, { tasks });

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
  });

  it("calls onSelectTask when clicking a row", async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();
    const tasks = [makeTask({ id: "t1", title: "Test Task" })];
    renderWithRedux(<TaskList {...defaultProps} onSelectTask={onSelect} />, { tasks });

    await user.click(screen.getByText("Test Task"));
    expect(onSelect).toHaveBeenCalledWith("t1");
  });

  it("shows empty state when no tasks match filters", () => {
    renderWithRedux(<TaskList {...defaultProps} />, { tasks: [] });

    expect(screen.getByText("No tasks match your filters")).toBeInTheDocument();
  });
});
