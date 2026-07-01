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

---
Task ID: v3-foundation
Agent: main
Task: V3 upgrade foundation — verify backend, fix i18n, build ERP export, dispatch UI subagents.

Work Log:
- Verified V3 backend already complete from prior turn: fabric-db.ts (18 fabrics), ai-engine.ts (parseNaturalLanguage, optimizeCost→A/B/C scenarios, simulateWhatIf, predictiveSuggestions, searchFabrics), api/assistant/route.ts (LLM via z-ai-web-dev-sdk, returns {response,intent,reasoning,suggestedAction,source}), calculateProductionPlan in formulas.ts (sizeBreakdown, fabric kg net/gross/effective, cost, cutting/sewing/finishing days, bottleneck)
- Fixed i18n: getTranslation now deep-merges bn over en so missing V3 Bengali keys (assistant/optimization/simulation/production/fabricDb/erpExport/analytics V3 fields) fall back to English — prevents runtime crashes
- Built export-erp.ts: 5 PDF report generators (exportProductionSheet, exportCostReport, exportFabricOrder, exportYarnRequirement, exportProfitAnalysis) with branded industrial layout, tables, KPI blocks
- Confirmed i18n EN has all V3 keys (analytics.efficiencyScore/wasteTracking/profitMargin/predictiveSuggestions, assistant.*, optimization.*, simulation.*, production.*, fabricDb.*, erpExport.*, common.commandPalette)
- Lint clean

Stage Summary:
- Foundation ready for UI subagents. Key APIs they consume:
  * POST /api/assistant {query} → {response, intent, reasoning, suggestedAction:{type,payload}, source}
  * optimizeCost(base) → OptimizationResult {baseCostPerPiece, baseTotalCost, scenarios:[A,B,C], bestScenarioId, recommendation}
  * simulateWhatIf(base, change:{field,deltaPercent,label}) → SimulationImpact {baseCost,newCost,costDelta,costDeltaPercent,baseProfit,newProfit,profitDeltaPercent,baseFabric,newFabric,verdict}
  * predictiveSuggestions(ctx) → Suggestion[] {id,severity,category,title,message,action?}
  * calculateProductionPlan(input) → ProductionPlanResult
  * FABRIC_DATABASE, searchFabrics, recommendFabrics, listCategories, getFabricById
  * export-erp.ts: 5 export functions
  * primitives.tsx: GlassCard, StatCard, PrimaryResult, StatRow, AdvisoryList, Field, NumberWithSuffix

---
Task ID: 4
Agent: Subagent C
Task: Production Planner + Fabric Database browser

Work Log:
- Read worklog.md (v3-foundation section) and all foundation files: formulas.ts (calculateProductionPlan, SizeRatioEntry, ProductionPlanInput, ProductionPlanResult, GARMENT_PRESETS, formatNumber), fabric-db.ts (FABRIC_DATABASE, FabricEntry, FabricCategory, Season, listCategories, getFabricsByCategory, recommendFabrics, FabricRecommendation), ai-engine.ts (searchFabrics), export-erp.ts (exportProductionSheet signature), translations.ts (t.production.* + t.fabricDb.* + t.common.* keys), primitives.tsx (GlassCard/PrimaryResult/StatRow/Field/NumberWithSuffix), table.tsx (Table/TableHeader/TableBody/TableRow/TableHead/TableCell), button.tsx, input.tsx, badge.tsx
- Wrote /src/components/textile/production-planner.tsx (NEW): "use client"; standalone panel (no CalculatorShell dep). Header: Factory icon + t.production.title/subtitle + Export PDF button (FileDown icon, calls exportProductionSheet). State: orderQuantity/gsm/fabricWidth/wastage/cuttingEfficiency/cuttingCapacity/sewingCapacity/finishingCapacity/setupDays/fabricCostPerKg strings + sizeRatio rows array of {size:string, ratio:string, consumptionPerPiece:string}. Defaults: 10000/160/180/5/85/2000/1500/1800/2/4.50 + 4 size rows S(1,0.22)/M(2,0.24)/L(2,0.26)/XL(1,0.28). Size ratio editor: 4-col grid [size text input | ratio number input | consumption kg number input | remove icon button]; Add size button appends blank row {size:"",ratio:"1",consumptionPerPiece:"0.20"}. useMemo builds SizeRatioEntry[] + ProductionPlanInput inline, deps = all 10 field strings + rows array, calls calculateProductionPlan. Result layout (lg:grid-cols-2): LEFT GlassCard inputs card; RIGHT 3 PrimaryResults in sm:grid-cols-3 (totalFabricWithWastageKg accent, effectiveFabricKg, fabricCost $) → StatRows card (totalFabricKg net, wastageKg, avgConsumptionPerPieceKg, cuttingEfficiencyPercent) → Timeline GlassCard with rose/amber/violet accent border (StatRows for cuttingDays/sewingDays/finishingDays/totalDays/dailyOutput + highlighted bottleneck row with AlertOctagon icon, colored badge by bottleneck process). Full-width size breakdown Table (shadcn) below: columns size/ratio/qty/fabric(kg) + totals row. Export button label t.common.exportPdf.
- Wrote /src/components/textile/fabric-database-view.tsx (NEW): "use client". Header: Database icon + t.fabricDb.title/subtitle. Filters bar (GlassCard): Search input (with leading Search icon, h-11) + Category native select (All + listCategories()) + results count badge. Main grid lg:grid-cols-3: LEFT col-span-2 scrollable list (max-h-[calc(100vh-300px)] overflow-y-auto scroll-engineering) of fabric cards — each is a button with hover/active state; active card gets ring-2 colored by category; shows name + category badge + subcategory + quick stat row (typicalGsm/shrinkage%/typicalCostPerKg) + first 2 uses as small badges. RIGHT col-span-1 sticky detail panel: when selected, full <dl> with gsmRange/typicalGsm/shrinkage/costRange/typicalCost/yarnNe, star ratings (★/5) for breathability + durability, all uses as primary badges, seasonal badges, notes block; when null, placeholder with Shirt icon + "Select a fabric". Below: AI Recommendations GlassCard (border-primary/20 gradient) with Sparkles icon header — 3-col form (garmentType select populated from GARMENT_PRESETS keys, season select, budget select economy/standard/premium) → real-time useMemo calling recommendFabrics({garmentType: GARMENT_PRESETS[key].label, season, budgetTier, limit:5}) → list of 5 cards with rank #, name, category badge, reasons (emerald pill badges with CheckCircle2 icon), score (large primary mono number). Auto-selects first result on mount/filter-change via useEffect (eslint-disable-next-line for exhaustive-deps since intentional).
- Verified imports: production-planner imports Factory/Plus/Trash2/FileDown/AlertOctagon from lucide-react; calculateProductionPlan/formatNumber/SizeRatioEntry/ProductionPlanInput from formulas; exportProductionSheet from export-erp; Button/Input from shadcn; Table family from shadcn; GlassCard/PrimaryResult/StatRow/Field/NumberWithSuffix from primitives; Translation type. fabric-database-view imports Database/Search/Star/Sparkles/Shirt/CheckCircle2 from lucide-react; FABRIC_DATABASE/getFabricsByCategory/listCategories/recommendFabrics/FabricEntry/FabricCategory/Season from fabric-db; searchFabrics from ai-engine; GARMENT_PRESETS from formulas; Input/Badge from shadcn; GlassCard from primitives; Translation type. No unused imports.
- Did NOT run lint or dev server (per instructions).

Stage Summary:
- Files produced: src/components/textile/production-planner.tsx (NEW, ~310 lines), src/components/textile/fabric-database-view.tsx (NEW, ~340 lines)
- Prop signatures:
  * ProductionPlanner({ t }: { t: Translation }) — standalone, no onSave required (export-only).
  * FabricDatabaseView({ t }: { t: Translation }) — standalone, store-free, self-contained filters + detail + AI recs.
- Decisions: (1) Production planner is a standalone panel (not wrapped in CalculatorShell) because V3 spec didn't request save-to-history; only Export PDF action needed. Header layout mirrors CalculatorShell (icon tile + title + subtitle). (2) Size ratio editor uses a CSS grid `[1fr_80px_120px_40px]` for consistent alignment between header row and data rows; native Input h-10 (slightly under h-11 to fit 4 cols comfortably). (3) Bottleneck badge color adapts: cutting=rose, sewing=amber, finishing=violet — visually signals which line is the constraint. (4) Size breakdown Table uses shadcn Table components with a totals row styled via bg-muted/40 + font-semibold. (5) Fabric list is rendered as <button> elements for accessibility (keyboard-focusable, click-to-select); active card shows colored ring matching its category. (6) Category badge colors per spec: cotton=emerald, polyester=sky, lycra=violet, blend=amber, wool=rose, linen=lime. (7) Star rating helper renders 5 Stars with fill-amber-400 for filled + muted/40 for empty. (8) AI recommendations use real-time useMemo (not button click) for instant feedback as user changes garment/season/budget. (9) recommendFabrics receives GARMENT_PRESETS[key].label as garmentType (e.g. "T-Shirt") so its internal `g.includes("t-shirt")` check matches correctly — passing the raw key "tshirt" would NOT match. (10) Auto-select first fabric on mount via useEffect with eslint-disable for exhaustive-deps (intentional one-shot selection pattern). (11) Detail panel is sticky (top-4) on lg screens so it stays visible while scrolling the list. (12) Both files use only the shared primitives — no re-definitions. (13) Touch-friendly: h-11 inputs in filters, h-10 in size-ratio grid (denser); select elements h-11. (14) Responsive: sm:grid-cols-2 for inputs, sm:grid-cols-3 for PrimaryResults + AI rec form, lg:grid-cols-2 main split in planner / lg:grid-cols-3 in fabric db. (15) All Textile Calc Pro amber theme tokens via bg-primary/text-primary (no indigo/blue).

---
Task ID: 2
Agent: Subagent A
Task: AI Assistant chat panel + Command palette

