"use client";

import * as React from "react";
import { Calculator, Coins } from "lucide-react";
import {
  calculateCost,
  formatNumber,
  type CostBasis,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { CalculatorShell, Field } from "../calculator-shell";
import { PrimaryResult, StatRow, ResultGroup } from "../result-display";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

const CURRENCIES = ["$", "€", "£", "৳", "₹", "¥"];

export function CostCalculator({ t, onSave }: Props) {
  const c = t.cost;
  const cm = t.common;

  const [costBasis, setCostBasis] = React.useState<CostBasis>("perKg");
  const [currency, setCurrency] = React.useState("$");
  const [unitCost, setUnitCost] = React.useState("4.50");
  const [consumption, setConsumption] = React.useState("0.25");
  const [wastage, setWastage] = React.useState("5");
  const [quantity, setQuantity] = React.useState("5000");

  const result = React.useMemo(() => {
    return calculateCost({
      costBasis,
      unitCost: parseFloat(unitCost) || 0,
      consumption: parseFloat(consumption) || 0,
      wastagePercent: parseFloat(wastage) || 0,
      orderQuantity: parseFloat(quantity) || 0,
    });
  }, [costBasis, unitCost, consumption, wastage, quantity]);

  const reset = () => {
    setCostBasis("perKg");
    setUnitCost("4.50");
    setConsumption("0.25");
    setWastage("5");
    setQuantity("5000");
  };

  const saveKey = `${costBasis}-${unitCost}-${consumption}-${wastage}-${quantity}`;

  const basisUnit = costBasis === "perKg" ? "kg" : "m";

  const handleSave = () => {
    onSave({
      calculator: "cost",
      title: c.title,
      summary: `Total: ${currency}${formatNumber(result.totalCost)} for ${formatNumber(parseFloat(quantity))} pcs`,
      detail: {
        [c.resultPerPiece]: `${currency}${formatNumber(result.costPerPiece)}`,
        [c.resultTotal]: `${currency}${formatNumber(result.totalCost)}`,
        [c.resultFabric]: `${formatNumber(result.totalFabric)} ${basisUnit}`,
      },
      inputs: {
        [c.costBasis]: costBasis === "perKg" ? c.perKg : c.perMeter,
        [c.unitCost]: `${currency}${unitCost}`,
        [c.consumption]: `${consumption} ${basisUnit}`,
        [cm.wastage]: `${wastage}%`,
        [cm.quantity]: quantity,
      },
    });
  };

  const numInput = (val: string, set: (v: string) => void, label: string, suffix?: string) => (
    <Field label={label}>
      <div className="flex gap-2">
        {suffix && (
          <span className="flex h-9 shrink-0 items-center rounded-md border border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
            {suffix}
          </span>
        )}
        <input
          type="number"
          inputMode="decimal"
          value={val}
          onChange={(e) => set(e.target.value)}
          placeholder="0"
          aria-label={label}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </Field>
  );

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
      result={
        <ResultGroup>
          <PrimaryResult
            label={c.resultTotal}
            value={`${currency}${formatNumber(result.totalCost)}`}
          />
          <PrimaryResult
            label={c.resultPerPiece}
            value={`${currency}${formatNumber(result.costPerPiece)}`}
            accent={false}
          />
          <div>
            <StatRow
              label={c.resultFabric}
              value={formatNumber(result.totalFabric)}
              unit={basisUnit}
            />
            <StatRow
              label={`Fabric / pc`}
              value={formatNumber(result.fabricPerPiece)}
              unit={basisUnit}
            />
            <StatRow
              label={c.wastageCost}
              value={`${currency}${formatNumber(result.wastageCost)}`}
            />
            <StatRow
              label={`${cm.wastage} factor`}
              value={formatNumber(result.wastageFactor, 3)}
            />
          </div>
        </ResultGroup>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={c.costBasis}>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCostBasis("perKg")}
              className={
                "rounded-md border px-3 py-2 text-xs font-medium transition-colors " +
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
              className={
                "rounded-md border px-3 py-2 text-xs font-medium transition-colors " +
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
            aria-label="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {CURRENCIES.map((cur) => (
              <option key={cur} value={cur}>
                {cur}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {numInput(unitCost, setUnitCost, `${c.unitCost} (${currency}/${basisUnit})`)}
        {numInput(consumption, setConsumption, `${c.consumption} (${basisUnit})`)}
        {numInput(wastage, setWastage, cm.wastage, "%")}
        {numInput(quantity, setQuantity, cm.quantity, "pcs")}
      </div>
    </CalculatorShell>
  );
}
