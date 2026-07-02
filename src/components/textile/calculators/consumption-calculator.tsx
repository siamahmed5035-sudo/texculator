"use client";

import * as React from "react";
import { Scissors, FileDown } from "lucide-react";
import {
  calculateConsumption,
  formatNumber,
  GARMENT_PRESETS,
  type GarmentType,
  type GarmentDimensions,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import {
  suggestYarnForGarment,
  checkGsmRealism,
  type Advisory,
} from "@/lib/textile/intelligence";
import { exportResultPdf } from "@/lib/textile/export-pdf";
import { Button } from "@/components/ui/button";
import { CalculatorShell } from "../calculator-shell";
import { ExportDialog } from "../export-dialog";
import {
  GlassCard,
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

const GARMENT_TYPES: GarmentType[] = [
  "tshirt",
  "polo",
  "hoodie",
  "pants",
  "custom",
];

export function ConsumptionCalculator({ t, onSave }: Props) {
  const c = t.consumption;
  const cm = t.common;
  const [exportOpen, setExportOpen] = React.useState(false);

  const [garmentType, setGarmentType] = React.useState<GarmentType>("tshirt");
  const [bodyLength, setBodyLength] = React.useState("70");
  const [chestWidth, setChestWidth] = React.useState("50");
  const [sleeveLength, setSleeveLength] = React.useState("22");
  const [sleeveWidth, setSleeveWidth] = React.useState("18");
  const [hemAllowance, setHemAllowance] = React.useState("2");
  const [fabricWidth, setFabricWidth] = React.useState("180");
  const [gsm, setGsm] = React.useState("160");
  const [shrinkage, setShrinkage] = React.useState("3");
  const [cuttingWastage, setCuttingWastage] = React.useState("5");
  const [endWastage, setEndWastage] = React.useState("3");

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
      hoodAreaCm2: garmentType === "hoodie" ? 1400 : 0,
    };
    return calculateConsumption({
      garmentType,
      dimensions,
      fabricWidth: parseFloat(fabricWidth) || 0,
      gsm: parseFloat(gsm) || 0,
      shrinkagePercent: parseFloat(shrinkage) || 0,
      cuttingWastagePercent: parseFloat(cuttingWastage) || 0,
      endWastagePercent: parseFloat(endWastage) || 0,
    });
  }, [
    garmentType,
    bodyLength,
    chestWidth,
    sleeveLength,
    sleeveWidth,
    hemAllowance,
    fabricWidth,
    gsm,
    shrinkage,
    cuttingWastage,
    endWastage,
  ]);

  const advisories = React.useMemo<Advisory[]>(() => {
    const out: Advisory[] = [];
    const suggestion = suggestYarnForGarment(garmentType);
    out.push({
      id: "yarn-suggest",
      severity: "info",
      title: "Suggested yarn range",
      message: `${suggestion.note} Ne ${suggestion.neRange[0]}-${suggestion.neRange[1]} (Tex ${suggestion.texRange[0]}-${suggestion.texRange[1]})`,
    });
    out.push(...checkGsmRealism(parseFloat(gsm) || 0));
    return out;
  }, [garmentType, gsm]);

  // Validation
  const gsmValidCalc = validatePositiveNumber(gsm, cm.gsm);
  const fabricWidthValid = validatePositiveNumber(fabricWidth, cm.fabricWidth);
  const bodyLengthValid = validatePositiveNumber(bodyLength, c.bodyLength);
  const chestWidthValid = validatePositiveNumber(chestWidth, c.chestWidth);
  const calcValid = gsmValidCalc.isValid && fabricWidthValid.isValid && bodyLengthValid.isValid && chestWidthValid.isValid && isValidResult(result.fabricLengthM);

  const reset = () => {
    setGarmentType("tshirt");
    setBodyLength("70");
    setChestWidth("50");
    setSleeveLength("22");
    setSleeveWidth("18");
    setHemAllowance("2");
    setFabricWidth("180");
    setGsm("160");
    setShrinkage("3");
    setCuttingWastage("5");
    setEndWastage("3");
  };

  const saveKey = `${garmentType}-${bodyLength}-${chestWidth}-${sleeveLength}-${sleeveWidth}-${hemAllowance}-${fabricWidth}-${gsm}-${shrinkage}-${cuttingWastage}-${endWastage}`;

  const handleExportPdf = (filename: string) => {
    exportResultPdf({
      filename,
      reportName: filename,
      title: c.title,
      subtitle: c.subtitle,
      inputs: [
        { label: cm.garmentType, value: GARMENT_PRESETS[garmentType].label },
        { label: c.bodyLength, value: `${bodyLength} cm` },
        { label: c.chestWidth, value: `${chestWidth} cm` },
        { label: c.sleeveLength, value: `${sleeveLength} cm` },
        { label: c.sleeveWidth, value: `${sleeveWidth} cm` },
        { label: c.hemAllowance, value: `${hemAllowance} cm` },
        { label: cm.fabricWidth, value: `${fabricWidth} cm` },
        { label: cm.gsm, value: `${gsm} g/m²` },
        { label: c.shrinkage, value: `${shrinkage}%` },
        { label: c.cuttingWastage, value: `${cuttingWastage}%` },
        { label: c.endWastage, value: `${endWastage}%` },
      ],
      results: [
        { label: c.resultLength, value: formatNumber(result.fabricLengthM), unit: "m" },
        { label: c.resultWeight, value: formatNumber(result.fabricWeightKg), unit: "kg" },
        { label: c.patternArea, value: formatNumber(result.patternAreaCm2), unit: "cm²" },
        { label: c.fabricArea, value: formatNumber(result.fabricAreaCm2), unit: "cm²" },
        { label: c.totalArea, value: formatNumber(result.totalAreaM2), unit: "m²" },
        { label: c.shrinkageExtra, value: formatNumber(result.shrinkageExtraCm2), unit: "cm²" },
        { label: c.cuttingExtra, value: formatNumber(result.cuttingExtraCm2), unit: "cm²" },
        { label: c.endExtra, value: formatNumber(result.endExtraCm2), unit: "cm²" },
      ],
      formula: c.formulaText,
      advisories: advisories.map((a) => ({ title: a.title, message: a.message })),
    });
  };

  const handleSave = () => {
    onSave({
      calculator: "consumption",
      title: c.title,
      summary: `${GARMENT_PRESETS[garmentType].label}: ${formatNumber(result.fabricLengthM)} m / ${formatNumber(result.fabricWeightKg)} kg per piece`,
      detail: {
        [c.resultLength]: `${formatNumber(result.fabricLengthM)} m`,
        [c.resultWeight]: `${formatNumber(result.fabricWeightKg)} kg`,
        [c.totalArea]: `${formatNumber(result.totalAreaM2)} m²`,
        [c.shrinkageExtra]: `${formatNumber(result.shrinkageExtraCm2)} cm²`,
        [c.cuttingExtra]: `${formatNumber(result.cuttingExtraCm2)} cm²`,
        [c.endExtra]: `${formatNumber(result.endExtraCm2)} cm²`,
      },
      inputs: {
        [cm.garmentType]: GARMENT_PRESETS[garmentType].label,
        [c.bodyLength]: `${bodyLength} cm`,
        [c.chestWidth]: `${chestWidth} cm`,
        [c.sleeveLength]: `${sleeveLength} cm`,
        [c.sleeveWidth]: `${sleeveWidth} cm`,
        [c.hemAllowance]: `${hemAllowance} cm`,
        [cm.fabricWidth]: `${fabricWidth} cm`,
        [cm.gsm]: `${gsm} g/m²`,
        [c.shrinkage]: `${shrinkage}%`,
        [c.cuttingWastage]: `${cuttingWastage}%`,
        [c.endWastage]: `${endWastage}%`,
      },
      metrics: {
        gsm: parseFloat(gsm) || 0,
        fabricLength: result.fabricLengthM,
        fabricWeightKg: result.fabricWeightKg,
      },
    });
  };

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
      advisories={
        <AdvisoryList advisories={advisories} label={cm.advisories} />
      }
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
            defaultFilename="fabric-consumption"
            onConfirm={handleExportPdf}
          />
        </>
      }
      result={
        <SafeResultDisplay isValid={calcValid}>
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
              label={c.fabricArea}
              value={formatNumber(result.fabricAreaCm2)}
              unit="cm²"
            />
            <StatRow
              label={c.totalArea}
              value={formatNumber(result.totalAreaM2)}
              unit="m²"
            />
          </div>

          <GlassCard className="border-l-4 border-l-amber-500/60 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.breakdown}
            </p>
            <div className="space-y-1">
              <StatRow
                label={c.shrinkageExtra}
                value={formatNumber(result.shrinkageExtraCm2)}
                unit="cm²"
              />
              <StatRow
                label={c.cuttingExtra}
                value={formatNumber(result.cuttingExtraCm2)}
                unit="cm²"
              />
              <StatRow
                label={c.endExtra}
                value={formatNumber(result.endExtraCm2)}
                unit="cm²"
              />
            </div>
          </GlassCard>
        </ResultGroup>
        </SafeResultDisplay>
      }
    >
      <Field label={cm.garmentType}>
        <div className="grid grid-cols-2 gap-2 @[400px]:grid-cols-3 @[550px]:grid-cols-5">
          {GARMENT_TYPES.map((gt) => (
            <button
              key={gt}
              type="button"
              onClick={() => applyPreset(gt)}
              aria-pressed={garmentType === gt}
              className={
                "h-auto min-h-11 min-w-0 rounded-md border px-2 py-2 text-xs font-medium leading-tight transition-colors " +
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

      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2 @[700px]:grid-cols-3">
        <Field label={c.bodyLength}>
          <NumberWithSuffix
            value={bodyLength}
            onValueChange={setBodyLength}
            suffix="cm"
            ariaLabel={c.bodyLength}
          />
        </Field>
        <Field label={c.chestWidth}>
          <NumberWithSuffix
            value={chestWidth}
            onValueChange={setChestWidth}
            suffix="cm"
            ariaLabel={c.chestWidth}
          />
        </Field>
        <Field label={c.hemAllowance}>
          <NumberWithSuffix
            value={hemAllowance}
            onValueChange={setHemAllowance}
            suffix="cm"
            ariaLabel={c.hemAllowance}
          />
        </Field>
        <Field label={c.sleeveLength}>
          <NumberWithSuffix
            value={sleeveLength}
            onValueChange={setSleeveLength}
            suffix="cm"
            ariaLabel={c.sleeveLength}
          />
        </Field>
        <Field label={c.sleeveWidth}>
          <NumberWithSuffix
            value={sleeveWidth}
            onValueChange={setSleeveWidth}
            suffix="cm"
            ariaLabel={c.sleeveWidth}
          />
        </Field>
        <Field label={cm.fabricWidth}>
          <NumberWithSuffix
            value={fabricWidth}
            onValueChange={setFabricWidth}
            suffix="cm"
            ariaLabel={cm.fabricWidth}
          />
        </Field>
      </div>

      <div className="min-w-0 rounded-lg border border-dashed border-border bg-muted/20 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {cm.details}
        </p>
        <div className="grid min-w-0 gap-4 grid-cols-2 @[400px]:grid-cols-4">
          <Field label={cm.gsm}>
            <NumberWithSuffix
              value={gsm}
              onValueChange={setGsm}
              suffix="g/m²"
              ariaLabel={cm.gsm}
            />
          </Field>
          <Field label={c.shrinkage}>
            <NumberWithSuffix
              value={shrinkage}
              onValueChange={setShrinkage}
              suffix="%"
              ariaLabel={c.shrinkage}
            />
          </Field>
          <Field label={c.cuttingWastage}>
            <NumberWithSuffix
              value={cuttingWastage}
              onValueChange={setCuttingWastage}
              suffix="%"
              ariaLabel={c.cuttingWastage}
            />
          </Field>
          <Field label={c.endWastage}>
            <NumberWithSuffix
              value={endWastage}
              onValueChange={setEndWastage}
              suffix="%"
              ariaLabel={c.endWastage}
            />
          </Field>
        </div>
      </div>
    </CalculatorShell>
  );
}