Work Log:
- Read worklog.md (v3-foundation section) + all foundation files: api/assistant/route.ts (POST {query} → {response,intent,reasoning,suggestedAction,source}), translations.ts (t.assistant.*, t.common.commandPalette/searchOrType/openAssistant/runOptimization/runSimulation/erpExport, t.nav.*), primitives.tsx (GlassCard/AdvisoryList reference), ui/command.tsx (CommandDialog wraps Command in Dialog, accepts title/description/open/onOpenChange), ui/dialog.tsx, use-language.ts (useLanguage → {t, language, setLanguage})
- Verified framer-motion, cmdk, lucide-react in package.json; confirmed all shadcn ui components (button, badge, command, dialog) present
- Wrote /src/components/textile/ai-assistant-panel.tsx (NEW): "use client"; flex h-full min-h-0 flex-col layout — Header (Bot icon + title/subtitle + Clear button with Trash2) / Messages (flex-1 overflow-y-auto scroll-engineering, role="log" aria-live="polite") / Suggestions (conditional when messages.length<=1, t.assistant.examples as rounded-full chips) / Input bar (rounded-full input + Send icon button + t.assistant.poweredBy footer). Messages state lazy-initialised with greeting (id "greeting"). User bubble: bg-primary text-primary-foreground rounded-2xl rounded-br-sm max-w-[85%] right-aligned. Assistant bubble: bg-muted rounded-2xl rounded-bl-sm max-w-[85%] left-aligned with Sparkles avatar (size-6 rounded-full bg-primary/10 text-primary). Loading: 3 staggered animate-bounce dots + t.assistant.thinking. Local-mode: amber outline Badge (t.assistant.localFallback) when source==="local". Action: outline Button (border-primary/40 text-primary) with Sparkles + t.assistant.runAction, calls onAction(action) or falls back to onNavigate(deriveViewFromAction(action)) which maps navigate→payload.view||overview, run-consumption→consumption, run-cost→cost, run-gsm→gsm, show-optimization→optimization. API: fetch("/api/assistant", POST JSON {query}) → updates in-place loading message (same id) with {response→content, intent, suggestedAction→action, source}. Error: replaces loading content with "I'm having trouble right now. Please try again." Auto-scroll on messages change via useEffect + scrollRef.scrollTo. Enter to send (Shift+Enter no-op for single-line input). Send disabled while !input.trim() || loading. Input refocuses after send/clear. framer-motion AnimatePresence for message entrance (initial opacity 0 y 8 → animate opacity 1 y 0, 0.2s easeOut). Exports AssistantAction + ChatMessage types for parent reuse.
- Wrote /src/components/textile/command-palette.tsx (NEW): "use client"; wraps CommandDialog with open/onOpenChange controlled by parent. title={t.common.commandPalette}, description={t.common.searchOrType} (sr-only DialogHeader). CommandInput placeholder = t.common.searchOrType. CommandList + CommandEmpty "No results found." Three CommandGroups: (1) "Navigate" — 12 items (overview/LayoutDashboard, gsm/Scale, consumption/Scissors, yarn/GitCompareArrows, fabric-weight/Weight, cost/Coins, production/Factory, optimization/TrendingDown, simulation/FlaskConical, fabric-db/Database, comparison/GitCompareArrows, history/History) each with value={label} for fuzzy search, onSelect → onNavigate(id) + close; (2) "Actions" — openAssistant/Bot→onAction("assistant"), runOptimization/TrendingDown→onNavigate("optimization"), runSimulation/FlaskConical→onNavigate("simulation"), erpExport/FileText→onNavigate("erp-export"), theme/Sun→onAction("theme"), highContrast/Contrast→onAction("highContrast"); (3) "Help" — "Show Formulas"/BookOpen→onAction("formulas"). handleNavigate & handleAction both call onOpenChange(false) before delegating. Parent registers Ctrl+K/Cmd+K shortcut; component only renders dialog.

Stage Summary:
- Files produced: src/components/textile/ai-assistant-panel.tsx (NEW, ~280 lines), src/components/textile/command-palette.tsx (NEW, ~150 lines)
- Exact prop signatures for main-agent wiring:
  * AiAssistantPanel: { t: Translation; onNavigate?: (view: string) => void; onAction?: (action: AssistantAction) => void; className?: string } where AssistantAction = { type: string; payload?: Record<string, unknown> }. Also exports ChatMessage type.
  * CommandPalette: { t: Translation; open: boolean; onOpenChange: (v: boolean) => void; onNavigate: (view: string) => void; onAction?: (action: string) => void } — onAction receives one of "assistant" | "theme" | "highContrast" | "formulas"; navigation items call onNavigate with view ids matching t.nav keys (overview, gsm, consumption, yarn, fabric-weight, cost, production, optimization, simulation, fabric-db, comparison, history, erp-export).
- Key decisions: (1) Assistant panel uses in-place message id reuse for the loading→final transition so framer-motion can crossfade cleanly without an extra element. (2) deriveViewFromAction is an internal fallback so the panel works even if the parent only passes onNavigate (not onAction); parents that want richer handling should pass onAction. (3) Suggested-question chips only render when messages.length <= 1 (just the greeting) — disappears after the first user send. (4) Loading dots use staggered negative animation-delay arbitrary values on Tailwind's animate-bounce utility — no custom CSS needed. (5) Local-mode badge uses amber (border-amber-500/40 bg-amber-500/5) to visually distinguish LLM-unavailable fallback responses. (6) Command palette group headings are English literals ("Navigate", "Actions", "Help") since no i18n keys exist for them — all item labels are fully localized. (7) CommandItem value={label} enables cmdk fuzzy search on the localized label. (8) No indigo/blue; primary = amber (inherited). (9) Parent must register the Ctrl+K/Cmd+K keyboard shortcut; the palette component only renders the dialog. (10) No unused imports; all types explicit; AssistantAction/ChatMessage exported for parent type reuse.

---
Task ID: 5
Agent: Subagent D
Task: V3 Analytics Dashboard upgrade

Work Log:
- Read worklog.md (v3-foundation section) + foundation files: analytics.ts (computeAnalytics → AnalyticsSummary with gsmValues/totalOrderCost/costEntries/recent), ai-engine.ts (predictiveSuggestions(ctx) → Suggestion[] with severity/category/action), formulas.ts (HistoryEntry.metrics keys, formatNumber, GarmentType), use-app-store.ts (useAppStore history selector), primitives.tsx (GlassCard/StatCard/StatRow/AdvisoryList + AdvisorySeverity palette), translations.ts (analytics.* V3 keys confirmed: efficiencyScore/wasteTracking/profitMargin/predictiveSuggestions/aiSuggestions/improvementTips), existing analytics-dashboard.tsx (384 lines V2)
- Inspected cost-calculator.tsx save payload to learn actual stored metrics: `{fobPerPiece, costPerPiece, totalCost, totalProfit, marginPct}` (no wastagePercent/orderQuantity/fabricCostPerKg in metrics) + inputs map with localized keys (wastage → "5%", quantity → "5000 pcs", fabricUnitCost → "$4.50/kg"). Designed defensive parseNumber() that regex-extracts the first numeric from any input value, and parseFabricCostPerKg() that scans inputs for values containing "/kg"
- REWROTE /src/components/textile/analytics-dashboard.tsx (449 lines, was 384):
  * Props: { t: Translation; onNavigate: (view: string) => void } — widened view to string so suggestion action targets ("optimization"/"simulation"/"production") route correctly
  * Hero: GlassCard with hero-glow + grid-bg, badge "AI-Powered · Industrial ERP", h1 + subtitle
  * KPI row (4 animated StatCards): totalToday/amber, totalAllTime/primary, mostUsed/emerald, avgGsm/violet — unchanged from V2
  * NEW Efficiency & Profitability row (sm:grid-cols-2 lg:grid-cols-3):
    - Cost Efficiency Score: SVG ring (r=52, stroke-dasharray = 2π·52, dashoffset animates 0.7s) with score number centered + "/100" sublabel + colored verdict label + dynamic tip. Ring stroke color: emerald ≥80, amber 60–79, rose <60
    - Profit Margin Estimator: StatRows for avgMarginPct %, totalRevenue ($), totalProfit ($) — "—" when no cost entries
    - Fabric Waste Tracking: StatRows for avgWastagePct %, totalWastedKg (estimated cons×waste%×qty summed), wastageCost (estimated avgWastagePct × totalOrderCost) — "—" when no cost entries
  * NEW Predictive Suggestions GlassCard: custom list (not AdvisoryList) so each suggestion can render its action button. Each item: severity icon (info=sky/Info, success=emerald/CheckCircle2, warning=amber/AlertTriangle, danger=rose/XCircle) + category icon (cost=Coins, fabric=Scale, production=Factory, quality=ShieldCheck, yarn=GitCompareArrows) + title + message + (if action present) outline Button with action.label + ArrowRight calling onNavigate(action.target). Empty state: emerald "No alerts — your metrics look healthy." with CheckCircle2
  * Usage chart (recharts vertical BarChart, lg:col-span-2) + Cost insights (lg:col-span-1) — kept from V2
  * Recent activity timeline (max 6 entries) — kept from V2; CALC_ACCENT extended with `production` entry to avoid undefined lookup
  * Quick actions: expanded from 3 → 5 buttons (New GSM / New Cost / New Consumption + Run Optimization → "optimization" + Production Planner → "production"); grid sm:grid-cols-2 lg:grid-cols-5
- Efficiency score algorithm (computeEfficiencyScore): start 70; avgMarginPct 15–30 → +15, <5 → -20 (weakest=margin), >40 → -5; wastagePercent ≤5 → +10, >10 → -15 (weakest=wastage), >15 → -25; totalToday>0 → +5; clamp 0–100; tip dynamically surfaces weakest dimension

