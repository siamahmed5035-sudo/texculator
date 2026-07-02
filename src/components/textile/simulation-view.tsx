"use client";

/**
 * ============================================================================
 *  Simulation / What-If View (V3 UI)
 * ============================================================================
 *  Lets the user pick a variable (GSM, wastage, quantity, fabric cost,
 *  margin, labour) and a delta %, then shows the impact on cost, fabric and
 *  profit via `simulateWhatIf` from the AI engine.
 *
 *  Baseline auto-loads from the most recent "cost" history entry (its metrics)
 *  or falls back to sensible defaults.
 * ============================================================================
 */

import * as React from "react";
import { motion } from "framer-motion";
import {
  FlaskConical,
  ArrowDown,
  ArrowUp,
  AlertTriangle,
  Scale,
  Coins,
  Package,
  Percent,
  FileDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  simulateWhatIf,
  type SimulationChange,
} from "@/lib/textile/ai-engine";
import { formatNumber } from "@/lib/textile/formulas";
import { exportResultPdf } from "@/lib/textile/export-pdf";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import type { Advisory } from "@/lib/textile/intelligence";
import { GlassCard, StatRow, AdvisoryList } from "./primitives";
import { ExportDialog } from "./export-dialog";
import type { Translation } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

interface Props {
  t: Translation;
}

type FieldKey =
  | "gsm"
  | "wastage"
  | "quantity"
  | "fabricCost"
  | "margin"
  | "labour";

type SimLabelKey = keyof Translation["simulation"];

const FIELD_OPTIONS: { key: FieldKey; labelKey: SimLabelKey; icon: React.ReactNode }[] = [
  { key: "gsm", labelKey: "gsmChange", icon: <Scale className="size-4" /> },
  { key: "wastage", labelKey: "wastageChange", icon: <AlertTriangle className="size-4" /> },
  { key: "quantity", labelKey: "quantityChange", icon: <Package className="size-4" /> },
  { key: "fabricCost", labelKey: "fabricCostChange", icon: <Coins className="size-4" /> },
  { key: "margin", labelKey: "marginChange", icon: <Percent className="size-4" /> },
  { key: "labour", labelKey: "labourChange", icon: <Coins className="size-4" /> },
];

const PRESETS = [-20, -10, -5, 5, 10, 20];

const DEFAULT_BASELINE = {
  costPerPiece: 203,
  totalCost: 1015625,
  totalProfit: 152344,
  totalFabric: 1312.5,
  consumptionKg: 0.25,
  gsm: 160,
  wastagePercent: 5,
  quantity: 5000,
  fabricCostPerKg: 450,
  profitMarginPercent: 15,
  labourCostPerPiece: 35,
};

