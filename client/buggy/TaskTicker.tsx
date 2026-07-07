import React, { useEffect, useState } from "react";

type Task = { id: string; title: string; updatedAt: number };

export function TaskTicker({ apiBase }: { apiBase: string }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // (A) keep a running clock for "x seconds ago"
    // Bug fix: use functional update to avoid stale closure over tick
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const id = setInterval(() => {
            setTick((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(id);
    }, []);

    // (B) refetch whenever selection changes
    useEffect(() => {
        if (selectedId === null) return; // Bug fix: guard null selection
        fetch(`${apiBase}/api/tasks/${selectedId}`)
            .then((r) => r.json())
            .then((t) => {
                setTasks((prev) => {
                    // Bug fix: return a new array instead of mutating prev
                    return [...prev, t];
                });
            });
    }, [selectedId, apiBase]);

    // (C) newest first
    // Bug fix: copy before sorting to avoid mutating state
    const sorted = [...tasks].sort((a, b) => b.updatedAt - a.updatedAt);

    return (
        <ul>
            {sorted.map((t) => (
                // Bug fix: use stable key (task id) instead of array index
                <li key={t.id} onClick={() => setSelectedId(t.id)}>
                    {t.title} (updated {Math.floor((Date.now() - t.updatedAt) / 1000)}s ago)
                </li>
            ))}
        </ul>
    );
}
