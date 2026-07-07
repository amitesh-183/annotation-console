"use client";

import { useAppSelector } from "@/lib/hooks";
import { selectTasks } from "@/lib/features/tasks/tasksSlice";
import { formatDistanceToNow } from "@/utils/format";

export function TaskTicker() {
    const tasks = useAppSelector(selectTasks);

    if (tasks.length === 0) return null;

    const sorted = [...tasks].sort((a, b) => b.updatedAt - a.updatedAt);
    const recent = sorted.slice(0, 5);

    return (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                <span className="relative flex w-2 h-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Live Activity
                </h3>
            </div>
            <ul className="divide-y divide-gray-100">
                {recent.map((t) => (
                    <li key={t.id} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                        <span className="flex-1 min-w-0">
                            <span className="font-medium text-gray-900 truncate">{t.title}</span>
                        </span>
                        <span className="text-xs text-gray-400 whitespace-nowrap">
                            {formatDistanceToNow(t.updatedAt)}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