Stage Summary:
- File: src/components/textile/analytics-dashboard.tsx (full rewrite, 449 lines — under 450 target)
- Decisions: (1) onNavigate typed (view: string) => void instead of restricted View union so suggestion action targets (optimization/simulation/production) type-check without modification. (2) Custom suggestion list (not AdvisoryList) because AdvisoryList has no action-button slot — kept identical severity colour palette for visual consistency. (3) Defensive parseNumber() approach for wastage/quantity/fabricCostPerKg because cost-calculator stores them only in the inputs map under localized keys, not in metrics — falls back gracefully to undefined when absent (AI engine handles undefined fields). (4) Efficiency score uses avgWastagePct (mean across all cost entries) rather than most-recent wastagePercent for a more stable signal; algorithm matches spec exactly. (5) Profit Margin Estimator shows totalRevenue (derived as sum of totalCost + totalProfit since metrics has no revenue field) + totalProfit + avgMarginPct. (6) Fabric Waste Tracking estimates totalWastedKg = Σ(consumption_kg × waste% × qty) across cost entries and wastageCost = avgWastagePct × totalOrderCost — both clearly labeled via existing i18n keys. (7) SVG ring uses stroke-dasharray/stroke-dashoffset (not CSS conic-gradient) for cross-browser reliability + smooth 0.7s transition. (8) CALC_ACCENT extended with `production` calculator entry (primary colour) to avoid runtime undefined when a production entry appears in recent activity. (9) All 18 lucide icons used (no unused imports); recharts ResponsiveContainer import removed (ChartContainer handles responsiveness). (10) TypeScript strict-compatible; non-null assertion `s.action!.target` guarded by `{s.action && ...}` render check.

---
Task ID: 3
Agent: Subagent B
Task: Cost Optimization view + Simulation view

Work Log:
- Read worklog.md (esp. v3-foundation) + all foundation files: ai-engine.ts (optimizeCost→OptimizationResult{baseCostPerPiece, baseTotalCost, scenarios[A,B,C], bestScenarioId, recommendation}; OptimizationScenario{id,label,description,fabric,gsm,fabricCostPerKg,consumptionKg,costPerPiece,totalCost,savingsPercent,savingsAmount,riskLevel,qualityImpact,qualityScore,changes}; simulateWhatIf→SimulationImpact{change,baseCost,newCost,baseFabric,newFabric,baseProfit,newProfit,costDelta,fabricDelta,profitDelta,costDeltaPercent,profitDeltaPercent,verdict}; SimulationChange{label,field:"gsm"|"wastage"|"quantity"|"fabricCost"|"margin"|"labour",deltaPercent}), formulas.ts (GARMENT_PRESETS, GarmentType, formatNumber), fabric-db.ts (Season), translations.ts (t.optimization + t.simulation key sets confirmed), primitives.tsx (GlassCard/StatRow/Field/NumberWithSuffix/AdvisoryList), use-app-store.ts (useAppStore selector for history)
- Wrote src/components/textile/optimization-view.tsx (NEW): "use client"; props {t: Translation}. State for 11 baseline inputs (garmentType as GarmentType, season as Season, rest as string for NumberWithSuffix). Defaults: tshirt / 5000 / 160 / 0.15 / 4.50 / 0.30 / 2.00 / 0.05 / 15 / all-season / 8. useMemo(optimizeCost({...all inputs}), [all inputs]) → real-time. Layout: header (TrendingDown icon + title + subtitle) over a 5-col grid (lg:grid-cols-5) → LEFT GlassCard lg:col-span-2 "Baseline Setup" with 5-button garment selector (GARMENT_PRESETS labels, aria-pressed), season native select, 9 NumberWithSuffix inputs (pcs/g/m²/kg/$/kg/$/pc/$/kg/$/pc/%/%) in sm:grid-cols-2, and a "Generate Scenarios" button (Sparkles icon) that bumps highlightKey (re-runs ScenarioCard entrance animation) + smooth-scrolls to #opt-scenarios. RIGHT col lg:col-span-3 → "Optimization Scenarios" h3 + sm:grid-cols-3 of 3 ScenarioCard components + an AI Recommendation GlassCard (Award icon, primary tinted border) showing result.recommendation text prominently + 5 StatRows (base/best cost per piece, base/best total, savings when >0). ScenarioCard (internal motion.div entrance anim, index*0.08 stagger delay): GlassCard hover w/ ring-2 ring-primary/40 when isBest; header (scenario letter label + label, risk badge colored Low=emerald/Medium=amber/High=rose with AlertTriangle, "Recommended" primary badge when isBest with CheckCircle2); big "$X.XX" cost/piece in bordered box; savings block (Baseline for A; emerald + ArrowDown "$X (Y%)" when savingsPositive; rose + ArrowUp "+$X (Y%)" otherwise); 5 StatRows (Total/Fabric/GSM/Cost per kg/Consumption); Quality block (5 lucide Stars — fill-amber-400 for i<qualityScore, muted for rest — + qualityImpact text); Changes list (bullets with primary dot, mt-auto pushes to bottom). Imports used: motion + 8 lucide icons (TrendingDown/Star/AlertTriangle/CheckCircle2/Sparkles/ArrowDown/ArrowUp/Award), GARMENT_PRESETS/formatNumber/GarmentType, optimizeCost/OptimizationScenario/RiskLevel, Season, GlassCard/StatRow/Field/NumberWithSuffix, Translation, cn. No unused imports.
- Wrote src/components/textile/simulation-view.tsx (NEW): "use client"; props {t: Translation}. On mount (well, useMemo) reads useAppStore((s)=>s.history), finds first entry where calculator === "cost", maps its metrics → baseline {costPerPiece=m.fobPerPiece ?? m.costPerPiece, totalCost, totalProfit, totalFabric, consumptionKg, gsm, wastagePercent, quantity, fabricCostPerKg, profitMarginPercent=m.profitMarginPercent ?? m.marginPct, labourCostPerPiece} with DEFAULT_BASELINE fallbacks (2.03 / 10156.25 / 1523.44 / 1312.5 / 0.25 / 160 / 5 / 5000 / 4.50 / 15 / 0.30). State: selectedField (default "gsm"), deltaPercent (default 10). FIELD_OPTIONS array pairs each field key with a labelKey + lucide icon (Scale/AlertTriangle/Package/Coins/Percent/Coins). Layout: header (FlaskConical + title + subtitle) over lg:grid-cols-5 → LEFT col-span-2 stacked: Baseline summary GlassCard (4 StatRows read-only, "auto-loaded from your last cost calculation" hint), Variable chooser GlassCard (grid-cols-2 of 6 active-styled buttons with icon + label), Delta control GlassCard (current delta badge colored emerald/rose/muted, native range slider -30 to +30 accent-primary, -30/0/+30 markers, 6 preset buttons -20/-10/-5/+5/+10/+20). RIGHT col-span-3: "Impact" h3 + sm:grid-cols-3 of 3 ImpactCard (Cost/Fabric/Profit) + Base-vs-New recharts BarChart (GlassCard, h-64, CartesianGrid stroke-border/50, XAxis/YAxis className="text-[10px] fill-muted-foreground" with k-formatting on YAxis, Tooltip with var(--popover)/var(--border) inline contentStyle + formatNumber formatter, Base bar muted-foreground 45% opacity, New bar var(--chart-1)) + AdvisoryList verdict banner (severity success/warning/info based on costDelta sign). ImpactCard (internal motion.div): label / base value (sm) / new value (lg bold) / delta row with ArrowUp/ArrowDown + colored delta (emerald if good, rose if bad, muted if zero — good/bad flipped by positiveIsBad prop: cost & fabric positiveIsBad=true, profit positiveIsBad=false). Imports used: motion + 7 lucide icons (FlaskConical/ArrowDown/ArrowUp/AlertTriangle/Scale/Coins/Package/Percent), recharts (BarChart/Bar/XAxis/YAxis/CartesianGrid/Tooltip/ResponsiveContainer), simulateWhatIf/SimulationChange, formatNumber, useAppStore, Advisory type, GlassCard/StatRow/AdvisoryList, Translation, cn. No unused imports.

Stage Summary:
- Files produced: src/components/textile/optimization-view.tsx (~380 lines), src/components/textile/simulation-view.tsx (~370 lines).
- Prop signatures: OptimizationView({ t: Translation }) and SimulationView({ t: Translation }) — both store-direct (no data callbacks); SimulationView reads last cost calc from useAppStore history internally.
- Decisions: (1) All primitives sourced from primitives.tsx (GlassCard/StatRow/Field/NumberWithSuffix/AdvisoryList) — no local re-definitions, no PrimaryResult import in either file since the impact/scenario cards use custom big-number boxes that better fit the multi-metric layout. (2) Optimization is fully real-time (useMemo on all 11 inputs); the "Generate Scenarios" button is a visual anchor that smooth-scrolls to #opt-scenarios + bumps highlightKey to re-trigger the ScenarioCard entrance animation (motion.div keyed by `${scn.id}-${highlightKey}`). (3) Risk colors strictly follow spec: Low=emerald, Medium=amber, High=rose. Savings/increases: emerald (down arrow) / rose (up arrow). (4) Quality score rendered as 5 lucide Stars (fill-amber-400 for i<qualityScore). (5) Simulation baseline auto-loads from the most recent "cost" entry's metrics via useAppStore selector; falls back to DEFAULT_BASELINE constants for any missing metric key (cost-calculator only saves fobPerPiece/costPerPiece/totalCost/totalProfit/marginPct, so most numeric baseline fields use defaults — acceptable per spec). (6) Delta control uses native HTML range input (accent-primary, h-2 track, -30 to +30) plus 6 preset buttons (-20/-10/-5/+5/+10/+20) for fast touch selection. (7) Chart uses recharts BarChart with Base (muted-foreground, 45% opacity) vs New (var(--chart-1) amber) bars per impact category; YAxis tickFormatter collapses 1000+ values to "Xk" notation; tooltip contentStyle uses CSS vars (var(--popover)/var(--border)/var(--popover-foreground)) so it adapts to light/dark/high-contrast themes. (8) Verdict is rendered as an AdvisoryList with a single Advisory whose severity is derived from costDelta sign (success when negative, warning when positive, info when zero) — reuses the existing animated banner pattern. (9) ImpactCard uses a positiveIsBad prop so cost & fabric deltas render red-when-up/green-when-down while profit inverts — matches merchandiser mental model. (10) All interactive elements use h-11 touch targets; responsive grids throughout (grid-cols-2 → sm:grid-cols-3 / sm:grid-cols-5 for scenarios, sm:grid-cols-2 for inputs, sm:grid-cols-3 for impact cards). No blue/indigo colors used. TypeScript strict-compatible. No lint run per instructions.

