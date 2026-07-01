"use client";

/**
 * ============================================================================
 *  Cost Optimization Engine (V3 UI)
 * ============================================================================
 *  Generates 3 AI scenarios (A = current, B = optimized, C = premium) from a
 *  baseline of garment / consumption / cost inputs. Calls `optimizeCost` from
 *  the AI engine in real-time (useMemo). A "Generate Scenarios" button is
 *  provided as a visual anchor — it scrolls to + re-highlights the scenarios.
 * ============================================================================
 */

import * as React from "react";
import { motion } from "framer-motion";
import {
  TrendingDown,
  Star,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowDown,
  ArrowUp,
  Award,
  FileDown,
} from "lucide-react";
import {
  GARMENT_PRESETS,
  formatNumber,
  type GarmentType,
} from "@/lib/textile/formulas";
import {
  optimizeCost,
  type OptimizationScenario,
  type RiskLevel,
} from "@/lib/textile/ai-engine";
import { exportProfitAnalysis } from "@/lib/textile/export-erp";
import { Button } from "@/components/ui/button";
import type { Season } from "@/lib/textile/fabric-db";
import {
  GlassCard,
  StatRow,
  Field,
  NumberWithSuffix,
} from "./primitives";
import { ExportDialog } from "./export-dialog";
import type { Translation } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

interface Props {
  t: Translation;
}

const GARMENT_TYPES: GarmentType[] = [
  "tshirt",
  "polo",
  "hoodie",
  "pants",
  "custom",
];

const SEASONS: { value: Season; label: string }[] = [
  { value: "summer", label: "Summer" },
  { value: "winter", label: "Winter" },
  { value: "all-season", label: "All-Season" },
];

