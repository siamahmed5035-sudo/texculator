"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RotateCcw, Save, Check } from "lucide-react";
import { FormulaDisplay } from "./formula-display";
import { useToast } from "@/hooks/use-toast";

interface CalculatorShellProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  formulaText: string;
  explanation: string;
  labelShow: string;
  labelHide: string;
  labelFormula: string;
  labelExplain: string;
  labelReset: string;
  labelSave: string;
  labelSaved: string;
  onReset: () => void;
  onSave?: () => void;
  result?: React.ReactNode;
  children: React.ReactNode;
  /** key changes to track when to re-evaluate "saved" state */
  saveKey?: string;
}

export function CalculatorShell({
  title,
  subtitle,
  icon,
  formulaText,
  explanation,
  labelShow,
  labelHide,
  labelFormula,
  labelExplain,
  labelReset,
  labelSave,
  labelSaved,
  onReset,
  onSave,
  result,
  children,
  saveKey,
}: CalculatorShellProps) {
  const [justSaved, setJustSaved] = React.useState(false);
  const { toast } = useToast();

  // Reset "saved" indicator whenever inputs change
  React.useEffect(() => {
    setJustSaved(false);
  }, [saveKey]);

  const handleSave = () => {
    if (!onSave) return;
    onSave();
    setJustSaved(true);
    toast({ title: labelSaved, description: title });
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Inputs */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Inputs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">{children}</CardContent>
        </Card>

        {/* Result */}
        <Card className="lg:col-span-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              <span>Result</span>
            </CardTitle>
          </CardHeader>
          <CardContent>{result}</CardContent>
        </Card>
      </div>

      {/* Formula toggle */}
      <FormulaDisplay
        formulaText={formulaText}
        explanation={explanation}
        labelShow={labelShow}
        labelHide={labelHide}
        labelFormula={labelFormula}
        labelExplain={labelExplain}
      />

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 no-print">
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw className="size-4" />
          {labelReset}
        </Button>
        {onSave && (
          <Button
            size="sm"
            onClick={handleSave}
            variant={justSaved ? "secondary" : "default"}
          >
            {justSaved ? <Check className="size-4" /> : <Save className="size-4" />}
            {justSaved ? labelSaved : labelSave}
          </Button>
        )}
      </div>
    </div>
  );
}

/** A labeled field row used inside calculator input panels. */
export function Field({
  label,
  children,
  hint,
  className,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** A combined numeric input + unit selector, the workhorse of every calculator. */
export function NumberWithUnit({
  value,
  onValueChange,
  unit,
  onUnitChange,
  units,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onValueChange: (v: string) => void;
  unit: string;
  onUnitChange: (u: string) => void;
  units: { value: string; label: string }[];
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <div className="flex gap-2">
      <input
        type="number"
        inputMode="decimal"
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      />
      <select
        aria-label={`${ariaLabel ?? "value"} unit`}
        value={unit}
        onChange={(e) => onUnitChange(e.target.value)}
        className="h-9 w-24 shrink-0 rounded-md border border-input bg-transparent px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {units.map((u) => (
          <option key={u.value} value={u.value}>
            {u.label}
          </option>
        ))}
      </select>
    </div>
  );
}
