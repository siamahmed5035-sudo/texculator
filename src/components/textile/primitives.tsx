"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
} from "lucide-react";
import type { Advisory, AdvisorySeverity } from "@/lib/textile/intelligence";

/* ------------------------------------------------------------------ */
/* Glass card                                                          */
/* ------------------------------------------------------------------ */
export function GlassCard({
  className,
  children,
  hover = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        "glass rounded-xl shadow-sm",
        hover && "transition-all duration-200 hover:shadow-md hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat card — animated counter                                        */
/* ------------------------------------------------------------------ */
export function StatCard({
  label,
  value,
  unit,
  icon,
  accent = "primary",
  delay = 0,
}: {
  label: string;
  value: string;
  unit?: string;
  icon?: React.ReactNode;
  accent?: "primary" | "emerald" | "violet" | "rose" | "amber";
  delay?: number;
}) {
  const accentMap: Record<string, string> = {
    primary: "text-primary bg-primary/10",
    emerald: "text-emerald-500 bg-emerald-500/10",
    violet: "text-violet-500 bg-violet-500/10",
    rose: "text-rose-500 bg-rose-500/10",
    amber: "text-amber-500 bg-amber-500/10",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <GlassCard hover className="flex h-full flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          {icon && (
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", accentMap[accent])}>
              {icon}
            </span>
          )}
        </div>
        <div className="mt-2 flex min-w-0 items-baseline gap-1">
          <span className="min-w-0 truncate font-mono text-xl font-bold tabular-nums text-foreground sm:text-2xl">
            {value}
          </span>
          {unit && (
            <span className="shrink-0 whitespace-nowrap text-xs font-medium text-muted-foreground">{unit}</span>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Primary result (click-to-copy)                                      */
/* ------------------------------------------------------------------ */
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
        "group @container flex min-h-[80px] w-full flex-col rounded-xl border p-3 text-left transition-all hover:shadow-sm @[140px]:min-h-[88px] @[140px]:p-4",
        accent
          ? "border-primary/30 bg-primary/5 hover:bg-primary/10"
          : "border-border bg-card hover:bg-muted/50"
      )}
    >
      <p className="min-w-0 break-words text-[10px] font-medium uppercase leading-tight tracking-wide text-muted-foreground @[140px]:text-xs">
        {label}
      </p>
      <div className="mt-1 flex min-w-0 items-baseline gap-1 @[140px]:gap-1.5">
        <span className="block min-w-0 truncate font-mono text-base font-bold tabular-nums text-foreground @[140px]:text-lg @[180px]:text-xl @[220px]:text-2xl @[280px]:text-3xl">
          {value}
        </span>
        {unit && <span className="shrink-0 whitespace-nowrap text-xs font-medium text-muted-foreground @[140px]:text-sm">{unit}</span>}
        <span className="ml-auto hidden shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 @[180px]:inline-flex">
          {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
        </span>
      </div>
    </button>
  );
}

export function StatRow({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex items-center justify-between gap-2 overflow-hidden border-b border-border/50 py-2 last:border-0">
      <span className="block shrink-0 text-sm text-muted-foreground">{label}</span>
      <span className="flex min-w-0 items-baseline justify-end gap-1">
        <span className="block truncate text-right font-mono text-sm font-medium tabular-nums text-foreground">
          {value}
        </span>
        {unit && <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">{unit}</span>}
      </span>
    </div>
  );
}

export function ResultGroup({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3">{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Advisory banner (smart intelligence)                                */
/* ------------------------------------------------------------------ */
const SEVERITY_STYLE: Record<AdvisorySeverity, { cls: string; icon: React.ReactNode }> = {
  info: { cls: "border-sky-500/30 bg-sky-500/5 text-sky-700 dark:text-sky-300", icon: <Info className="size-4 text-sky-500" /> },
  success: { cls: "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300", icon: <CheckCircle2 className="size-4 text-emerald-500" /> },
  warning: { cls: "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300", icon: <AlertTriangle className="size-4 text-amber-500" /> },
  danger: { cls: "border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-300", icon: <XCircle className="size-4 text-rose-500" /> },
};

export function AdvisoryList({
  advisories,
  label,
}: {
  advisories: Advisory[];
  label: string;
}) {
  if (advisories.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <AnimatePresence initial={false}>
        {advisories.map((a) => {
          const s = SEVERITY_STYLE[a.severity];
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className={cn("overflow-hidden rounded-lg border px-3 py-2", s.cls)}
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0">{s.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{a.title}</p>
                  <p className="text-xs leading-relaxed opacity-90">{a.message}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Labeled field                                                       */
/* ------------------------------------------------------------------ */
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
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <label className="block text-sm font-medium text-foreground">{label}</label>
      <div className="min-w-0">{children}</div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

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
    <div className="flex min-w-0 gap-2 overflow-hidden @container">
      <input
        type="number"
        inputMode="decimal"
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 min-w-0 flex-1 rounded-md border border-input bg-transparent px-2 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @[120px]:px-3 @[120px]:text-base"
      />
      <select
        aria-label={`${ariaLabel ?? "value"} unit`}
        value={unit}
        onChange={(e) => onUnitChange(e.target.value)}
        className="h-11 w-16 shrink-0 rounded-md border border-input bg-transparent px-1 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @[120px]:w-20 @[120px]:px-2 @[120px]:text-sm"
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

/* number input with suffix (for cm, %, g/m² etc.) — large touch target */
export function NumberWithSuffix({
  value,
  onValueChange,
  suffix,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onValueChange: (v: string) => void;
  suffix: string;
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <div className="flex min-w-0 gap-2 overflow-hidden @container">
      <input
        type="number"
        inputMode="decimal"
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 min-w-0 flex-1 rounded-md border border-input bg-transparent px-2 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @[120px]:px-3 @[120px]:text-base"
      />
      <span className="flex h-11 w-auto min-w-[2.25rem] shrink-0 items-center justify-center rounded-md border border-input bg-muted px-1 text-center text-xs font-medium text-muted-foreground @[120px]:min-w-[3rem] @[120px]:px-2 @[120px]:text-sm">
        {suffix}
      </span>
    </div>
  );
}
