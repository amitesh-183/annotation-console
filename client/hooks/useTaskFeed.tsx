"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/lib/hooks";
import { applyWSEvent } from "@/lib/features/tasks/tasksSlice";
import type { WSEvent } from "@/types";

const WS_URL = "ws://localhost:4000/ws";
const RECONNECT_DELAY = 3000;

export function useTaskFeed() {
    const dispatch = useAppDispatch();
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        function connect() {
            wsRef.current = new WebSocket(WS_URL);

            wsRef.current.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data) as WSEvent;
                    dispatch(applyWSEvent(data));
                } catch {
                    // Silently skip malformed messages
                }
            };

            wsRef.current.onclose = () => {
                reconnectTimerRef.current = setTimeout(connect, RECONNECT_DELAY);
            };

            wsRef.current.onerror = () => {
                wsRef.current?.close();
            };
        }

        connect();

        return () => {
            clearTimeout(reconnectTimerRef.current);
            if (wsRef.current) {
                wsRef.current.onclose = null;
                wsRef.current.close();
            }
        };
    }, [dispatch]);
}
