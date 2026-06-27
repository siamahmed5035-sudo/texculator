/**
 * ============================================================================
 *  Analytics Engine — derives dashboard insights from history
 * ============================================================================
 *  Pure functions that take a HistoryEntry[] and return aggregated metrics.
 *  No React — consumed by the dashboard via Zustand selectors.
 * ============================================================================
 */

import type { HistoryEntry, CalculatorId } from "./formulas";

export interface CalculatorUsage {
  calculator: CalculatorId;
  count: number;
  label: string;
}

export interface AnalyticsSummary {
  totalToday: number;
  totalAllTime: number;
  mostUsed: CalculatorUsage | null;
  usageBreakdown: CalculatorUsage[];
  avgGsm: number | null;
  gsmValues: number[];
  totalOrderCost: number;
  avgCostPerPiece: number;
  costEntries: number;
  recent: HistoryEntry[];
}

const CALC_LABELS: Record<CalculatorId, string> = {
  gsm: "GSM",
  consumption: "Consumption",
  yarn: "Yarn Count",
  "fabric-weight": "Fabric Weight",
  cost: "Cost",
  production: "Production",
};

function isToday(ts: number): boolean {
  const d = new Date(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function computeAnalytics(history: HistoryEntry[]): AnalyticsSummary {
  const totalAllTime = history.length;
  const totalToday = history.filter((e) => isToday(e.createdAt)).length;

  // usage breakdown
  const counts = new Map<CalculatorId, number>();
  for (const e of history) {
    counts.set(e.calculator, (counts.get(e.calculator) ?? 0) + 1);
  }
  const usageBreakdown: CalculatorUsage[] = Array.from(counts.entries())
    .map(([calculator, count]) => ({
      calculator,
      count,
      label: CALC_LABELS[calculator],
    }))
    .sort((a, b) => b.count - a.count);
  const mostUsed = usageBreakdown[0] ?? null;

  // GSM aggregation — gather from any entry that recorded a gsm metric
  const gsmValues: number[] = [];
  for (const e of history) {
    const g = e.metrics?.gsm;
    if (typeof g === "number" && g > 0 && g < 1000) gsmValues.push(g);
  }
  const avgGsm =
    gsmValues.length > 0
      ? gsmValues.reduce((a, b) => a + b, 0) / gsmValues.length
      : null;

  // cost aggregation
  let totalOrderCost = 0;
  let costPerPieceSum = 0;
  let costEntries = 0;
  for (const e of history) {
    if (e.calculator === "cost") {
      costEntries++;
      if (typeof e.metrics.totalCost === "number")
        totalOrderCost += e.metrics.totalCost;
      if (typeof e.metrics.fobPerPiece === "number")
        costPerPieceSum += e.metrics.fobPerPiece;
    }
  }
  const avgCostPerPiece = costEntries > 0 ? costPerPieceSum / costEntries : 0;

  const recent = history.slice(0, 8);

  return {
    totalToday,
    totalAllTime,
    mostUsed,
    usageBreakdown,
    avgGsm,
    gsmValues,
    totalOrderCost,
    avgCostPerPiece,
    costEntries,
    recent,
  };
}

/** Format a GSM range (min–max) for display. */
export function gsmRange(values: number[]): { min: number; max: number } | null {
  if (values.length === 0) return null;
  return {
    min: Math.min(...values),
    max: Math.max(...values),
  };
}
