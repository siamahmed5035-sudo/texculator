# Textile Calculator Web App — Work Log

---
Task ID: 0
Agent: main
Task: Initialize worklog and plan the Textile Calculator application.

Work Log:
- Explored existing Next.js 16 + Tailwind 4 + shadcn/ui project structure
- Confirmed dev server running on port 3000
- Planned modular architecture: lib/textile formulas, i18n, history; components/textile shared + 5 calculators
- Defined industrially-correct formulas (GSM, consumption, yarn count Ne/Nm/Tex/Denier, fabric weight, cost)

Stage Summary:
- Foundation ready. Next: build theme/i18n/history foundation, formula library, shared components, then 5 calculators.

---
Task ID: final
Agent: main
Task: Build complete Textile Calculator Web Application and verify end-to-end.

Work Log:
- Built formula library (src/lib/textile/formulas.ts) with industrially-correct GSM, fabric-weight, yarn-count (Ne/Nm/Tex/Denier), consumption, and cost formulas + SI unit conversions
- Built i18n (English + Bengali) in src/lib/i18n/translations.ts
- Built useSyncExternalStore-based hooks (use-language, use-history) for localStorage persistence (lint-clean, no setState-in-effect)
- Built PDF export via jsPDF (single result + full history reports)
- Built 5 calculators (GSM, Consumption, Yarn Converter, Fabric Weight, Cost) with real-time useMemo calc, unit selectors, formula toggle, reset, save-to-history
- Built overview dashboard, history panel, sidebar nav (desktop + mobile Sheet), header with theme + language toggles, sticky footer
- Industrial amber theme, light/dark mode, custom scrollbars, responsive grid
- Fixed: DialogTitle-must-be-in-Dialog crash (SidebarContent reused outside Sheet) → replaced SheetTitle with plain span + aria-label on SheetContent
- Fixed: lint errors (static-components, preserve-manual-memoization, unused eslint-disable)
- Verified with Agent Browser: overview renders, GSM real-time calc (50→200), yarn conversion (Ne30→Tex19.68/Nm50.8/Den177.16), consumption (0.4662m/0.1343kg), cost ($5906.25 total), fabric weight (27kg) — all match manual calc. History save+panel, dark mode, Bengali, mobile hamburger menu, sticky footer all confirmed.

Stage Summary:
- All 5 calculators mathematically verified correct. App is production-ready, lint-clean, no runtime errors. Sticky footer verified on desktop + mobile. Dark mode + Bengali i18n working. PDF export + history persistence via localStorage working.

---
Task ID: upgrade-foundation
Agent: main
Task: Build foundation for Textile Calc Pro Advanced Industrial Edition.

Work Log:
- Upgraded calculation engine (src/lib/textile/formulas.ts): added tubular GSM shape, Polo+Hoodie garment templates, shrinkage % + cutting/end wastage breakdown, yarn feel categorisation (6 categories), full FOB cost (fabric+labour+dyeing+transport+profit margin), HistoryEntry now includes numeric `metrics` field for analytics
- Built smart intelligence module (src/lib/textile/intelligence.ts): FABRIC_TYPE_GSM reference (11 fabrics), GARMENT_YARN_RANGE, checkGsmRealism, detectUnitMistakes, checkYarnRealism, checkCostRealism — Advisory[] output
- Built Zustand store (src/store/use-app-store.ts) with persist middleware: history (max 200), comparison tray (A/B), settings (sidebarCollapsed, highContrast)
- Built analytics engine (src/lib/textile/analytics.ts): computeAnalytics derives totalToday, mostUsed, avgGsm, totalOrderCost, avgFob, recent
- Built export utilities: export-csv.ts (CSV history + Excel-like cost sheet + yarn sheet), upgraded export-pdf.ts (single result with advisories + history)
- Extended i18n with all new keys (analytics, comparison, cost stack, advisories, high contrast, collapse) in EN + BN
- Upgraded globals.css: glassmorphism (.glass), soft neumorphic (.neu), high-contrast factory mode (.hc), smooth theme transitions, hero-glow gradient border, animated scrollbars
- Built premium UI primitives (src/components/textile/primitives.tsx): GlassCard, StatCard (animated), PrimaryResult, StatRow, AdvisoryList (animated banners), Field, NumberWithUnit, NumberWithSuffix — all with 44px touch targets
- Built AreaDiagram component (SVG fabric preview, rectangular/tubular)
- Upgraded CalculatorShell + FormulaDisplay with Framer Motion animations

