"use client";

import * as React from "react";
import { Weight } from "lucide-react";
import {
  calculateFabricWeight,
  formatNumber,
  type LengthUnit,
  type WeightUnit,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { CalculatorShell, Field, NumberWithUnit } from "../calculator-shell";
import { PrimaryResult, StatRow, ResultGroup } from "../result-display";
import type { Translation } from "@/lib/i18n/translations";

const LENGTH_UNITS = [
  { value: "m", label: "m" },
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
  { value: "in", label: "in" },
  { value: "ft", label: "ft" },
  { value: "yd", label: "yd" },
];
const OUTPUT_UNITS = [
  { value: "kg", label: "kg" },
  { value: "g", label: "g" },
  { value: "lb", label: "lb" },
  { value: "oz", label: "oz" },
];

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

export function FabricWeightCalculator({ t, onSave }: Props) {
  const c = t.fabricWeight;
  const cm = t.common;

  const [gsm, setGsm] = React.useState("180");
  const [length, setLength] = React.useState("100");
  const [lengthUnit, setLengthUnit] = React.useState<LengthUnit>("m");
  const [width, setWidth] = React.useState("1.5");
  const [widthUnit, setWidthUnit] = React.useState<LengthUnit>("m");
  const [outputUnit, setOutputUnit] = React.useState<WeightUnit>("kg");

  const result = React.useMemo(() => {
    return calculateFabricWeight({
      gsm: parseFloat(gsm) || 0,
      length: parseFloat(length) || 0,
      lengthUnit,
      width: parseFloat(width) || 0,
      widthUnit,
      outputUnit,
    });
  }, [gsm, length, lengthUnit, width, widthUnit, outputUnit]);

  const reset = () => {
    setGsm("180");
    setLength("100");
    setLengthUnit("m");
    setWidth("1.5");
    setWidthUnit("m");
    setOutputUnit("kg");
  };

  const saveKey = `${gsm}-${length}-${lengthUnit}-${width}-${widthUnit}-${outputUnit}`;

  const handleSave = () => {
    onSave({
      calculator: "fabric-weight",
      title: c.title,
      summary: `Weight = ${formatNumber(result.totalWeight)} ${outputUnit}`,
      detail: {
        [c.resultWeight]: `${formatNumber(result.totalWeight)} ${outputUnit}`,
        [cm.area]: `${formatNumber(result.areaM2)} m²`,
        [cm.gsm]: `${formatNumber(parseFloat(gsm) || 0)} g/m²`,
      },
      inputs: {
        [cm.gsm]: `${gsm} g/m²`,
        [cm.length]: `${length} ${lengthUnit}`,
        [cm.width]: `${width} ${widthUnit}`,
        [c.outputUnit]: outputUnit,
      },
    });
  };

  return (
    <CalculatorShell
      title={c.title}
      subtitle={c.subtitle}
      icon={<Weight className="size-5" />}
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
            label={c.resultWeight}
            value={formatNumber(result.totalWeight)}
            unit={outputUnit}
          />
          <div>
            <StatRow
              label={`${cm.weight} (g)`}
              value={formatNumber(result.totalGrams)}
              unit="g"
            />
            <StatRow
              label={cm.area}
              value={formatNumber(result.areaM2)}
              unit="m²"
            />
            <StatRow
              label={`${cm.length}`}
              value={formatNumber(result.lengthM)}
              unit="m"
            />
            <StatRow
              label={`${cm.width}`}
              value={formatNumber(result.widthM)}
              unit="m"
            />
          </div>
        </ResultGroup>
      }
    >
      <Field label={cm.gsm}>
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            value={gsm}
            onChange={(e) => setGsm(e.target.value)}
            placeholder="0"
            aria-label="gsm"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <span className="flex h-9 shrink-0 items-center rounded-md border border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
            g/m²
          </span>
        </div>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={cm.length}>
          <NumberWithUnit
            value={length}
            onValueChange={setLength}
            unit={lengthUnit}
            onUnitChange={(u) => setLengthUnit(u as LengthUnit)}
            units={LENGTH_UNITS}
            ariaLabel="fabric length"
          />
        </Field>
        <Field label={cm.width}>
          <NumberWithUnit
            value={width}
            onValueChange={setWidth}
            unit={widthUnit}
            onUnitChange={(u) => setWidthUnit(u as LengthUnit)}
            units={LENGTH_UNITS}
            ariaLabel="fabric width"
          />
        </Field>
      </div>
      <Field label={c.outputUnit}>
        <select
          aria-label="output weight unit"
          value={outputUnit}
          onChange={(e) => setOutputUnit(e.target.value as WeightUnit)}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {OUTPUT_UNITS.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
            </option>
          ))}
        </select>
      </Field>
    </CalculatorShell>
  );
}
