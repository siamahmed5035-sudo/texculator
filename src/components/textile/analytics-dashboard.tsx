"use client";

/**
 * ============================================================================
 *  Analytics Dashboard — landing overview with KPIs, usage chart, recent activity
 * ============================================================================
 *  Replaces the legacy overview.tsx. Driven entirely by the Zustand store
 *  (history) and the pure `computeAnalytics` aggregator. All numerics are
 *  formatted via `formatNumber` from the formula engine for consistency.
 * ============================================================================
 */

import * as React from "react";
import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { formatDistanceToNow } from "date-fns";
import {
  CalendarDays,
  History as HistoryIcon,
  Trophy,
  Scale,
  Coins,
  Scissors,
  Activity,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  GlassCard,
  StatCard,
  StatRow,
} from "@/components/textile/primitives";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { computeAnalytics } from "@/lib/textile/analytics";
import { formatNumber } from "@/lib/textile/formulas";
import type { CalculatorId } from "@/lib/textile/formulas";
import type { Translation } from "@/lib/i18n/translations";

type View =
  | "gsm"
  | "consumption"
  | "yarn"
  | "fabric-weight"
  | "cost"
  | "history"
  | "comparison";

interface Props {
  t: Translation;
  onNavigate: (view: View) => void;
}

/* Calculator accent colour map (matches primitives palette + sky for cost) */
const CALC_ACCENT: Record<
  CalculatorId,
  { badge: string; dot: string; label: string }
> = {
  gsm: {
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
    label: "GSM",
  },
  consumption: {
    badge:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
    label: "Consumption",
  },
  yarn: {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
    label: "Yarn Count",
  },
  "fabric-weight": {
    badge:
      "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
    dot: "bg-violet-500",
    label: "Fabric Weight",
  },
  cost: {
    badge:
      "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
    dot: "bg-sky-500",
    label: "Cost",
  },
};