Stage Summary:
- Foundation complete. Architecture: calculation engine → intelligence → Zustand store → analytics → export, all pure/decoupled from UI. Ready for parallel subagents to build calculators, dashboard, history, comparison on top.
- Key files subagents must use:
  * formulas.ts (GsmInput.shape, ConsumptionInput.shrinkagePercent/cuttingWastagePercent/endWastagePercent, CostInput.labourCostPerPiece/dyeingCostPerKg/transportCostPerPiece/profitMarginPercent + consumptionKg, CostResult.fobPerPiece/profitPerPiece/totalRevenue/totalProfit/marginPct)
  * intelligence.ts (checkGsmRealism(gsm, fabricId?), detectUnitMistakes(ctx), suggestGsmForFabric, suggestYarnForGarment, YARN_FEEL, spinnerNote, checkCostRealism)
  * store: useAppStore (addEntry returns id, comparisonA/B, setComparison, highContrast, sidebarCollapsed)
  * analytics.ts: computeAnalytics(history)
  * export-csv.ts: exportHistoryCsv, exportCostSheet, exportYarnSheet
  * export-pdf.ts: exportResultPdf({title,subtitle,inputs,results,formula,advisories}), exportHistoryPdf
  * primitives.tsx: GlassCard, StatCard, PrimaryResult, StatRow, AdvisoryList, Field, NumberWithUnit, NumberWithSuffix
  * area-diagram.tsx: AreaDiagram
  * HistoryEntry.metrics: { gsm?, costPerPiece?, totalCost?, fobPerPiece?, fabricLength?, fabricWeightKg?, Ne?, Tex? ... }

---
Task ID: 10
Agent: Subagent D
Task: Analytics dashboard + History panel

Work Log:
- Read worklog.md and all foundation files (analytics.ts, formulas.ts, use-app-store.ts, export-csv.ts, export-pdf.ts, primitives.tsx, translations.ts, chart.tsx, history-panel.tsx, overview.tsx)
- Verified recharts/date-fns/framer-motion installed in package.json; verified --chart-1 CSS variable + hero-glow + grid-bg classes in globals.css
- Wrote /src/components/textile/analytics-dashboard.tsx (NEW): "use client"; pulls history via useAppStore selector + useMemo(computeAnalytics). Hero GlassCard with hero-glow + grid-bg + ISO/ASTM badge. 4 animated StatCards (totalToday/amber/CalendarDays, totalAllTime/primary/History, mostUsed/emerald/Trophy, avgGsm/violet/Scale). Second row: cost insights GlassCard (StatRows for totalOrderCost $/avgFob $/costOrders, "—" when costEntries===0) + usage chart GlassCard (lg:col-span-2) with recharts vertical BarChart (XAxis=count, YAxis=label, CartesianGrid, fill=var(--chart-1)) wrapped in ChartContainer with ChartTooltip/ChartTooltipContent; no-activity fallback. Recent activity timeline (max 6) with coloured badges (gsm amber, consumption emerald, yarn rose, fabric-weight violet, cost sky) + mono summary + formatDistanceToNow relative time. Quick actions row: 3 outline buttons (newGsm/newCost/newConsumption) calling onNavigate with arrow icons.
- Rewrote /src/components/textile/history-panel.tsx (upgraded): "use client"; props now just {t}; reads history/removeEntry/clearHistory/setComparison directly from useAppStore. Header: title + filtered/total count + Export CSV (exportHistoryCsv), Export PDF (exportHistoryPdf), Clear All (AlertDialog confirm). Filters GlassCard: calculator-type toggle row (All + 5 calc icons+labels), native date input with clear button, search Input with icon+clear. Filtered list in ScrollArea h-[calc(100vh-280px)]; each row: coloured calculator badge+icon, title, mono summary, 2-col detail grid, timestamp; row actions Compare A / Compare B (setComparison) + delete (removeEntry). Two empty states: no history (Inbox + historyEmpty) and no matches (Search + clear). Uses date-fns format/isSameDay/parseISO.

