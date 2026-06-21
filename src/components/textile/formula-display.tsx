"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Sigma, FunctionSquare } from "lucide-react";

interface FormulaDisplayProps {
  formulaText: string;
  explanation: string;
  labelShow: string;
  labelHide: string;
  labelFormula: string;
  labelExplain: string;
  defaultOpen?: boolean;
}

/**
 * Collapsible formula card with an engineering-grade monospace formula
 * and a plain-language explanation. Toggled via "Show/Hide Formula".
 */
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
        {open ? (
          <ChevronUp className="size-4" />
        ) : (
          <ChevronDown className="size-4" />
        )}
      </Button>

      {open && (
        <Card className="mt-2 border-dashed bg-muted/40">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <FunctionSquare className="size-4 text-primary" />
              {labelFormula}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="rounded-md border bg-background px-4 py-3">
              <code
                className={cn(
                  "block text-center font-mono text-sm sm:text-base",
                  "text-foreground break-words"
                )}
              >
                {formulaText}
              </code>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {labelExplain}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {explanation}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
