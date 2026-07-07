"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { getCachedSummary, setCachedSummary } from "@/utils/cache/taskCache";

interface UseTaskSummaryResult {
  summary: string;
  loading: boolean;
  error: string | null;
}

export function useTaskSummary(taskId: string | null): UseTaskSummaryResult {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const taskIdRef = useRef(taskId);

  taskIdRef.current = taskId;

  const startStream = useCallback(async (id: string) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setSummary("");

    try {
      const cached = await getCachedSummary(id);
      if (cached !== null) {
        if (taskIdRef.current === id) {
          setSummary(cached);
          setLoading(false);
        }
        return;
      }

      const res = await fetch(`/api/tasks/${id}/summary`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const reader = res.body?.getReader();
      if (!reader) throw new Error("no body");

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const parsed = JSON.parse(line.slice(6));
              accumulated += parsed;
            } catch {
              accumulated += line.slice(6);
            }
          }
        }

        if (taskIdRef.current === id) {
          setSummary(accumulated);
        }
      }

      if (taskIdRef.current === id) {
        await setCachedSummary(id, accumulated);
        setLoading(false);
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      if (taskIdRef.current === id) {
        setError(err instanceof Error ? err.message : "summary failed");
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!taskId) {
      setSummary("");
      setLoading(false);
      setError(null);
      return;
    }

    startStream(taskId);

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [taskId, startStream]);

  return { summary, loading, error };
}