Stage Summary:
- Files: src/components/textile/analytics-dashboard.tsx (new), src/components/textile/history-panel.tsx (rewritten).
- Decisions: (1) Analytics dashboard becomes the new landing view (replaces overview.tsx) — overview.tsx left in place for reference but main can swap. (2) History panel switched to store-direct access pattern (no props for data callbacks) — simpler API for parent. (3) Usage chart uses var(--chart-1) inline fill + ChartContainer config for tooltip labels; falls back to noActivity message when empty. (4) Recent activity capped at 6 (per spec) even though analytics returns 8. (5) Cost insights show "—" only when costEntries===0; otherwise three StatRows. (6) Calculator accent colours reused across both components for visual consistency (amber/emerald/rose/violet/sky). (7) Compare A/B buttons exposed directly on every history row — feeds the existing comparison tray in the store. No unused imports. TypeScript strict-compatible.

---
Task ID: 8
Agent: Subagent B
Task: Upgrade Consumption + Yarn calculators

Work Log:
- Read foundation files: formulas.ts (ConsumptionInput/Result with shrinkage/cutting/end wastage breakdown, GARMENT_PRESETS, YARN_FEEL, convertYarnCount, spinnerNote), intelligence.ts (suggestYarnForGarment, checkGsmRealism, checkYarnRealism, Advisory type), primitives.tsx (GlassCard, PrimaryResult, StatRow, ResultGroup, AdvisoryList, Field, NumberWithSuffix), calculator-shell.tsx (advisories + extraActions props), translations.ts (t.consumption / t.yarn keys)
- Rewrote consumption-calculator.tsx:
  * Added 5-button garment selector (tshirt/polo/hoodie/pants/custom) in grid-cols-2 sm:grid-cols-5 with active `border-primary bg-primary text-primary-foreground` styling
  * 6 dimension inputs (bodyLength, chestWidth, hemAllowance, sleeveLength, sleeveWidth, fabricWidth) all NumberWithSuffix "cm" in responsive grid (sm:grid-cols-2 lg:grid-cols-3)
  * Advanced group (dashed bordered): gsm (g/m²), shrinkage/cuttingWastage/endWastage (%) in lg:grid-cols-4
  * useMemo builds GarmentDimensions inline (hoodAreaCm2 = 1400 when hoodie, else 0), deps = garmentType + all field strings
  * Result: PrimaryResult fabricLengthM (m) + PrimaryResult fabricWeightKg (kg, accent=false), StatRow block (patternArea cm² / fabricArea cm² / totalArea m²), GlassCard wastage breakdown with amber left-border showing shrinkageExtra/cuttingExtra/endExtra cm²
  * Advisories: suggestYarnForGarment → info advisory "Suggested yarn range"; checkGsmRealism(gsm); passed to CalculatorShell via <AdvisoryList .../>
  * Save metrics: { gsm, fabricLength, fabricWeightKg }
  * Reset defaults: tshirt, 70/50/2/22/18, fabricWidth 180, gsm 160, shrinkage 3, cutting 5, end 3
  * Scissors icon
- Rewrote yarn-count-converter.tsx:
  * Value input (h-11 large) + fromSystem select (YARN_SYSTEMS with value+label+fullName)
  * useMemo convertYarnCount(parseFloat(value)||0, fromSystem) → result with Ne/Nm/Tex/Denier/feel
  * Result: 3 PrimaryResult cards for OTHER systems (accent=true for first only), label `${s.value} · ${s.fullName}`, dashed echo box showing input value + system
  * Fabric Feel card: GlassCard with colored left border (sky/emerald/amber/orange/rose/violet by feel), bold colored label, description, uses stacked
  * Spinner note: muted info box with Info icon, label t.yarn.spinnerNote, body = spinnerNote(result.Tex)
  * Advisories: checkYarnRealism → AdvisoryList
  * Save metrics: { Tex, Ne, Nm, Denier }
  * Reset defaults: value 30, fromSystem "Ne"
  * GitCompareArrows icon

Stage Summary:
- Files: src/components/textile/calculators/consumption-calculator.tsx (full rewrite, ~280 lines), src/components/textile/calculators/yarn-count-converter.tsx (full rewrite, ~210 lines)
- Decisions: derived hoodAreaCm2 from garmentType inside useMemo (no separate state since no UI to edit it); used GlassCard for both wastage breakdown (amber border) and fabric feel card (feel-color border); kept spinner note as muted inline box with Info icon; imported all primitives from primitives.tsx (Field/NumberWithSuffix/PrimaryResult/StatRow/ResultGroup/AdvisoryList/GlassCard) — fixed prior broken import from calculator-shell which only exports CalculatorShell
- No unused imports; all types properly imported as type-only where appropriate; touch-friendly h-11 inputs throughout; responsive grids per spec

