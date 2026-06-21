"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Sigma, FunctionSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FormulaDisplayProps {
  formulaText: string;
  explanation: string;
  labelShow: string;
  labelHide: string;
  labelFormula: string;
  labelExplain: string;
  defaultOpen?: boolean;
}

export function FormulaDisplay({
  formulaText,
  explanation,
  labelShow,
  labelHide,
  labelFormula,
  labelExplain,
  defaultOpen = false,
}: FormulaDisplayProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className="no-print">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        className="text-muted-foreground hover:text-foreground"
      >
        <Sigma className="size-4" />
        {open ? labelHide : labelShow}
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </Button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-xl border border-dashed bg-muted/40 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <FunctionSquare className="size-4 text-primary" />
                {labelFormula}
              </div>
              <div className="mb-3 rounded-md border bg-background px-4 py-3">
                <code className="block break-words text-center font-mono text-sm text-foreground sm:text-base">
                  {formulaText}
                </code>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {labelExplain}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{explanation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
