"use client";

import * as React from "react";
import { Scale } from "lucide-react";
import {
  calculateGsm,
  formatNumber,
  LENGTH_UNITS,
  WEIGHT_UNITS,
  type FabricShape,
  type HistoryEntry,
  type LengthUnit,
  type WeightUnit,
} from "@/lib/textile/formulas";
import { convertToMeters, convertToGrams } from "@/lib/textile/unit-conversion";
import { getEffectiveArea, type FabricDimensions } from "@/lib/textile/fabric-geometry";
import {
  checkGsmRealism,
  detectUnitMistakes,
  FABRIC_TYPE_GSM,
} from "@/lib/textile/intelligence";
import type { Translation } from "@/lib/i18n/translations";
import { CalculatorShell } from "../calculator-shell";
import {
  AdvisoryList,
  Field,
  NumberWithUnit,
  PrimaryResult,
  ResultGroup,
  StatRow,
} from "../primitives";
import { AreaDiagram } from "../area-diagram";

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
  const [shape, setShape] = React.useState<FabricShape>("rectangular");
  const [fabricType, setFabricType] = React.useState<string>("");

  const weightNum = parseFloat(weight) || 0;
  const lengthNum = parseFloat(length) || 0;
  const widthNum = parseFloat(width) || 0;

  // Use shared unit conversion + fabric geometry utilities
  const lengthM = convertToMeters(lengthNum, lengthUnit);
  const widthM = convertToMeters(widthNum, widthUnit);
  const weightGrams = convertToGrams(weightNum, weightUnit);
  const dims: FabricDimensions = { length: lengthM, width: widthM, shape };
  const effectiveArea = getEffectiveArea(dims);
  const gsmValue = effectiveArea > 0 ? weightGrams / effectiveArea : 0;

  const result = React.useMemo(
    () => ({
      gsm: gsmValue,
      areaM2: effectiveArea,
      weightGrams,
      lengthM,
      widthM,
      shape,
    }),
    [gsmValue, effectiveArea, weightGrams, lengthM, widthM, shape]
  );

  const advisories = React.useMemo(
    () => [
      ...checkGsmRealism(result.gsm, fabricType || undefined),
      ...detectUnitMistakes({
        width: widthNum,
        widthUnit,
        length: lengthNum,
        lengthUnit,
        weight: weightNum,
        weightUnit,
      }),
    ],
    [
      result.gsm,
      fabricType,
      widthNum,
      widthUnit,
      lengthNum,
      lengthUnit,
      weightNum,
      weightUnit,
    ]
  );

  const reset = () => {
    setWeight("50");
    setWeightUnit("g");
    setLength("1");
    setLengthUnit("m");
    setWidth("1");
    setWidthUnit("m");
    setShape("rectangular");
    setFabricType("");
  };

  const saveKey = JSON.stringify({
    weight,
    weightUnit,
    length,
    lengthUnit,
    width,
    widthUnit,
    shape,
    fabricType,
  });

  const handleSave = () => {
    const fabricLabel =
      FABRIC_TYPE_GSM.find((f) => f.id === fabricType)?.label ?? fabricType;
    onSave({
      calculator: "gsm",
      title: c.title,
      summary: `GSM = ${formatNumber(result.gsm)} g/m²`,
      detail: {
        [c.resultGsm]: `${formatNumber(result.gsm)} g/m²`,
        [c.areaLabel]: `${formatNumber(result.areaM2)} m²`,
        [cm.weight]: `${formatNumber(result.weightGrams)} g`,
        [cm.length]: `${formatNumber(result.lengthM)} m`,
        [cm.width]: `${formatNumber(result.widthM)} m`,
        [c.fabricShape]:
          shape === "rectangular" ? c.rectangular : c.tubular,
        ...(fabricType ? { [c.fabricType]: fabricLabel } : {}),
      },
      inputs: {
        [c.fabricWeight]: `${weight} ${weightUnit}`,
        [c.fabricLength]: `${length} ${lengthUnit}`,
        [c.fabricWidth]: `${width} ${widthUnit}`,
        [c.fabricShape]:
          shape === "rectangular" ? c.rectangular : c.tubular,
        ...(fabricType ? { [c.fabricType]: fabricLabel } : {}),
      },
      metrics: {
        gsm: result.gsm,
        area: result.areaM2,
      },
    });
  };

  const renderShapeButton = (s: FabricShape) => {
    const active = shape === s;
    return (
      <button
        key={s}
        type="button"
        onClick={() => setShape(s)}
        aria-pressed={active}
        className={
          active
            ? "h-11 flex-1 rounded-md border border-primary bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors"
            : "h-11 flex-1 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted transition-colors"
        }
      >
        {s === "rectangular" ? c.rectangular : c.tubular}
      </button>
    );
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
      advisories={<AdvisoryList advisories={advisories} label={cm.advisories} />}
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
              label={cm.weight}
              value={formatNumber(result.weightGrams)}
              unit="g"
            />
            <StatRow
              label={cm.length}
              value={formatNumber(result.lengthM)}
              unit="m"
            />
            <StatRow
              label={cm.width}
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
          ariaLabel={c.fabricWeight}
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
            ariaLabel={c.fabricLength}
          />
        </Field>
        <Field label={c.fabricWidth}>
          <NumberWithUnit
            value={width}
            onValueChange={setWidth}
            unit={widthUnit}
            onUnitChange={(u) => setWidthUnit(u as LengthUnit)}
            units={LENGTH_UNITS}
            ariaLabel={c.fabricWidth}
          />
        </Field>
      </div>
      <Field label={c.fabricShape}>
        <div className="flex gap-2">
          {renderShapeButton("rectangular")}
          {renderShapeButton("tubular")}
        </div>
      </Field>
      <Field label={c.fabricType}>
        <select
          aria-label={c.fabricType}
          value={fabricType}
          onChange={(e) => setFabricType(e.target.value)}
          className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">{c.selectFabric}</option>
          {FABRIC_TYPE_GSM.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label} ({f.gsmRange[0]}–{f.gsmRange[1]} g/m²)
            </option>
          ))}
        </select>
      </Field>
      {lengthNum > 0 && widthNum > 0 && (
        <AreaDiagram
          lengthM={result.lengthM}
          widthM={result.widthM}
          shape={shape}
          labelLength={cm.length}
          labelWidth={cm.width}
        />
      )}
    </CalculatorShell>
  );
}