export function SimulationView({ t }: Props) {
  const s = t.simulation;
  const cm = t.common;
  const currency = "৳";
  const [exportOpen, setExportOpen] = React.useState(false);

  // Load baseline from history (most recent cost calc) or defaults
  const history = useAppStore((st) => st.history);

  const baseline = React.useMemo(() => {
    const last = history.find((h) => h.calculator === "cost");
    if (!last) return DEFAULT_BASELINE;
    const m = last.metrics;
    return {
      costPerPiece:
        m.fobPerPiece ?? m.costPerPiece ?? DEFAULT_BASELINE.costPerPiece,
      totalCost: m.totalCost ?? DEFAULT_BASELINE.totalCost,
      totalProfit: m.totalProfit ?? DEFAULT_BASELINE.totalProfit,
      totalFabric: m.totalFabric ?? DEFAULT_BASELINE.totalFabric,
      consumptionKg: m.consumptionKg ?? DEFAULT_BASELINE.consumptionKg,
      gsm: m.gsm ?? DEFAULT_BASELINE.gsm,
      wastagePercent:
        m.wastagePercent ?? DEFAULT_BASELINE.wastagePercent,
      quantity: m.quantity ?? DEFAULT_BASELINE.quantity,
      fabricCostPerKg:
        m.fabricCostPerKg ?? DEFAULT_BASELINE.fabricCostPerKg,
      profitMarginPercent:
        m.profitMarginPercent ?? m.marginPct ?? DEFAULT_BASELINE.profitMarginPercent,
      labourCostPerPiece:
        m.labourCostPerPiece ?? DEFAULT_BASELINE.labourCostPerPiece,
    };
  }, [history]);

  // Simulation controls
  const [selectedField, setSelectedField] = React.useState<FieldKey>("gsm");
  const [deltaPercent, setDeltaPercent] = React.useState(10);

  // Real-time simulation
  const impact = React.useMemo(() => {
    const labelMap: Record<FieldKey, string> = {
      gsm: s.gsmChange,
      wastage: s.wastageChange,
      quantity: s.quantityChange,
      fabricCost: s.fabricCostChange,
      margin: s.marginChange,
      labour: s.labourChange,
    };
    const change: SimulationChange = {
      label: labelMap[selectedField],
      field: selectedField,
      deltaPercent,
    };
    return simulateWhatIf(baseline, change);
  }, [baseline, selectedField, deltaPercent, s]);

  // Chart data — Base vs New for cost / fabric / profit
  const chartData = [
    { name: s.costImpact, Base: baseline.totalCost, New: impact.newCost },
    { name: s.fabricImpact, Base: baseline.totalFabric, New: impact.newFabric },
    { name: s.profitImpact, Base: baseline.totalProfit, New: impact.newProfit },
  ];

  // Verdict advisory
  const verdictSeverity: Advisory["severity"] =
    impact.costDelta < 0
      ? "success"
      : impact.costDelta > 0
      ? "warning"
      : "info";

  const verdictAdvisories: Advisory[] = [
    {
      id: "sim-verdict",
      severity: verdictSeverity,
      title: s.verdict,
      message: impact.verdict,
    },
  ];

  const deltaBadgeClass =
    deltaPercent < 0
      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : deltaPercent > 0
      ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
      : "bg-muted text-muted-foreground";

  const handleExportPdf = (filename: string) => {
    const fieldLabelMap: Record<FieldKey, string> = {
      gsm: s.gsmChange,
      wastage: s.wastageChange,
      quantity: s.quantityChange,
      fabricCost: s.fabricCostChange,
      margin: s.marginChange,
      labour: s.labourChange,
    };
    exportResultPdf({
      filename,
      reportName: filename,
      title: s.title,
      subtitle: s.subtitle,
      inputs: [
        { label: "Variable changed", value: fieldLabelMap[selectedField] },
        { label: s.deltaPercent, value: `${deltaPercent > 0 ? "+" : ""}${deltaPercent}%` },
        { label: "Cost / piece", value: `${currency}${formatNumber(baseline.costPerPiece)}` },
        { label: "Total cost", value: `${currency}${formatNumber(baseline.totalCost)}` },
        { label: "Total profit", value: `${currency}${formatNumber(baseline.totalProfit)}` },
        { label: "Total fabric", value: `${formatNumber(baseline.totalFabric)} kg` },
        { label: cm.quantity, value: `${formatNumber(baseline.quantity)} pcs` },
      ],
      results: [
        { label: s.costImpact, value: `${currency}${formatNumber(impact.newCost)}` },
        { label: s.fabricImpact, value: `${formatNumber(impact.newFabric)} kg` },
        { label: s.profitImpact, value: `${currency}${formatNumber(impact.newProfit)}` },
        {
          label: `${s.costImpact} ${s.delta.toLowerCase()}`,
          value: `${impact.costDelta > 0 ? "+" : ""}${formatNumber(impact.costDelta, 0)}`,
          unit: currency,
        },
        {
          label: `${s.profitImpact} ${s.delta.toLowerCase()}`,
          value: `${impact.profitDelta > 0 ? "+" : ""}${formatNumber(impact.profitDelta, 0)}`,
          unit: currency,
        },
      ],
      formula: s.deltaPercent,
      advisories: verdictAdvisories.map((a) => ({ title: a.title, message: a.message })),
    });
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FlaskConical className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{s.title}</h2>
            <p className="truncate text-sm text-muted-foreground">{s.subtitle}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0"
          onClick={() => setExportOpen(true)}
        >
          <FileDown className="size-4" />
          {cm.exportPdf}
        </Button>
      </div>
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultFilename="simulation-report"
        onConfirm={handleExportPdf}
      />

      <div className="grid min-w-0 gap-6 grid-cols-1 @[750px]:grid-cols-5">
        {/* LEFT: setup (2/5) */}
        <div className="min-w-0 space-y-4 @[750px]:col-span-2">
          {/* Baseline summary */}
          <GlassCard className="p-6">
            <h3 className="text-base font-semibold">{s.baseSetup}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Read-only — auto-loaded from your last cost calculation.
            </p>
            <div className="mt-3">
              <StatRow
                label="Cost / piece"
                value={`${currency}${formatNumber(baseline.costPerPiece)}`}
              />
              <StatRow
                label="Total cost"
                value={`${currency}${formatNumber(baseline.totalCost)}`}
              />
              <StatRow
                label="Total profit"
                value={`${currency}${formatNumber(baseline.totalProfit)}`}
              />
              <StatRow
                label="Total fabric"
                value={`${formatNumber(baseline.totalFabric)} kg`}
              />
            </div>
          </GlassCard>

          {/* Variable chooser */}
          <GlassCard className="p-6">
            <h3 className="text-base font-semibold">{s.chooseVariable}</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {FIELD_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSelectedField(opt.key)}
                  aria-pressed={selectedField === opt.key}
                  className={cn(
                    "flex h-11 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors",
                    selectedField === opt.key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:bg-muted"
                  )}
                >
                  {opt.icon}
                  <span className="line-clamp-2 text-left leading-tight">
                    {s[opt.labelKey]}
                  </span>
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Delta control */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">{s.deltaPercent}</h3>
              <span
                className={cn(
                  "rounded-md px-2 py-1 font-mono text-sm font-bold tabular-nums",
                  deltaBadgeClass
                )}
              >
                {deltaPercent > 0 ? "+" : ""}
                {deltaPercent}%
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={30}
              step={1}
              value={deltaPercent}
              onChange={(e) => setDeltaPercent(Number(e.target.value))}
              aria-label={s.deltaPercent}
              className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
            />
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
              <span>−30%</span>
              <span>0%</span>
              <span>+30%</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setDeltaPercent(p)}
                  aria-pressed={deltaPercent === p}
                  className={cn(
                    "h-9 rounded-md border px-3 text-xs font-semibold transition-colors",
                    deltaPercent === p
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:bg-muted"
                  )}
                >
                  {p > 0 ? "+" : ""}
                  {p}%
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* RIGHT: impact analysis (3/5) */}
        <div className="min-w-0 space-y-4 @[750px]:col-span-3">
          <h3 className="text-lg font-semibold">{s.impact}</h3>

          {/* 3 impact cards */}
          <div className="grid min-w-0 gap-4 grid-cols-1 @[500px]:grid-cols-3">
            <ImpactCard
              label={s.costImpact}
              baseValue={`${currency}${formatNumber(baseline.totalCost)}`}
              newValue={`${currency}${formatNumber(impact.newCost)}`}
              delta={impact.costDelta}
              deltaPercent={impact.costDeltaPercent}
              baseLabel={s.baseValue}
              newLabel={s.newValue}
              deltaLabel={s.delta}
              positiveIsBad
            />
            <ImpactCard
              label={s.fabricImpact}
              baseValue={`${formatNumber(baseline.totalFabric)} kg`}
              newValue={`${formatNumber(impact.newFabric)} kg`}
              delta={impact.fabricDelta}
              baseLabel={s.baseValue}
              newLabel={s.newValue}
              deltaLabel={s.delta}
              positiveIsBad
            />
            <ImpactCard
              label={s.profitImpact}
              baseValue={`${currency}${formatNumber(baseline.totalProfit)}`}
              newValue={`${currency}${formatNumber(impact.newProfit)}`}
              delta={impact.profitDelta}
              deltaPercent={impact.profitDeltaPercent}
              baseLabel={s.baseValue}
              newLabel={s.newValue}
              deltaLabel={s.delta}
              positiveIsBad={false}
            />
          </div>

          {/* Chart */}
          <GlassCard className="p-6">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {s.impact} — Base vs New
            </h4>
            <div className="mt-3 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  barGap={4}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border/50"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    className="text-[10px] fill-muted-foreground"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    className="text-[10px] fill-muted-foreground"
                    width={56}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                      color: "var(--popover-foreground)",
                    }}
                    labelStyle={{ color: "var(--popover-foreground)" }}
                    formatter={(value: number) => formatNumber(value)}
                  />
                  <Bar
                    dataKey="Base"
                    fill="var(--muted-foreground)"
                    fillOpacity={0.45}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="New"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Verdict */}
          <AdvisoryList advisories={verdictAdvisories} label={s.verdict} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Impact card — base → new with colored delta                          */