---
Task ID: 7
Agent: Subagent A
Task: Upgrade GSM + Fabric Weight calculators

Work Log:
- Read worklog.md + all foundation files (formulas.ts, intelligence.ts, primitives.tsx, calculator-shell.tsx, area-diagram.tsx, translations.ts) to ground the rewrite in the shared API
- Rewrote gsm-calculator.tsx: real-time useMemo call to calculateGsm (now passes `shape`); added FabricShape toggle (rectangular/tubular buttons with primary/outline styling), optional Fabric Type native <select> populated from FABRIC_TYPE_GSM with t.gsm.selectFabric placeholder, and AreaDiagram rendered in inputs card (conditional on length>0 && width>0)
- Wired smart advisories into gsm calculator: combined checkGsmRealism(gsm, fabricType?) + detectUnitMistakes({weight,length,width + units}) passed to CalculatorShell's `advisories` prop via <AdvisoryList label={cm.advisories} />
- gsm save payload now includes numeric metrics { gsm, area } for analytics aggregation; reset restores defaults (50g/1m/1m/rectangular/"")
- Rewrote fabric-weight-calculator.tsx: gsm input via NumberWithSuffix ("g/m²"), length/width via NumberWithUnit, output unit native <select> (kg/g/lb/oz), shape toggle; real-time calculateFabricWeight (passes shape)
- fabric-weight advisories: checkGsmRealism(input gsm) + detectUnitMistakes on width/length (weight field nulled since not applicable)
- fabric-weight save payload includes metrics { gsm, totalWeight, totalGrams }; reset restores defaults (180 g/m², 100m, 1.5m, kg, rectangular)
- Both shells reuse GlassCard result panel, PrimaryResult (click-to-copy), StatRow breakdown, ResultGroup wrapper; saveKey = JSON.stringify of all inputs for the shell's saved-state reset effect

Stage Summary:
- Files produced: src/components/textile/calculators/gsm-calculator.tsx, src/components/textile/calculators/fabric-weight-calculator.tsx (both fully overwritten)
- Key decisions: (1) imports of Field/NumberWithUnit/NumberWithSuffix/PrimaryResult/StatRow/ResultGroup/AdvisoryList all sourced from primitives.tsx (single source of truth), CalculatorShell from calculator-shell, AreaDiagram from area-diagram — no local re-definitions; (2) fabric shape toggle uses aria-pressed for accessible button group; (3) fabric type option labels show the GSM range inline so merchandisers can sanity-check at a glance; (4) WEIGHT_UNITS unused import removed from fabric-weight file to stay lint-clean; (5) all numeric inputs preserve 44px (h-11) touch targets from primitives; (6) inputs use grid gap-4 sm:grid-cols-2 for responsive pairing

---
Task ID: 9
Agent: Subagent C
Task: Upgrade Cost calculator + Comparison mode

