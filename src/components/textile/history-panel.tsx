"use client";

/**
 * ============================================================================
 *  History Panel (upgraded) — filterable, searchable, comparison-ready list
 * ============================================================================
 *  Reads directly from the Zustand store (history, removeEntry, clearHistory,
 *  setComparison) — no parent prop drilling required for the data.
 *
 *  Features:
 *   - Calculator type filter toggles (All + each calculator)
 *   - Native date picker (filters by day of createdAt)
 *   - Free-text search over title + summary
 *   - Per-row "Compare A" / "Compare B" + delete actions
 *   - CSV / PDF export + clear-all (with AlertDialog confirmation)
 * ============================================================================
 */

import * as React from "react";
import { useMemo, useState } from "react";
import { format, isSameDay, parseISO } from "date-fns";
import {
  History as HistoryIcon,
  Trash2,
  FileDown,
  FileSpreadsheet,
  Scale,
  Scissors,
  GitCompareArrows,
  Weight,
  Coins,
  Factory,
  Inbox,
  Search,
  X,
} from "lucide-react";
import { GlassCard } from "@/components/textile/primitives";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAppStore } from "@/store/use-app-store";
import { exportHistoryCsv } from "@/lib/textile/export-csv";
import { exportHistoryPdf } from "@/lib/textile/export-pdf";
import type { CalculatorId } from "@/lib/textile/formulas";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
  t: Translation;
}

const CALC_ICON: Record<CalculatorId, React.ReactNode> = {
  gsm: <Scale className="size-3.5" />,
  consumption: <Scissors className="size-3.5" />,
  yarn: <GitCompareArrows className="size-3.5" />,
  "fabric-weight": <Weight className="size-3.5" />,
  cost: <Coins className="size-3.5" />,
  production: <Factory className="size-3.5" />,
};

const CALC_LABEL_KEY: Record<CalculatorId, keyof Translation["nav"]> = {
  gsm: "gsm",
  consumption: "consumption",
  yarn: "yarn",
  "fabric-weight": "fabricWeight",
  cost: "cost",
  production: "production",
};

const CALC_ACCENT: Record<CalculatorId, string> = {
  gsm: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  consumption:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  yarn: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "fabric-weight":
    "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  cost: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  production: "border-primary/30 bg-primary/10 text-primary",
};

const FILTER_OPTIONS: { id: CalculatorId; label: keyof Translation["nav"] }[] = [
  { id: "gsm", label: "gsm" },
  { id: "consumption", label: "consumption" },
  { id: "yarn", label: "yarn" },
  { id: "fabric-weight", label: "fabricWeight" },
  { id: "cost", label: "cost" },
  { id: "production", label: "production" },
];

