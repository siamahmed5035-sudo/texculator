"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Copy, Check } from "lucide-react";

/** Big primary result number with label and unit. */
export function PrimaryResult({
  label,
  value,
  unit,
  accent = true,
}: {
  label: string;
  value: string;
  unit?: string;
  accent?: boolean;
}) {
  const [copied, setCopied] = React.useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(unit ? `${value} ${unit}` : value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "group w-full rounded-xl border p-4 text-left transition-colors",
        accent
          ? "border-primary/30 bg-primary/5 hover:bg-primary/10"
          : "border-border bg-card hover:bg-muted/50"
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-bold tabular-nums text-foreground">
          {value}
        </span>
        {unit && (
          <span className="text-sm font-medium text-muted-foreground">{unit}</span>
        )}
        <span className="ml-auto text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
          {copied ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
        </span>
      </div>
    </button>
  );
}

/** A smaller secondary stat row. */
export function StatRow({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border/50 py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-medium tabular-nums text-foreground">
        {value}
        {unit && <span className="ml-1 text-xs text-muted-foreground">{unit}</span>}
      </span>
    </div>
  );
}

export function ResultGroup({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3">{children}</div>;
}
