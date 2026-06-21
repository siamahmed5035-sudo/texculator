"use client";

import * as React from "react";
import { Scissors } from "lucide-react";
import {
  calculateConsumption,
  formatNumber,
  GARMENT_PRESETS,
  type GarmentType,
  type GarmentDimensions,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { CalculatorShell, Field } from "../calculator-shell";
import { PrimaryResult, StatRow, ResultGroup } from "../result-display";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

export function ConsumptionCalculator({ t, onSave }: Props) {
  const c = t.consumption;
  const cm = t.common;

  const [garmentType, setGarmentType] = React.useState<GarmentType>("tshirt");
  const [bodyLength, setBodyLength] = React.useState("70");
  const [chestWidth, setChestWidth] = React.useState("50");
  const [sleeveLength, setSleeveLength] = React.useState("22");
  const [sleeveWidth, setSleeveWidth] = React.useState("18");
  const [hemAllowance, setHemAllowance] = React.useState("2");
  const [fabricWidth, setFabricWidth] = React.useState("180");
  const [gsm, setGsm] = React.useState("160");
  const [wastage, setWastage] = React.useState("5");

  const applyPreset = (type: GarmentType) => {
    setGarmentType(type);
    const preset = GARMENT_PRESETS[type];
    if (preset.bodyLength != null) setBodyLength(String(preset.bodyLength));
    if (preset.chestWidth != null) setChestWidth(String(preset.chestWidth));
    if (preset.sleeveLength != null) setSleeveLength(String(preset.sleeveLength));
    if (preset.sleeveWidth != null) setSleeveWidth(String(preset.sleeveWidth));
    if (preset.hemAllowance != null) setHemAllowance(String(preset.hemAllowance));
  };

  const result = React.useMemo(() => {
    const dimensions: GarmentDimensions = {
      bodyLength: parseFloat(bodyLength) || 0,
      chestWidth: parseFloat(chestWidth) || 0,
      sleeveLength: parseFloat(sleeveLength) || 0,
      sleeveWidth: parseFloat(sleeveWidth) || 0,
      hemAllowance: parseFloat(hemAllowance) || 0,
    };
    return calculateConsumption({
      garmentType,
      dimensions,
      fabricWidth: parseFloat(fabricWidth) || 0,
      gsm: parseFloat(gsm) || 0,
      wastagePercent: parseFloat(wastage) || 0,
    });
  }, [bodyLength, chestWidth, sleeveLength, sleeveWidth, hemAllowance, fabricWidth, gsm, wastage, garmentType]);

  const reset = () => {
    setGarmentType("tshirt");
    setBodyLength("70");
    setChestWidth("50");
    setSleeveLength("22");
    setSleeveWidth("18");
    setHemAllowance("2");
    setFabricWidth("180");
    setGsm("160");
    setWastage("5");
  };

  const saveKey = `${garmentType}-${bodyLength}-${chestWidth}-${sleeveLength}-${sleeveWidth}-${hemAllowance}-${fabricWidth}-${gsm}-${wastage}`;

  const handleSave = () => {
    onSave({
      calculator: "consumption",
      title: c.title,
      summary: `${GARMENT_PRESETS[garmentType].label}: ${formatNumber(result.fabricLengthM)} m / ${formatNumber(result.fabricWeightKg)} kg per piece`,
      detail: {
        [c.resultLength]: `${formatNumber(result.fabricLengthM)} m`,
        [c.resultWeight]: `${formatNumber(result.fabricWeightKg)} kg`,
        [c.totalArea]: `${formatNumber(result.totalAreaM2)} m²`,
      },
      inputs: {
        [cm.garmentType]: GARMENT_PRESETS[garmentType].label,
        [c.bodyLength]: `${bodyLength} cm`,
        [c.chestWidth]: `${chestWidth} cm`,
        [cm.fabricWidth]: `${fabricWidth} cm`,
        [cm.gsm]: `${gsm} g/m²`,
        [cm.wastage]: `${wastage}%`,
      },
    });
  };

  const numInput = (
    val: string,
    set: (v: string) => void,
    label: string,
    unit = "cm"
  ) => (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          type="number"
          inputMode="decimal"
          value={val}
          onChange={(e) => set(e.target.value)}
          placeholder="0"
          aria-label={label}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <span className="flex h-9 shrink-0 items-center rounded-md border border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
          {unit}
        </span>
      </div>
    </Field>
  );

  return (
    <CalculatorShell
      title={c.title}
      subtitle={c.subtitle}
      icon={<Scissors className="size-5" />}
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
            label={c.resultLength}
            value={formatNumber(result.fabricLengthM)}
            unit="m"
          />
          <PrimaryResult
            label={c.resultWeight}
            value={formatNumber(result.fabricWeightKg)}
            unit="kg"
            accent={false}
          />
          <div>
            <StatRow
              label={c.patternArea}
              value={formatNumber(result.patternAreaCm2)}
              unit="cm²"
            />
            <StatRow
              label={c.totalArea}
              value={formatNumber(result.totalAreaM2)}
              unit="m²"
            />
            <StatRow
              label={`${cm.wastage} factor`}
              value={formatNumber(result.wastageFactor, 3)}
            />
          </div>
        </ResultGroup>
      }
    >
      <Field label={cm.garmentType}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(GARMENT_PRESETS) as GarmentType[]).map((gt) => (
            <button
              key={gt}
              type="button"
              onClick={() => applyPreset(gt)}
              className={
                "rounded-md border px-3 py-2 text-xs font-medium transition-colors " +
                (garmentType === gt
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-muted")
              }
            >
              {GARMENT_PRESETS[gt].label}
            </button>
          ))}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {numInput(bodyLength, setBodyLength, c.bodyLength)}
        {numInput(chestWidth, setChestWidth, c.chestWidth)}
        {numInput(hemAllowance, setHemAllowance, c.hemAllowance)}
        {numInput(sleeveLength, setSleeveLength, c.sleeveLength)}
        {numInput(sleeveWidth, setSleeveWidth, c.sleeveWidth)}
        {numInput(fabricWidth, setFabricWidth, cm.fabricWidth)}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {numInput(gsm, setGsm, cm.gsm, "g/m²")}
        {numInput(wastage, setWastage, cm.wastage, "%")}
      </div>
    </CalculatorShell>
  );
}
