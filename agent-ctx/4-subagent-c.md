# Task 4 — Subagent C — Production Planner + Fabric Database Browser

## Scope
Two new V3 files (create-only):
1. `src/components/textile/production-planner.tsx` — bulk production planner with size ratios
2. `src/components/textile/fabric-database-view.tsx` — fabric intelligence database browser + AI recommendations

## Production Planner — design
- `"use client"`; standalone panel (no CalculatorShell dependency — V3 spec only requested Export PDF, not save-to-history).
- Header: Factory icon tile + `t.production.title`/`subtitle` + Export PDF button (FileDown icon, label `t.common.exportPdf`).
- State: 10 numeric input strings (orderQuantity/gsm/fabricWidth/wastage/cuttingEfficiency/cuttingCapacity/sewingCapacity/finishingCapacity/setupDays/fabricCostPerKg) + `rows: {size, ratio, consumptionPerPiece}[]`.
- Defaults: 10000/160/180/5/85/2000/1500/1800/2/4.50 + 4 size rows S(1,0.22)/M(2,0.24)/L(2,0.26)/XL(1,0.28).
- Size ratio editor: 4-col CSS grid `[1fr_80px_120px_40px]` — size text input | ratio number | consumption kg number | Trash2 remove button. "Add size" button (Plus icon) appends `{size:"", ratio:"1", consumptionPerPiece:"0.20"}`.
- Numeric inputs via `NumberWithSuffix` (suffixes: pcs, g/m², cm, %, days, /day, $/kg) in `sm:grid-cols-2`.
- `useMemo`: builds `SizeRatioEntry[]` + `ProductionPlanInput` inline, calls `calculateProductionPlan`. Deps = `rows` + all 10 field strings.
- Result layout (`lg:grid-cols-2`):
  - LEFT: inputs GlassCard (size editor + 10 numeric fields).
  - RIGHT: 3 `PrimaryResult`s in `sm:grid-cols-3` (totalFabricWithWastageKg accent / effectiveFabricKg / fabricCost $) → StatRows card (totalFabricKg net, wastageKg, avgConsumptionPerPieceKg, cuttingEfficiencyPercent) → Timeline GlassCard with rose/amber/violet accent border (StatRows cuttingDays/sewingDays/finishingDays/totalDays/dailyOutput + bottleneck badge row with AlertOctagon icon; color adapts: cutting=rose, sewing=amber, finishing=violet).
- Full-width size breakdown `Table` (shadcn) below: columns size/ratio/qty/fabric(kg) + totals row (`bg-muted/40` + `font-semibold`).
- Export button calls `exportProductionSheet({orderQuantity, gsm, fabricWidthCm, wastagePercent, cuttingEfficiencyPercent, result})`.

## Fabric Database View — design
- `"use client"`; standalone (no store, no CalculatorShell).
- Header: Database icon tile + `t.fabricDb.title`/`subtitle`.
- Filters bar (GlassCard): Search input (leading Search icon, h-11) + Category native select (`t.fabricDb.all` + `listCategories()`) + results count badge.
- Main grid `lg:grid-cols-3`:
  - LEFT (col-span-2): scrollable list (`max-h-[calc(100vh-300px)] overflow-y-auto scroll-engineering`) of fabric cards. Each is a `<button>` with hover/active state; active gets `ring-2` colored by category. Card shows: name + category badge (color-coded per spec) + subcategory + quick stat row (typicalGsm / shrinkage% / typicalCostPerKg) + first 2 uses as small muted badges.
  - RIGHT (col-span-1): sticky detail panel. When selected: full `<dl>` (gsmRange, typicalGsm, shrinkage, costRange, typicalCost, yarnNe) + star ratings (★/5) for breathability + durability + all uses (primary badges) + seasonal badges + notes block. When null: placeholder with Shirt icon + "Select a fabric".
- AI Recommendations section (GlassCard, `border-primary/20` gradient): Sparkles icon header + `t.fabricDb.recommendations`. 3-col form: garmentType select (populated from `GARMENT_PRESETS` keys, labeled via `preset.label`), season select (summer/winter/all-season), budget select (economy/standard/premium). Real-time `useMemo` calls `recommendFabrics({garmentType: GARMENT_PRESETS[key].label, season, budgetTier, limit:5})` → list of 5 cards with rank #, name, category badge, reasons (emerald pill badges with CheckCircle2), score (large primary mono number).
- Category badge colors: cotton=emerald, polyester=sky, lycra=violet, blend=amber, wool=rose, linen=lime (`bg-{color}-500/10 text-{color}-600 dark:text-{color}-400`).
- Auto-selects first result on mount via `useEffect` with `eslint-disable-next-line react-hooks/exhaustive-deps` (intentional one-shot selection pattern).

## Foundation files used
- `formulas.ts` — `calculateProductionPlan`, `SizeRatioEntry`, `ProductionPlanInput`, `formatNumber`, `GARMENT_PRESETS`
- `fabric-db.ts` — `FABRIC_DATABASE`, `getFabricsByCategory`, `listCategories`, `recommendFabrics`, `FabricEntry`, `FabricCategory`, `Season`
- `ai-engine.ts` — `searchFabrics`
- `export-erp.ts` — `exportProductionSheet`
- `primitives.tsx` — `GlassCard`, `PrimaryResult`, `StatRow`, `Field`, `NumberWithSuffix`
- shadcn ui: `table.tsx`, `button.tsx`, `input.tsx`, `badge.tsx`
- `translations.ts` — `Translation` type, `t.production.*`, `t.fabricDb.*`, `t.common.*`

## Integration notes (for main agent)
- `ProductionPlanner` exports accept `{ t: Translation }` — drop into page.tsx behind a `view === "production"` branch. Recommended nav item: `t.nav.production` ("Production Planner") with `Factory` icon.
- `FabricDatabaseView` exports accept `{ t: Translation }` — drop into page.tsx behind a `view === "fabricDb"` branch. Recommended nav item: `t.nav.fabricDb` ("Fabric Database") with `Database` icon.
- Both are standalone panels with their own max-width container (`max-w-6xl`) and internal header — they do NOT reuse CalculatorShell.

## Style rules followed
- All primitives sourced from `primitives.tsx`.
- Touch-friendly: h-11 inputs in filters/numeric fields, h-10 in size-ratio grid (denser 4-col layout); select elements h-11.
- Responsive grids: sm:grid-cols-2 (planner inputs), sm:grid-cols-3 (planner PrimaryResults + AI rec form), lg:grid-cols-2 (planner main split), lg:grid-cols-3 (fabric db main split).
- No unused imports across both files.
- Amber theme tokens only (`bg-primary`/`text-primary`) — no indigo/blue.
- Custom scrollbars via `.scroll-engineering` class for the fabric list.
- Bottleneck badge color adapts to bottleneck process for at-a-glance constraint identification.
- Star ratings render 5 Stars with `fill-amber-400` for filled + `text-muted-foreground/40` for empty.
