"use client";

import * as React from "react";
import { Scale } from "lucide-react";
import {
  calculateGsm,
  formatNumber,
  fromGrams,
  type LengthUnit,
  type WeightUnit,
} from "@/lib/textile/formulas";
import { CalculatorShell, Field, NumberWithUnit } from "../calculator-shell";
import { PrimaryResult, StatRow, ResultGroup } from "../result-display";
import type { Translation } from "@/lib/i18n/translations";
import type { HistoryEntry } from "@/lib/textile/formulas";

const LENGTH_UNITS = [
  { value: "m", label: "m" },
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
  { value: "in", label: "in" },
  { value: "ft", label: "ft" },
  { value: "yd", label: "yd" },
];
const WEIGHT_UNITS = [
  { value: "g", label: "g" },
  { value: "kg", label: "kg" },
  { value: "mg", label: "mg" },
  { value: "oz", label: "oz" },
  { value: "lb", label: "lb" },
];

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

export function GsmCalculator({ t, onSave }: Props) {
  const c = t.gsm;
  const cm = t.common;

  const [weight, setWeight] = React.useState("50");
  const [weightUnit, setWeightUnit] = React.useState<WeightUnit>("g");
  const [length, setLength] = React.useState("1");
  const [lengthUnit, setLengthUnit] = React.useState<LengthUnit>("m");
  const [width, setWidth] = React.useState("1");
  const [widthUnit, setWidthUnit] = React.useState<LengthUnit>("m");

  const result = React.useMemo(() => {
    return calculateGsm({
      weight: parseFloat(weight) || 0,
      weightUnit,
      length: parseFloat(length) || 0,
      lengthUnit,
      width: parseFloat(width) || 0,
      widthUnit,
    });
  }, [weight, weightUnit, length, lengthUnit, width, widthUnit]);

  const reset = () => {
    setWeight("50");
    setWeightUnit("g");
    setLength("1");
    setLengthUnit("m");
    setWidth("1");
    setWidthUnit("m");
  };

  const saveKey = `${weight}-${weightUnit}-${length}-${lengthUnit}-${width}-${widthUnit}`;

  const handleSave = () => {
    onSave({
      calculator: "gsm",
      title: c.title,
      summary: `GSM = ${formatNumber(result.gsm)} g/m²`,
      detail: {
        [c.resultGsm]: `${formatNumber(result.gsm)} g/m²`,
        [c.areaLabel]: `${formatNumber(result.areaM2)} m²`,
        "Weight (g)": formatNumber(result.weightGrams),
      },
      inputs: {
        [c.fabricWeight]: `${weight} ${weightUnit}`,
        [c.fabricLength]: `${length} ${lengthUnit}`,
        [c.fabricWidth]: `${width} ${widthUnit}`,
      },
    });
  };

  return (
    <CalculatorShell
      title={c.title}
      subtitle={c.subtitle}
      icon={<Scale className="size-5" />}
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
            label={c.resultGsm}
            value={formatNumber(result.gsm)}
            unit="g/m²"
          />
          <div>
            <StatRow
              label={c.areaLabel}
              value={formatNumber(result.areaM2)}
              unit="m²"
            />
            <StatRow
              label={`${cm.weight} (g)`}
              value={formatNumber(result.weightGrams)}
              unit="g"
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
      <Field label={c.fabricWeight}>
        <NumberWithUnit
          value={weight}
          onValueChange={setWeight}
          unit={weightUnit}
          onUnitChange={(u) => setWeightUnit(u as WeightUnit)}
          units={WEIGHT_UNITS}
          ariaLabel="fabric weight"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={c.fabricLength}>
          <NumberWithUnit
            value={length}
            onValueChange={setLength}
            unit={lengthUnit}
            onUnitChange={(u) => setLengthUnit(u as LengthUnit)}
            units={LENGTH_UNITS}
            ariaLabel="fabric length"
          />
        </Field>
        <Field label={c.fabricWidth}>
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
    </CalculatorShell>
  );
}
