"use client";

import { useSyncExternalStore, useCallback } from "react";
import type { HistoryEntry, CalculatorId } from "@/lib/textile/formulas";

const STORAGE_KEY = "tcp:history";
const MAX_ENTRIES = 100;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function readRaw(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

// Cache so getSnapshot returns a stable reference between writes.
let cache: HistoryEntry[] | null = null;
let cacheKey = "";

function getSnapshot(): HistoryEntry[] {
  // cacheKey changes when localStorage value changes (read fresh each call is cheap
  // because getItem is fast; we only re-parse when the underlying string changes).
  let currentKey = "";
  try {
    currentKey = localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    /* ignore */
  }
  if (cache === null || currentKey !== cacheKey) {
    cache = readRaw();
    cacheKey = currentKey;
  }
  return cache;
}

function getServerSnapshot(): HistoryEntry[] {
  return EMPTY;
}

const EMPTY: HistoryEntry[] = [];

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", cb);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", cb);
    }
  };
}

function write(next: HistoryEntry[]) {
  const str = JSON.stringify(next);
  cache = next;
  cacheKey = str;
  try {
    localStorage.setItem(STORAGE_KEY, str);
  } catch {
    /* ignore */
  }
  notify();
}

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useHistory() {
  const entries = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addEntry = useCallback(
    (entry: Omit<HistoryEntry, "id" | "createdAt">) => {
      const full: HistoryEntry = {
        ...entry,
        id: genId(),
        createdAt: Date.now(),
      };
      const current = getSnapshot();
      write([full, ...current].slice(0, MAX_ENTRIES));
    },
    []
  );

  const removeEntry = useCallback((id: string) => {
    const current = getSnapshot();
    write(current.filter((e) => e.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    write([]);
  }, []);

  const filterByCalculator = useCallback(
    (id: CalculatorId) => entries.filter((e) => e.calculator === id),
    [entries]
  );

  return {
    entries,
    addEntry,
    removeEntry,
    clearAll,
    filterByCalculator,
  };
}
