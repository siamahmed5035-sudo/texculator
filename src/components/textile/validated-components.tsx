"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import type { ValidationResult } from "@/lib/textile/validators";

export function ValidatedInput({
  value,
  onValueChange,
  suffix,
  unit,
  onUnitChange,
  units,
  placeholder,
  ariaLabel,
  validation,
  className,
}: {
  value: string;
  onValueChange: (v: string) => void;
  suffix?: string;
  unit?: string;
  onUnitChange?: (u: string) => void;
  units?: { value: string; label: string }[];
  placeholder?: string;
  ariaLabel?: string;
  validation: ValidationResult;
  className?: string;
}) {
  const showError = !validation.isValid && value !== "";
  const showRequired = !validation.isValid && value === "";

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex gap-2">
        <input
          type="number"
          inputMode="decimal"
          aria-label={ariaLabel}
          aria-invalid={!validation.isValid}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "h-11 min-w-0 flex-1 rounded-md border bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 sm:text-sm",
            showError || showRequired
              ? "border-rose-500 focus-visible:ring-rose-500/30"
              : "border-input focus-visible:ring-ring"
          )}
        />
        {suffix && (
          <span className="flex h-11 w-auto min-w-[2.75rem] shrink-0 items-center justify-center rounded-md border border-input bg-muted px-2 text-xs font-medium text-muted-foreground sm:text-sm">
            {suffix}
          </span>
        )}
        {unit && onUnitChange && units && (
          <select
            aria-label={`${ariaLabel ?? "value"} unit`}
            value={unit}
            onChange={(e) => onUnitChange(e.target.value)}
            className="h-11 w-auto min-w-[2.5rem] shrink-0 rounded-md border border-input bg-transparent px-2 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {units.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        )}
      </div>
      {(showError || showRequired) && validation.error && (
        <p className="flex items-center gap-1 text-xs text-rose-500">
          <AlertCircle className="size-3 shrink-0" />
          {validation.error}
        </p>
      )}
    </div>
  );
}

export function SafeResultDisplay({
  isValid,
  children,
  fallback,
}: {
  isValid: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  if (!isValid) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300">
        <AlertCircle className="size-4 shrink-0" />
        <span>{fallback ?? "⚠️ Please fix the errors above to calculate."}</span>
      </div>
    );
  }
  return <>{children}</>;
}
