"use client";

import * as React from "react";
import { Weight, FileDown } from "lucide-react";
import {
  calculateFabricWeight,
  formatNumber,
  LENGTH_UNITS,
  type FabricShape,
  type HistoryEntry,
  type LengthUnit,
  type WeightUnit,
} from "@/lib/textile/formulas";
import {
  checkGsmRealism,
  detectUnitMistakes,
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
  NumberWithSuffix,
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

const OUTPUT_UNITS: { value: WeightUnit; label: string }[] = [
  { value: "kg", label: "kg" },
  { value: "g", label: "g" },
  { value: "lb", label: "lb" },
  { value: "oz", label: "oz" },
];

export function FabricWeightCalculator({ t, onSave }: Props) {
  const c = t.fabricWeight;
  const cm = t.common;
  const cg = t.gsm;
  const [exportOpen, setExportOpen] = React.useState(false);

  const [gsm, setGsm] = React.useState("180");
  const [length, setLength] = React.useState("100");
  const [lengthUnit, setLengthUnit] = React.useState<LengthUnit>("m");
  const [width, setWidth] = React.useState("1.5");
  const [widthUnit, setWidthUnit] = React.useState<LengthUnit>("m");
  const [outputUnit, setOutputUnit] = React.useState<WeightUnit>("kg");
  const [shape, setShape] = React.useState<FabricShape>("rectangular");

  const gsmNum = parseFloat(gsm) || 0;
  const lengthNum = parseFloat(length) || 0;
  const widthNum = parseFloat(width) || 0;

  const result = React.useMemo(
    () =>
      calculateFabricWeight({
        gsm: gsmNum,
        length: lengthNum,
        lengthUnit,
        width: widthNum,
        widthUnit,
        outputUnit,
        shape,
      }),
    [
      gsmNum,
      lengthNum,
      lengthUnit,
      widthNum,
      widthUnit,
      outputUnit,
      shape,
    ]
  );

  const advisories = React.useMemo(
    () => [
      ...checkGsmRealism(gsmNum),
      ...detectUnitMistakes({
        width: widthNum,
        widthUnit,
        length: lengthNum,
        lengthUnit,
        weight: 0,
        weightUnit: "g",
      }),
    ],
    [gsmNum, widthNum, widthUnit, lengthNum, lengthUnit]
  );

  // Validation
  const gsmValid = validatePositiveNumber(gsm, cm.gsm);
  const lengthValid = validatePositiveNumber(length, cm.length);
  const widthValid = validatePositiveNumber(width, cm.width);
  const calcValid = gsmValid.isValid && lengthValid.isValid && widthValid.isValid && isValidResult(result.totalGrams);

  const reset = () => {
    setGsm("180");
    setLength("100");
    setLengthUnit("m");
    setWidth("1.5");
    setWidthUnit("m");
    setOutputUnit("kg");
    setShape("rectangular");
  };

  const saveKey = JSON.stringify({
    gsm,
    length,
    lengthUnit,
    width,
    widthUnit,
    outputUnit,
    shape,
  });

  const handleExportPdf = (filename: string) => {
    exportResultPdf({
      filename,
      reportName: filename,
      title: c.title,
      subtitle: c.subtitle,
      inputs: [
        { label: cm.gsm, value: `${gsm} g/m²` },
        { label: cm.length, value: `${length} ${lengthUnit}` },
        { label: cm.width, value: `${width} ${widthUnit}` },
        { label: c.outputUnit, value: outputUnit },
        {
          label: cg.fabricShape,
          value: shape === "rectangular" ? cg.rectangular : cg.tubular,
        },
      ],
      results: [
        { label: c.resultWeight, value: formatNumber(result.totalWeight), unit: outputUnit },
        { label: `${cm.weight} (g)`, value: formatNumber(result.totalGrams), unit: "g" },
        { label: cm.area, value: formatNumber(result.areaM2), unit: "m²" },
        ...(result.layers > 1
          ? [
              { label: cm.layers, value: formatNumber(result.layers), unit: "" },
              { label: cm.weighedArea, value: formatNumber(result.totalAreaM2), unit: "m²" },
            ]
          : []),
        { label: cm.length, value: formatNumber(result.lengthM), unit: "m" },
        { label: cm.width, value: formatNumber(result.widthM), unit: "m" },
      ],
      formula: c.formulaText,
      advisories: advisories.map((a) => ({ title: a.title, message: a.message })),
    });
  };

  const handleSave = () => {
    onSave({
      calculator: "fabric-weight",
      title: c.title,
      summary: `${c.resultWeight} = ${formatNumber(result.totalWeight)} ${outputUnit}`,
      detail: {
        [c.resultWeight]: `${formatNumber(result.totalWeight)} ${outputUnit}`,
        [cm.weight]: `${formatNumber(result.totalGrams)} g`,
        [cm.area]: `${formatNumber(result.areaM2)} m²`,
        ...(result.layers > 1
          ? {
              [cm.layers]: formatNumber(result.layers),
              [cm.weighedArea]: `${formatNumber(result.totalAreaM2)} m²`,
            }
          : {}),
        [cm.length]: `${formatNumber(result.lengthM)} m`,
        [cm.width]: `${formatNumber(result.widthM)} m`,
      },
      inputs: {
        [cm.gsm]: `${gsm} g/m²`,
        [cm.length]: `${length} ${lengthUnit}`,
        [cm.width]: `${width} ${widthUnit}`,
        [c.outputUnit]: outputUnit,
        [cg.fabricShape]:
          shape === "rectangular" ? cg.rectangular : cg.tubular,
      },
      metrics: {
        gsm: gsmNum,
        totalWeight: result.totalWeight,
        totalGrams: result.totalGrams,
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
            ? "h-11 min-w-0 flex-1 rounded-md border border-primary bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors"
            : "h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted transition-colors"
        }
      >
        {s === "rectangular" ? cg.rectangular : cg.tubular}
      </button>
    );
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
            defaultFilename="fabric-weight"
            onConfirm={handleExportPdf}
          />
        </>
      }
      result={
        <SafeResultDisplay isValid={calcValid}>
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
      <Field label={cm.gsm}>
        <NumberWithSuffix
          value={gsm}
          onValueChange={setGsm}
          suffix="g/m²"
          ariaLabel={cm.gsm}
        />
      </Field>
      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2">
        <Field label={cm.length}>
          <NumberWithUnit
            value={length}
            onValueChange={setLength}
            unit={lengthUnit}
            onUnitChange={(u) => setLengthUnit(u as LengthUnit)}
            units={LENGTH_UNITS}
            ariaLabel={cm.length}
          />
        </Field>
        <Field label={cm.width}>
          <NumberWithUnit
            value={width}
            onValueChange={setWidth}
            unit={widthUnit}
            onUnitChange={(u) => setWidthUnit(u as LengthUnit)}
            units={LENGTH_UNITS}
            ariaLabel={cm.width}
          />
        </Field>
      </div>
      <Field label={cg.fabricShape}>
        <div className="flex min-w-0 gap-2">
          {renderShapeButton("rectangular")}
          {renderShapeButton("tubular")}
        </div>
      </Field>
      <Field label={c.outputUnit}>
        <select
          aria-label={c.outputUnit}
          value={outputUnit}
          onChange={(e) => setOutputUnit(e.target.value as WeightUnit)}
          className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {OUTPUT_UNITS.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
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
