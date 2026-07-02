"use client";

import * as React from "react";
import {
  Database,
  Search,
  Star,
  Sparkles,
  Shirt,
  CheckCircle2,
} from "lucide-react";
import {
  FABRIC_DATABASE,
  getFabricsByCategory,
  listCategories,
  recommendFabrics,
  type FabricCategory,
  type FabricEntry,
  type Season,
} from "@/lib/textile/fabric-db";
import { searchFabrics } from "@/lib/textile/ai-engine";
import { GARMENT_PRESETS } from "@/lib/textile/formulas";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "./primitives";
import type { Translation } from "@/lib/i18n/translations";

const currency = "৳";

interface Props {
  t: Translation;
}

/* ------------------------------------------------------------------ */
/* Category accent colours                                             */
/* ------------------------------------------------------------------ */
const CATEGORY_BADGE: Record<FabricCategory, string> = {
  cotton: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  polyester: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  lycra: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  blend: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  wool: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  linen: "bg-lime-500/10 text-lime-600 dark:text-lime-400",
};

const CATEGORY_RING: Record<FabricCategory, string> = {
  cotton: "ring-emerald-500/40",
  polyester: "ring-sky-500/40",
  lycra: "ring-violet-500/40",
  blend: "ring-amber-500/40",
  wool: "ring-rose-500/40",
  linen: "ring-lime-500/40",
};

const SEASON_OPTIONS: { value: Season; label: string }[] = [
  { value: "summer", label: "Summer" },
  { value: "winter", label: "Winter" },
  { value: "all-season", label: "All-Season" },
];

const BUDGET_OPTIONS = [
  { value: "economy", label: "Economy" },
  { value: "standard", label: "Standard" },
  { value: "premium", label: "Premium" },
] as const;

type BudgetTier = (typeof BUDGET_OPTIONS)[number]["value"];

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */
function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < value
              ? "size-3.5 fill-amber-400 text-amber-400"
              : "size-3.5 text-muted-foreground/40"
          }
        />
      ))}
    </span>
  );
}

