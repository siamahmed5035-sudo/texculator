"use client";

/**
 * V3 Analytics Dashboard — Industrial Textile Intelligence.
 * KPIs + Efficiency/Profitability row + Predictive AI Suggestions +
 * usage chart + recent activity + quick actions. Driven by Zustand
 * history + computeAnalytics + predictiveSuggestions AI engine.
 */

import * as React from "react";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { formatDistanceToNow } from "date-fns";
import {
  CalendarDays, History as HistoryIcon, Trophy, Scale, Coins, Scissors,
  Activity, ArrowRight, Sparkles, ShieldCheck, Factory, GitCompareArrows,
  TrendingUp, AlertTriangle, Lightbulb, Info, CheckCircle2, XCircle,
} from "lucide-react";
import { GlassCard, StatCard, StatRow } from "@/components/textile/primitives";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { computeAnalytics } from "@/lib/textile/analytics";
import { formatNumber, type CalculatorId, type HistoryEntry } from "@/lib/textile/formulas";
import { predictiveSuggestions, type Suggestion } from "@/lib/textile/ai-engine";
import type { Translation } from "@/lib/i18n/translations";

interface Props {
  t: Translation;
  onNavigate: (view: string) => void;
}

/* Calculator accent palette */
const CALC_ACCENT: Record<CalculatorId, { badge: string; dot: string; label: string }> = {
  gsm: { badge: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400", dot: "bg-amber-500", label: "GSM" },
  consumption: { badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", dot: "bg-emerald-500", label: "Consumption" },
  yarn: { badge: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400", dot: "bg-rose-500", label: "Yarn Count" },
  "fabric-weight": { badge: "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400", dot: "bg-violet-500", label: "Fabric Weight" },
  cost: { badge: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400", dot: "bg-sky-500", label: "Cost" },
  production: { badge: "border-primary/30 bg-primary/10 text-primary", dot: "bg-primary", label: "Production" },
};

/* Suggestion severity → colour + icon (mirrors AdvisoryList palette) */
const SEVERITY: Record<Suggestion["severity"], { wrap: string; icon: React.ReactNode }> = {
  info: { wrap: "border-sky-500/30 bg-sky-500/5 text-sky-700 dark:text-sky-300", icon: <Info className="size-4 text-sky-500" /> },
  success: { wrap: "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300", icon: <CheckCircle2 className="size-4 text-emerald-500" /> },
  warning: { wrap: "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300", icon: <AlertTriangle className="size-4 text-amber-500" /> },
  danger: { wrap: "border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-300", icon: <XCircle className="size-4 text-rose-500" /> },
};

const CATEGORY_ICON: Record<Suggestion["category"], React.ReactNode> = {
  cost: <Coins className="size-4" />,
  fabric: <Scale className="size-4" />,
  production: <Factory className="size-4" />,
  quality: <ShieldCheck className="size-4" />,
  yarn: <GitCompareArrows className="size-4" />,
};

/* Defensive parsers — cost entry inputs use localized keys, so we scan values. */
function parseNumber(v: string | undefined): number | null {
  if (!v) return null;
  const m = v.match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}
function parseFabricCostPerKg(entry: HistoryEntry): number | null {
  for (const value of Object.values(entry.inputs)) {
    if (typeof value === "string" && value.includes("/kg")) {
      const m = value.match(/-?\d+(\.\d+)?/);
      if (m) return parseFloat(m[0]);
    }
  }
  return null;
}

/* Efficiency score — realistic algorithm (start 70, adjust on margin/waste/usage). */
function computeEfficiencyScore(args: {
  avgMarginPct: number | null;
  wastagePercent: number | null;
  totalToday: number;
}): { score: number; tip: string } {
  let score = 70;
  let weakest: "margin" | "wastage" | null = null;
  const { avgMarginPct, wastagePercent, totalToday } = args;

  if (avgMarginPct != null) {
    if (avgMarginPct >= 15 && avgMarginPct <= 30) score += 15;
    else if (avgMarginPct < 5) { score -= 20; weakest = "margin"; }
    else if (avgMarginPct > 40) score -= 5;
  }
  if (wastagePercent != null) {
    if (wastagePercent <= 5) score += 10;
    else if (wastagePercent > 15) { score -= 25; if (weakest !== "margin") weakest = "wastage"; }
    else if (wastagePercent > 10) { score -= 15; if (weakest !== "margin") weakest = "wastage"; }
  }
  if (totalToday > 0) score += 5;
  score = Math.max(0, Math.min(100, Math.round(score)));

  let tip: string;
  if (score >= 80) tip = "Excellent — margins healthy and waste under control.";
  else if (weakest === "margin") tip = "Lift margin into the 15–30% sustainable band.";
  else if (weakest === "wastage") tip = "Reduce cutting & end wastage below 8% to recover fabric.";
  else if (score >= 60) tip = "Good — tighten wastage to push above 80.";
  else tip = "Needs attention — review cost stack and fabric efficiency.";
  return { score, tip };
}

const RING_C = 2 * Math.PI * 52;

export function AnalyticsDashboard({ t, onNavigate }: Props) {
  const history = useAppStore((s) => s.history);
  const a = useMemo(() => computeAnalytics(history), [history]);
  const currency = "৳";

  /* Derive V3 context metrics from history (for AI engine + score cards) */
  const derived = useMemo(() => {
    const costEntries = history.filter((e) => e.calculator === "cost");
    const margins = costEntries
      .map((e) => e.metrics?.marginPct)
      .filter((v): v is number => typeof v === "number" && isFinite(v));
    const avgMarginPct = margins.length > 0 ? margins.reduce((x, y) => x + y, 0) / margins.length : null;

    let totalProfit = 0;
    let totalRevenue = 0;
    for (const e of costEntries) {
      const p = e.metrics?.totalProfit;
      const c = e.metrics?.totalCost;
      if (typeof p === "number") totalProfit += p;
      if (typeof c === "number") totalRevenue += c;
    }
    totalRevenue += totalProfit;

    // wastage: parse from cost entry inputs (localized key "Wastage")
    const wastages: number[] = [];
    for (const e of costEntries) {
      const m = e.metrics?.wastagePercent;
      const parsed = typeof m === "number" ? m : parseNumber(e.inputs?.wastage ?? e.inputs?.["Wastage"]);
      if (parsed != null) wastages.push(parsed);
    }
    const avgWastagePct = wastages.length > 0 ? wastages.reduce((x, y) => x + y, 0) / wastages.length : null;
    const wastagePercent = wastages[0] ?? null;

    // order quantity — most recent cost entry
    let orderQuantity: number | null = null;
    if (costEntries[0]) {
      const e = costEntries[0];
      orderQuantity =
        (typeof e.metrics?.orderQuantity === "number"
          ? e.metrics.orderQuantity
          : parseNumber(e.inputs?.quantity ?? e.inputs?.["Quantity"])) ?? null;
    }

    // fabric cost per kg — only from perKg cost entries
    let fabricCostPerKg: number | null = null;
    if (costEntries[0]) {
      const v = costEntries[0].metrics?.fabricCostPerKg;
      fabricCostPerKg = typeof v === "number" ? v : parseFabricCostPerKg(costEntries[0]);
    }

    // total wasted kg — estimate from cost entries (cons × waste% × qty)
    let totalWastedKg = 0;
    for (const e of costEntries) {
      const w = parseNumber(e.inputs?.wastage ?? e.inputs?.["Wastage"]);
      const qty = parseNumber(e.inputs?.quantity ?? e.inputs?.["Quantity"]);
      const cons =
        typeof e.metrics?.fabricWeightKg === "number"
          ? e.metrics.fabricWeightKg
          : parseNumber(e.inputs?.consumptionKg ?? e.inputs?.["Consumption (kg)"]);
      if (w != null && qty != null && cons != null) totalWastedKg += (cons * (w / 100)) * qty;
    }

    const wastageCost =
      avgWastagePct != null && a.totalOrderCost > 0 ? (avgWastagePct / 100) * a.totalOrderCost : null;

    return { avgMarginPct, totalProfit, totalRevenue, wastagePercent, avgWastagePct, orderQuantity, fabricCostPerKg, totalWastedKg, wastageCost };
  }, [history, a.totalOrderCost]);

  /* Predictive AI suggestions */
  const suggestions = useMemo<Suggestion[]>(
    () =>
      predictiveSuggestions({
        recentGsmValues: a.gsmValues.slice(0, 20),
        avgMarginPct: derived.avgMarginPct ?? undefined,
        wastagePercent: derived.wastagePercent ?? undefined,
        orderQuantity: derived.orderQuantity ?? undefined,
        mostUsedCalculator: a.mostUsed?.calculator,
        fabricCostPerKg: derived.fabricCostPerKg ?? undefined,
      }),
    [a.gsmValues, a.mostUsed, derived]
  );

  const efficiency = useMemo(
    () => computeEfficiencyScore({ avgMarginPct: derived.avgMarginPct, wastagePercent: derived.avgWastagePct, totalToday: a.totalToday }),
    [derived, a.totalToday]
  );

  const scoreColor = efficiency.score >= 80 ? "text-emerald-500" : efficiency.score >= 60 ? "text-amber-500" : "text-rose-500";
  const scoreStroke = efficiency.score >= 80 ? "#10b981" : efficiency.score >= 60 ? "#f59e0b" : "#f43f5e";
  const chartConfig = { count: { label: t.analytics.usageChart, color: "var(--chart-1)" } };
  const recent = a.recent.slice(0, 6);

  return (
    <div className="w-full space-y-6">
      {/* Hero */}
      <GlassCard className="hero-glow relative overflow-hidden p-6 sm:p-8">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="size-3.5 text-primary" />
            AI-Powered · Industrial ERP
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.analytics.title}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{t.analytics.subtitle}</p>
        </div>
      </GlassCard>

      {/* KPI row */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-4">
        <StatCard label={t.analytics.totalToday} value={String(a.totalToday)} icon={<CalendarDays className="size-4" />} accent="amber" delay={0} />
        <StatCard label={t.analytics.totalAllTime} value={String(a.totalAllTime)} icon={<HistoryIcon className="size-4" />} accent="primary" delay={0.05} />
        <StatCard label={t.analytics.mostUsed} value={a.mostUsed?.label ?? "—"} icon={<Trophy className="size-4" />} accent="emerald" delay={0.1} />
        <StatCard label={t.analytics.avgGsm} value={a.avgGsm != null ? formatNumber(a.avgGsm, 0) : "—"} unit="g/m²" icon={<Scale className="size-4" />} accent="violet" delay={0.15} />
      </div>

      {/* V3 Efficiency & Profitability row */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-3">
        {/* Cost Efficiency Score — SVG ring */}
        <GlassCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><TrendingUp className="size-4" /></span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.efficiencyScore}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative size-24 shrink-0">
              <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-muted/30" />
                <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round"
                  stroke={scoreStroke} strokeDasharray={RING_C}
                  strokeDashoffset={RING_C * (1 - efficiency.score / 100)}
                  style={{ transition: "stroke-dashoffset 0.7s ease" }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`font-mono text-2xl font-bold tabular-nums ${scoreColor}`}>{efficiency.score}</span>
                <span className="text-[10px] uppercase text-muted-foreground">/100</span>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${scoreColor}`}>
                {efficiency.score >= 80 ? "Optimised" : efficiency.score >= 60 ? "Acceptable" : "At Risk"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{efficiency.tip}</p>
            </div>
          </div>
        </GlassCard>

        {/* Profit Margin Estimator */}
        <GlassCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500"><TrendingUp className="size-4" /></span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.profitMargin}</h2>
          </div>
          {derived.avgMarginPct == null ? (
            <p className="py-6 text-center font-mono text-sm text-muted-foreground">—</p>
          ) : (
            <div>
              <StatRow label={t.analytics.profitMargin} value={formatNumber(derived.avgMarginPct, 1)} unit="%" />
              <StatRow label={t.analytics.totalOrderCost} value={`${currency}${formatNumber(derived.totalRevenue, 2)}`} />
              <StatRow label={t.analytics.avgFob} value={`${currency}${formatNumber(derived.totalProfit, 2)}`} />
            </div>
          )}
        </GlassCard>

        {/* Fabric Waste Tracking */}
        <GlassCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-amber-500/10 text-amber-500"><Scissors className="size-4" /></span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.wasteTracking}</h2>
          </div>
          {derived.avgWastagePct == null ? (
            <p className="py-6 text-center font-mono text-sm text-muted-foreground">—</p>
          ) : (
            <div>
              <StatRow label={t.analytics.wasteTracking} value={formatNumber(derived.avgWastagePct, 1)} unit="%" />
              <StatRow label={t.analytics.improvementTips} value={formatNumber(derived.totalWastedKg, 1)} unit="kg" />
              <StatRow label={t.analytics.totalOrderCost} value={derived.wastageCost != null ? `${currency}${formatNumber(derived.wastageCost, 2)}` : "—"} />
            </div>
          )}
        </GlassCard>
      </div>

      {/* V3 Predictive Suggestions */}
      <GlassCard className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Lightbulb className="size-4" /></span>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.predictiveSuggestions}</h2>
        </div>
        {a.totalAllTime < 3 ? (
          <div className="flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/5 px-3 py-3 text-sky-700 dark:text-sky-300">
            <Info className="size-4 text-sky-500" />
            <p className="text-sm">Collect more data (at least 3 calculations) for predictive insights.</p>
          </div>
        ) : suggestions.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-3 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="size-4 text-emerald-500" />
            <p className="text-sm">No alerts — your metrics look healthy.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {suggestions.map((s) => {
              const style = SEVERITY[s.severity];
              return (
                <li key={s.id} className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${style.wrap}`}>
                  <span className="mt-0.5 shrink-0">{style.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground/70">{CATEGORY_ICON[s.category]}</span>
                      <p className="text-sm font-semibold">{s.title}</p>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed opacity-90">{s.message}</p>
                  </div>
                  {s.action && (
                    <Button size="sm" variant="outline" className="h-8 shrink-0 gap-1 px-2 text-xs"
                      onClick={() => onNavigate(s.action!.target)}>
                      {s.action.label}
                      <ArrowRight className="size-3" />
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </GlassCard>

      {/* Cost insights + usage chart */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[700px]:grid-cols-3">
        <GlassCard className="p-5 @[700px]:col-span-1">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-amber-500/10 text-amber-500"><Coins className="size-4" /></span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.totalOrderCost}</h2>
          </div>
          {a.costEntries === 0 ? (
            <p className="py-6 text-center font-mono text-sm text-muted-foreground">—</p>
          ) : (
            <div>
              <StatRow label={t.analytics.totalOrderCost} value={`${currency}${formatNumber(a.totalOrderCost, 2)}`} />
              <StatRow label={t.analytics.avgFob} value={`${currency}${formatNumber(a.avgCostPerPiece, 2)}`} />
              <StatRow label={t.analytics.costOrders} value={String(a.costEntries)} />
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-5 @[700px]:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Activity className="size-4" /></span>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.usageChart}</h2>
          </div>
          {a.usageBreakdown.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">{t.analytics.noActivity}</p>
          ) : (
            <ChartContainer config={chartConfig} className="aspect-auto h-[220px] w-full">
              <BarChart data={a.usageBreakdown} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis type="number" dataKey="count" allowDecimals={false} tickLine={false} axisLine={false} className="text-xs" />
                <YAxis type="category" dataKey="label" width={96} tickLine={false} axisLine={false} className="text-xs" />
                <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.4 }} content={<ChartTooltipContent nameKey="count" />} />
                <Bar dataKey="count" name={t.analytics.usageChart} fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={28} />
              </BarChart>
            </ChartContainer>
          )}
        </GlassCard>
      </div>

      {/* Recent activity timeline */}
      <GlassCard className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><Activity className="size-4" /></span>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.recentActivity}</h2>
        </div>
        {recent.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">{t.analytics.noActivity}</p>
        ) : (
          <ol className="relative space-y-3">
            {recent.map((e, idx) => {
              const accent = CALC_ACCENT[e.calculator] ?? CALC_ACCENT.gsm;
              return (
                <li key={e.id} className="relative flex items-start gap-3 rounded-lg border border-border/50 bg-card/40 p-3 transition-colors hover:bg-muted/40"
                  style={{ animationDelay: `${idx * 40}ms` }}>
                  <span className={`mt-1 size-2.5 shrink-0 rounded-full ${accent.dot}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={`font-medium ${accent.badge}`}>{accent.label}</Badge>
                      <span className="truncate text-sm font-semibold text-foreground">{e.title}</span>
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-sm text-foreground/80">{e.summary}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </GlassCard>

      {/* Quick actions — 5 buttons */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{t.analytics.quickActions}</h2>
        <div className="grid min-w-0 gap-3 grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-5">
          <Button variant="outline" className="h-auto w-full min-w-0 justify-start gap-3 whitespace-normal py-4" onClick={() => onNavigate("gsm")}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-500"><Scale className="size-4" /></span>
            <span className="flex min-w-0 flex-1 flex-col items-start overflow-hidden">
              <span className="block w-full truncate text-left text-sm font-medium">{t.analytics.newGsm}</span>
              <span className="block w-full truncate text-left text-xs text-muted-foreground">ISO 3801 · g/m²</span>
            </span>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" />
          </Button>
          <Button variant="outline" className="h-auto w-full min-w-0 justify-start gap-3 whitespace-normal py-4" onClick={() => onNavigate("cost")}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sky-500/10 text-sky-500"><Coins className="size-4" /></span>
            <span className="flex min-w-0 flex-1 flex-col items-start overflow-hidden">
              <span className="block w-full truncate text-left text-sm font-medium">{t.analytics.newCost}</span>
              <span className="block w-full truncate text-left text-xs text-muted-foreground">FOB costing</span>
            </span>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" />
          </Button>
          <Button variant="outline" className="h-auto w-full min-w-0 justify-start gap-3 whitespace-normal py-4" onClick={() => onNavigate("consumption")}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500"><Scissors className="size-4" /></span>
            <span className="flex min-w-0 flex-1 flex-col items-start overflow-hidden">
              <span className="block w-full truncate text-left text-sm font-medium">{t.analytics.newConsumption}</span>
              <span className="block w-full truncate text-left text-xs text-muted-foreground">Per-garment fabric</span>
            </span>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" />
          </Button>
          <Button variant="outline" className="h-auto w-full min-w-0 justify-start gap-3 whitespace-normal py-4" onClick={() => onNavigate("optimization")}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"><Sparkles className="size-4" /></span>
            <span className="flex min-w-0 flex-1 flex-col items-start overflow-hidden">
              <span className="block w-full truncate text-left text-sm font-medium">Run Optimization</span>
              <span className="block w-full truncate text-left text-xs text-muted-foreground">A / B / C scenarios</span>
            </span>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" />
          </Button>
          <Button variant="outline" className="h-auto w-full min-w-0 justify-start gap-3 whitespace-normal py-4" onClick={() => onNavigate("production")}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-violet-500/10 text-violet-500"><Factory className="size-4" /></span>
            <span className="flex min-w-0 flex-1 flex-col items-start overflow-hidden">
              <span className="block w-full truncate text-left text-sm font-medium">Production Planner</span>
              <span className="block w-full truncate text-left text-xs text-muted-foreground">Size ratio · timeline</span>
            </span>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </div>
  );
}
