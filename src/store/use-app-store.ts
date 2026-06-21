"use client";

/**
 * ============================================================================
 *  Centralized App Store (Zustand)
 * ============================================================================
 *  Single source of truth for:
 *   - Calculation history (persisted to localStorage)
 *   - Comparison tray (A vs B)
 *   - User settings (high-contrast factory mode, sidebar collapse)
 *
 *  Language & theme remain in their own hooks (next-themes + use-language)
 *  since they affect the document root.
 * ============================================================================
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { HistoryEntry } from "@/lib/textile/formulas";

interface AppState {
  // history
  history: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, "id" | "createdAt">) => string;
  removeEntry: (id: string) => void;
  clearHistory: () => void;

  // comparison tray
  comparisonA: HistoryEntry | null;
  comparisonB: HistoryEntry | null;
  setComparison: (slot: "A" | "B", entry: HistoryEntry | null) => void;
  clearComparison: () => void;

  // settings
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
}

const MAX_HISTORY = 200;

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // ---- history ----
      history: [],
      addEntry: (entry) => {
        const full: HistoryEntry = {
          ...entry,
          id: genId(),
          createdAt: Date.now(),
        };
        set((s) => ({
          history: [full, ...s.history].slice(0, MAX_HISTORY),
        }));
        return full.id;
      },
      removeEntry: (id) =>
        set((s) => {
          const next = s.history.filter((e) => e.id !== id);
          const comparisonA =
            s.comparisonA?.id === id ? null : s.comparisonA;
          const comparisonB =
            s.comparisonB?.id === id ? null : s.comparisonB;
          return { history: next, comparisonA, comparisonB };
        }),
      clearHistory: () =>
        set({ history: [], comparisonA: null, comparisonB: null }),

      // ---- comparison ----
      comparisonA: null,
      comparisonB: null,
      setComparison: (slot, entry) =>
        set(
          slot === "A"
            ? { comparisonA: entry }
            : { comparisonB: entry }
        ),
      clearComparison: () => set({ comparisonA: null, comparisonB: null }),

      // ---- settings ----
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      highContrast: false,
      toggleHighContrast: () =>
        set((s) => ({ highContrast: !s.highContrast })),
    }),
    {
      name: "tcp:store",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        history: s.history,
        comparisonA: s.comparisonA,
        comparisonB: s.comparisonB,
        sidebarCollapsed: s.sidebarCollapsed,
        highContrast: s.highContrast,
      }),
    }
  )
);

/* ------------------------------------------------------------------ */
/* Selector helpers                                                    */
/* ------------------------------------------------------------------ */

export function useHistory() {
  return useAppStore((s) => s.history);
}

export function useComparisonPair() {
  return useAppStore((s) => ({
    a: s.comparisonA,
    b: s.comparisonB,
    setComparison: s.setComparison,
    clearComparison: s.clearComparison,
  }));
}