Work Log:
- Read worklog.md + all foundation files (formulas.ts: CostInput/CostResult/calculateCost/CostBasis/HistoryEntry with metrics, intelligence.ts: checkCostRealism, export-csv.ts: exportCostSheet + CostSheetRow, primitives.tsx: GlassCard/PrimaryResult/StatRow/ResultGroup/AdvisoryList/Field/NumberWithSuffix, calculator-shell.tsx: advisories + extraActions props, use-app-store.ts: comparisonA/B/setComparison/clearComparison/useHistory, translations.ts: t.cost + t.comparison keys, existing cost-calculator.tsx)
- Verified shadcn ui components exist: table.tsx (Table/TableHeader/TableBody/TableRow/TableHead/TableCell), dialog.tsx (Dialog/DialogContent/DialogHeader/DialogTitle/DialogDescription), input.tsx, button.tsx, badge.tsx
- Rewrote cost-calculator.tsx:
  * Cost basis toggle (perKg / perMeter) — two h-11 buttons with active `border-primary bg-primary text-primary-foreground` styling and aria-pressed
  * Currency select ($, €, £, ৳, ₹, ¥) — native select h-11
  * 9 inputs via NumberWithSuffix in grid sm:grid-cols-2: fabricUnitCost (suffix `${currency}/${basisUnit}`), consumption (basisUnit), consumptionKg (kg, with hint that adapts to basis), wastage (%), labourCost (currency), dyeingCost (`${currency}/kg`), transportCost (currency), profitMargin (%), quantity (pcs)
  * basisUnit derived from costBasis (kg|m)
  * useMemo calculateCost with all CostInput fields; deps = all 10 field strings + costBasis
  * useMemo advisories via checkCostRealism({fobPerPiece, subtotalCostPerPiece, marginPct, profitMarginPercent})
  * Result via ResultGroup: 3 PrimaryResults (fobPerPiece accent=true, subtotalCostPerPiece accent=false, totalProfit accent=false) → Cost Stack breakdown block (bordered div, t.cost.costStack header, 4 rows fabric/labour/dyeing/transport + bold subtotal row) → StatRows (totalFabric basisUnit, totalCost currency, totalRevenue currency, marginPct %, wastageCost currency)
  * extraActions: Export Cost Sheet button (FileSpreadsheet icon + t.common.exportExcel) → exportCostSheet with 4 rows (Fabric basisUnit / Labour pc / Dyeing kg / Transport pc) + perPieceSubtotal/fobPerPiece/totalCost/totalRevenue/totalProfit/marginPct/currency/orderQuantity/title
  * Advisories passed to CalculatorShell via `advisories` prop using <AdvisoryList label={cm.advisories} />
  * handleSave: builds entry with title (FOB/pc), summary (total+qty+margin), 13-key detail map (all cost labels), 11-key inputs map, metrics {fobPerPiece, costPerPiece=subtotalCostPerPiece, totalCost, totalProfit, marginPct}
  * Reset defaults: perKg, $, 4.50/0.25/0.25/5/0.30/2.00/0.05/15/5000
  * Coins icon in header
- Wrote comparison-view.tsx (NEW):
  * "use client"; reads comparisonA/comparisonB/setComparison/clearComparison from useAppStore + history list from useHistory()
  * Local state pickerOpen + activeSlot ("A"|"B"); openPicker(slot) sets both; handlePick(entry) calls setComparison(activeSlot, entry)
  * Header: GitCompareArrows icon + t.comparison.title + subtitle + (when both filled) "Clear both" button (Layers icon + t.comparison.clear) calling clearComparison
  * Two slots in grid sm:grid-cols-2 — EntryCard when filled, EmptySlot when empty
  * EntryCard: GlassCard hover with slot badge (A/B from t.common.slotA/slotB), calculator badge (CALCULATOR_BADGE_LABEL map), title, summary, timestamp, scrollable detail key-values (max-h-64), Change button (RefreshCw + t.comparison.pickA/pickB) + Clear button (X + t.comparison.clear)
  * EmptySlot: GlassCard with dashed border, slot circle, pick button
  * When bothFilled: comparison table using shadcn Table components — TableHeader (Metric / A / B / Difference), TableBody rows = union of detail keys from both entries; A/B cells show entry.detail[key] or t.comparison.none; Difference cell parses both via parseNumeric (strips currency/units, parses float) and shows formatNumber(b-a) if both numeric, else t.comparison.none
  * When not bothFilled: GlassCard with t.comparison.empty hint
  * ComparisonPicker rendered at bottom (controlled by pickerOpen)
- Wrote comparison-picker.tsx (NEW):
  * Controlled Dialog (open + onOpenChange) with DialogHeader/DialogTitle/DialogDescription
  * Search Input with leading Search icon (filter by title/summary, case-insensitive); query reset when dialog closes via useEffect on `open`
  * Scrollable list (max-h-80 overflow-y-auto scroll-engineering) of entries; each row a button with calculator Badge (CALCULATOR_BADGE_LABEL), title (truncate), summary (line-clamp-2), timestamp; clicking calls onPick(entry) + onOpenChange(false)
  * Empty state: shows t.common.historyEmpty when no entries, t.common.noData when filter matches nothing
  * CALCULATOR_BADGE_LABEL map shared with comparison-view

