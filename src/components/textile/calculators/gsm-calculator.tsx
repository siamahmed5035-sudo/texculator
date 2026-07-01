"use client";

import * as React from "react";
import { Scale, FileDown } from "lucide-react";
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
import {
  checkGsmRealism,
  detectUnitMistakes,
  FABRIC_TYPE_GSM,
} from "@/lib/textile/intelligence";
import { exportResultPdf } from "@/lib/textile/export-pdf";
import { Button } from "@/components/ui/button";
import type { Translation } from "@/lib/i18n/translations";
import { validatePositiveNumber, isValidResult } from "@/lib/textile/validators";
import { SafeResultDisplay } from "../validated-components";
import { CalculatorShell } from "../calculator-shell";
import { ExportDialog } from "../export-dialog";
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
  const [exportOpen, setExportOpen] = React.useState(false);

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

  const result = React.useMemo(
    () =>
      calculateGsm({
        weight: weightNum,
        weightUnit,
        length: lengthNum,
        lengthUnit,
        width: widthNum,
        widthUnit,
        shape,
      }),
    [
      weightNum,
      weightUnit,
      lengthNum,
      lengthUnit,
      widthNum,
      widthUnit,
      shape,
    ]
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

  // Validation
  const weightValid = validatePositiveNumber(weight, cm.weight);
  const lengthValid = validatePositiveNumber(length, c.fabricLength);
  const widthValid = validatePositiveNumber(width, c.fabricWidth);
  const allValid = weightValid.isValid && lengthValid.isValid && widthValid.isValid;
  const gsmValid = allValid && isValidResult(result.gsm);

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
        ...(result.layers > 1
          ? {
              [cm.layers]: formatNumber(result.layers),
              [cm.weighedArea]: `${formatNumber(result.totalAreaM2)} m²`,
            }
          : {}),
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

  const handleExportPdf = (filename: string) => {
    const fabricLabel =
      FABRIC_TYPE_GSM.find((f) => f.id === fabricType)?.label ?? fabricType;
    exportResultPdf({
      filename,
      reportName: filename,
      title: c.title,
      subtitle: c.subtitle,
      inputs: [
        { label: c.fabricWeight, value: `${weight} ${weightUnit}` },
        { label: c.fabricLength, value: `${length} ${lengthUnit}` },
        { label: c.fabricWidth, value: `${width} ${widthUnit}` },
        {
          label: c.fabricShape,
          value: shape === "rectangular" ? c.rectangular : c.tubular,
        },
        ...(fabricType ? [{ label: c.fabricType, value: fabricLabel }] : []),
      ],
      results: [
        { label: c.resultGsm, value: formatNumber(result.gsm), unit: "g/m²" },
        { label: c.areaLabel, value: formatNumber(result.areaM2), unit: "m²" },
        ...(result.layers > 1
          ? [
              { label: cm.layers, value: formatNumber(result.layers), unit: "" },
              { label: cm.weighedArea, value: formatNumber(result.totalAreaM2), unit: "m²" },
            ]
          : []),
        { label: cm.weight, value: formatNumber(result.weightGrams), unit: "g" },
        { label: cm.length, value: formatNumber(result.lengthM), unit: "m" },
        { label: cm.width, value: formatNumber(result.widthM), unit: "m" },
      ],
      formula: c.formulaText,
      advisories: advisories.map((a) => ({ title: a.title, message: a.message })),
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
            ? "h-11 min-w-0 flex-1 rounded-md border border-primary bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors"
            : "h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted transition-colors"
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
      extraActions={
        <>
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
            defaultFilename="gsm-report"
            onConfirm={handleExportPdf}
          />
        </>
      }
      result={
        <SafeResultDisplay isValid={gsmValid}>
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
            {result.layers > 1 && (
              <>
                <StatRow
                  label={cm.layers}
                  value={formatNumber(result.layers)}
                />
                <StatRow
                  label={cm.weighedArea}
                  value={formatNumber(result.totalAreaM2)}
                  unit="m²"
                />
              </>
            )}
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
        </SafeResultDisplay>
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
      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2">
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
        <div className="flex min-w-0 gap-2">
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