const RISK_STYLES: Record<RiskLevel, string> = {
  Low: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Medium: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  High: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

export function OptimizationView({ t }: Props) {
  const o = t.optimization;
  const cm = t.common;
  const currency = "৳";
  const [exportOpen, setExportOpen] = React.useState(false);

  // ---- baseline inputs (string state for NumberWithSuffix) ----
  const [garmentType, setGarmentType] = React.useState<GarmentType>("tshirt");
  const [quantity, setQuantity] = React.useState("5000");
  const [currentGsm, setCurrentGsm] = React.useState("160");
  const [currentConsumption, setCurrentConsumption] = React.useState("0.15");
  const [currentFabricCost, setCurrentFabricCost] = React.useState("450");
  const [labourCost, setLabourCost] = React.useState("35");
  const [dyeingCost, setDyeingCost] = React.useState("200");
  const [transportCost, setTransportCost] = React.useState("8");
  const [profitMargin, setProfitMargin] = React.useState("15");
  const [season, setSeason] = React.useState<Season>("all-season");
  const [targetReduction, setTargetReduction] = React.useState("8");

  // re-highlight key — bumps when user clicks Generate (re-runs entrance anim)
  const [highlightKey, setHighlightKey] = React.useState(0);

  // ---- real-time optimization ----
  const result = React.useMemo(
    () =>
      optimizeCost({
        garmentType,
        quantity: parseFloat(quantity) || 0,
        currentGsm: parseFloat(currentGsm) || 0,
        currentConsumptionKg: parseFloat(currentConsumption) || 0,
        currentFabricCostPerKg: parseFloat(currentFabricCost) || 0,
        labourCostPerPiece: parseFloat(labourCost) || 0,
        dyeingCostPerKg: parseFloat(dyeingCost) || 0,
        transportCostPerPiece: parseFloat(transportCost) || 0,
        profitMarginPercent: parseFloat(profitMargin) || 0,
        season,
        targetReductionPercent: parseFloat(targetReduction) || 0,
      }),
    [
      garmentType,
      quantity,
      currentGsm,
      currentConsumption,
      currentFabricCost,
      labourCost,
      dyeingCost,
      transportCost,
      profitMargin,
      season,
      targetReduction,
    ]
  );

  const bestScenario = result.scenarios.find(
    (s) => s.id === result.bestScenarioId
  )!;

  const handleGenerate = () => {
    setHighlightKey((k) => k + 1);
    if (typeof document !== "undefined") {
      const el = document.getElementById("opt-scenarios");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleExportPdf = (filename: string) => {
    const margin = parseFloat(profitMargin) || 0;
    const factor = 1 + margin / 100;
    const subtotal = factor > 0 ? result.baseCostPerPiece / factor : result.baseCostPerPiece;
    const totalCostReal = factor > 0 ? result.baseTotalCost / factor : result.baseTotalCost;
    const totalRevenue = result.baseTotalCost;
    const totalProfit = totalRevenue - totalCostReal;
    exportProfitAnalysis({
      filename,
      reportName: filename,
      orderQuantity: parseFloat(quantity) || 0,
      fobPerPiece: result.baseCostPerPiece,
      subtotalCostPerPiece: subtotal,
      totalCost: totalCostReal,
      totalRevenue,
      totalProfit,
      marginPct: margin,
      profitMarginPercent: margin,
      wastageCost: 0,
      scenarios: result.scenarios.map((s) => ({
        id: s.id,
        label: s.label,
        costPerPiece: s.costPerPiece,
        totalCost: s.totalCost,
        savingsPercent: s.savingsPercent,
        riskLevel: s.riskLevel,
      })),
    });
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <TrendingDown className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{o.title}</h2>
            <p className="truncate text-sm text-muted-foreground">{o.subtitle}</p>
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
        defaultFilename="profit-analysis"
        onConfirm={handleExportPdf}
      />

      <div className="grid min-w-0 gap-6 grid-cols-1 @[800px]:grid-cols-5">
        {/* LEFT: baseline setup (2/5) */}
        <GlassCard className="min-w-0 p-6 @[800px]:col-span-2">
          <h3 className="text-lg font-semibold">{o.baseSetup}</h3>
          <div className="mt-4 space-y-4">
            {/* Garment type — 5 buttons */}
            <Field label={o.garmentType}>
              <div className="grid grid-cols-2 gap-2 @[400px]:grid-cols-3 @[550px]:grid-cols-5">
                {GARMENT_TYPES.map((gt) => (
                  <button
                    key={gt}
                    type="button"
                    onClick={() => setGarmentType(gt)}
                    aria-pressed={garmentType === gt}
                    className={cn(
                      "h-auto min-h-11 rounded-md border px-2 py-2 text-xs font-medium leading-tight transition-colors",
                      garmentType === gt
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:bg-muted"
                    )}
                  >
                    {GARMENT_PRESETS[gt].label}
                  </button>
                ))}
              </div>
            </Field>

            {/* Numeric inputs */}
            <div className="grid gap-4 grid-cols-1 @[450px]:grid-cols-2">
              <Field label={o.quantity}>
                <NumberWithSuffix
                  value={quantity}
                  onValueChange={setQuantity}
                  suffix="pcs"
                  ariaLabel={o.quantity}
                />
              </Field>
              <Field label={o.season}>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value as Season)}
                  aria-label={o.season}
                  className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {SEASONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={o.currentGsm}>
                <NumberWithSuffix
                  value={currentGsm}
                  onValueChange={setCurrentGsm}
                  suffix="g/m²"
                  ariaLabel={o.currentGsm}
                />
              </Field>
              <Field label={o.currentConsumption}>
                <NumberWithSuffix
                  value={currentConsumption}
                  onValueChange={setCurrentConsumption}
                  suffix="kg"
                  ariaLabel={o.currentConsumption}
                />
              </Field>
              <Field label={o.currentFabricCost}>
                <NumberWithSuffix
                  value={currentFabricCost}
                  onValueChange={setCurrentFabricCost}
                  suffix={`${currency}/kg`}
                  ariaLabel={o.currentFabricCost}
                />
              </Field>
              <Field label={o.labourCost}>
                <NumberWithSuffix
                  value={labourCost}
                  onValueChange={setLabourCost}
                  suffix={`${currency}/pc`}
                  ariaLabel={o.labourCost}
                />
              </Field>
              <Field label={o.dyeingCost}>
                <NumberWithSuffix
                  value={dyeingCost}
                  onValueChange={setDyeingCost}
                  suffix={`${currency}/kg`}
                  ariaLabel={o.dyeingCost}
                />
              </Field>
              <Field label={o.transportCost}>
                <NumberWithSuffix
                  value={transportCost}
                  onValueChange={setTransportCost}
                  suffix={`${currency}/pc`}
                  ariaLabel={o.transportCost}
                />
              </Field>
              <Field label={o.profitMargin}>
                <NumberWithSuffix
                  value={profitMargin}
                  onValueChange={setProfitMargin}
                  suffix="%"
                  ariaLabel={o.profitMargin}
                />
              </Field>
              <Field label={o.targetReduction}>
                <NumberWithSuffix
                  value={targetReduction}
                  onValueChange={setTargetReduction}
                  suffix="%"
                  ariaLabel={o.targetReduction}
                />
              </Field>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sparkles className="size-4" />
              {o.runOptimization}
            </button>
          </div>
        </GlassCard>

        {/* RIGHT: scenarios (3/5) */}
        <div id="opt-scenarios" className="min-w-0 space-y-4 @[800px]:col-span-3">
          <h3 className="text-lg font-semibold">{o.scenarios}</h3>
          <div className="grid min-w-0 gap-4 grid-cols-1 @[600px]:grid-cols-3">
            {result.scenarios.map((scn, idx) => (
              <ScenarioCard
                key={`${scn.id}-${highlightKey}`}
                scenario={scn}
                t={t}
                isBest={scn.id === result.bestScenarioId}
                index={idx}
              />
            ))}
          </div>

          {/* AI Recommendation banner */}
          <GlassCard className="border-primary/30 bg-primary/5 p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Award className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="text-base font-semibold">{o.recommendation}</h4>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {result.recommendation}
                </p>
                <div className="mt-3 grid gap-x-6 gap-y-1 grid-cols-1 @[450px]:grid-cols-2">
                  <StatRow
                    label="Base cost / piece"
                    value={`${currency}${formatNumber(result.baseCostPerPiece)}`}
                  />
                  <StatRow
                    label="Best cost / piece"
                    value={`${currency}${formatNumber(bestScenario.costPerPiece)}`}
                  />
                  <StatRow
                    label="Base total"
                    value={`${currency}${formatNumber(result.baseTotalCost)}`}
                  />
                  <StatRow
                    label="Best total"
                    value={`${currency}${formatNumber(bestScenario.totalCost)}`}
                  />
                  {bestScenario.savingsPercent > 0 && (
                    <StatRow
                      label={o.savings}
                      value={`${currency}${formatNumber(bestScenario.savingsAmount)} (${formatNumber(
                        bestScenario.savingsPercent
                      )}%)`}
                    />
                  )}
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scenario card                                                        */
/* ------------------------------------------------------------------ */
function ScenarioCard({
  scenario,
  t,
  isBest,
  index,
}: {
  scenario: OptimizationScenario;
  t: Translation;
  isBest: boolean;
  index: number;
}) {
  const o = t.optimization;
  const currency = "৳";
  const savingsPositive = scenario.savingsPercent > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
      className="h-full"
    >
      <GlassCard
        hover
        className={cn(
          "flex h-full flex-col overflow-hidden p-5",
          isBest && "ring-2 ring-primary/40"
        )}
      >
        {/* Header — badges on TOP, label gets FULL WIDTH below (prevents text rotation) */}
        <div className="mb-3 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isBest && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-foreground">
                <CheckCircle2 className="size-3" />
                {o.recommendation}
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                RISK_STYLES[scenario.riskLevel]
              )}
            >
              <AlertTriangle className="size-3" />
              {scenario.riskLevel} {o.risk}
            </span>
          </div>
          <div className="min-w-0">
            <p className="break-words text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {scenario.id === "A"
                ? o.scenarioA
                : scenario.id === "B"
                ? o.scenarioB
                : o.scenarioC}
            </p>
            <h4 className="break-words text-sm font-bold leading-tight">{scenario.label}</h4>
          </div>
        </div>

        {/* Big number */}
        <div className="mb-3 rounded-lg border border-border/60 bg-muted/40 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Cost / piece
          </p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
            {currency}{formatNumber(scenario.costPerPiece)}
          </p>
        </div>

        {/* Savings block */}
        <div className="mb-3">
          {scenario.id === "A" ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              Baseline
            </span>
          ) : savingsPositive ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <ArrowDown className="size-3" />
              {o.savings}: {currency}{formatNumber(scenario.savingsAmount)} (
              {formatNumber(scenario.savingsPercent)}%)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/10 px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <ArrowUp className="size-3" />{currency}{formatNumber(Math.abs(scenario.savingsAmount))} (
              {formatNumber(Math.abs(scenario.savingsPercent))}%)
            </span>
          )}
        </div>

        {/* Stat rows */}
        <div className="mb-3 space-y-2">
          <div className="flex items-center justify-between gap-2 overflow-hidden border-b border-border/50 pb-2">
            <span className="block shrink text-sm text-muted-foreground">Total</span>
            <span className="flex shrink-0 items-baseline justify-end gap-1">
              <span className="block truncate text-right font-mono text-sm font-medium tabular-nums text-foreground">
                {currency}{formatNumber(scenario.totalCost)}
              </span>
            </span>
          </div>
          <div className="border-b border-border/50 pb-2">
            <span className="block text-sm text-muted-foreground">Fabric</span>
            <span className="mt-0.5 block break-words text-sm font-medium text-foreground">
              {scenario.fabric.name}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 overflow-hidden border-b border-border/50 pb-2">
            <span className="block shrink text-sm text-muted-foreground">GSM</span>
            <span className="flex shrink-0 items-baseline justify-end gap-1">
              <span className="block truncate text-right font-mono text-sm font-medium tabular-nums text-foreground">
                {formatNumber(scenario.gsm)} <span className="text-xs text-muted-foreground">g/m²</span>
              </span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 overflow-hidden border-b border-border/50 pb-2">
            <span className="block shrink text-sm text-muted-foreground">Cost / kg</span>
            <span className="flex shrink-0 items-baseline justify-end gap-1">
              <span className="block truncate text-right font-mono text-sm font-medium tabular-nums text-foreground">
                {currency}{formatNumber(scenario.fabricCostPerKg)}
              </span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 overflow-hidden pb-1">
            <span className="block shrink text-sm text-muted-foreground">Consumption</span>
            <span className="flex shrink-0 items-baseline justify-end gap-1">
              <span className="block truncate text-right font-mono text-sm font-medium tabular-nums text-foreground">
                {formatNumber(scenario.consumptionKg)} <span className="text-xs text-muted-foreground">kg</span>
              </span>
            </span>
          </div>
        </div>

        {/* Quality */}
        <div className="mb-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {o.qualityImpact}
          </p>
          <div className="mt-1 flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "size-3.5",
                  i < scenario.qualityScore
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/40"
                )}
              />
            ))}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {scenario.qualityImpact}
          </p>
        </div>

        {/* Changes */}
        {scenario.changes.length > 0 && (
          <div className="mt-auto">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {o.changes}
            </p>
            <ul className="mt-1 space-y-1">
              {scenario.changes.map((ch, i) => (
                <li
                  key={i}
                  className="flex items-start gap-1.5 text-xs text-muted-foreground"
                >
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-primary" />
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}
