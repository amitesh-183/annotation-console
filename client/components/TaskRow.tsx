"use client";

import { Task } from "@/types";
import { formatDistanceToNow } from "@/utils/format";

interface TaskRowProps {
    task: Task;
    selected: boolean;
    onSelect: (id: string) => void;
}

const TYPE_META: Record<string, { label: string; classes: string }> = {
    image: { label: "Image", classes: "bg-sky-100 text-sky-700 ring-sky-200" },
    audio: { label: "Audio", classes: "bg-emerald-100 text-emerald-700 ring-emerald-200" },
    text: { label: "Text", classes: "bg-violet-100 text-violet-700 ring-violet-200" },
    unknown: { label: "Unknown", classes: "bg-gray-100 text-gray-600 ring-gray-200" },
};

const STATUS_META: Record<string, { label: string; classes: string }> = {
    todo: { label: "Todo", classes: "bg-gray-100 text-gray-700 ring-gray-200" },
    in_progress: { label: "In Progress", classes: "bg-amber-100 text-amber-700 ring-amber-200" },
    done: { label: "Done", classes: "bg-green-100 text-green-700 ring-green-200" },
    qa: { label: "QA", classes: "bg-orange-100 text-orange-700 ring-orange-200" },
    blocked: { label: "Blocked", classes: "bg-red-100 text-red-700 ring-red-200" },
};

export default function TaskRow({ task, selected, onSelect }: TaskRowProps) {
    const typeMeta = TYPE_META[task.type] ?? TYPE_META.unknown;
    const statusMeta = STATUS_META[task.status] ?? STATUS_META.todo;

    return (
        <tr
            className={`cursor-pointer border-b border-gray-100 transition-colors ${selected
                ? "bg-indigo-50 hover:bg-indigo-100 border-l-2 border-l-indigo-500"
                : "hover:bg-gray-50"
                }`}
            onClick={() => onSelect(task.id)}
        >
            <td className="px-4 py-3">
                <div className="text-sm font-medium text-gray-900">{task.id}</div>
            </td>
            <td className="px-4 py-3">
                <div className="text-sm text-gray-700">{task.title}</div>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ring-1 ${typeMeta.classes}`}>
                    {typeMeta.label}
                </span>
            </td>
            <td className="px-4 py-3">
                <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ring-1 ${statusMeta.classes}`}>
                    {statusMeta.label}
                </span>
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center gap-1.5 text-sm text-gray-700">
                    {task.assignee ? (
                        <>
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-xs font-medium text-gray-600">
                                {task.assignee.name[0]}
                            </span>
                            {task.assignee.name}
                        </>
                    ) : (
                        <span className="text-gray-400">—</span>
                    )}
                </div>
            </td>
            <td className="px-4 py-3 text-sm text-gray-700 text-right tabular-nums">
                {task.annotationCount}
            </td>
            <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                {formatDistanceToNow(task.updatedAt)}
            </td>
        </tr>
    );
}
