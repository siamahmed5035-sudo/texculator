"use client";

import * as React from "react";
import { Coins, FileSpreadsheet, FileDown } from "lucide-react";
import {
  calculateCost,
  formatNumber,
  type CostBasis,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { checkCostRealism } from "@/lib/textile/intelligence";
import { exportCostSheet } from "@/lib/textile/export-csv";
import { exportResultPdf } from "@/lib/textile/export-pdf";
import { Button } from "@/components/ui/button";
import { CalculatorShell } from "../calculator-shell";
import { ExportDialog } from "../export-dialog";
import {
  PrimaryResult,
  StatRow,
  ResultGroup,
  AdvisoryList,
  Field,
  NumberWithSuffix,
} from "../primitives";
import type { Translation } from "@/lib/i18n/translations";
import { validatePositiveNumber, isValidResult } from "@/lib/textile/validators";
import { SafeResultDisplay } from "../validated-components";

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

const CURRENCIES = ["$", "€", "£", "৳", "₹", "¥"];

export function CostCalculator({ t, onSave }: Props) {
  const c = t.cost;
  const cm = t.common;
  const [exportOpen, setExportOpen] = React.useState(false);

  const [costBasis, setCostBasis] = React.useState<CostBasis>("perKg");
  const [currency, setCurrency] = React.useState("$");
  const [fabricUnitCost, setFabricUnitCost] = React.useState("4.50");
  const [consumption, setConsumption] = React.useState("0.25");
  const [consumptionKg, setConsumptionKg] = React.useState("0.25");
  const [wastage, setWastage] = React.useState("5");
  const [labourCost, setLabourCost] = React.useState("0.30");
  const [dyeingCost, setDyeingCost] = React.useState("2.00");
  const [transportCost, setTransportCost] = React.useState("0.05");
  const [profitMargin, setProfitMargin] = React.useState("15");
  const [quantity, setQuantity] = React.useState("5000");

  const basisUnit = costBasis === "perKg" ? "kg" : "m";

  const result = React.useMemo(
    () =>
      calculateCost({
        costBasis,
        fabricUnitCost: parseFloat(fabricUnitCost) || 0,
        consumption: parseFloat(consumption) || 0,
        consumptionKg: parseFloat(consumptionKg) || 0,
        wastagePercent: parseFloat(wastage) || 0,
        labourCostPerPiece: parseFloat(labourCost) || 0,
        dyeingCostPerKg: parseFloat(dyeingCost) || 0,
        transportCostPerPiece: parseFloat(transportCost) || 0,
        profitMarginPercent: parseFloat(profitMargin) || 0,
        orderQuantity: parseFloat(quantity) || 0,
      }),
    [
      costBasis,
      fabricUnitCost,
      consumption,
      consumptionKg,
      wastage,
      labourCost,
      dyeingCost,
      transportCost,
      profitMargin,
      quantity,
    ]
  );

  const advisories = React.useMemo(
    () =>
      checkCostRealism({
        fobPerPiece: result.fobPerPiece,
        subtotalCostPerPiece: result.subtotalCostPerPiece,
        marginPct: result.marginPct,
        profitMarginPercent: parseFloat(profitMargin) || 0,
      }),
    [
      result.fobPerPiece,
      result.subtotalCostPerPiece,
      result.marginPct,
      profitMargin,
    ]
  );

  // Validation
  const costValid = validatePositiveNumber(fabricUnitCost, c.fabricUnitCost);
  const consValid = validatePositiveNumber(consumption, c.consumption);
  const qtyValid = validatePositiveNumber(quantity, cm.quantity);
  const calcValid = costValid.isValid && consValid.isValid && qtyValid.isValid && isValidResult(result.fobPerPiece);

  const reset = () => {
    setCostBasis("perKg");
    setCurrency("$");
    setFabricUnitCost("4.50");
    setConsumption("0.25");
    setConsumptionKg("0.25");
    setWastage("5");
    setLabourCost("0.30");
    setDyeingCost("2.00");
    setTransportCost("0.05");
    setProfitMargin("15");
    setQuantity("5000");
  };

  const saveKey = `${costBasis}-${currency}-${fabricUnitCost}-${consumption}-${consumptionKg}-${wastage}-${labourCost}-${dyeingCost}-${transportCost}-${profitMargin}-${quantity}`;

  const handleSave = () => {
    onSave({
      calculator: "cost",
      title: `${c.title} — ${currency}${formatNumber(result.fobPerPiece)}/pc`,
      summary: `Total: ${currency}${formatNumber(result.totalCost)} · Qty: ${formatNumber(
        parseFloat(quantity)
      )} pcs · Margin: ${formatNumber(result.marginPct, 1)}%`,
      detail: {
        [c.resultFob]: `${currency}${formatNumber(result.fobPerPiece)}`,
        [c.resultPerPiece]: `${currency}${formatNumber(result.subtotalCostPerPiece)}`,
        [c.fabric]: `${currency}${formatNumber(result.fabricCostPerPiece)}`,
        [c.labour]: `${currency}${formatNumber(result.labourCostPerPiece)}`,
        [c.dyeing]: `${currency}${formatNumber(result.dyeingCostPerPiece)}`,
        [c.transport]: `${currency}${formatNumber(result.transportCostPerPiece)}`,
        [c.subtotal]: `${currency}${formatNumber(result.subtotalCostPerPiece)}`,
        [c.resultTotal]: `${currency}${formatNumber(result.totalCost)}`,
        [c.resultRevenue]: `${currency}${formatNumber(result.totalRevenue)}`,
        [c.resultProfit]: `${currency}${formatNumber(result.totalProfit)}`,
        [c.resultMargin]: `${formatNumber(result.marginPct, 1)}%`,
        [c.resultFabric]: `${formatNumber(result.totalFabric)} ${basisUnit}`,
        [c.wastageCost]: `${currency}${formatNumber(result.wastageCost)}`,
      },
      inputs: {
        [c.costBasis]: costBasis === "perKg" ? c.perKg : c.perMeter,
        [cm.currency]: currency,
        [c.fabricUnitCost]: `${currency}${fabricUnitCost}/${basisUnit}`,
        [c.consumption]: `${consumption} ${basisUnit}`,
        [c.consumptionKg]: `${consumptionKg} kg`,
        [cm.wastage]: `${wastage}%`,
        [c.labourCost]: `${currency}${labourCost}`,
        [c.dyeingCost]: `${currency}${dyeingCost}/kg`,
        [c.transportCost]: `${currency}${transportCost}`,
        [c.profitMargin]: `${profitMargin}%`,
        [cm.quantity]: `${quantity} pcs`,
      },
      metrics: {
        fobPerPiece: result.fobPerPiece,
        costPerPiece: result.subtotalCostPerPiece,
        totalCost: result.totalCost,
        totalProfit: result.totalProfit,
        marginPct: result.marginPct,
      },
    });
  };

  const handleExport = () => {
    exportCostSheet({
      title: c.title,
      currency,
      orderQuantity: parseFloat(quantity) || 0,
      rows: [
        {
          description: `${c.fabric} (${basisUnit})`,
          quantity: result.fabricPerPiece,
          unit: basisUnit,
          unitCost: parseFloat(fabricUnitCost) || 0,
          amount: result.fabricCostPerPiece,
        },
        {
          description: c.labour,
          quantity: 1,
          unit: "pc",
          unitCost: parseFloat(labourCost) || 0,
          amount: result.labourCostPerPiece,
        },
        {
          description: `${c.dyeing} (kg)`,
          quantity: parseFloat(consumptionKg) || 0,
          unit: "kg",
          unitCost: parseFloat(dyeingCost) || 0,
          amount: result.dyeingCostPerPiece,
        },
        {
          description: c.transport,
          quantity: 1,
          unit: "pc",
          unitCost: parseFloat(transportCost) || 0,
          amount: result.transportCostPerPiece,
        },
      ],
      perPieceSubtotal: result.subtotalCostPerPiece,
      fobPerPiece: result.fobPerPiece,
      totalCost: result.totalCost,
      totalRevenue: result.totalRevenue,
      totalProfit: result.totalProfit,
      marginPct: result.marginPct,
    });
  };

  const handleExportPdf = (filename: string) => {
    exportResultPdf({
      filename,
      reportName: filename,
      title: c.title,
      subtitle: c.subtitle,
      inputs: [
        { label: c.costBasis, value: costBasis === "perKg" ? c.perKg : c.perMeter },
        { label: cm.currency, value: currency },
        { label: c.fabricUnitCost, value: `${currency}${fabricUnitCost}/${basisUnit}` },
        { label: c.consumption, value: `${consumption} ${basisUnit}` },
        { label: c.consumptionKg, value: `${consumptionKg} kg` },
        { label: cm.wastage, value: `${wastage}%` },
        { label: c.labourCost, value: `${currency}${labourCost}` },
        { label: c.dyeingCost, value: `${currency}${dyeingCost}/kg` },
        { label: c.transportCost, value: `${currency}${transportCost}` },
        { label: c.profitMargin, value: `${profitMargin}%` },
        { label: cm.quantity, value: `${quantity} pcs` },
      ],
      results: [
        { label: c.resultFob, value: `${currency}${formatNumber(result.fobPerPiece)}` },
        { label: c.resultPerPiece, value: `${currency}${formatNumber(result.subtotalCostPerPiece)}` },
        { label: c.fabric, value: `${currency}${formatNumber(result.fabricCostPerPiece)}` },
        { label: c.labour, value: `${currency}${formatNumber(result.labourCostPerPiece)}` },
        { label: c.dyeing, value: `${currency}${formatNumber(result.dyeingCostPerPiece)}` },
        { label: c.transport, value: `${currency}${formatNumber(result.transportCostPerPiece)}` },
        { label: c.subtotal, value: `${currency}${formatNumber(result.subtotalCostPerPiece)}` },
        { label: c.resultTotal, value: `${currency}${formatNumber(result.totalCost)}` },
        { label: c.resultRevenue, value: `${currency}${formatNumber(result.totalRevenue)}` },
        { label: c.resultProfit, value: `${currency}${formatNumber(result.totalProfit)}` },
        { label: c.resultMargin, value: formatNumber(result.marginPct, 1), unit: "%" },
        { label: c.resultFabric, value: formatNumber(result.totalFabric), unit: basisUnit },
        { label: c.wastageCost, value: `${currency}${formatNumber(result.wastageCost)}` },
      ],
      formula: c.formulaText,
      advisories: advisories.map((a) => ({ title: a.title, message: a.message })),
    });
  };

  return (
    <CalculatorShell
      title={c.title}
      subtitle={c.subtitle}
      icon={<Coins className="size-5" />}
      formulaText={c.formulaText}
      explanation={c.formulaExplain}
      labelShow={cm.showFormula}
      labelHide={cm.hideFormula}
      labelFormula={cm.formula}
      labelExplain={cm.explanation}
      labelReset={cm.reset}
      labelSave={cm.saveToHistory}
      labelSaved={cm.saved}
      onReset={reset}
      onSave={handleSave}
      saveKey={saveKey}
      advisories={<AdvisoryList advisories={advisories} label={cm.advisories} />}
      extraActions={
        <>
          <Button variant="outline" size="sm" onClick={handleExport} type="button">
            <FileSpreadsheet className="size-4" />
            {cm.exportExcel}
          </Button>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => setExportOpen(true)}
          >
            <FileDown className="size-4" />
            {cm.exportPdf}
          </Button>
          <ExportDialog
            open={exportOpen}
            onOpenChange={setExportOpen}
            defaultFilename="cost-estimate"
            onConfirm={handleExportPdf}
          />
        </>
      }
      result={
        <SafeResultDisplay isValid={calcValid}>
        <ResultGroup>
          <PrimaryResult
            label={c.resultFob}
            value={`${currency}${formatNumber(result.fobPerPiece)}`}
            accent
          />
          <PrimaryResult
            label={c.resultPerPiece}
            value={`${currency}${formatNumber(result.subtotalCostPerPiece)}`}
            accent={false}
          />
          <PrimaryResult
            label={c.resultProfit}
            value={`${currency}${formatNumber(result.totalProfit)}`}
            accent={false}
          />

          {/* Cost stack breakdown */}
          <div className="min-w-0 rounded-lg border border-border bg-card/50 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.costStack}
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 py-1 text-sm">
                <span className="min-w-0 truncate text-muted-foreground">{c.fabric}</span>
                <span className="shrink-0 font-mono tabular-nums">
                  {currency}
                  {formatNumber(result.fabricCostPerPiece)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1 text-sm">
                <span className="min-w-0 truncate text-muted-foreground">{c.labour}</span>
                <span className="shrink-0 font-mono tabular-nums">
                  {currency}
                  {formatNumber(result.labourCostPerPiece)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1 text-sm">
                <span className="min-w-0 truncate text-muted-foreground">{c.dyeing}</span>
                <span className="shrink-0 font-mono tabular-nums">
                  {currency}
                  {formatNumber(result.dyeingCostPerPiece)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1 text-sm">
                <span className="min-w-0 truncate text-muted-foreground">{c.transport}</span>
                <span className="shrink-0 font-mono tabular-nums">
                  {currency}
                  {formatNumber(result.transportCostPerPiece)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 border-t border-border/60 pt-2 text-sm font-semibold">
                <span className="min-w-0 truncate">{c.subtotal}</span>
                <span className="shrink-0 font-mono tabular-nums">
                  {currency}
                  {formatNumber(result.subtotalCostPerPiece)}
                </span>
              </div>
            </div>
          </div>

          <div>
            <StatRow
              label={c.resultFabric}
              value={formatNumber(result.totalFabric)}
              unit={basisUnit}
            />
            <StatRow
              label={c.resultTotal}
              value={`${currency}${formatNumber(result.totalCost)}`}
            />
            <StatRow
              label={c.resultRevenue}
              value={`${currency}${formatNumber(result.totalRevenue)}`}
            />
            <StatRow
              label={c.resultMargin}
              value={formatNumber(result.marginPct, 1)}
              unit="%"
            />
            <StatRow
              label={c.wastageCost}
              value={`${currency}${formatNumber(result.wastageCost)}`}
            />
          </div>
        </ResultGroup>
        </SafeResultDisplay>
      }
    >
      {/* Cost basis + currency */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2">
        <Field label={c.costBasis}>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCostBasis("perKg")}
              aria-pressed={costBasis === "perKg"}
              className={
                "h-11 rounded-md border px-3 text-sm font-medium transition-colors " +
                (costBasis === "perKg"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-muted")
              }
            >
              {c.perKg}
            </button>
            <button
              type="button"
              onClick={() => setCostBasis("perMeter")}
              aria-pressed={costBasis === "perMeter"}
              className={
                "h-11 rounded-md border px-3 text-sm font-medium transition-colors " +
                (costBasis === "perMeter"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-muted")
              }
            >
              {c.perMeter}
            </button>
          </div>
        </Field>

        <Field label={cm.currency}>
          <select
            aria-label={cm.currency}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {CURRENCIES.map((cur) => (
              <option key={cur} value={cur}>
                {cur}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* Numeric inputs */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2">
        <Field label={c.fabricUnitCost}>
          <NumberWithSuffix
            value={fabricUnitCost}
            onValueChange={setFabricUnitCost}
            suffix={`${currency}/${basisUnit}`}
            ariaLabel={c.fabricUnitCost}
          />
        </Field>

        <Field label={c.consumption}>
          <NumberWithSuffix
            value={consumption}
            onValueChange={setConsumption}
            suffix={basisUnit}
            ariaLabel={c.consumption}
          />
        </Field>

        <Field
          label={c.consumptionKg}
          hint={
            costBasis === "perKg"
              ? "Same as consumption — basis is per kg."
              : "Per-piece fabric weight in kg — required for dyeing calc."
          }
        >
          <NumberWithSuffix
            value={consumptionKg}
            onValueChange={setConsumptionKg}
            suffix="kg"
            ariaLabel={c.consumptionKg}
          />
        </Field>

        <Field label={cm.wastage}>
          <NumberWithSuffix
            value={wastage}
            onValueChange={setWastage}
            suffix="%"
            ariaLabel={cm.wastage}
          />
        </Field>

        <Field label={c.labourCost}>
          <NumberWithSuffix
            value={labourCost}
            onValueChange={setLabourCost}
            suffix={currency}
            ariaLabel={c.labourCost}
          />
        </Field>

        <Field label={c.dyeingCost}>
          <NumberWithSuffix
            value={dyeingCost}
            onValueChange={setDyeingCost}
            suffix={`${currency}/kg`}
            ariaLabel={c.dyeingCost}
          />
        </Field>

        <Field label={c.transportCost}>
          <NumberWithSuffix
            value={transportCost}
            onValueChange={setTransportCost}
            suffix={currency}
            ariaLabel={c.transportCost}
          />
        </Field>

        <Field label={c.profitMargin}>
          <NumberWithSuffix
            value={profitMargin}
            onValueChange={setProfitMargin}
            suffix="%"
            ariaLabel={c.profitMargin}
          />
        </Field>

        <Field label={cm.quantity}>
          <NumberWithSuffix
            value={quantity}
            onValueChange={setQuantity}
            suffix="pcs"
            ariaLabel={cm.quantity}
          />
        </Field>
      </div>
    </CalculatorShell>
  );
}