export function AnalyticsDashboard({ t, onNavigate }: Props) {
  const history = useAppStore((s) => s.history);
  const a = useMemo(() => computeAnalytics(history), [history]);

  const chartConfig = {
    count: { label: t.analytics.usageChart, color: "var(--chart-1)" },
  };

  const recent = a.recent.slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* ------------------------------------------------------------------ */}
      {/* Hero                                                                */}
      {/* ------------------------------------------------------------------ */}
      <GlassCard className="hero-glow relative overflow-hidden p-6 sm:p-8">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="size-3.5 text-primary" />
            Industrial Grade · ISO 3801 · ASTM D1059
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.analytics.title}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            {t.analytics.subtitle}
          </p>
        </div>
      </GlassCard>

      {/* ------------------------------------------------------------------ */}
      {/* KPI row                                                             */}
      {/* ------------------------------------------------------------------ */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t.analytics.totalToday}
          value={String(a.totalToday)}
          icon={<CalendarDays className="size-4" />}
          accent="amber"
          delay={0}
        />
        <StatCard
          label={t.analytics.totalAllTime}
          value={String(a.totalAllTime)}
          icon={<HistoryIcon className="size-4" />}
          accent="primary"
          delay={0.05}
        />
        <StatCard
          label={t.analytics.mostUsed}
          value={a.mostUsed?.label ?? "—"}
          icon={<Trophy className="size-4" />}
          accent="emerald"
          delay={0.1}
        />
        <StatCard
          label={t.analytics.avgGsm}
          value={a.avgGsm != null ? formatNumber(a.avgGsm, 0) : "—"}
          unit="g/m²"
          icon={<Scale className="size-4" />}
          accent="violet"
          delay={0.15}
        />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Cost insights + usage chart                                         */}
      {/* ------------------------------------------------------------------ */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Cost insights */}
        <GlassCard className="p-5 lg:col-span-1">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-amber-500/10 text-amber-500">
              <Coins className="size-4" />
            </span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t.analytics.totalOrderCost}
            </h2>
          </div>
          {a.costEntries === 0 ? (
            <p className="py-6 text-center font-mono text-sm text-muted-foreground">
              —
            </p>
          ) : (
            <div>
              <StatRow
                label={t.analytics.totalOrderCost}
                value={`$${formatNumber(a.totalOrderCost, 2)}`}
              />
              <StatRow
                label={t.analytics.avgFob}
                value={`$${formatNumber(a.avgCostPerPiece, 2)}`}
              />
              <StatRow
                label={t.analytics.costOrders}
                value={String(a.costEntries)}
              />
            </div>
          )}
        </GlassCard>

        {/* Usage chart */}
        <GlassCard className="p-5 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Activity className="size-4" />
            </span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t.analytics.usageChart}
            </h2>
          </div>
          {a.usageBreakdown.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              {t.analytics.noActivity}
            </p>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[220px] w-full"
            >
              <BarChart
                data={a.usageBreakdown}
                layout="vertical"
                margin={{ left: 8, right: 16, top: 4, bottom: 4 }}
              >
                <CartesianGrid
                  horizontal={false}
                  strokeDasharray="3 3"
                  className="stroke-border/50"
                />
                <XAxis
                  type="number"
                  dataKey="count"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  className="text-xs"
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={96}
                  tickLine={false}
                  axisLine={false}
                  className="text-xs"
                />
                <ChartTooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                  content={<ChartTooltipContent nameKey="count" />}
                />
                <Bar
                  dataKey="count"
                  name={t.analytics.usageChart}
                  fill="var(--chart-1)"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ChartContainer>
          )}
        </GlassCard>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Recent activity timeline                                            */}
      {/* ------------------------------------------------------------------ */}
      <GlassCard className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Activity className="size-4" />
          </span>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {t.analytics.recentActivity}
          </h2>
        </div>
        {recent.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {t.analytics.noActivity}
          </p>
        ) : (
          <ol className="relative space-y-3">
            {recent.map((e, idx) => {
              const accent = CALC_ACCENT[e.calculator];
              return (
                <li
                  key={e.id}
                  className="relative flex items-start gap-3 rounded-lg border border-border/50 bg-card/40 p-3 transition-colors hover:bg-muted/40"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <span
                    className={`mt-1 size-2.5 shrink-0 rounded-full ${accent.dot}`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`font-medium ${accent.badge}`}
                      >
                        {accent.label}
                      </Badge>
                      <span className="truncate text-sm font-semibold text-foreground">
                        {e.title}
                      </span>
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(e.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-sm text-foreground/80">
                      {e.summary}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </GlassCard>

      {/* ------------------------------------------------------------------ */}
      {/* Quick actions                                                       */}
      {/* ------------------------------------------------------------------ */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {t.analytics.quickActions}
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button
            variant="outline"
            className="h-auto justify-start gap-3 py-4"
            onClick={() => onNavigate("gsm")}
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-amber-500/10 text-amber-500">
              <Scale className="size-4" />
            </span>
            <span className="flex flex-col items-start">
              <span className="text-sm font-medium">{t.analytics.newGsm}</span>
              <span className="text-xs text-muted-foreground">
                ISO 3801 · g/m²
              </span>
            </span>
            <ArrowRight className="ml-auto size-4 text-muted-foreground" />
          </Button>
          <Button
            variant="outline"
            className="h-auto justify-start gap-3 py-4"
            onClick={() => onNavigate("cost")}
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-sky-500/10 text-sky-500">
              <Coins className="size-4" />
            </span>
            <span className="flex flex-col items-start">
              <span className="text-sm font-medium">{t.analytics.newCost}</span>
              <span className="text-xs text-muted-foreground">FOB costing</span>
            </span>
            <ArrowRight className="ml-auto size-4 text-muted-foreground" />
          </Button>
          <Button
            variant="outline"
            className="h-auto justify-start gap-3 py-4"
            onClick={() => onNavigate("consumption")}
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500">
              <Scissors className="size-4" />
            </span>
            <span className="flex flex-col items-start">
              <span className="text-sm font-medium">
                {t.analytics.newConsumption}
              </span>
              <span className="text-xs text-muted-foreground">
                Per-garment fabric
              </span>
            </span>
            <ArrowRight className="ml-auto size-4 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </div>
  );
}