export function HistoryPanel({ t }: Props) {
  const history = useAppStore((s) => s.history);
  const removeEntry = useAppStore((s) => s.removeEntry);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const setComparison = useAppStore((s) => s.setComparison);

  const [calcFilter, setCalcFilter] = useState<CalculatorId | "all">("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((e) => {
      if (calcFilter !== "all" && e.calculator !== calcFilter) return false;
      if (dateFilter) {
        const d = parseISO(dateFilter);
        if (!isSameDay(d, new Date(e.createdAt))) return false;
      }
      if (q) {
        const hay = `${e.title} ${e.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [history, calcFilter, dateFilter, search]);

  const hasFilters =
    calcFilter !== "all" || dateFilter !== "" || search.trim() !== "";

  const clearFilters = () => {
    setCalcFilter("all");
    setDateFilter("");
    setSearch("");
  };

  return (
    <div className="w-full space-y-4">
      {/* ---------------------------------------------------------------- */}
      {/* Header                                                           */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <HistoryIcon className="size-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
              {t.nav.history}
            </h1>
            <p className="truncate text-sm text-muted-foreground">
              {filtered.length} / {history.length}{" "}
              {history.length === 1 ? "entry" : "entries"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={history.length === 0}
            onClick={() => exportHistoryCsv(history)}
          >
            <FileSpreadsheet className="size-4" />
            {t.common.exportCsv}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={history.length === 0}
            onClick={() => exportHistoryPdf(history)}
          >
            <FileDown className="size-4" />
            {t.common.exportPdf}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={history.length === 0}
              >
                <Trash2 className="size-4" />
                {t.common.clearHistory}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t.common.clearHistory}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {history.length} saved
                  calculations. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={clearHistory}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {t.common.clearHistory}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Filters                                                          */}
      {/* ---------------------------------------------------------------- */}
      <GlassCard className="min-w-0 space-y-3 p-4">
        {/* Calculator type toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={calcFilter === "all" ? "default" : "outline"}
            className="h-8"
            onClick={() => setCalcFilter("all")}
          >
            All
          </Button>
          {FILTER_OPTIONS.map((opt) => (
            <Button
              key={opt.id}
              size="sm"
              variant={calcFilter === opt.id ? "default" : "outline"}
              className="h-8 gap-1.5"
              onClick={() => setCalcFilter(opt.id)}
            >
              {CALC_ICON[opt.id]}
              {t.nav[opt.label]}
            </Button>
          ))}
        </div>

        {/* Date + search */}
        <div className="grid min-w-0 gap-2 grid-cols-1 @[450px]:grid-cols-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-9 pr-8"
                aria-label="Filter by date"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter("")}
                  aria-label="Clear date filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or summary…"
              className="h-9 pl-8 pr-8"
              aria-label="Search history"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted-foreground">
              Showing {filtered.length} of {history.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={clearFilters}
            >
              <X className="size-3" />
              Clear filters
            </Button>
          </div>
        )}
      </GlassCard>

      {/* ---------------------------------------------------------------- */}
      {/* List                                                             */}
      {/* ---------------------------------------------------------------- */}
      {history.length === 0 ? (
        <GlassCard className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Inbox className="size-6 text-muted-foreground" />
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            {t.common.historyEmpty}
          </p>
        </GlassCard>
      ) : filtered.length === 0 ? (
        <GlassCard className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Search className="size-6 text-muted-foreground" />
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            No entries match the current filters.
          </p>
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </GlassCard>
      ) : (
        <ScrollArea className="h-[calc(100vh-280px)] min-w-0 rounded-lg border">
          <div className="divide-y">
            {filtered.map((e) => (
              <div
                key={e.id}
                className="flex min-w-0 gap-3 p-4 transition-colors hover:bg-muted/40"
              >
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-md border ${CALC_ACCENT[e.calculator]}`}
                >
                  {CALC_ICON[e.calculator]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`font-normal ${CALC_ACCENT[e.calculator]}`}
                    >
                      {t.nav[CALC_LABEL_KEY[e.calculator]]}
                    </Badge>
                    <span className="min-w-0 truncate text-sm font-semibold">
                      {e.title}
                    </span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                      {format(new Date(e.createdAt), "MMM d, yyyy · HH:mm")}
                    </span>
                  </div>
                  <p className="mt-1 break-words font-mono text-sm font-medium text-foreground">
                    {e.summary}
                  </p>
                  <div className="mt-2 grid min-w-0 gap-x-4 gap-y-0.5 grid-cols-1 @[450px]:grid-cols-2">
                    {Object.entries(e.detail).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex min-w-0 justify-between gap-2 text-xs"
                      >
                        <span className="min-w-0 truncate text-muted-foreground">{k}</span>
                        <span className="shrink-0 font-mono font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                  {/* Row actions */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1.5 px-2 text-xs"
                      onClick={() => setComparison("A", e)}
                    >
                      <GitCompareArrows className="size-3" />
                      {t.common.compare} {t.common.slotA}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1.5 px-2 text-xs"
                      onClick={() => setComparison("B", e)}
                    >
                      <GitCompareArrows className="size-3" />
                      {t.common.compare} {t.common.slotB}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => removeEntry(e.id)}
                      aria-label={t.common.deleteItem}
                    >
                      <Trash2 className="size-3.5" />
                      {t.common.deleteItem}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