Stage Summary:
- Files: src/components/textile/calculators/cost-calculator.tsx (full rewrite, ~370 lines), src/components/textile/comparison-view.tsx (NEW, ~230 lines), src/components/textile/comparison-picker.tsx (NEW, ~115 lines)
- Decisions: (1) All primitives sourced from primitives.tsx (GlassCard/PrimaryResult/StatRow/ResultGroup/AdvisoryList/Field/NumberWithSuffix) — no imports from result-display.tsx; CalculatorShell from calculator-shell. (2) Cost basis toggle uses aria-pressed for accessible button group; currency is a native select h-11 to keep it lightweight. (3) Cost stack rendered as bordered div (not nested GlassCard) to maintain visual hierarchy inside the result GlassCard. (4) Advisories wired through CalculatorShell's `advisories` prop (not rendered manually) so they sit in the shell's layout flow. (5) Export action uses Button variant="outline" size="sm" to match the shell's reset/save button styling. (6) Comparison view is store-direct (no props for data) matching the history-panel pattern Subagent D established — parent only passes `t`. (7) Comparison table differences use a defensive parseNumeric that strips currency symbols, units, and commas before parseFloat; falls back to t.comparison.none ("—") when either side isn't numeric. (8) Picker is fully controlled (open/onOpenChange) so comparison-view can route picks to the active slot; filter input resets on close to avoid stale state. (9) "Change" button on filled slot reuses t.comparison.pickA/pickB labels (no new translation key needed) — bilingual-safe. (10) All inputs preserve h-11 touch targets via NumberWithSuffix; responsive grids throughout (sm:grid-cols-2). No unused imports across all three files.

---
Task ID: final-assembly
Agent: main
Task: Assemble main page, app shell, verify end-to-end with Agent Browser.

Work Log:
- Built premium app shell in page.tsx: collapsible desktop sidebar (68px↔256px) with Framer Motion animated active pill (layoutId), mobile hamburger Sheet, mobile bottom navigation (5 thumb-reach items with animated indicator), header with high-contrast toggle + language + theme
- Lazy-loaded all 5 calculators + dashboard + comparison + history via next/dynamic with ViewSkeleton fallbacks
- AnimatePresence page transitions (fade+slide) on view change
- High-contrast factory mode: toggles `.hc` class on <html> (high-contrast CSS variables for bright factory floors)
- Fixed sticky footer: changed root from min-h-screen to h-screen + overflow-hidden, body div flex-1 min-h-0 overflow-hidden, main flex-1 min-h-0 overflow-y-auto → footer now stuck to viewport bottom on short pages, main scrolls internally on long pages (verified stuck:true, mainScrollable:true)
- Tuned yarn feel boundary (Tex 15-30 = medium) so Ne 30 (Tex 19.68) correctly categorizes as "Medium" apparel yarn
- Deleted obsolete overview.tsx and standalone sidebar.tsx (inlined into page.tsx)

Verification (Agent Browser):
- Dashboard renders: 4 animated KPI cards, cost insights, usage bar chart (recharts), recent activity timeline, quick actions
- GSM calc: tubular/rectangular shape toggle, fabric-type selector with GSM ranges, area diagram, smart advisories (detected "Width looks like centimetres" + "GSM unrealistically low" on 150m width input) ✓
- Cost calc: full FOB stack (fabric+labour+dyeing+transport+profit), FOB $2.34 = $2.03×1.15, total profit $1,523.44 (math verified), Excel cost sheet export button present ✓
- Consumption calc: 5 garment templates (T/Polo/Hoodie/Pants/Custom), shrinkage+cutting+end wastage breakdown, 0.4946m/0.1424kg (math verified) ✓
- Yarn converter: feel category + spinner note render ✓
- History: filters (calc type toggles + date picker + search), Compare A/B per row, CSV + PDF export ✓
- Comparison: 2 slots + difference table (Metric/A/B/Difference) ✓
- Analytics: real-time KPIs (2 today, $10,156.25 total order cost) ✓
- Sidebar collapse (68px), high-contrast mode (.hc class), mobile bottom nav (5 items), sticky footer all verified ✓
- Lint: clean (0 errors). Dev log: all 200s, no runtime errors.

Stage Summary:
- Textile Calc Pro Advanced Industrial Edition complete & verified. Premium SaaS-grade UI (glassmorphism, animated micro-interactions, collapsible sidebar, bottom nav), 5 enhanced calculators with smart intelligence, analytics dashboard, comparison mode, CSV/PDF/Excel export, EN+BN i18n, dark/high-contrast modes. All formulas industrially correct.
