"use client";

import * as React from "react";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { HistoryEntry, CalculatorId } from "@/lib/textile/formulas";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onPick: (entry: HistoryEntry) => void;
  entries: HistoryEntry[];
  t: Translation;
}

/** Short uppercase badge label for each calculator type. */
const CALCULATOR_BADGE_LABEL: Record<CalculatorId, string> = {
  gsm: "GSM",
  consumption: "CONS",
  yarn: "YARN",
  "fabric-weight": "FAB",
  cost: "COST",
  production: "PROD",
};

export function ComparisonPicker({
  open,
  onOpenChange,
  onPick,
  entries,
  t,
}: Props) {
  const [query, setQuery] = React.useState("");

  // Reset the filter whenever the dialog is closed/opened fresh
  React.useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filtered = React.useMemo(() => {
    if (!query.trim()) return entries;
    const q = query.toLowerCase();
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t.comparison.title}</DialogTitle>
          <DialogDescription>{t.comparison.subtitle}</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`${t.common.compare}…`}
            className="pl-9"
            aria-label="Filter calculations"
          />
        </div>

        <div className="-mx-1 max-h-80 overflow-y-auto px-1 scroll-engineering">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {entries.length === 0 ? t.common.historyEmpty : t.common.noData}
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onPick(entry);
                      onOpenChange(false);
                    }}
                    className="flex w-full items-start gap-3 rounded-md border border-border/60 bg-card/40 p-3 text-left transition-colors hover:bg-accent"
                  >
                    <Badge variant="secondary" className="mt-0.5 shrink-0">
                      {CALCULATOR_BADGE_LABEL[entry.calculator]}
                    </Badge>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {entry.title}
                      </p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {entry.summary}
                      </p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted-foreground/80">
                        {new Date(entry.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
