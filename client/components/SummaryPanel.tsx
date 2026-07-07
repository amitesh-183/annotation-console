"use client";

import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

interface SummaryPanelProps {
    summary: string;
    loading: boolean;
    error: string | null;
}

function LoadingDots() {
    return (
        <span className="inline-flex gap-1">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse-dot" />
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse-dot" style={{ animationDelay: "0.2s" }} />
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse-dot" style={{ animationDelay: "0.4s" }} />
        </span>
    );
}

function Placeholder({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center">
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
    );
}

export default function SummaryPanel({ summary, loading, error }: SummaryPanelProps) {
    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                        <p className="text-sm font-medium text-red-800">Failed to load summary</p>
                        <p className="text-xs text-red-600 mt-0.5">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!summary && loading) {
        return <Placeholder icon="..." title="Generating AI summary" subtitle="This may take a moment" />;
    }

    if (!summary) {
        return <Placeholder icon="&#x1F4CB;" title="No summary available" />;
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    AI Summary
                </h3>
                {loading && (
                    <span className="flex items-center gap-1.5 text-xs text-indigo-600">
                        <LoadingDots />
                        Streaming…
                    </span>
                )}
            </div>
            <div className="p-4 prose prose-sm max-w-none prose-headings:text-gray-900 prose-headings:font-semibold prose-p:text-gray-700 prose-code:text-indigo-700 prose-code:bg-indigo-50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-strong:text-gray-900 prose-a:text-indigo-600">
                <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
                    {summary}
                </ReactMarkdown>
            </div>
        </div>
    );
}
