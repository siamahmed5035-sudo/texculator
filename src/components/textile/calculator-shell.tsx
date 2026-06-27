"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RotateCcw, Save, Check, FunctionSquare, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { FormulaDisplay } from "./formula-display";
import { useToast } from "@/hooks/use-toast";
import { GlassCard } from "./primitives";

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
  advisories?: React.ReactNode;
  result?: React.ReactNode;
  children: React.ReactNode;
  saveKey?: string;
  extraActions?: React.ReactNode;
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
  advisories,
  result,
  children,
  saveKey,
  extraActions,
}: CalculatorShellProps) {
  const [justSaved, setJustSaved] = React.useState(false);
  const { toast } = useToast();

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
    <div className="w-full space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
            {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
      </motion.div>

      <div className="grid min-w-0 gap-4 grid-cols-1 @[750px]:grid-cols-5">
        <GlassCard className="min-w-0 p-5 @[750px]:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Inputs
            </h2>
          </div>
          <div className="space-y-4">{children}</div>
        </GlassCard>

        <GlassCard className="min-w-0 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-5 @[750px]:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Result
          </h2>
          {result}
        </GlassCard>
      </div>

      {advisories}

      <FormulaDisplay
        formulaText={formulaText}
        explanation={explanation}
        labelShow={labelShow}
        labelHide={labelHide}
        labelFormula={labelFormula}
        labelExplain={labelExplain}
      />

      <div className="flex flex-wrap items-center gap-2 no-print">
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw className="size-4" />
          {labelReset}
        </Button>
        {onSave && (
          <Button size="sm" onClick={handleSave} variant={justSaved ? "secondary" : "default"}>
            {justSaved ? <Check className="size-4" /> : <Save className="size-4" />}
            {justSaved ? labelSaved : labelSave}
          </Button>
        )}
        {extraActions}
      </div>
    </div>
  );
}
