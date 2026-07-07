"use client";

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/lib/hooks";
import { fetchTasks, loadCachedTasks } from "@/lib/features/tasks/tasksSlice";
import { selectTasks } from "@/lib/features/tasks/tasksSlice";
import { useAppSelector } from "@/lib/hooks";
import { useTaskFeed } from "@/hooks/useTaskFeed";
import TaskList from "@/components/TaskList";
import TaskDetail from "@/components/TaskDetails";
import { TaskTicker } from "@/components/TaskTicker";
import TaskFilters from "@/components/TaskFilters";

const WS_URL = "ws://localhost:4000/ws";

function ConnectionIndicator() {
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    ws.onopen = () => setStatus("connected");
    ws.onclose = () => setStatus("disconnected");
    ws.onerror = () => setStatus("disconnected");
    return () => ws.close();
  }, []);

  const dot = {
    connecting: "bg-yellow-400 animate-pulse-dot",
    connected: "bg-green-500",
    disconnected: "bg-red-400",
  };

  const label = {
    connecting: "Connecting",
    connected: "Live",
    disconnected: "Disconnected",
  };

  return (
    <span className="flex items-center gap-1.5 text-xs text-gray-500" title={label[status]}>
      <span className={`inline-block w-2 h-2 rounded-full ${dot[status]}`} />
      {label[status]}
    </span>
  );
}

export default function Home() {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector(selectTasks);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"updatedAt" | "title">("updatedAt");

  useTaskFeed();

  useEffect(() => {
    dispatch(loadCachedTasks()).then(() => {
      dispatch(fetchTasks({ page: 1, pageSize: 20 }));
    });
  }, [dispatch]);

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId && tasks.length > 0) {
      setSelectedId(tasks[0].id);
    }
  }, [selectedId, tasks]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b border-gray-200 bg-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">
            AC
          </div>
          <h1 className="text-lg font-semibold text-gray-900">Annotation Console</h1>
        </div>
        <ConnectionIndicator />
      </header>

      <div className="flex flex-1 gap-0">
        <main className="flex-1 min-w-0 p-5">
          <TaskFilters
            typeFilter={typeFilter}
            statusFilter={statusFilter}
            searchQuery={searchQuery}
            sortBy={sortBy}
            onTypeChange={setTypeFilter}
            onStatusChange={setStatusFilter}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
          />
          <TaskList
            selectedId={selectedId}
            onSelectTask={setSelectedId}
            typeFilter={typeFilter}
            statusFilter={statusFilter}
            searchQuery={searchQuery}
            sortBy={sortBy}
          />
        </main>

        <aside className="w-96 shrink-0 border-l border-gray-200 bg-white p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-57px)] sticky top-[57px]">
          {selectedTask ? (
            <TaskDetail task={selectedTask} />
          ) : (
            <div className="flex items-center justify-center h-40 text-sm text-gray-400">
              Select a task to view details.
            </div>
          )}
          <TaskTicker />
        </aside>
      </div>
    </div>
  );
}
