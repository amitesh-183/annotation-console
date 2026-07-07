"use client";

import { Task } from "@/types";
import SummaryPanel from "./SummaryPanel";
import { useTaskSummary } from "@/hooks/useTaskSummary";

interface TaskDetailProps {
    task: Task;
}

const STATUS_META: Record<string, { label: string; classes: string }> = {
    todo: { label: "Todo", classes: "bg-gray-100 text-gray-700 ring-gray-200" },
    in_progress: { label: "In Progress", classes: "bg-amber-100 text-amber-700 ring-amber-200" },
    done: { label: "Done", classes: "bg-green-100 text-green-700 ring-green-200" },
    qa: { label: "QA", classes: "bg-orange-100 text-orange-700 ring-orange-200" },
    blocked: { label: "Blocked", classes: "bg-red-100 text-red-700 ring-red-200" },
};

const TYPE_ICONS: Record<string, string> = {
    image: "\u{1F5BC}",
    audio: "\u{1F50A}",
    text: "\u{1F4DD}",
    unknown: "\u{2753}",
};

export default function TaskDetail({ task }: TaskDetailProps) {
    const { summary, loading, error } = useTaskSummary(task.id);
    const statusMeta = STATUS_META[task.status] ?? STATUS_META.todo;

    return (
        <div className="space-y-4 animate-slide-in">
            <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                    <span className="text-lg">{TYPE_ICONS[task.type] ?? TYPE_ICONS.unknown}</span>
                    <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-semibold text-gray-900 truncate">{task.title}</h2>
                        <p className="text-xs text-gray-500">{task.id}</p>
                    </div>
                </div>

                <div className="p-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-gray-500">Status</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ring-1 ${statusMeta.classes}`}>
                            {statusMeta.label}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-gray-500">Type</span>
                        <span className="capitalize text-gray-900 font-medium">{task.type}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-gray-500">Assignee</span>
                        <span className="text-gray-900 font-medium">
                            {task.assignee ? (
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-xs font-medium text-gray-600">
                                        {task.assignee.name[0]}
                                    </span>
                                    {task.assignee.name}
                                </span>
                            ) : (
                                <span className="text-gray-400 font-normal italic">Unassigned</span>
                            )}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-gray-500">Annotations</span>
                        <span className="text-gray-900 font-medium tabular-nums">{task.annotationCount}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-gray-500">Priority</span>
                        <span className="text-gray-900 font-medium capitalize">{task.meta.priority ?? "—"}</span>
                    </div>

                    {task.meta.note && (
                        <div className="pt-2 border-t border-gray-100">
                            <span className="text-gray-500 block mb-1">Note</span>
                            <p className="text-gray-700 bg-gray-50 rounded-md px-3 py-2 text-xs leading-relaxed">
                                {task.meta.note}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <SummaryPanel summary={summary} loading={loading} error={error} />
        </div>
    );
}
