"use client";

import * as React from "react";
import { Factory, Plus, Trash2, FileDown, AlertOctagon } from "lucide-react";
import {
  calculateProductionPlan,
  formatNumber,
  type SizeRatioEntry,
  type ProductionPlanInput,
} from "@/lib/textile/formulas";
import { exportProductionSheet } from "@/lib/textile/export-erp";
import { ExportDialog } from "./export-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  GlassCard,
  PrimaryResult,
  StatRow,
  Field,
  NumberWithSuffix,
} from "./primitives";
import type { Translation } from "@/lib/i18n/translations";
import { validatePositiveNumber, validatePercentage, validateEfficiency, validateSizeRow, isValidResult, safeParseFloat } from "@/lib/textile/validators";
import { SafeResultDisplay } from "./validated-components";

interface Props {
  t: Translation;
}

interface SizeRow {
  size: string;
  ratio: string;
  consumptionPerPiece: string;
}

const DEFAULT_ROWS: SizeRow[] = [
  { size: "S", ratio: "1", consumptionPerPiece: "0.22" },
  { size: "M", ratio: "2", consumptionPerPiece: "0.24" },
  { size: "L", ratio: "2", consumptionPerPiece: "0.26" },
  { size: "XL", ratio: "1", consumptionPerPiece: "0.28" },
];

function num(v: string): number {
  const n = parseFloat(v);
  return isFinite(n) ? n : 0;
}

