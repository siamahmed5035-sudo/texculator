"use client";

import * as React from "react";
import { GitCompareArrows } from "lucide-react";
import {
  convertYarnCount,
  formatNumber,
  YARN_SYSTEMS,
  type YarnCountSystem,
  type HistoryEntry,
} from "@/lib/textile/formulas";
import { CalculatorShell, Field } from "../calculator-shell";
import { PrimaryResult, StatRow, ResultGroup } from "../result-display";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
  t: Translation;
  onSave: (entry: Omit<HistoryEntry, "id" | "createdAt">) => void;
}

export function YarnCountConverter({ t, onSave }: Props) {
  const c = t.yarn;
  const cm = t.common;

  const [value, setValue] = React.useState("30");
  const [fromSystem, setFromSystem] = React.useState<YarnCountSystem>("Ne");

  const result = React.useMemo(() => {
    return convertYarnCount(parseFloat(value) || 0, fromSystem);
  }, [value, fromSystem]);

  const reset = () => {
    setValue("30");
    setFromSystem("Ne");
  };

  const saveKey = `${value}-${fromSystem}`;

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
      },
      inputs: {
        [c.inputValue]: `${value} ${fromSystem}`,
      },
    });
  };

  // The "primary" result is whichever system is NOT the input
  const otherSystems = YARN_SYSTEMS.filter((s) => s.value !== fromSystem);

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
      result={
        <ResultGroup>
          {otherSystems.map((s) => (
            <PrimaryResult
              key={s.value}
              label={`${s.value} · ${s.fullName}`}
              value={formatNumber(result[s.value])}
              accent={s.value === otherSystems[0].value}
            />
          ))}
          <div className="rounded-lg border border-dashed bg-muted/30 p-3">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t.common.value} ({fromSystem})
            </p>
            <p className="font-mono text-lg font-bold text-foreground">{formatNumber(parseFloat(value) || 0)}</p>
          </div>
        </ResultGroup>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={c.inputValue}>
          <input
            type="number"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0"
            aria-label="yarn count value"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </Field>
        <Field label={c.inputSystem}>
          <select
            aria-label="source yarn system"
            value={fromSystem}
            onChange={(e) => setFromSystem(e.target.value as YarnCountSystem)}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {YARN_SYSTEMS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label} — {s.fullName}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="rounded-lg border bg-muted/30 p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {c.convertedValues}
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
          {YARN_SYSTEMS.map((s) => (
            <div key={s.value} className="py-1">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="font-mono text-base font-semibold text-foreground">
                {formatNumber(result[s.value])}
              </p>
            </div>
          ))}
        </div>
      </div>
    </CalculatorShell>
  );
}