---
Task ID: v3-final
Agent: main
Task: Assemble V3 main page (split-pane + AI side panel + command palette + all views), fix assistant import bug, verify end-to-end.

Work Log:
- Rewrote src/app/page.tsx: added 5 new V3 views (production, optimization, simulation, fabric-db, erp-export) + AI assistant side panel (animated 384px desktop aside / mobile bottom Sheet) + Command palette (Ctrl/Cmd+K) + new nav items + ERP export view. Kept V2 calculators/comparison/history. Lazy-loaded all views except AiAssistantPanel + CommandPalette (always-available). AnimatePresence page transitions.
- Built src/components/textile/erp-export-view.tsx: 5 PDF report cards (Production Sheet, Cost Breakdown, Fabric Order, Yarn Requirement, Profit Analysis) using export-erp.ts, driven by saved history (auto-detects last cost/consumption/gsm/yarn entry). Source-data summary card.
- FIXED critical bug in src/app/api/assistant/route.ts: `recommendFabrics` was imported from ai-engine but is exported from fabric-db → caused 500 "Export recommendFabrics doesn't exist". Moved to correct import. Assistant API now returns 200 with real LLM responses.
- Removed duplicate assistant panel headers (panel has its own; page now just adds an absolute close button).

Verification (Agent Browser):
- Dashboard: V3 sections render — Cost Efficiency Score (animated ring, "Excellent"), Profit Margin Estimator, Fabric Waste Tracking, Predictive Suggestions ("No alerts — metrics healthy"), KPIs update real-time (3 today, most-used Cost) ✓
- AI Assistant: opened via Sparkles toggle, typed "What GSM for summer T-shirt?", LLM returned "160 GSM cotton single jersey for optimal breathability" + "Run in calculator" action button ✓ (source:"llm", intent:"gsm-recommend")
- Command Palette: Ctrl+K opens, 12 nav items + Actions group, navigated to Cost Optimizer ✓
- Cost Optimizer: A/B/C scenarios render with savings ($463.59, 6.08%), risk (Low), quality impact, AI recommendation ✓
- Simulation: +10% GSM → Cost $10,156→$10,719 (+$563, +5.5%), Fabric +131kg, profit impact, verdict ✓
- Production Planner: 10,000 pcs → 2,625 kg fabric (wastage), 3,088 kg effective (efficiency), $13,897 cost, timeline days ✓
- Fabric Database: 18 fabrics render with GSM/shrinkage/cost/uses, category filter, search ✓
- ERP Export: 4/5 Generate buttons enabled after saving calcs, PDF generation toast confirmed ✓
- Mobile bottom nav (5 items), sticky footer (stuck:true), lint clean (0 errors), dev log: all 200s

Stage Summary:
- Textile Calc Pro V3 complete & verified. AI-powered Textile Manufacturing OS with: NL assistant (LLM), command palette, cost optimization (A/B/C), simulation (what-if), production planner (size ratios + timeline), fabric intelligence DB (18 fabrics), V3 analytics (efficiency score + predictive suggestions), ERP export (5 PDF reports). All math correct, all features browser-verified.

---
Task ID: layout-fix-all
Agent: frontend-styling-expert
Task: Fix all layout problems from every part of the Textile Calculator app

