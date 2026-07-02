"use client";

import * as React from "react";
import { GitCompareArrows, RefreshCw, X, Layers } from "lucide-react";
import { useAppStore, useHistory } from "@/store/use-app-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { GlassCard } from "./primitives";
import { ComparisonPicker } from "./comparison-picker";
import {
  formatNumber,
  type HistoryEntry,
  type CalculatorId,
} from "@/lib/textile/formulas";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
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

/**
 * Parse a value cell (which may include currency symbols, units, or commas)
 * into a number, returning null if it cannot be parsed as numeric.
 * Used to compute differences in the comparison table.
 */
function parseNumeric(s: string | undefined): number | null {
  if (s == null) return null;
  // Strip everything except digits, dot, and minus
  const cleaned = s.replace(/[^0-9.\-]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  const n = parseFloat(cleaned);
  return isFinite(n) ? n : null;
}

function EntryCard({
  entry,
  slotLabel,
  pickLabel,
  clearLabel,
  onChange,
  onClear,
}: {
  entry: HistoryEntry;
  slotLabel: string;
  pickLabel: string;
  clearLabel: string;
  onChange: () => void;
  onClear: () => void;
}) {
  return (
    <GlassCard className="flex h-full flex-col p-4" hover>
      <div className="mb-2 flex items-center justify-between">
        <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
          {slotLabel}
        </span>
        <Badge variant="secondary">
          {CALCULATOR_BADGE_LABEL[entry.calculator]}
        </Badge>
      </div>

      <p className="truncate text-sm font-semibold text-foreground">{entry.title}</p>
      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{entry.summary}</p>
      <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground/80">
        {new Date(entry.createdAt).toLocaleString()}
      </p>

      <div className="mt-3 flex-1 space-y-1 overflow-y-auto rounded-md border border-border/60 bg-card/40 p-3 scroll-engineering max-h-64">
        {Object.entries(entry.detail).map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="text-muted-foreground">{k}</span>
            <span className="text-right font-mono font-medium tabular-nums text-foreground">
              {v}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <Button variant="outline" size="sm" onClick={onChange} type="button">
          <RefreshCw className="size-3.5" />
          {pickLabel}
        </Button>
        <Button variant="ghost" size="sm" onClick={onClear} type="button">
          <X className="size-3.5" />
          {clearLabel}
        </Button>
      </div>
    </GlassCard>
  );
}

function EmptySlot({
  slotLabel,
  pickLabel,
  onPick,
}: {
  slotLabel: string;
  pickLabel: string;
  onPick: () => void;
}) {
  return (
    <GlassCard className="flex h-full min-h-64 flex-col items-center justify-center gap-3 border-2 border-dashed p-6 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
        {slotLabel}
      </span>
      <Button variant="default" size="sm" onClick={onPick} type="button">
        {pickLabel}
      </Button>
    </GlassCard>
  );
}

export function ComparisonView({ t }: Props) {
  const comparisonA = useAppStore((s) => s.comparisonA);
  const comparisonB = useAppStore((s) => s.comparisonB);
  const setComparison = useAppStore((s) => s.setComparison);
  const clearComparison = useAppStore((s) => s.clearComparison);
  const history = useHistory();

  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<"A" | "B">("A");

  const openPicker = (slot: "A" | "B") => {
    setActiveSlot(slot);
    setPickerOpen(true);
  };

  const handlePick = (entry: HistoryEntry) => {
    setComparison(activeSlot, entry);
  };

  const allKeys = React.useMemo(() => {
    const keys = new Set<string>();
    if (comparisonA) Object.keys(comparisonA.detail).forEach((k) => keys.add(k));
    if (comparisonB) Object.keys(comparisonB.detail).forEach((k) => keys.add(k));
    return Array.from(keys);
  }, [comparisonA, comparisonB]);

  const bothFilled = !!comparisonA && !!comparisonB;
  const sameEntry = bothFilled && comparisonA!.id === comparisonB!.id;

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
            <GitCompareArrows className="size-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
              {t.comparison.title}
            </h1>
            <p className="truncate text-sm text-muted-foreground">{t.comparison.subtitle}</p>
          </div>
        </div>
        {bothFilled && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearComparison}
            type="button"
          >
            <Layers className="size-4" />
            {t.comparison.clear}
          </Button>
        )}
      </div>

      {/* Two slots side-by-side */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2">
        {comparisonA ? (
          <EntryCard
            entry={comparisonA}
            slotLabel={t.common.slotA}
            pickLabel={t.comparison.pickA}
            clearLabel={t.comparison.clear}
            onChange={() => openPicker("A")}
            onClear={() => setComparison("A", null)}
          />
        ) : (
          <EmptySlot
            slotLabel={t.common.slotA}
            pickLabel={t.comparison.pickA}
            onPick={() => openPicker("A")}
          />
        )}

        {comparisonB ? (
          <EntryCard
            entry={comparisonB}
            slotLabel={t.common.slotB}
            pickLabel={t.comparison.pickB}
            clearLabel={t.comparison.clear}
            onChange={() => openPicker("B")}
            onClear={() => setComparison("B", null)}
          />
        ) : (
          <EmptySlot
            slotLabel={t.common.slotB}
            pickLabel={t.comparison.pickB}
            onPick={() => openPicker("B")}
          />
        )}
      </div>

      {/* Comparison table or empty hint */}
      {bothFilled && sameEntry ? (
        <GlassCard className="border-amber-500/30 bg-amber-500/5 p-5 text-center">
          <p className="text-sm text-amber-700 dark:text-amber-300">
            Select two different entries to compare.
          </p>
        </GlassCard>
      ) : bothFilled ? (
        <GlassCard className="min-w-0 overflow-hidden p-4 sm:p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t.comparison.title}
          </h2>
          <div className="min-w-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.comparison.metric}</TableHead>
                <TableHead className="text-right">{t.common.slotA}</TableHead>
                <TableHead className="text-right">{t.common.slotB}</TableHead>
                <TableHead className="text-right">
                  {t.comparison.difference}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allKeys.map((key) => {
                const aVal = comparisonA!.detail[key];
                const bVal = comparisonB!.detail[key];
                const aNum = parseNumeric(aVal);
                const bNum = parseNumeric(bVal);
                const diff =
                  aNum != null && bNum != null
                    ? formatNumber(bNum - aNum)
                    : t.comparison.none;
                return (
                  <TableRow key={key}>
                    <TableCell className="font-medium">{key}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {aVal ?? t.comparison.none}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {bVal ?? t.comparison.none}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {diff}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="p-6 text-center">
          <p className="text-sm text-muted-foreground">{t.comparison.empty}</p>
        </GlassCard>
      )}

      <ComparisonPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onPick={handlePick}
        entries={history}
        t={t}
      />
    </div>
  );
}