export function ProductionPlanner({ t }: Props) {
  const p = t.production;
  const cm = t.common;
  const currency = "৳";

  const [orderQuantity, setOrderQuantity] = React.useState("10000");
  const [gsm, setGsm] = React.useState("160");
  const [fabricWidth, setFabricWidth] = React.useState("180");
  const [wastage, setWastage] = React.useState("5");
  const [cuttingEfficiency, setCuttingEfficiency] = React.useState("85");
  const [cuttingCapacity, setCuttingCapacity] = React.useState("2000");
  const [sewingCapacity, setSewingCapacity] = React.useState("1500");
  const [finishingCapacity, setFinishingCapacity] = React.useState("1800");
  const [setupDays, setSetupDays] = React.useState("2");
  const [fabricCostPerKg, setFabricCostPerKg] = React.useState("450");
  const [rows, setRows] = React.useState<SizeRow[]>(DEFAULT_ROWS);
  const [exportOpen, setExportOpen] = React.useState(false);

  const updateRow = (idx: number, patch: Partial<SizeRow>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };
  const addRow = () =>
    setRows((prev) => [...prev, { size: "", ratio: "1", consumptionPerPiece: "0.20" }]);
  const removeRow = (idx: number) =>
    setRows((prev) => prev.filter((_, i) => i !== idx));

  const result = React.useMemo(() => {
    const sizeRatio: SizeRatioEntry[] = rows.map((r) => ({
      size: r.size.trim() || "?",
      ratio: num(r.ratio),
      consumptionPerPiece: num(r.consumptionPerPiece),
    }));
    const input: ProductionPlanInput = {
      orderQuantity: num(orderQuantity),
      sizeRatio,
      gsm: num(gsm),
      fabricWidthCm: num(fabricWidth),
      wastagePercent: num(wastage),
      cuttingEfficiencyPercent: num(cuttingEfficiency),
      cuttingCapacityPerDay: num(cuttingCapacity),
      sewingCapacityPerDay: num(sewingCapacity),
      finishingCapacityPerDay: num(finishingCapacity),
      setupDays: num(setupDays),
      fabricCostPerKg: num(fabricCostPerKg),
    };
    return calculateProductionPlan(input);
  }, [
    rows,
    orderQuantity,
    gsm,
    fabricWidth,
    wastage,
    cuttingEfficiency,
    cuttingCapacity,
    sewingCapacity,
    finishingCapacity,
    setupDays,
    fabricCostPerKg,
  ]);

  // Validation
  const qtyValid = validatePositiveNumber(orderQuantity, p.orderQuantity);
  const gsmValid = validatePositiveNumber(gsm, p.gsm);
  const widthValid = validatePositiveNumber(fabricWidth, p.fabricWidth);
  const wastageValid = validatePercentage(wastage, cm.wastage, 0, 100);
  const efficiencyValid = validateEfficiency(cuttingEfficiency);
  const allInputsValid = qtyValid.isValid && gsmValid.isValid && widthValid.isValid && wastageValid.isValid && efficiencyValid.isValid;
  const rowValidations = rows.map((r) => validateSizeRow(r));
  const allRowsValid = rowValidations.every((v) => v.rowValid);
  const totalRatio = rows.reduce((s, r) => s + safeParseFloat(r.ratio), 0);
  const ratioSumValid = totalRatio > 0;
  const calcValid = allInputsValid && allRowsValid && ratioSumValid && isValidResult(result.totalFabricKg);

  const handleExport = (reportName: string) => {
    exportProductionSheet({
      orderQuantity: num(orderQuantity),
      gsm: num(gsm),
      fabricWidthCm: num(fabricWidth),
      wastagePercent: num(wastage),
      cuttingEfficiencyPercent: num(cuttingEfficiency),
      result,
      reportName: reportName || undefined,
    });
  };

  const bottleneckBadge =
    result.bottleneck === "cutting"
      ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
      : result.bottleneck === "sewing"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
      : "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400";

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
            <Factory className="size-6" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{p.title}</h1>
            <p className="truncate text-sm text-muted-foreground">{p.subtitle}</p>
          </div>
        </div>
        <Button onClick={() => setExportOpen(true)} variant="outline" size="sm" className="h-9 shrink-0">
          <FileDown className="size-4" />
          {cm.exportPdf}
        </Button>
        <ExportDialog
          open={exportOpen}
          onOpenChange={setExportOpen}
          defaultFilename="production-planner"
          title={p.title}
          onConfirm={handleExport}
        />
      </div>

      <div className="grid min-w-0 gap-4 grid-cols-1 @[750px]:grid-cols-2">
        {/* LEFT: Inputs */}
        <GlassCard className="min-w-0 p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {p.sizeRatio}
          </h2>

          {/* Size ratio editor */}
          <div className="space-y-2">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,70px)_minmax(0,100px)_36px] gap-2 px-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <span className="truncate">{p.size}</span>
              <span className="truncate text-right">{p.ratio}</span>
              <span className="truncate text-right">{p.fabric}</span>
              <span />
            </div>
            {rows.map((r, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,70px)_minmax(0,100px)_36px] items-center gap-2"
              >
                <Input
                  value={r.size}
                  onChange={(e) => updateRow(idx, { size: e.target.value })}
                  aria-label={`${p.size} ${idx + 1}`}
                  placeholder="S"
                  className="h-9"
                />
                <Input
                  type="number"
                  inputMode="decimal"
                  value={r.ratio}
                  onChange={(e) => updateRow(idx, { ratio: e.target.value })}
                  aria-label={`${p.ratio} ${idx + 1}`}
                  className="h-9"
                />
                <Input
                  type="number"
                  inputMode="decimal"
                  value={r.consumptionPerPiece}
                  onChange={(e) =>
                    updateRow(idx, { consumptionPerPiece: e.target.value })
                  }
                  aria-label={`${p.fabric} ${idx + 1}`}
                  className="h-9"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeRow(idx)}
                  disabled={rows.length <= 1}
                  aria-label="Remove size"
                  className="size-9 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addRow}
              className="mt-2 h-9"
            >
              <Plus className="size-4" />
              Add size
            </Button>
          </div>

          {/* Numeric inputs */}
          <div className="mt-5 grid gap-4 grid-cols-1 @[450px]:grid-cols-2">
            <Field label={p.orderQuantity}>
              <NumberWithSuffix
                value={orderQuantity}
                onValueChange={setOrderQuantity}
                suffix="pcs"
                ariaLabel={p.orderQuantity}
              />
            </Field>
            <Field label={p.gsm}>
              <NumberWithSuffix
                value={gsm}
                onValueChange={setGsm}
                suffix="g/m²"
                ariaLabel={p.gsm}
              />
            </Field>
            <Field label={p.fabricWidth}>
              <NumberWithSuffix
                value={fabricWidth}
                onValueChange={setFabricWidth}
                suffix="cm"
                ariaLabel={p.fabricWidth}
              />
            </Field>
            <Field label={p.wastage}>
              <NumberWithSuffix
                value={wastage}
                onValueChange={setWastage}
                suffix="%"
                ariaLabel={p.wastage}
              />
            </Field>
            <Field label={p.cuttingEfficiency}>
              <NumberWithSuffix
                value={cuttingEfficiency}
                onValueChange={setCuttingEfficiency}
                suffix="%"
                ariaLabel={p.cuttingEfficiency}
              />
            </Field>
            <Field label={p.setupDays}>
              <NumberWithSuffix
                value={setupDays}
                onValueChange={setSetupDays}
                suffix="days"
                ariaLabel={p.setupDays}
              />
            </Field>
            <Field label={p.cuttingCapacity}>
              <NumberWithSuffix
                value={cuttingCapacity}
                onValueChange={setCuttingCapacity}
                suffix="/day"
                ariaLabel={p.cuttingCapacity}
              />
            </Field>
            <Field label={p.sewingCapacity}>
              <NumberWithSuffix
                value={sewingCapacity}
                onValueChange={setSewingCapacity}
                suffix="/day"
                ariaLabel={p.sewingCapacity}
              />
            </Field>
            <Field label={p.finishingCapacity}>
              <NumberWithSuffix
                value={finishingCapacity}
                onValueChange={setFinishingCapacity}
                suffix="/day"
                ariaLabel={p.finishingCapacity}
              />
            </Field>
            <Field label={p.fabricCostPerKg}>
              <NumberWithSuffix
                value={fabricCostPerKg}
                onValueChange={setFabricCostPerKg}
                suffix={`${currency}/kg`}
                ariaLabel={p.fabricCostPerKg}
              />
            </Field>
          </div>
        </GlassCard>

        {/* RIGHT: Result */}
        <div className="min-w-0 space-y-4">
          <SafeResultDisplay isValid={calcValid}>
          <div className="grid min-w-0 gap-3 grid-cols-1 @[500px]:grid-cols-3">
            <PrimaryResult
              label={p.totalFabricWastage}
              value={formatNumber(result.totalFabricWithWastageKg, 1)}
              unit="kg"
              accent
            />
            <PrimaryResult
              label={p.effectiveFabric}
              value={formatNumber(result.effectiveFabricKg, 1)}
              unit="kg"
            />
            <PrimaryResult
              label={p.fabricCost}
              value={`${currency}${formatNumber(result.fabricCost, 0)}`}
            />
          </div>

          <GlassCard className="p-4">
            <StatRow
              label={p.totalFabric}
              value={formatNumber(result.totalFabricKg, 1)}
              unit="kg"
            />
            <StatRow
              label={t.common.wastage}
              value={formatNumber(result.wastageKg, 1)}
              unit="kg"
            />
            <StatRow
              label="Avg / piece"
              value={formatNumber(result.avgConsumptionPerPieceKg, 4)}
              unit="kg"
            />
            <StatRow
              label={p.cuttingEfficiency}
              value={formatNumber(result.cuttingEfficiencyPercent, 0)}
              unit="%"
            />
          </GlassCard>

          {/* Timeline */}
          <GlassCard className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-4">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {p.timeline}
            </h3>
            <StatRow label={p.cuttingDays} value={formatNumber(result.cuttingDays, 0)} unit="days" />
            <StatRow label={p.sewingDays} value={formatNumber(result.sewingDays, 0)} unit="days" />
            <StatRow
              label={p.finishingDays}
              value={formatNumber(result.finishingDays, 0)}
              unit="days"
            />
            <StatRow
              label={p.totalDays}
              value={formatNumber(result.totalDays, 0)}
              unit="days"
            />
            <StatRow
              label={p.dailyOutput}
              value={formatNumber(result.dailyOutput, 0)}
              unit="pcs/day"
            />
            <div
              className={`mt-2 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${bottleneckBadge}`}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
                <AlertOctagon className="size-4" />
                {p.bottleneck}
              </span>
              <span className="font-mono text-sm font-bold capitalize">
                {result.bottleneck}
              </span>
            </div>
          </GlassCard>
          </SafeResultDisplay>
        </div>
      </div>

      {/* Size breakdown table */}
      <GlassCard className="min-w-0 overflow-hidden p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {p.sizeBreakdown}
        </h3>
        <div className="min-w-0 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{p.size}</TableHead>
              <TableHead>{p.ratio}</TableHead>
              <TableHead>{p.qty}</TableHead>
              <TableHead className="text-right">{p.fabric}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.sizeBreakdown.map((s, idx) => (
              <TableRow key={`${s.size}-${idx}`}>
                <TableCell className="font-semibold">{s.size}</TableCell>
                <TableCell className="font-mono tabular-nums">
                  {formatNumber(s.ratio, 0)}
                </TableCell>
                <TableCell className="font-mono tabular-nums">
                  {formatNumber(s.quantity, 0)}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {formatNumber(s.fabricKg, 2)} kg
                </TableCell>
              </TableRow>
            ))}
            <TableRow className="bg-muted/40 font-semibold">
              <TableCell>{t.common.total}</TableCell>
              <TableCell className="font-mono tabular-nums">
                {formatNumber(result.totalRatio, 0)}
              </TableCell>
              <TableCell className="font-mono tabular-nums">
                {formatNumber(num(orderQuantity), 0)}
              </TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {formatNumber(result.totalFabricKg, 2)} kg
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        </div>
      </GlassCard>
    </div>
  );
}