/* ------------------------------------------------------------------ */
function ImpactCard({
  label,
  baseValue,
  newValue,
  delta,
  deltaPercent,
  baseLabel,
  newLabel,
  deltaLabel,
  positiveIsBad,
}: {
  label: string;
  baseValue: string;
  newValue: string;
  delta: number;
  deltaPercent?: number;
  baseLabel: string;
  newLabel: string;
  deltaLabel: string;
  positiveIsBad: boolean;
}) {
  const isPositive = delta > 0;
  const isNegative = delta < 0;
  const isGood = positiveIsBad ? isNegative : isPositive;
  const isBad = positiveIsBad ? isPositive : isNegative;
  const colorClass = isGood
    ? "text-emerald-600 dark:text-emerald-400"
    : isBad
    ? "text-rose-600 dark:text-rose-400"
    : "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="h-full"
    >
      <GlassCard hover className="flex h-full flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>

        <div className="mt-3 space-y-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase text-muted-foreground">
              {baseLabel}
            </p>
            <p className="min-w-0 break-words font-mono text-sm font-medium text-foreground">
              {baseValue}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase text-muted-foreground">
              {newLabel}
            </p>
            <p className="min-w-0 break-words font-mono text-lg font-bold text-foreground">
              {newValue}
            </p>
          </div>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 overflow-hidden border-t border-border/50 pt-2">
            <span className="min-w-0 shrink text-xs text-muted-foreground">{deltaLabel}</span>
            <span
              className={cn(
                "inline-flex min-w-0 shrink items-center gap-1 font-mono text-sm font-bold tabular-nums",
                colorClass
              )}
            >
              {isPositive ? (
                <ArrowUp className="size-3.5 shrink-0" />
              ) : isNegative ? (
                <ArrowDown className="size-3.5 shrink-0" />
              ) : null}
              <span className="truncate">
                {delta > 0 ? "+" : ""}
                {formatNumber(delta, 0)}
                {deltaPercent !== undefined && deltaPercent !== 0
                  ? ` (${formatNumber(deltaPercent, 1)}%)`
                  : ""}
              </span>
            </span>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
