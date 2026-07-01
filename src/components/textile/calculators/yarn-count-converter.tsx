"use client";

import * as React from "react";
import { GitCompareArrows, Info, FileDown } from "lucide-react";
import {
  convertYarnCount,
  formatNumber,
  spinnerNote,
  YARN_SYSTEMS,
  YARN_FEEL,
  type YarnCountSystem,
  type YarnFeelCategory,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { checkYarnRealism, type Advisory } from "@/lib/textile/intelligence";
import { exportResultPdf } from "@/lib/textile/export-pdf";
import { Button } from "@/components/ui/button";
import { CalculatorShell } from "../calculator-shell";
import { ExportDialog } from "../export-dialog";
import {
  GlassCard,
  PrimaryResult,
  ResultGroup,
  AdvisoryList,
  Field,
} from "../primitives";
import type { Translation } from "@/lib/i18n/translations";
import { validatePositiveNumber, isValidResult } from "@/lib/textile/validators";
import { SafeResultDisplay } from "../validated-components";

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

const FEEL_BORDER: Record<YarnFeelCategory, string> = {
  "ultra-fine": "border-l-sky-500",
  fine: "border-l-emerald-500",
  medium: "border-l-amber-500",
  "medium-coarse": "border-l-orange-500",
  coarse: "border-l-rose-500",
  "very-coarse": "border-l-violet-500",
};

const FEEL_ACCENT: Record<YarnFeelCategory, string> = {
  "ultra-fine": "text-sky-600 dark:text-sky-400",
  fine: "text-emerald-600 dark:text-emerald-400",
  medium: "text-amber-600 dark:text-amber-400",
  "medium-coarse": "text-orange-600 dark:text-orange-400",
  coarse: "text-rose-600 dark:text-rose-400",
  "very-coarse": "text-violet-600 dark:text-violet-400",
};

export function YarnCountConverter({ t, onSave }: Props) {
  const c = t.yarn;
  const cm = t.common;
  const [exportOpen, setExportOpen] = React.useState(false);

  const [value, setValue] = React.useState("30");
  const [fromSystem, setFromSystem] =
    React.useState<YarnCountSystem>("Ne");

  const result = React.useMemo(() => {
    return convertYarnCount(parseFloat(value) || 0, fromSystem);
  }, [value, fromSystem]);

  const advisories = React.useMemo<Advisory[]>(() => {
    return checkYarnRealism(parseFloat(value) || 0, fromSystem);
  }, [value, fromSystem]);

  const feelInfo = YARN_FEEL[result.feel];
  const note = spinnerNote(result.Tex);

  const otherSystems = YARN_SYSTEMS.filter((s) => s.value !== fromSystem);

  // Validation
  const valueValid = validatePositiveNumber(value, c.inputValue);
  const calcValid = valueValid.isValid && isValidResult(result.Tex);

  const reset = () => {
    setValue("30");
    setFromSystem("Ne");
  };

  const saveKey = `${value}-${fromSystem}`;

  const handleExportPdf = (filename: string) => {
    exportResultPdf({
      filename,
      reportName: filename,
      title: c.title,
      subtitle: c.subtitle,
      inputs: [
        { label: c.inputValue, value: `${value} ${fromSystem}` },
        { label: c.inputSystem, value: fromSystem },
      ],
      results: [
        { label: "Ne", value: formatNumber(result.Ne) },
        { label: "Nm", value: formatNumber(result.Nm) },
        { label: "Tex", value: formatNumber(result.Tex) },
        { label: "Denier", value: formatNumber(result.Denier) },
        { label: c.feelCategory, value: feelInfo.label },
      ],
      formula: c.formulaText,
      advisories: advisories.map((a) => ({ title: a.title, message: a.message })),
    });
  };

  const handleSave = () => {
    onSave({
      calculator: "yarn",
      title: c.title,
      summary: `${value} ${fromSystem} → Ne ${formatNumber(result.Ne)} / Nm ${formatNumber(result.Nm)} / Tex ${formatNumber(result.Tex)} / Den ${formatNumber(result.Denier)}`,
      detail: {
        Ne: formatNumber(result.Ne),
        Nm: formatNumber(result.Nm),
        Tex: formatNumber(result.Tex),
        Denier: formatNumber(result.Denier),
        [c.feelCategory]: feelInfo.label,
      },
      inputs: {
        [c.inputValue]: `${value} ${fromSystem}`,
        [c.inputSystem]: fromSystem,
      },
      metrics: {
        Ne: result.Ne,
        Nm: result.Nm,
        Tex: result.Tex,
        Denier: result.Denier,
      },
    });
  };

  return (
    <CalculatorShell
      title={c.title}
      subtitle={c.subtitle}
      icon={<GitCompareArrows className="size-5" />}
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
            defaultFilename="yarn-conversion"
            onConfirm={handleExportPdf}
          />
        </>
      }
      result={
        <ResultGroup>
          {otherSystems.map((s, idx) => (
            <PrimaryResult
              key={s.value}
              label={`${s.value} · ${s.fullName}`}
              value={formatNumber(result[s.value])}
              accent={idx === 0}
            />
          ))}

          <div className="min-w-0 rounded-lg border border-dashed border-border bg-muted/30 p-3">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {cm.value} ({fromSystem})
            </p>
            <div className="flex min-w-0 items-baseline gap-1.5">
              <span className="min-w-0 break-words font-mono text-lg font-bold tabular-nums text-foreground">
                {formatNumber(parseFloat(value) || 0)}
              </span>
              <span className="shrink-0 whitespace-nowrap text-sm font-medium text-muted-foreground">
                {fromSystem}
              </span>
            </div>
          </div>

          <GlassCard
            className={`min-w-0 border border-border border-l-4 p-4 ${FEEL_BORDER[result.feel]}`}
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.feelCategory}
            </p>
            <p
              className={`text-base font-bold ${FEEL_ACCENT[result.feel]}`}
            >
              {feelInfo.label}
            </p>
            <p className="mt-1 text-sm text-foreground/90">
              {feelInfo.description}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-medium">{t.common.details}:</span>{" "}
              {feelInfo.uses}
            </p>
          </GlassCard>

          <div className="flex min-w-0 items-start gap-2 rounded-lg border border-border bg-muted/30 p-3">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {c.spinnerNote}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-foreground/80">
                {note}
              </p>
            </div>
          </div>
        </ResultGroup>
      }
    >
      <div className="grid min-w-0 gap-4 grid-cols-1 @[450px]:grid-cols-2">
        <Field label={c.inputValue}>
          <input
            type="number"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0"
            aria-label={c.inputValue}
            className="flex h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
          />
        </Field>
        <Field label={c.inputSystem}>
          <select
            aria-label={c.inputSystem}
            value={fromSystem}
            onChange={(e) => setFromSystem(e.target.value as YarnCountSystem)}
            className="flex h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {YARN_SYSTEMS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label} — {s.fullName}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </CalculatorShell>
  );
}
