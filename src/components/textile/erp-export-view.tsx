"use client";

import * as React from "react";
import {
  FileText,
  Coins,
  Package,
  GitCompareArrows,
  TrendingUp,
  FileDown,
  Info,
} from "lucide-react";
import { GlassCard } from "@/components/textile/primitives";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { useToast } from "@/hooks/use-toast";
import type { Translation } from "@/lib/i18n/translations";
import {
  exportProductionSheet,
  exportCostReport,
  exportFabricOrder,
  exportYarnRequirement,
  exportProfitAnalysis,
  type CostReportData,
} from "@/lib/textile/export-erp";
import {
  GARMENT_PRESETS,
  convertYarnCount,
  spinnerNote,
  YARN_FEEL,
  formatNumber,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { FABRIC_DATABASE } from "@/lib/textile/fabric-db";

/**
 * ERP Export Package — lets the user generate the full production package
 * as branded PDF reports, driven by their saved calculation history.
 */
export function ErpExportView({ t }: { t: Translation }) {
  const history = useAppStore((s) => s.history);
  const currency = "৳";
  const { toast } = useToast();

  // Derive the most recent entries of each type
  const lastCost = React.useMemo(
    () => history.find((e) => e.calculator === "cost"),
    [history]
  );
  const lastConsumption = React.useMemo(
    () => history.find((e) => e.calculator === "consumption"),
    [history]
  );
  const lastGsm = React.useMemo(
    () => history.find((e) => e.calculator === "gsm"),
    [history]
  );
  const lastYarn = React.useMemo(
    () => history.find((e) => e.calculator === "yarn"),
    [history]
  );

  const hasAny = history.length > 0;

  // Build the cost report data from the last cost entry
  const buildCostData = (): CostReportData | null => {
    if (!lastCost) return null;
    const m = lastCost.metrics;
    const inputs = lastCost.inputs;
    const currency = (inputs["Currency"] as string) || (inputs[t.cost.costBasis] as string)?.[0] || "৳";
    return {
      currency,
      orderQuantity: m.orderQuantity ?? parseFloat(inputs[t.common.quantity] as string) ?? 0,
      costBasis: (inputs[t.cost.costBasis] as string) || t.cost.perKg,
      fabricCostPerPiece: m.fabricCostPerPiece ?? 0,
      labourCostPerPiece: m.labourCostPerPiece ?? parseFloat(inputs[t.cost.labourCost] as string) ?? 0,
      dyeingCostPerPiece: m.dyeingCostPerPiece ?? 0,
      transportCostPerPiece: m.transportCostPerPiece ?? parseFloat(inputs[t.cost.transportCost] as string) ?? 0,
      subtotalCostPerPiece: m.costPerPiece ?? 0,
      fobPerPiece: m.fobPerPiece ?? 0,
      profitMarginPercent: m.profitMarginPercent ?? parseFloat(inputs[t.cost.profitMargin] as string) ?? 0,
      totalCost: m.totalCost ?? 0,
      totalRevenue: m.totalRevenue ?? (m.fobPerPiece ?? 0) * (m.orderQuantity ?? 0),
      totalProfit: m.totalProfit ?? 0,
      marginPct: m.marginPct ?? 0,
      wastageCost: m.wastageCost ?? 0,
    };
  };

  // Production data from last consumption + assumptions
  const buildProductionData = () => {
    const gsm = lastGsm?.metrics.gsm ?? lastConsumption?.metrics.gsm ?? 160;
    const fabricWidth = parseFloat((lastConsumption?.inputs[t.common.fabricWidth] as string) ?? "180");
    const wastage = parseFloat((lastConsumption?.inputs[t.common.wastage] as string) ?? "5");
    const qty = lastCost?.metrics.orderQuantity ?? 5000;
    const perPieceKg = lastConsumption?.metrics.fabricWeightKg ?? lastCost?.metrics.consumptionKg ?? 0;
    const totalFabricKg = perPieceKg * qty;
    const fabricCostPerKg = lastCost?.metrics.fabricCostPerKg ?? 450;
    return { gsm, fabricWidth, wastage, qty, totalFabricKg, fabricCostPerKg };
  };

  const reports = [
    {
      id: "production",
      icon: <FileText className="size-6" />,
      title: t.erpExport.productionSheet,
      desc: "Size breakdown, fabric requirement & production timeline",
      accent: "from-amber-500/15 to-amber-500/0",
      available: !!lastConsumption || hasAny,
      action: () => {
        const d = buildProductionData();
        // Build a minimal production plan result for the sheet
        const sizeBreakdown = [
          { size: "M", ratio: 2, quantity: Math.round(d.qty * 2 / 4), fabricKg: d.totalFabricKg * 0.5 },
          { size: "L", ratio: 1, quantity: Math.round(d.qty * 1 / 4), fabricKg: d.totalFabricKg * 0.25 },
          { size: "XL", ratio: 1, quantity: Math.round(d.qty * 1 / 4), fabricKg: d.totalFabricKg * 0.25 },
        ];
        exportProductionSheet({
          orderQuantity: d.qty,
          gsm: d.gsm,
          fabricWidthCm: d.fabricWidth,
          wastagePercent: d.wastage,
          cuttingEfficiencyPercent: 85,
          result: {
            totalRatio: 4,
            sizeBreakdown,
            totalFabricKg: d.totalFabricKg,
            totalFabricWithWastageKg: d.totalFabricKg * (1 + d.wastage / 100),
            wastageKg: d.totalFabricKg * (d.wastage / 100),
            fabricCost: d.totalFabricKg * d.fabricCostPerKg,
            avgConsumptionPerPieceKg: d.totalFabricKg / d.qty,
            cuttingEfficiencyPercent: 85,
            effectiveFabricKg: d.totalFabricKg * (1 + d.wastage / 100) / 0.85,
            cuttingDays: Math.ceil(d.qty / 2000) + 2,
            sewingDays: Math.ceil(d.qty / 1500) + 2,
            finishingDays: Math.ceil(d.qty / 1800) + 2,
            totalDays: Math.max(Math.ceil(d.qty / 2000), Math.ceil(d.qty / 1500), Math.ceil(d.qty / 1800)) + 2,
            dailyOutput: d.qty / (Math.max(Math.ceil(d.qty / 2000), Math.ceil(d.qty / 1500), Math.ceil(d.qty / 1800)) + 2),
            bottleneck: "sewing",
          },
        });
        toast({ title: t.erpExport.productionSheet, description: "PDF generated" });
      },
    },
    {
      id: "cost",
      icon: <Coins className="size-6" />,
      title: t.erpExport.costReport,
      desc: "Per-piece cost stack + order totals & margin",
      accent: "from-emerald-500/15 to-emerald-500/0",
      available: !!lastCost,
      action: () => {
        const data = buildCostData();
        if (!data) return;
        exportCostReport(data);
        toast({ title: t.erpExport.costReport, description: "PDF generated" });
      },
    },
    {
      id: "fabric",
      icon: <Package className="size-6" />,
      title: t.erpExport.fabricOrder,
      desc: "Fabric specification & procurement quantity",
      accent: "from-violet-500/15 to-violet-500/0",
      available: !!lastConsumption || !!lastGsm,
      action: () => {
        const d = buildProductionData();
        const fabric = FABRIC_DATABASE[0];
        exportFabricOrder({
          fabricName: fabric.name,
          fabricCategory: fabric.category,
          gsm: d.gsm,
          fabricWidthCm: d.fabricWidth,
          totalFabricKg: d.totalFabricKg,
          totalFabricWithWastageKg: d.totalFabricKg * (1 + d.wastage / 100),
          effectiveFabricKg: d.totalFabricKg * (1 + d.wastage / 100) / 0.85,
          fabricCostPerKg: 450,
          totalCost: d.totalFabricKg * d.fabricCostPerKg,
          shrinkagePercent: fabric.shrinkagePercent,
        });
        toast({ title: t.erpExport.fabricOrder, description: "PDF generated" });
      },
    },
    {
      id: "yarn",
      icon: <GitCompareArrows className="size-6" />,
      title: t.erpExport.yarnRequirement,
      desc: "Yarn count specification & conversion reference",
      accent: "from-rose-500/15 to-rose-500/0",
      available: !!lastYarn || !!lastConsumption,
      action: () => {
        const d = buildProductionData();
        const ne = lastYarn?.metrics.Ne ?? 30;
        const conv = convertYarnCount(ne, "Ne");
        const fabric = FABRIC_DATABASE[0];
        exportYarnRequirement({
          garmentType: lastConsumption?.inputs[t.common.garmentType] as string ?? "T-Shirt",
          fabricName: fabric.name,
          totalFabricKg: d.totalFabricKg,
          yarnNe: conv.Ne,
          yarnTex: conv.Tex,
          yarnNm: conv.Nm,
          yarnDenier: conv.Denier,
          feelCategory: YARN_FEEL[conv.feel].label,
          spinnerNote: spinnerNote(conv.Tex),
        });
        toast({ title: t.erpExport.yarnRequirement, description: "PDF generated" });
      },
    },
    {
      id: "profit",
      icon: <TrendingUp className="size-6" />,
      title: t.erpExport.profitAnalysis,
      desc: "Revenue, cost, profit & margin analysis",
      accent: "from-cyan-500/15 to-cyan-500/0",
      available: !!lastCost,
      action: () => {
        const data = buildCostData();
        if (!data) return;
        exportProfitAnalysis({
          orderQuantity: data.orderQuantity,
          fobPerPiece: data.fobPerPiece,
          subtotalCostPerPiece: data.subtotalCostPerPiece,
          totalCost: data.totalCost,
          totalRevenue: data.totalRevenue,
          totalProfit: data.totalProfit,
          marginPct: data.marginPct,
          profitMarginPercent: data.profitMarginPercent,
          wastageCost: data.wastageCost,
        });
        toast({ title: t.erpExport.profitAnalysis, description: "PDF generated" });
      },
    },
  ];

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
          <FileDown className="size-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{t.erpExport.title}</h1>
          <p className="truncate text-sm text-muted-foreground">{t.erpExport.subtitle}</p>
        </div>
      </div>

      {!hasAny && (
        <GlassCard className="flex items-center gap-3 p-4 border-amber-500/30 bg-amber-500/5">
          <Info className="size-5 shrink-0 text-amber-500" />
          <p className="text-sm text-amber-700 dark:text-amber-300">{t.erpExport.noData}</p>
        </GlassCard>
      )}

      {/* Reports grid */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-3">
        {reports.map((r) => (
          <GlassCard key={r.id} hover className={`flex h-full min-w-0 flex-col gap-3 bg-gradient-to-br ${r.accent} p-5`}>
            <div className="flex items-start justify-between">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background/80 text-foreground shadow-sm">
                {r.icon}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold leading-tight">{r.title}</h3>
              <p className="mt-1 break-words text-sm text-muted-foreground">{r.desc}</p>
            </div>
            <Button
              size="sm"
              className="w-full"
              disabled={!r.available}
              onClick={r.action}
            >
              <FileDown className="size-4" />
              {t.erpExport.generate}
            </Button>
          </GlassCard>
        ))}
      </div>

      {/* Source data summary */}
      {hasAny && (
        <GlassCard className="min-w-0 p-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Source Data (from your saved calculations)
          </h3>
          <div className="grid min-w-0 gap-3 grid-cols-1 @[400px]:grid-cols-2 @[600px]:grid-cols-4">
            <SourceStat label="Last GSM" value={lastGsm ? `${formatNumber(lastGsm.metrics.gsm)} g/m²` : "—"} />
            <SourceStat label="Last Consumption" value={lastConsumption ? `${formatNumber(lastConsumption.metrics.fabricWeightKg)} kg/pc` : "—"} />
            <SourceStat label="Last FOB" value={lastCost ? `${currency}${formatNumber(lastCost.metrics.fobPerPiece)}/pc` : "—"} />
            <SourceStat label="Last Yarn" value={lastYarn ? `${formatNumber(lastYarn.metrics.Ne)} Ne` : "—"} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Run more calculations to enrich the export package. Each report uses the most recent relevant calculation.
          </p>
        </GlassCard>
      )}
    </div>
  );
}

function SourceStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border bg-muted/30 p-3">
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 break-words font-mono text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}
