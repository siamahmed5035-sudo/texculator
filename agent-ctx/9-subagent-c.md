# Task 9 — Subagent C — Cost Calculator Upgrade + Comparison Mode

## Scope
Three files (overwrite/create):
1. `src/components/textile/calculators/cost-calculator.tsx` (upgraded)
2. `src/components/textile/comparison-view.tsx` (NEW)
3. `src/components/textile/comparison-picker.tsx` (NEW)

## Cost Calculator — what changed
- Migrated from the old 5-input form to the full industrial FOB cost stack:
  9 inputs (fabricUnitCost, consumption, consumptionKg, wastage, labourCost, dyeingCost, transportCost, profitMargin, quantity) plus costBasis toggle (perKg / perMeter) and currency select.
- All inputs use `NumberWithSuffix` from `primitives.tsx` with suffixes derived from `currency` + `basisUnit` (kg|m).
- `consumptionKg` field has an adaptive hint: tells the user it equals `consumption` when basis is perKg, and that it's needed for dyeing calc when perMeter.
- Result panel: 3 `PrimaryResult`s (FOB accent, subtotalCostPerPiece, totalProfit) → bordered cost-stack breakdown block (fabric/labour/dyeing/transport + bold subtotal) → 5 `StatRow`s (totalFabric, totalCost, totalRevenue, marginPct, wastageCost).
- `extraActions`: Export Cost Sheet button (FileSpreadsheet icon, t.common.exportExcel) → `exportCostSheet` with 4 rows + all totals.
- Advisories: `checkCostRealism(...)` passed to `CalculatorShell` via `advisories` prop using `<AdvisoryList />`.
- Save payload: 13-key `detail` map, 11-key `inputs` map, `metrics` = {fobPerPiece, costPerPiece, totalCost, totalProfit, marginPct} for analytics aggregation.
- Reset defaults: perKg, $, 4.50/0.25/0.25/5/0.30/2.00/0.05/15/5000.
- Coins icon in header.

## Comparison View — design
- `"use client"`, store-direct (no data props — reads `comparisonA/B/setComparison/clearComparison` from `useAppStore` and `history` from `useHistory()`).
- Header: GitCompareArrows + title + subtitle + "Clear both" button (only when both slots filled).
- Two-slot grid (sm:grid-cols-2):
  - **Filled slot** → `EntryCard` (GlassCard hover): slot badge (A/B), calculator badge, title, summary, timestamp, scrollable detail key-values (max-h-64), Change + Clear buttons.
  - **Empty slot** → dashed-border GlassCard with slot circle + pick button.
- Comparison table (only when both filled): shadcn `Table` with columns Metric | A | B | Difference. Rows = union of `detail` keys from both entries. `parseNumeric` strips currency/units/commas → if both parse, `formatNumber(b-a)`; else `t.comparison.none`.
- Empty-state hint when not both filled.
- Renders `ComparisonPicker` at the bottom, controlled by local `pickerOpen` state; `activeSlot` ("A"|"B") routes the picked entry to the right slot.

## Comparison Picker — design
- Controlled `Dialog` (open + onOpenChange) with `DialogTitle` + `DialogDescription`.
- Search `Input` (with leading Search icon) filters entries by title/summary, case-insensitive; query resets on dialog close via `useEffect` on `open`.
- Scrollable list (`max-h-80 overflow-y-auto scroll-engineering`) of entries; each row a button with calculator `Badge`, title (truncate), summary (line-clamp-2), timestamp. Clicking calls `onPick(entry)` + `onOpenChange(false)`.
- Empty states: `t.common.historyEmpty` when no entries at all; `t.common.noData` when filter matches nothing.

## Integration notes (for main agent)
- `comparison-view.tsx` exports `ComparisonView` accepting `{ t: Translation }` — drop into page.tsx behind a `view === "comparison"` branch. Recommended nav item: `t.nav.comparison` ("Compare A/B") with `GitCompareArrows` icon.
- `cost-calculator.tsx` API unchanged (`{ t, onSave }`) — page.tsx integration already works as-is.
- `comparison-picker.tsx` is consumed only by `comparison-view.tsx` — no need to expose elsewhere.

## Style rules followed
- All primitives from `primitives.tsx` (no `result-display.tsx`).
- Cost basis toggle: active `border-primary bg-primary text-primary-foreground` + `aria-pressed`.
- Currency: native `<select>` h-11.
- Touch-friendly h-11 inputs throughout.
- Responsive grids (sm:grid-cols-2).
- No unused imports across all three files.
- "Change" button on filled slots reuses `t.comparison.pickA`/`pickB` (bilingual-safe, no new translation keys).

## Foundation files used (and what for)
- `formulas.ts` — `calculateCost`, `CostInput`, `CostResult`, `CostBasis`, `HistoryEntry`, `formatNumber`, `CalculatorId`
- `intelligence.ts` — `checkCostRealism`
- `export-csv.ts` — `exportCostSheet`
- `primitives.tsx` — `GlassCard`, `PrimaryResult`, `StatRow`, `ResultGroup`, `AdvisoryList`, `Field`, `NumberWithSuffix`
- `calculator-shell.tsx` — `CalculatorShell` (with `advisories` + `extraActions` props)
- `use-app-store.ts` — `useAppStore`, `useHistory`
- `translations.ts` — `Translation` type, `t.cost.*`, `t.comparison.*`, `t.common.*`
- shadcn ui: `table.tsx`, `dialog.tsx`, `input.tsx`, `button.tsx`, `badge.tsx`
