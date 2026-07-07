"use client";

import { TaskStatus } from "@/types";

interface TaskFiltersProps {
    typeFilter: string;
    statusFilter: string;
    searchQuery: string;
    sortBy: "updatedAt" | "title";
    onTypeChange: (v: string) => void;
    onStatusChange: (v: string) => void;
    onSearchChange: (v: string) => void;
    onSortChange: (v: "updatedAt" | "title") => void;
}

const TYPES = [
    { value: "", label: "All tasks" },
    { value: "image", label: "Image" },
    { value: "audio", label: "Audio" },
    { value: "text", label: "Text" },
    { value: "unknown", label: "Unknown" },
];

const STATUSES = [
    { value: "", label: "All statuses" },
    { value: TaskStatus.Todo, label: "Todo" },
    { value: TaskStatus.InProgress, label: "In Progress" },
    { value: TaskStatus.Done, label: "Done" },
    { value: TaskStatus.QA, label: "QA" },
    { value: TaskStatus.Blocked, label: "Blocked" },
];

const SORTS = [
    { value: "updatedAt", label: "Recently updated" },
    { value: "title", label: "Title A–Z" },
];

export default function TaskFilters({
    typeFilter,
    statusFilter,
    searchQuery,
    sortBy,
    onTypeChange,
    onStatusChange,
    onSearchChange,
    onSortChange,
}: TaskFiltersProps) {
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search by title or ID…"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>

                <select
                    value={typeFilter}
                    onChange={(e) => onTypeChange(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                    {TYPES.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) => onStatusChange(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                    {STATUSES.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>

                <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block" />

                <select
                    value={sortBy}
                    onChange={(e) => onSortChange(e.target.value as "updatedAt" | "title")}
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                    {SORTS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            </div>
        </div>
    );
}
