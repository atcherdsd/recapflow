"use client";

import { useCallback, useEffect, useState } from "react";
import type { HistoryItem, MeetingAnalysis } from "@/types/meeting";

const STORAGE_KEY = "recapflow_history_v1";
const MAX_ITEMS = 7;

function readHistory(): HistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed)
      ? (parsed as HistoryItem[]).slice(0, MAX_ITEMS)
      : [];
  } catch {
    return [];
  }
}

function writeHistory(items: HistoryItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn("[useMeetingHistory] Failed to persist history:", error);
  }
}

export function useMeetingHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      const loadedItems = readHistory();
      if (loadedItems.length > 0) setItems(loadedItems);
    });

    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback((transcript: string, result: MeetingAnalysis) => {
    const trimmed = transcript.trim();
    const snippet = trimmed.replace(/\s+/g, " ").slice(0, 72);

    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      createdAt: new Date().toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      transcriptSnippet: trimmed.length > 72 ? `${snippet}…` : snippet,
      transcript,
      result,
    };

    setItems((prev) => {
      const next = [newItem, ...prev].slice(0, MAX_ITEMS);
      writeHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setItems([]);
    writeHistory([]);
  }, []);

  return { items, addItem, clearHistory };
}