function categoryLabel(cat: FabricCategory, t: Translation): string {
  const entry = listCategories().find((c) => c.value === cat);
  return entry ? entry.label : cat;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export function FabricDatabaseView({ t }: Props) {
  const f = t.fabricDb;

  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState<FabricCategory | "all">("all");
  const [selected, setSelected] = React.useState<FabricEntry | null>(null);

  // AI recommendation form state
  const [recGarment, setRecGarment] = React.useState<string>("tshirt");
  const [recSeason, setRecSeason] = React.useState<Season>("summer");
  const [recBudget, setRecBudget] = React.useState<BudgetTier>("standard");

  const categories = React.useMemo(() => listCategories(), []);

  const filtered = React.useMemo(() => {
    const trimmed = search.trim();
    if (trimmed) {
      const hits = searchFabrics(trimmed);
      return category === "all" ? hits : hits.filter((x) => x.category === category);
    }
    return category === "all" ? FABRIC_DATABASE : getFabricsByCategory(category);
  }, [search, category]);

  // Auto-select first result for nicer first impression
  React.useEffect(() => {
    if (!selected && filtered.length > 0) {
      setSelected(filtered[0]);
    }
    if (selected && !filtered.some((x) => x.id === selected.id)) {
      setSelected(filtered[0] ?? null);
    }
  }, [filtered, selected]);

  const recommendations = React.useMemo(
    () =>
      recommendFabrics({
        garmentType: GARMENT_PRESETS[recGarment as keyof typeof GARMENT_PRESETS]?.label ?? recGarment,
        season: recSeason,
        budgetTier: recBudget,
        limit: 5,
      }),
    [recGarment, recSeason, recBudget]
  );

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
          <Database className="size-6" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{f.title}</h1>
          <p className="truncate text-sm text-muted-foreground">{f.subtitle}</p>
        </div>
      </div>

      {/* Filters bar */}
      <GlassCard className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={f.search}
              aria-label={f.search}
              className="h-11 pl-9"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FabricCategory | "all")}
            aria-label={f.category}
            className="h-11 rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">{f.all}</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <span className="shrink-0 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-medium text-muted-foreground">
            {filtered.length} {f.name.toLowerCase()}
          </span>
        </div>
      </GlassCard>

      {/* Main grid: list + detail */}
      <div className="grid min-w-0 gap-4 grid-cols-1 @[750px]:grid-cols-3">
        {/* LEFT: list */}
        <div className="min-w-0 @[750px]:col-span-2">
          <div className="max-h-[calc(100vh-300px)] min-w-0 space-y-2 overflow-y-auto scroll-engineering pr-1">
            {filtered.length === 0 ? (
              <GlassCard className="p-8 text-center text-sm text-muted-foreground">
                No fabrics match your filters.
              </GlassCard>
            ) : (
              filtered.map((fab) => {
                const isActive = selected?.id === fab.id;
                return (
                  <button
                    key={fab.id}
                    type="button"
                    onClick={() => setSelected(fab)}
                    className={`w-full rounded-xl text-left transition-all ${
                      isActive
                        ? `glass ring-2 ${CATEGORY_RING[fab.category]} shadow-md`
                        : "glass hover:shadow-md hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-foreground">
                            {fab.name}
                          </h3>
                          <Badge
                            variant="outline"
                            className={`border-transparent ${CATEGORY_BADGE[fab.category]}`}
                          >
                            {categoryLabel(fab.category, t)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {fab.subcategory}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            <span className="font-medium text-foreground">
                              {fab.typicalGsm}
                            </span>{" "}
                            g/m²
                          </span>
                          <span>
                            <span className="font-medium text-foreground">
                              {fab.shrinkagePercent}%
                            </span>{" "}
                            {f.shrinkage.toLowerCase()}
                          </span>
                          <span>
                            <span className="font-medium text-foreground">
                              {currency}{fab.typicalCostPerKg.toFixed(2)}
                            </span>
                            /kg
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {fab.uses.slice(0, 2).map((u) => (
                            <span
                              key={u}
                              className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                            >
                              {u}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT: detail panel */}
        <div className="min-w-0 @[750px]:col-span-1">
          {selected ? (
            <GlassCard className="sticky top-4 min-w-0 p-5" key={selected.id}>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-foreground">{selected.name}</h3>
                <Badge
                  variant="outline"
                  className={`border-transparent ${CATEGORY_BADGE[selected.category]}`}
                >
                  {categoryLabel(selected.category, t)}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selected.subcategory}
              </p>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5">
                  <dt className="text-muted-foreground">{f.gsmRange}</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {selected.gsmRange[0]}–{selected.gsmRange[1]} g/m²
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5">
                  <dt className="text-muted-foreground">{f.typicalGsm}</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {selected.typicalGsm} g/m²
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5">
                  <dt className="text-muted-foreground">{f.shrinkage}</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {selected.shrinkagePercent}%
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5">
                  <dt className="text-muted-foreground">{f.costRange}</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {currency}{selected.costRangePerKg[0].toFixed(2)}–
                    {selected.costRangePerKg[1].toFixed(2)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5">
                  <dt className="text-muted-foreground">Typical cost</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {currency}{selected.typicalCostPerKg.toFixed(2)}/kg
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-border/50 py-1.5">
                  <dt className="text-muted-foreground">{f.yarnNe}</dt>
                  <dd className="font-mono tabular-nums text-foreground">
                    {selected.typicalYarnNe} Ne
                  </dd>
                </div>
              </dl>

              <div className="mt-3 space-y-2 border-b border-border/50 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">{f.breathability}</span>
                  <Stars value={selected.breathability} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">{f.durability}</span>
                  <Stars value={selected.durability} />
                </div>
              </div>

              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {f.uses}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selected.uses.map((u) => (
                    <span
                      key={u}
                      className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {f.seasonal}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selected.seasonal.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-xs font-medium text-muted-foreground capitalize"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {selected.notes && (
                <div className="mt-3 rounded-lg border border-border bg-muted/30 p-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {f.notes}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground">
                    {selected.notes}
                  </p>
                </div>
              )}
            </GlassCard>
          ) : (
            <GlassCard className="flex h-64 flex-col items-center justify-center gap-2 p-6 text-center">
              <Shirt className="size-8 text-muted-foreground/60" />
              <p className="text-sm text-muted-foreground">Select a fabric</p>
            </GlassCard>
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      <GlassCard className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <h2 className="text-base font-bold">{f.recommendations}</h2>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{f.recommend}</p>

        <div className="mt-4 grid min-w-0 gap-3 grid-cols-1 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              {t.common.garmentType}
            </label>
            <select
              value={recGarment}
              onChange={(e) => setRecGarment(e.target.value)}
              aria-label={t.common.garmentType}
              className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {Object.entries(GARMENT_PRESETS).map(([key, preset]) => (
                <option key={key} value={key}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">{f.seasonal}</label>
            <select
              value={recSeason}
              onChange={(e) => setRecSeason(e.target.value as Season)}
              aria-label={f.seasonal}
              className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {SEASON_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Budget</label>
            <select
              value={recBudget}
              onChange={(e) => setRecBudget(e.target.value as BudgetTier)}
              aria-label="Budget tier"
              className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {BUDGET_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {recommendations.map((rec, idx) => (
            <li
              key={rec.fabric.id}
              className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="shrink-0 text-xs font-mono tabular-nums text-muted-foreground">
                    #{idx + 1}
                  </span>
                  <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                    {rec.fabric.name}
                  </span>
                  <Badge
                    variant="outline"
                    className={`border-transparent ${CATEGORY_BADGE[rec.fabric.category]}`}
                  >
                    {categoryLabel(rec.fabric.category, t)}
                  </Badge>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {rec.reasons.map((r) => (
                    <span
                      key={r}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="size-3" />
                      {r}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                <span className="text-xs uppercase tracking-wide text-muted-foreground">
                  {f.score}
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-primary">
                  {rec.score}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