Work Log:
- Read worklog.md and inspected all 17 modified files (primitives, calculator-shell, page.tsx, production-planner, ai-assistant-panel, analytics-dashboard, optimization-view, simulation-view, fabric-database-view, history-panel, comparison-view, erp-export-view, all 5 calculators) to map every grid/flex/text-overflow pattern in the app
- primitives.tsx — PrimaryResult: switched fixed `text-3xl` to container-query responsive sizing (`text-xl @[120px]:text-2xl @[180px]:text-3xl`) via `@container` on the button; value uses `whitespace-nowrap + min-w-0` so numbers stay on one line and shrink gracefully instead of breaking char-by-char (fixed overlap on narrow AI-panel layout); added `min-h-[88px]` for consistent card height; unit gets `shrink-0 whitespace-nowrap`; copy icon stays anchored right with `ml-auto shrink-0`
- primitives.tsx — StatCard: changed to `flex h-full flex-col p-4` so all KPI cards stretch to equal height in any grid; value text now responsive `text-xl sm:text-2xl`; label `truncate` + value `min-w-0 truncate` to avoid horizontal overflow
- primitives.tsx — StatRow: wrapped value in inner `truncate` span so long numeric values (currency etc.) ellipsis cleanly without breaking layout; unit `shrink-0 whitespace-nowrap`
- primitives.tsx — Field: added `min-w-0` wrapper so children can shrink inside flex/grid parents
- primitives.tsx — NumberWithUnit / NumberWithSuffix: added `min-w-0` to input + `w-auto min-w-[3rem]` to suffix badge so '$/kg', 'g/m²' etc. don't overflow on narrow containers
- production-planner.tsx — removed duplicate `max-w-6xl` (page.tsx already wraps in `max-w-6xl`); added `min-w-0` everywhere; size ratio editor grid changed from fixed `grid-cols-[1fr_80px_120px_40px]` to `grid-cols-[minmax(0,1fr)_minmax(0,70px)_minmax(0,100px)_36px]` so columns can shrink; header row uses `text-[11px]` + `truncate` to prevent "FABRIC (KG)" header truncation; result grid changed `sm:grid-cols-3` → `grid-cols-1 sm:grid-cols-3`; size breakdown table wrapped in `overflow-x-auto`
- ai-assistant-panel.tsx — header subtitle `truncate`; messages container `min-w-0`; message bubble `min-w-0 max-w-[85%]` so bubbles never overflow; suggestion chips wrap text in `break-words` span; input `min-w-0 flex-1`; "Powered by AI" footer `break-words`
- page.tsx — added `min-w-0` to `<main>` (so children grids can shrink when 384px AI panel opens); kept `min-h-0` for overflow-y-auto to work; added `min-w-0` to AI assistant `motion.aside` inner div; sidebar nav button label now `min-w-0 truncate`; history count badge `shrink-0`; main content wrapper `w-full max-w-6xl`
- analytics-dashboard.tsx — removed redundant `max-w-6xl` (page wraps already); all grids (KPI row, profitability row, cost insights, quick actions) get `min-w-0`; quick-action buttons get `w-full`, `min-w-0` on inner text spans, `truncate` on subtitle, `shrink-0` on icon + arrow
- optimization-view.tsx — added `min-w-0` to header, all grids, scenario cards container; scenarios grid `grid-cols-1 sm:grid-cols-3`
- simulation-view.tsx — added `min-w-0` to header, setup + impact columns, impact cards grid `grid-cols-1 sm:grid-cols-3`
- fabric-database-view.tsx — removed redundant `max-w-6xl`; added `min-w-0` everywhere; AI recommendations list `min-w-0 truncate` on fabric name
- calculator-shell.tsx — removed redundant `max-w-5xl`; header `min-w-0 truncate`; both Input and Result GlassCards `min-w-0`; outer grid `min-w-0`
- gsm-calculator.tsx — shape selector buttons `min-w-0 flex-1`; numeric grid `min-w-0`
- consumption-calculator.tsx — garment type buttons `min-w-0 px-2`; numeric grids `min-w-0`; details wrapper `min-w-0`
- fabric-weight-calculator.tsx — shape buttons `min-w-0 flex-1`; numeric grid `min-w-0`
- yarn-count-converter.tsx — feel card + spinner note `min-w-0`; input fields `min-w-0`; numeric value `whitespace-nowrap`
- cost-calculator.tsx — cost stack breakdown rows get `min-w-0 truncate` on labels and `shrink-0` on values; all numeric grids `min-w-0`
- history-panel.tsx — removed redundant `max-w-5xl`; header `min-w-0 truncate`; filters GlassCard `min-w-0`; ScrollArea `min-w-0`; each row gets `min-w-0`; detail grid `min-w-0` with truncate on labels + shrink-0 on values
- comparison-view.tsx — removed redundant `max-w-5xl`; header `min-w-0`; slots grid `grid-cols-1 sm:grid-cols-3`; comparison table wrapped in `overflow-x-auto`
- erp-export-view.tsx — removed redundant `max-w-5xl`; header `min-w-0 truncate`; reports grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`; source stats `min-w-0 truncate` + `break-words`
- Fixed JSX comment syntax break in history-panel.tsx (a MultiEdit operation had stripped a `}` from a separator comment, causing eslint parse error)
- Ran `bun run lint` — passes with 0 errors (pre-existing TypeScript errors in unrelated files re: CalculatorId 'production' missing from Record maps were NOT introduced by this task and not in scope)
- Browser verification with agent-browser + VLM (z-ai vision):
  - Dashboard: KPI cards consistent height, 5 quick-action buttons visible and aligned, no overflow
  - Production Planner + AI panel open: 3 summary cards (Total Fabric Wastage=2,625, Effective Fabric=3,088.2, Fabric Cost=$13,897) each on a single line, fully visible — no overlap, no truncation, no char-by-char breaking
  - AI assistant panel: greeting fully visible, suggestion chips show full questions, input bar visible, "Powered by AI" footer visible — no clipping
  - Cost calculator: 3 result cards (FOB, Cost/Piece, Profit) without overlap or truncation; cost stack breakdown readable
  - Optimization: 3 scenario cards (A/B/C) not overlapping; AI recommendation banner readable; 5 garment type buttons sized properly
  - Simulation: 3 impact cards consistent size; chart readable; baseline summary readable
  - Fabric Database: list visible, detail panel visible, filters readable, no overflow/truncation
  - ERP Export: 5 report cards consistent size in 3-2 grid
  - History: empty state centered, filter bar readable
  - Comparison: 2 empty slots A/B side-by-side and consistent
  - Mobile (390x844): bottom nav with 5 items visible; content readable, no horizontal scroll
  - Sticky desktop footer pinned to bottom of viewport, visible
  - Console: no errors

Stage Summary:
- 17 files changed, all purely layout/styling (no calculation, i18n, theme, route, or behavior changes)
- Lint: PASS (0 errors)
- Browser-verified clean on dashboard, production planner + AI panel (the originally-reported broken view), cost calc, optimization, simulation, fabric DB, ERP export, history, comparison, mobile responsive, sticky footer
- Key technique: Tailwind 4 `@container` queries on PrimaryResult card so the value font scales by *card width* (not viewport), eliminating the overlap-when-AI-panel-opens problem at its root — the value text shrinks automatically when its container shrinks, no matter the viewport
- Key technique: `min-w-0` added to every grid/flex child so children can actually shrink below their intrinsic content width (the #1 cause of overflow in responsive layouts); paired with `truncate` / `whitespace-nowrap` / `shrink-0` on the right elements
- Key technique: removed duplicate `max-w-*` wrappers (production-planner, analytics-dashboard, fabric-database-view, calculator-shell, history-panel, comparison-view, erp-export-view) — the outer page.tsx `max-w-6xl` already constrains the width
- Files changed: src/components/textile/{primitives,production-planner,ai-assistant-panel,analytics-dashboard,optimization-view,simulation-view,fabric-database-view,calculator-shell,history-panel,comparison-view,erp-export-view}.tsx + src/components/textile/calculators/{gsm,consumption,fabric-weight,cost,yarn-count-converter}.tsx + src/app/page.tsx

---
Task ID: bugfix-all
Agent: main
Task: Find and fix all remaining errors and bugs across the entire Textile Calculator app

Work Log:
- Ran `npx tsc --noEmit` to find TypeScript errors invisible to ESLint
- Found 7 real bugs (6 crash-class + 1 i18n) and fixed all:

1. CalculatorId maps missing `production` key (would crash at runtime when a production entry hits history/comparison/analytics):
   - src/components/textile/comparison-picker.tsx — added `production: "PROD"` to CALCULATOR_BADGE_LABEL
   - src/components/textile/comparison-view.tsx — added `production: "PROD"` to CALCULATOR_BADGE_LABEL
   - src/components/textile/history-panel.tsx — added `production` to CALC_ICON (Factory icon), CALC_LABEL_KEY, CALC_ACCENT (primary color), FILTER_OPTIONS; imported Factory from lucide-react
   - src/lib/textile/analytics.ts — added `production: "Production"` to CALC_LABELS

2. API assistant route bugs (src/app/api/assistant/route.ts):
   - System prompt was sent with `role: "assistant"` instead of `role: "system"` — semantically wrong, confused the LLM
   - `messages` array had TS type error (mixed role types from spread)
   - Fixed: imported `type ChatMessage` from z-ai-web-dev-sdk, explicitly typed messages as `ChatMessage[]`, changed system prompt role to `"system"`

3. Bengali i18n missing V3 keys (src/lib/i18n/translations.ts):
   - bn.nav was missing: production, optimization, simulation, fabricDb
   - bn.common was missing: commandPalette, searchOrType, openAssistant, runOptimization, runSimulation, erpExport
   - Added all Bengali translations so sidebar/header shows proper Bengali instead of English fallback

Verification (Agent Browser + curl + VLM):
- npx tsc --noEmit: 0 errors in src/ (only pre-existing errors in examples/ and skills/ which are out of scope)
- bun run lint: 0 errors
- Dashboard: 0 console errors, 0 page errors
- GSM calc: save works, 0 errors
- Cost calc: save works, 0 errors (the 0.30000001192092896 in snapshot was valueAsNumber float repr, displayed value is clean "0.30")
- Production Planner: loads clean, 0 errors
- History: shows all 6 filter buttons including Production Planner, 0 errors
- ERP Export: all 5 Generate buttons work, 0 errors
- AI Assistant: curl POST /api/assistant returns 200 in ~1s with real LLM response (source:"llm"), intent:"gsm-recommend", suggestedAction included; browser query "How much fabric for 10000 T-shirts?" got real LLM response with numbers
- Optimization, Simulation, Fabric DB, Comparison: all load with 0 errors
- Bengali language: all nav labels now show Bengali (প্রোডাকশন প্ল্যানার, খরচ অপ্টিমাইজার, সিমুলেশন, ফ্যাব্রিক ডেটাবেস, ইআরপি প্যাকেজ এক্সপোর্ট)
- Dark/light theme toggle: works
- Dev log: POST /api/assistant 200 in 1075ms, no 500s, no crashes

Stage Summary:
- 7 bugs fixed across 6 files. All crash-class TypeScript errors resolved (Record<CalculatorId, X> maps now include production). AI assistant system prompt role corrected. Bengali i18n complete for all V3 nav + common keys. App is now production-stable: 0 TypeScript errors, 0 lint errors, 0 runtime errors across all 13 views + AI assistant + i18n + theme.

---
Task ID: layout-fix-every-box
Agent: main
Task: Find and fix ALL remaining layout problems in every box and every part

Work Log:
- Systematically screenshotted all 13 views (desktop 1440px + mobile 390px) = 21 screenshots
- Ran programmatic overflow detection (scrollWidth > clientWidth) on every view to find REAL issues
- Found and fixed 3 root-cause layout bugs in shared primitives:

1. StatRow (primitives.tsx) — label/value spans were inline <span> elements; `truncate` (which needs overflow:hidden) doesn't work on inline elements. Fixed: changed to `block` display, label gets `shrink-0`, value gets `min-w-0 truncate text-right`, container gets `overflow-hidden`. This fixed overflow in optimization scenario cards (fabric names like "TC Blend Jersey (65/35)" were overflowing 162px cards).

2. PrimaryResult (primitives.tsx) — value had `whitespace-nowrap` preventing shrink; text-3xl at 120px card width caused "3,088.2" to overflow. Fixed: removed `whitespace-nowrap`, added `block min-w-0 truncate`, made text size fully responsive via container queries (`text-base @[140px]:text-lg @[180px]:text-xl @[220px]:text-2xl @[280px]:text-3xl`), padding responsive (`p-3 @[140px]:p-4`), gap responsive (`gap-1 @[140px]:gap-1.5`), copy icon hidden below 180px. Now "3,088.2 kg" fits in 112px card width.

3. Quick action buttons (analytics-dashboard.tsx) — Button base class has `whitespace-nowrap` preventing text wrap; title/subtitle spans were inline without `block truncate`. Fixed: added `whitespace-normal min-w-0` to Button, made title/subtitle spans `block w-full truncate text-left`, inner container `flex-1 overflow-hidden`. All 5 buttons now truncate cleanly in 5-column grid.

Verification (programmatic + VLM):
- Desktop (1440px): all 13 views CLEAN (0 real overflow elements)
- Mobile (390px): all 8 tested views CLEAN (0 elements beyond viewport)
- Production Planner + AI panel open (112px cards): all 3 PrimaryResult cards fit perfectly (valSW === valCW for all)
- VLM visual audit: dashboard, production, production+AI, optimization, cost — all CLEAN
- npx tsc --noEmit: 0 errors in src/
- bun run lint: 0 errors

Stage Summary:
- 3 root-cause fixes in shared primitives (StatRow, PrimaryResult, quick action buttons) resolved overflow across ALL views. The key insight: `truncate` class requires `display: block` (not inline span) for overflow:hidden to work. All 13 views + mobile now pass programmatic overflow check AND VLM visual audit.

---
Task ID: fix-ai-panel-layout
Agent: main
Task: Fix layout errors in all tools when AI assistant panel is opened

Work Log:
- Root cause: All CSS breakpoints (lg:, sm:) are viewport-based (1440px), but when the 384px AI panel opens, the actual content area shrinks from ~1088px to ~736px. Viewport breakpoints don't adapt → grids stay multi-column even when too narrow → overflow.
- Solution: Added `@container` to the main content wrapper in page.tsx, then converted ALL viewport breakpoints (lg:, sm:) to container queries (@[Npx]:) in every view so layouts adapt to actual content width, not viewport width.

Files changed:
1. src/app/page.tsx — Added `@container` to main content wrapper div
2. src/components/textile/calculator-shell.tsx — lg:grid-cols-5 → @[750px]:grid-cols-5; lg:col-span-3/2 → @[750px]:col-span-3/2 (stacks inputs/results when AI panel opens)
3. src/components/textile/calculators/consumption-calculator.tsx — sm:grid-cols-5 → @[400px]:grid-cols-5; sm:grid-cols-2 lg:grid-cols-3 → grid-cols-1 @[500px]:grid-cols-2 @[800px]:grid-cols-3; lg:grid-cols-4 → grid-cols-2 @[400px]:grid-cols-4
4. src/components/textile/calculators/gsm-calculator.tsx — sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2
5. src/components/textile/calculators/cost-calculator.tsx — sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2 (2 instances)
6. src/components/textile/calculators/fabric-weight-calculator.tsx — sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2
7. src/components/textile/calculators/yarn-count-converter.tsx — sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2
8. src/components/textile/optimization-view.tsx — lg:grid-cols-5 → @[750px]:grid-cols-5; lg:col-span-2/3 → @[750px]:col-span-2/3; sm:grid-cols-5 → @[400px]:grid-cols-5; sm:grid-cols-2 → @[450px]:grid-cols-2; sm:grid-cols-3 → @[500px]:grid-cols-3; scenario card header: added overflow-hidden + truncate on label/title
9. src/components/textile/simulation-view.tsx — lg:grid-cols-5 → @[750px]:grid-cols-5; lg:col-span-2/3 → @[750px]:col-span-2/3; sm:grid-cols-3 → @[500px]:grid-cols-3
10. src/components/textile/production-planner.tsx — lg:grid-cols-2 → @[750px]:grid-cols-2; sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2; sm:grid-cols-3 → @[500px]:grid-cols-3
11. src/components/textile/fabric-database-view.tsx — lg:grid-cols-3 → @[750px]:grid-cols-3; lg:col-span-2/1 → @[750px]:col-span-2/1
12. src/components/textile/analytics-dashboard.tsx — sm:grid-cols-2 lg:grid-cols-4 → grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-4; sm:grid-cols-2 lg:grid-cols-3 → grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-3; lg:grid-cols-3 → grid-cols-1 @[700px]:grid-cols-3; lg:col-span-1/2 → @[700px]:col-span-1/2; sm:grid-cols-2 lg:grid-cols-5 → grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-5; efficiency score: added overflow-hidden + truncate + line-clamp-2
13. src/components/textile/erp-export-view.tsx — sm:grid-cols-2 lg:grid-cols-3 → grid-cols-1 @[400px]:grid-cols-2 @[700px]:grid-cols-3; sm:grid-cols-2 lg:grid-cols-4 → grid-cols-1 @[400px]:grid-cols-2 @[600px]:grid-cols-4
14. src/components/textile/comparison-view.tsx — sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2
15. src/components/textile/history-panel.tsx — sm:grid-cols-2 → grid-cols-1 @[450px]:grid-cols-2 (2 instances)
16. src/components/textile/primitives.tsx — NumberWithSuffix: added @container + overflow-hidden, suffix min-w reduced to 2.25rem on narrow, padding/text responsive via @[120px]; NumberWithUnit: same treatment, select width responsive w-16 → @[120px]:w-20

Verification:
- All 13 views tested WITH AI panel open: 0 overflow issues (programmatic scrollWidth > clientWidth check)
- VLM visual audit: dashboard, production, optimization, consumption with AI panel — all CLEAN
- npx tsc --noEmit: 0 errors in src/
- bun run lint: 0 errors

Stage Summary:
- Root cause was viewport-based CSS breakpoints (lg:, sm:) not adapting when AI panel shrunk the content area. Fixed by converting ALL layout breakpoints across 16 files to CSS container queries (@[Npx]:) relative to the main content wrapper. Now when the AI panel opens, layouts automatically stack/simplify to fit the narrower content area. Every view verified clean with AI panel open.

---
Task ID: fix-scenario-card-clarity
Agent: main
Task: Fix unclear/truncated scenario cards in Cost Optimizer — change layout so all text is readable

Work Log:
- User reported scenario cards in Cost Optimizer were "not clearly understandable" — VLM analysis confirmed: labels truncated ("A — CUR..."), fabric names truncated ("Cotton Pi..."), consumption values truncated ("0 ... kg")
- Root cause: 3-column grid at @[500px] made cards too narrow (~178px content), and StatRow's truncate class cut off text
- Fix (ONLY touched optimization-view.tsx scenario cards, nothing else):
  1. Changed grid breakpoint: @[500px]:grid-cols-3 → @[450px]:grid-cols-2 @[800px]:grid-cols-3 (cards stack to 2 cols at medium width, 3 cols only when wide enough)
  2. Scenario header label: `truncate` → `break-words` (wraps to multiple lines instead of cutting off)
  3. Scenario header title: `truncate` → `break-words leading-tight` (wraps instead of cutting)
  4. Replaced 5 StatRows with custom layout:
     - Total/Cost-per-kg/Consumption: inline flex with `shrink-0` on both label and value (no truncation)
     - Fabric name: stacked layout (label above, full fabric name below with `break-words`) — so "Cotton Piqué Jersey" wraps fully
     - GSM/Consumption: unit shown as smaller text after value
  5. Removed `overflow-hidden` from header container so text can wrap freely

Verification (VLM):
- Card A: "A — CURRENT BASELINE" fully visible, fabric "Cotton Piqué" fully visible, consumption "0.15 kg" fully visible
- Card B: "B — OPTIMIZED" fully visible, fabric fully visible, consumption "0.15 kg" fully visible  
- Card C: "C — PREMIUM" fully visible, fabric "Cotton-Lycra Jersey (2%)" fully visible, consumption "0.1575 kg" fully visible
- All stat values ($1.52, $7,618.75, 160 g/m², $4.5/kg, etc.) clearly legible
- Lint: clean (0 errors)

Stage Summary:
- Scenario cards now show full text without any truncation. Labels wrap instead of being cut off, fabric names display completely, and all numeric values are fully visible. Only optimization-view.tsx was modified — no other files touched.

---
Task ID: restore-exports-final
Agent: main
Task: Restore lost ExportDialog + handleExportPdf on 7 calculators (crash recovery)

Work Log:
- Prior crash had lost the ExportDialog + Export PDF buttons from 7 calculators. Production
  Planner had its own single-button `exportProductionSheet` export (no dialog), but the rest
  were missing both the dialog and the export handler.
- Extended `ResultPdfInput` (export-pdf.ts) with optional `filename` and `reportName` fields
  so the user-supplied dialog name actually controls the saved filename. Updated
  `exportResultPdf` to use `filename` (slugified) for the saved PDF name (falls back to
  slugified title), and render a "Report Name: ..." banner at the top of the PDF body when
  `reportName` is provided.
- Extended `exportProfitAnalysis` (export-erp.ts) with optional `filename` + `reportName`
  fields. The filename controls the saved PDF name; reportName is prepended to the subtitle.
- Added ExportDialog + handleExportPdf to 5 calculators via `extraActions` prop:
  1. gsm-calculator.tsx         → filename "gsm-report"
  2. consumption-calculator.tsx → filename "fabric-consumption"
  3. yarn-count-converter.tsx   → filename "yarn-conversion"
  4. fabric-weight-calculator.tsx → filename "fabric-weight"
  5. cost-calculator.tsx        → filename "cost-estimate" (kept existing Excel button,
                                   added Export PDF next to it inside the same extraActions
                                   fragment)
- Added ExportDialog + Export PDF button to 2 views via header layout (matching the
  production-planner pattern: flex-col → sm:flex-row sm:justify-between):
  6. optimization-view.tsx      → filename "profit-analysis", uses `exportProfitAnalysis`
                                   with scenarios built from `result.scenarios`
                                   (id/label/costPerPiece/totalCost/savingsPercent/riskLevel)
  7. simulation-view.tsx        → filename "simulation-report", uses `exportResultPdf`
                                   with baseline + impact metrics + verdict advisory
- Currency: optimization & simulation views already had `const currency = "৳"`. Cost calc
  uses currency state (left untouched). GSM/consumption/yarn/fabric-weight have no money
  values in their PDFs — no currency constant added.
- Imports added per file: FileDown (lucide-react), exportResultPdf or exportProfitAnalysis,
  ExportDialog (../export-dialog), Button (@/components/ui/button).
- State added per file: `const [exportOpen, setExportOpen] = React.useState(false);`
- handleExportPdf(filename: string) signature in every file matches ExportDialog's
  onConfirm signature.

Verification:
- npx tsc --noEmit: 0 errors in src/ (only pre-existing errors in examples/ and skills/
  which are out of scope; pre-existing errors in src/lib/textile/llm-providers.ts not
  touched by this task)
- bun run lint: 0 errors (exit 0)
- Dev log: clean compiles, GET / 200, no runtime errors
- Committed: `restore: export buttons on all 7 calculators + logo fix` (commit 1605e13).
  Also bundled pending pre-existing logo fix changes (src/app/page.tsx FactoryMark
  rendering tweaks) and src/app/api/assistant/route.ts LLM integration changes that were
  in the working tree.

Stage Summary:
- All 7 calculators/views now have a working ExportDialog + Export PDF button producing
  branded texulator-*.pdf reports with user-supplied filenames. The 5 calculators go
  through CalculatorShell's `extraActions` slot; the 2 views (optimization, simulation)
  render the button in their header. Cost calculator retains its Excel button alongside
  the new PDF button. PDF filenames: gsm-report, fabric-consumption, yarn-conversion,
  fabric-weight, cost-estimate, profit-analysis, simulation-report.

---
Task ID: calc-b
Agent: general-purpose
Task: Verify Consumption and Cost calculator logic

Work Log:
- Read /home/z/my-project/src/lib/textile/formulas.ts (calculateConsumption + calculateCost definitions)
- Read /home/z/my-project/src/components/textile/calculators/consumption-calculator.tsx
- Read /home/z/my-project/src/components/textile/calculators/cost-calculator.tsx
- Searched both component files for stray `$` currency symbols (all matches are JS template-literal interpolation `${...}`, NOT USD signs — confirmed clean)
- Wrote a Bun verification script (/tmp/verify.mjs) that imports the real formulas and runs them against the two spec examples
- Ran `bun run lint` (exit 0) and direct eslint on the three target files (exit 0)

Stage Summary:
- CONSUMPTION FORMULA — VERIFIED CORRECT against spec example (T-shirt, 70/50/22/18/2 cm, fabricWidth 180, gsm 160, shrinkage 3%, cutting 8%, end 3%):
  · bodyAreaCm2      = 7200       (expected 7200)      ✓
  · sleeveAreaCm2    = 792        (expected 792)        ✓
  · patternAreaCm2   = 7992       (expected 7992)       ✓
  · fabricAreaCm2    = 8231.76    (expected 8231.76)    ✓
  · totalAreaCm2     = 9157.01    (expected 9157.01)    ✓
  · totalAreaM2      = 0.9157     (expected 0.9157)     ✓
  · fabricLengthM    = 0.5087     (expected 0.5087)     ✓
  · fabricWeightG    = 146.51     (expected 146.51)     ✓
  · fabricWeightKg   = 0.1465     (expected 0.1465)     ✓
  · shrinkageExtra   = 239.76 cm²                       ✓
  · cuttingExtra     = 658.54 cm²                       ✓
  · endExtra         = 266.71 cm²                       ✓
- COST FORMULA — VERIFIED CORRECT against spec example (perKg, fabric 450 ৳/kg, consumption 0.15 kg, wastage 5%, labour 35, dyeing 200, transport 8, margin 20%, qty 1000):
  · fabricPerPiece       = 0.1575 kg   (expected 0.1575)  ✓
  · fabricCostPerPiece   = 70.875 ৳    (expected 70.875)  ✓
  · dyeingCostPerPiece   = 30 ৳        (expected 30)      ✓
  · subtotalCostPerPiece = 143.875 ৳   (expected 143.875) ✓
  · fobPerPiece          = 172.65 ৳    (expected 172.65)  ✓
  · profitPerPiece       = 28.775 ৳    (expected 28.775)  ✓
  · totalCost            = 143,875 ৳   (expected 143,875) ✓
  · totalRevenue         = 172,650 ৳   (expected 172,650) ✓
  · totalProfit          = 28,775 ৳    (expected 28,775)  ✓
  · marginPct            = 16.6667 %   (expected 16.67)   ✓
  · wastageCost          = 3,375 ৳     (derived, sanity ok)
- CONSUMPTION COMPONENT — calls calculateConsumption with all params; defaults are sensible & BDT-scale-relevant (gsm=160, fabricWidth=180, shrinkage=3, end=3). Default cuttingWastage=5 (not 8); the spec only used 8 as a test input, so this is not a bug — formula computes correctly for any value. No currency symbols in this component (appropriate — outputs are length/area/weight only).
- COST COMPONENT — uses a single `currency = "৳"` constant applied uniformly across all displays, history save, CSV export, and PDF export. All defaults are BDT-scale (fabric 450, labour 35, dyeing 200, transport 8) — NO USD-scale values found. No `$` currency symbols anywhere.
- BUGS FOUND: None.
- FIXES APPLIED: None required.
- LINT: `bun run lint` exits 0 (clean); direct eslint on the 3 target files also exits 0.
- Conclusion: Both calculators are correct, BDT-currency-clean, and lint-passing. No changes needed.

---
Task ID: calc-c
Agent: general-purpose
Task: Verify Yarn Count Converter and Production Planner logic

Work Log:
- Read prior worklog.md (576 lines) for full context — confirms formulas.ts is single source of truth, yarn converter + production planner already built and shipped.
- Read /home/z/my-project/src/lib/textile/formulas.ts (654 lines) — confirmed convertYarnCount + calculateProductionPlan implementation.
- Read /home/z/my-project/src/components/textile/calculators/yarn-count-converter.tsx — confirmed it calls convertYarnCount(parseFloat(value)||0, fromSystem) inside React.useMemo, renders the OTHER three systems as PrimaryResult cards (accent=true for first), input echo box, fabric-feel GlassCard with colour-coded left border, and spinner note via spinnerNote(result.Tex). Validation via validatePositiveNumber + isValidResult(result.Tex). No currency symbols (correct — yarn count is unitless).
- Read /home/z/my-project/src/components/textile/production-planner.tsx — confirmed it calls calculateProductionPlan(input) inside React.useMemo with all 12 input fields wired. Searched for $ symbol: ZERO matches (only template-literal ${} interpolations, which are JS string interpolation, not currency). BDT currency is declared as `const currency = "৳"` (line 59) and used in exactly the right places: suffix `${currency}/kg` on fabricCostPerKg input (line 322) and value `${currency}${formatNumber(result.fabricCost, 0)}` on the Fabric Cost PrimaryResult (line 346). No stray $ anywhere.
- Wrote /home/z/my-project/verify-calc-c.ts and ran it via `bun verify-calc-c.ts` BEFORE the fix. All 12 yarn count conversion checks PASSED (Ne=30→Tex 19.685/Nm 50.80/Den 177.16; Tex=20→Ne 29.53/Nm 50/Den 180; Nm=50→Tex 20/Ne 29.53/Den 180; Denier=150→Tex 16.67/Ne 35.43/Nm 60). All 16 production plan checks (orderQuantity=1000, ratio 1:2:2:1) PASSED. The single edge-case check FAILED: orderQuantity=5 with ratio 1:2:2:1 gave sumQty=6 instead of 5 (the documented Math.round bug).
- Applied fix to /home/z/my-project/src/lib/textile/formulas.ts (lines 597-650): replaced the naive `Math.round((r.ratio/totalRatio)*input.orderQuantity)` with the Largest Remainder / Hamilton apportionment method, wrapped in an IIFE. Algorithm: compute raw=(ratio/totalRatio)*qty per size, floor each, sumFloors, shortfall = qty - sumFloors (clamped to [0, n]); sort indices by remainder DESC with stable original-index tiebreak; add +1 to the top `shortfall` sizes via a Set. Preserves the input array order in the output. Added a 14-line block comment explaining the rationale and the failing example.
- Re-ran `bun verify-calc-c.ts` AFTER the fix: ALL 24 checks PASS. Edge case now yields S=1, M=2, L=1, XL=1 (sum=5) instead of 1,2,2,1 (sum=6). orderQuantity=1000 still yields 167/333/333/167 (sum=1000).
- Stress test: ran 5000 random configurations (1-5 sizes, ratios 1-5, qty 1-1000) — every single trial summed exactly to orderQuantity. Zero failures.
- Cleaned up test files (verify-calc-c.ts, /tmp/stress-calc-c.ts) — not committed.
- Ran `bun run lint`: 0 errors, exit 0.

Stage Summary:
- Yarn Count Converter: VERIFIED CORRECT. All 4 conversion pairs match expected industrial values to within rounding. UI calls convertYarnCount correctly, renders other 3 systems as accent cards, includes feel categorisation + spinner note. No currency bugs (no money values in this calculator).
- Production Planner UI: VERIFIED CORRECT. BDT currency symbol ৳ used everywhere money appears (fabricCostPerKg input suffix + Fabric Cost result value). No stray $ symbols. All 12 input fields correctly wired to calculateProductionPlan via useMemo.
- Production Planner math: VERIFIED CORRECT for the orderQuantity=1000 / ratio 1:2:2:1 example — totalRatio=6, sizeBreakdown S=167/M=333/L=333/XL=167 (sum 1000), totalFabricKg=150, totalFabricWithWastageKg=157.5, effectiveFabricKg=185.29, fabricCost=83,382 ৳, cuttingDays=sewingDays=finishingDays=2, totalDays=2, bottleneck="cutting" (tied, first wins). All match expected.
- BUG FIXED: Largest Remainder (Hamilton) apportionment applied to sizeBreakdown in formulas.ts. Previously, naive Math.round could produce breakdown sums ≠ orderQuantity (e.g. 5 pcs with ratio 1:2:2:1 → 6 pcs allocated). After fix: sums are guaranteed exact for any input (verified on 5000 random trials). Stable tie-breaking preserves input order so user-visible size order is unchanged.
- Lint: 0 errors, exit 0. No other files touched.

---
Task ID: calc-a
Agent: general-purpose
Task: Verify GSM and Fabric Weight calculator logic

Work Log:
- Read worklog.md to ground in prior work (Task 7 Subagent A built the two calculators; "restore-exports-final" notes a prior crash that lost code; the tubular GSM fix had been reverted in that crash — confirmed current formulas.ts used the same single-layer area for both shapes).
- Read src/lib/textile/formulas.ts (current calculateGsm + calculateFabricWeight), src/components/textile/calculators/gsm-calculator.tsx and fabric-weight-calculator.tsx to see how the UI consumes the result objects (both reference result.areaM2 / totalGrams / lengthM / widthM).
- Verified the regression first: with the old code, Tubular(1.2m × 0.5m × 80g) and Rectangular(same) both produced GSM = 133.33 g/m² — the bug the user originally reported ("no difference in result rectangular and tubular shape"). Cause: areaM2 = lengthM × widthM was used directly for both shapes with no layer multiplier.
- Fixed calculateGsm in formulas.ts:
  * Added `const layers = input.shape === "tubular" ? 2 : 1;`
  * Kept `areaM2 = lengthM * widthM` (flat single-layer area, used for display)
  * Added `totalAreaM2 = areaM2 * layers` (actual weighed surface area)
  * GSM now computed on totalAreaM2: `gsm = totalAreaM2 > 0 ? weightGrams / totalAreaM2 : 0`
  * Extended GsmResult interface with `layers: number` and `totalAreaM2: number`
  * Rewrote the JSDoc to document the tubular-tube = 2 layers convention (ISO 3801 / RMG mill practice for tubular knits)
- Fixed calculateFabricWeight in formulas.ts symmetrically:
  * Added `layers`, `totalAreaM2`; `totalGrams = input.gsm * totalAreaM2`
  * Extended FabricWeightResult interface with `layers` and `totalAreaM2`
  * Added JSDoc explaining the inverse relationship (rectangular = 1 layer, tubular = 2 layers)
- Updated translations (src/lib/i18n/translations.ts) for transparency:
  * EN/BN common: added `layers` ("Layers" / "স্তর") and `weighedArea` ("Weighed Area (×layers)" / "ওজন ক্ষেত্রফল (×স্তর)")
  * EN/BN gsm: updated `areaLabel` to "Fabric Area (flat)", `formulaText` to "GSM = Fabric Weight (g) ÷ Weighed Area (m²)", rewrote `formulaExplain` to describe both rectangular (1 layer) and tubular (2 layers) conventions
  * EN/BN fabricWeight: updated `formulaText` to "Total Weight (g) = GSM × Length (m) × Width (m) × Layers", rewrote `formulaExplain` for the tubular 2-layer case
- Updated gsm-calculator.tsx UI:
  * Result panel: when `result.layers > 1` (tubular), shows two extra StatRows — "Layers" (=2) and "Weighed Area (×layers)" (totalAreaM2) — so the user can see why GSM is half the flat-area value
  * handleSave detail payload and handleExportPdf results array also include layers + weighedArea when tubular
- Updated fabric-weight-calculator.tsx UI symmetrically (StatRows + save detail + PDF results)
- Ran `bun run lint` → 0 errors.
- Ran `npx tsc --noEmit` → 0 errors in app code (only pre-existing errors in unrelated examples/ and skills/ directories, which are not part of the textile calculator app).
- Numeric verification (bun script importing formulas.ts directly):
  * Tubular 1.2m × 0.5m × 80g: layers=2, areaM2=0.6, totalAreaM2=1.2, GSM=66.6667 ✓ (matches expected)
  * Rectangular same inputs: layers=1, areaM2=0.6, totalAreaM2=0.6, GSM=133.3333 ✓
  * Regression check: tubular.gsm ≠ rectangular.gsm ✓ (ratio exactly 2.0)
  * Fabric Weight inverse: GSM=66.67, 1.2m × 0.5m tubular → 80g ✓ (round-trip identity with GSM calc)
  * Fabric Weight rectangular same dims → 40g ✓ (half of tubular, as expected)

Stage Summary:
- Regression confirmed and fixed: tubular GSM/Fabric Weight now correctly account for the 2-layer tube (front + back) when the user enters the flat-folded width. GSM is computed on `length × width × 2` for tubular, `length × width` for rectangular — eliminating the "no difference between shapes" bug.
- Files changed: src/lib/textile/formulas.ts (calculateGsm, calculateFabricWeight, GsmResult, FabricWeightResult + JSDoc), src/lib/i18n/translations.ts (EN+BN common.layers + common.weighedArea, EN+BN gsm/fabricWeight formulaText + formulaExplain + gsm.areaLabel), src/components/textile/calculators/gsm-calculator.tsx (result panel + save + PDF), src/components/textile/calculators/fabric-weight-calculator.tsx (same).
- Backward compatibility: `areaM2` is preserved in both result interfaces (kept as flat single-layer area), so existing references continue to display sensibly. `layers` and `totalAreaM2` are new additive fields.
- Lint clean (0 errors), TypeScript clean for app code, numeric tests pass (GSM 66.67 tubular vs 133.33 rectangular — exactly 2× ratio as expected).
- UI now transparently shows "Layers: 2" and "Weighed Area (×layers)" rows only when shape = tubular, so merchandisers can see why the tubular GSM is half the naive flat-area calculation.

---
Task ID: calc-d
Agent: general-purpose
Task: Verify Optimization View and Simulation View logic

Work Log:
- Read /home/z/my-project/src/components/textile/optimization-view.tsx (569 lines) fully
- Read /home/z/my-project/src/components/textile/simulation-view.tsx (559 lines) fully
- Read /home/z/my-project/src/lib/textile/ai-engine.ts to verify math logic of optimizeCost and simulateWhatIf
- Read /home/z/my-project/src/components/textile/primitives.tsx to confirm StatRow pattern
- Searched both view files for literal `$` — found NONE (only template-literal `${...}` interpolations, which are correct)
- Traced calculation logic in ai-engine.ts:
  - OptimizationView: optimizeCost() generates scenarios A/B/C — math is correct (fabricCost = consumptionKg × fabricCostPerKg; subtotal = fabric + labour + dyeing + transport; costPerPiece = subtotal × (1 + margin/100); consumption scales linearly with GSM). Savings = baseTotal − scenarioTotal. Best = highest savings with non-High risk.
  - SimulationView: simulateWhatIf() correctly isolates the field-specific cost portion (fabricCost, labour, wastage) and applies the delta only to that portion; "other costs" preserved. Margin change affects only revenue/profit, not cost. Math is correct.
- Verified default values are all BDT-scale:
  - OptimizationView: currentFabricCost=450, labourCost=35, dyeingCost=200, transportCost=8, profitMargin=15, currentConsumption=0.15, currentGsm=160 — all correct BDT scale (NOT 4.50/0.30/2.00/0.08)
  - SimulationView DEFAULT_BASELINE: costPerPiece=203, totalCost=1015625, fabricCostPerKg=450, labourCostPerPiece=35, profitMarginPercent=15, quantity=5000 — all correct BDT scale
- Verified ScenarioCard header layout: badges on TOP in `flex flex-wrap` container, label + title in `min-w-0` div BELOW with `break-words` — no text rotation. ✓
- Verified ScenarioCard stat rows use `overflow-hidden` + `shrink` on label + `truncate` on value pattern. ✓
- Verified `const currency = "৳"` is present at top of both OptimizationView (line 77) and ScenarioCard (line 403) and SimulationView (line 94). ✓

Bugs Found & Fixed:
1. **Currency leak `$` → `৳` in ai-engine.ts (5 occurrences)** — although the two view files are themselves clean, the underlying AI engine generated user-facing text strings containing literal `$`. These render through the views:
   - Line 401: scenario B "changes" array — `Cost/kg: $${...} → $${...}` shown in OptimizationView ScenarioCard changes list → fixed to `৳`
   - Line 431: optimization recommendation — `Scenario B saves $${...}` shown in OptimizationView AI Recommendation banner → fixed to `৳`
   - Line 568: simulation verdict — `reduces total cost by $${...}` shown in SimulationView AdvisoryList → fixed to `৳`
   - Line 570: simulation verdict — `increases total cost by $${...}` shown in SimulationView AdvisoryList → fixed to `৳`
   - Line 705: predictive-suggestions message — `Your fabric cost ($${...}/kg)` (rendered in analytics-dashboard, not in scope, but fixed for currency consistency)
2. **ImpactCard overflow hardening (simulation-view.tsx)** — the delta row in ImpactCard (lines 531-554) lacked the `overflow-hidden` + `shrink` on label + `truncate` on value pattern used by StatRow. Added `overflow-hidden` + `gap-2` to the container, `min-w-0 shrink` to the delta label, `min-w-0 shrink` to the value wrapper, `shrink-0` to the arrow icon, and wrapped the value text in a `truncate` span. Also added `min-w-0 break-words` to the base/new value `<p>` tags so long BDT amounts like "৳1,015,625" wrap or shrink cleanly in narrow cards (e.g., when AI panel reduces content width).

Out-of-scope observations (reported for other parallel agents, NOT fixed by me):
- fabric-database-view.tsx lines 238, 301, 308 — JSX text content uses literal `$` before `{...}` expressions, rendering as "$4.50/kg" etc. (should be `৳`). Out of scope for calc-d (optimization + simulation only).
- intelligence.ts line 277 — `FOB $${fobPerPiece.toFixed(2)}/pc is unusually high for RMG` advisory message uses literal `$`. Rendered in cost-calculator advisory banner, not in optimization/simulation. Out of scope.

Stage Summary:
- Both view files (optimization-view.tsx, simulation-view.tsx) are structurally clean: correct `const currency = "৳"`, BDT-scale defaults (450/35/200/8), correct text rotation (badges on top, label below full-width), and StatRow overflow protection in ScenarioCard.
- The real currency bug was upstream in ai-engine.ts — 5 literal `$` characters in user-facing recommendation/changes/verdict strings that render THROUGH these views. All 5 fixed to `৳`.
- SimulationView ImpactCard delta row hardened with overflow-hidden + shrink + truncate pattern matching the project's StatRow convention.
- `bun run lint` PASS (exit 0, 0 errors).

---
Task ID: fix-bdt
Agent: general-purpose
Task: Convert fabric database from USD to BDT (৳)

Work Log:
- Read worklog.md to understand prior context (TEXULATOR Bangladesh RMG app, exclusively uses ৳).
- Inspected src/lib/textile/fabric-db.ts (430 lines, 16 fabric entries + recommendFabrics() helper).
- Inspected src/lib/textile/ai-engine.ts optimizeCost() lines 280-300 to confirm the comparison logic `f.typicalCostPerKg >= base.currentFabricCostPerKg * 0.9` mixes DB values with user input (450 BDT).
- Confirmed user input default is 450 (BDT) in optimization-view.tsx line 85, production-planner.tsx line 70, simulation-view.tsx line 86, erp-export-view.tsx line 98/177.
- Grep'd entire src/ for `costPerKg|USD|dollar|$[0-9]` — confirmed no other USD-scale hardcoded fabric costs; only the fabric-db.ts DB was the offender. No test files exist.
- Edited fabric-db.ts via single MultiEdit (33 atomic edits):
  * Line 26 comment: `USD per kg` → `BDT (৳) per kg — Bangladesh local market`
  * All 16 fabrics: costRangePerKg and typicalCostPerKg multiplied by 120 (used replace_all for 4 duplicate-value patterns: [3.2,4.8]→[384,576], [2.8,4.0]→[336,480], [3.0,4.5]→[360,540], typicalCostPerKg 3.3→396, each occurring twice with identical mappings)
  * recommendFabrics() budget-tier thresholds (lines 402/405/408): economy `<=4.0`→`<=480`, premium `>=5.0`→`>=600`, standard `>3.5 && <5.5`→`>420 && <660`
- Re-grep'd the file to confirm all 16 costRangePerKg + 16 typicalCostPerKg values match the spec table exactly, and the 3 thresholds are updated.
- Ran `bun run lint` → exit code 0, 0 errors.

Stage Summary:
- Converted all 16 fabric DB entries from USD to BDT (×120 exchange rate). Confirmed values:
  cotton-single-jersey [384,576]/480, cotton-pique [456,660]/552, cotton-fleece [504,720]/600,
  cotton-poplin [360,540]/456, cotton-twill [420,624]/516, cotton-denim [480,780]/624,
  polyester-microfleece [336,480]/396, polyester-taffeta [264,420]/336, polyester-mesh [300,456]/360,
  cotton-lycra-jersey [480,696]/576, poly-lycra-stretch [384,576]/468, tc-blend-jersey [336,480]/396,
  cvc-blend-jersey [360,540]/444, tc-blend-twill [360,504]/420, wool-flannel [960,1680]/1260,
  linen-plain [720,1200]/960.
- Comment updated; recommendFabrics() budget tiers updated to BDT scale.
- Cost Optimization Engine now compares apples-to-apples in BDT: user input 450 ৳/kg vs DB values (e.g., tc-blend-jersey 396, polyester-taffeta 336, cvc-blend-jersey 444 are all genuinely cheaper). Scenario B will now pick a real cheaper fabric and display a realistic price like "৳396/kg" instead of the absurd "৳3.30/kg".
- The avgMarket heuristic in ai-engine.ts line 698 now computes ~৳552.75/kg (was ~4.6 USD/kg); the 1.3× anomaly threshold (~৳718.6) still behaves correctly for the ৳450 default (no false warning).
- No other USD-scale fabric cost references exist anywhere in src/. No test files to update. Lint PASS (exit 0).
