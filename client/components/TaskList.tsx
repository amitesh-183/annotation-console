"use client";

import { useCallback, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import {
    selectSortedTasks,
    selectLoading,
    selectError,
    selectPagination,
    selectCached,
    fetchTasks,
} from "@/lib/features/tasks/tasksSlice";
import TaskRow from "./TaskRow";

interface TaskListProps {
    selectedId: string | null;
    onSelectTask: (id: string) => void;
    typeFilter: string;
    statusFilter: string;
    searchQuery: string;
    sortBy: "updatedAt" | "title";
}

function SkeletonRow() {
    return (
        <tr className="border-b border-gray-100">
            {Array.from({ length: 7 }).map((_, i) => (
                <td key={i} className="px-4 py-3">
                    <div className="skeleton h-4" style={{ width: `${50 + Math.random() * 30}%` }} />
                </td>
            ))}
        </tr>
    );
}

export default function TaskList({
    selectedId,
    onSelectTask,
    typeFilter,
    statusFilter,
    searchQuery,
    sortBy,
}: TaskListProps) {
    const dispatch = useAppDispatch();
    const filters = useMemo(() => ({ type: typeFilter, status: statusFilter, search: searchQuery }), [typeFilter, statusFilter, searchQuery]);
    const tasks = useAppSelector((state) =>
        selectSortedTasks(state, filters, sortBy)
    );
    const loading = useAppSelector(selectLoading);
    const error = useAppSelector(selectError);
    const pagination = useAppSelector(selectPagination);
    const cached = useAppSelector(selectCached);

    const totalPages = Math.ceil(pagination.total / pagination.pageSize);

    const handlePageChange = useCallback(
        (page: number) => {
            dispatch(fetchTasks({ page, pageSize: pagination.pageSize }));
        },
        [dispatch, pagination.pageSize]
    );

    if (loading && tasks.length === 0 && !cached) {
        return (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Assignee</th>
                            <th className="px-4 py-3 text-right">Annotations</th>
                            <th className="px-4 py-3">Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <SkeletonRow key={i} />
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    if (error && tasks.length === 0) {
        return (
            <div className="p-6 border border-red-200 rounded-lg bg-red-50 text-center">
                <svg className="w-8 h-8 text-red-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <p className="text-sm font-medium text-red-800 mb-1">Failed to load tasks</p>
                <p className="text-xs text-red-600">{error}</p>
            </div>
        );
    }

    return (
        <div>
            {cached && (
                <div className="mb-3 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-800 text-xs">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Showing cached data — revalidating from server…
                </div>
            )}

            {loading && tasks.length > 0 && (
                <div className="mb-3 px-4 py-2.5 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center gap-2 text-indigo-700 text-xs">
                    <svg className="w-4 h-4 animate-spin shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Refreshing…
                </div>
            )}

            {error && tasks.length > 0 && (
                <div className="mb-3 px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-xs">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Background refresh failed: {error}
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            <th className="px-4 py-3.5">ID</th>
                            <th className="px-4 py-3.5">Title</th>
                            <th className="px-4 py-3.5">Type</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5">Assignee</th>
                            <th className="px-4 py-3.5 text-right">Annotations</th>
                            <th className="px-4 py-3.5">Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((t) => (
                            <TaskRow key={t.id} task={t} selected={t.id === selectedId} onSelect={onSelectTask} />
                        ))}
                    </tbody>
                </table>

                {tasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                        <svg className="w-10 h-10 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p className="text-sm font-medium">No tasks match your filters</p>
                        <p className="text-xs mt-1">Try adjusting your search or filter criteria.</p>
                    </div>
                )}
            </div>

            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm">
                    <span className="text-gray-500">
                        Page <span className="font-medium text-gray-700">{pagination.page}</span> of{" "}
                        <span className="font-medium text-gray-700">{totalPages}</span>
                        {" · "}
                        <span className="text-gray-400">{pagination.total} tasks total</span>
                    </span>
                    <div className="flex gap-1.5">
                        <button
                            onClick={() => handlePageChange(pagination.page - 1)}
                            disabled={pagination.page <= 1}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Prev
                        </button>
                        <button
                            onClick={() => handlePageChange(pagination.page + 1)}
                            disabled={pagination.page >= totalPages}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
