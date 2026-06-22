# Task 7 — Subagent A — Upgrade GSM + Fabric Weight calculators

## Scope
Rewrote two calculator components (complete overwrite):
- `src/components/textile/calculators/gsm-calculator.tsx`
- `src/components/textile/calculators/fabric-weight-calculator.tsx`

## API surface used (do not redefine)
- `primitives.tsx`: `GlassCard`, `PrimaryResult`, `StatRow`, `ResultGroup`, `AdvisoryList`, `Field`, `NumberWithUnit`, `NumberWithSuffix`
- `calculator-shell.tsx`: `CalculatorShell` — accepts `advisories` and `extraActions` props
- `area-diagram.tsx`: `AreaDiagram` — props `{ lengthM, widthM, shape, labelLength, labelWidth }`
- `formulas.ts`: `calculateGsm`, `calculateFabricWeight`, `formatNumber`, `LENGTH_UNITS`, `WEIGHT_UNITS`, types `FabricShape`, `LengthUnit`, `WeightUnit`, `HistoryEntry`
- `intelligence.ts`: `checkGsmRealism`, `detectUnitMistakes`, `FABRIC_TYPE_GSM`

## GSM Calculator
- Inputs: weight (NumberWithUnit + WEIGHT_UNITS), length (NumberWithUnit + LENGTH_UNITS), width (NumberWithUnit + LENGTH_UNITS), shape toggle (rectangular/tubular), fabric type select (FABRIC_TYPE_GSM with "select…" placeholder)
- Real-time calc via `useMemo(() => calculateGsm({...with shape}))`
- Result: `PrimaryResult` (GSM, "g/m²") + StatRows for area/weight/length/width
- AreaDiagram in inputs card (conditional: length>0 && width>0)
- Advisories: `checkGsmRealism(gsm, fabricType||undefined)` + `detectUnitMistakes({weight,length,width,units})`
- Save metrics: `{ gsm, area }`
- Defaults: 50g / 1m / 1m / rectangular / ""

## Fabric Weight Calculator
- Inputs: gsm (NumberWithSuffix "g/m²"), length (NumberWithUnit), width (NumberWithUnit), output unit (select: kg/g/lb/oz), shape toggle
- Real-time calc via `useMemo(() => calculateFabricWeight({...with shape}))`
- Result: `PrimaryResult` (totalWeight, outputUnit) + StatRows for grams/area/length/width
- AreaDiagram in inputs card
- Advisories: `checkGsmRealism(gsm)` + `detectUnitMistakes` on width/length (weight nulled)
- Save metrics: `{ gsm, totalWeight, totalGrams }`
- Defaults: 180 g/m² / 100m / 1.5m / kg / rectangular

## Style notes (carry forward to other subagents)
- Shape toggle button active class: `h-11 flex-1 rounded-md border border-primary bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors`
- Shape toggle button inactive class: `h-11 flex-1 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted transition-colors`
- Use `aria-pressed={active}` for toggle accessibility
- Native `<select>` styling baseline: `h-11 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`
- saveKey = `JSON.stringify({allInputs})` to drive the CalculatorShell saved-state reset effect
- Field pairs use `grid gap-4 sm:grid-cols-2` for responsive layout
- Imports must be lint-clean: removed unused `WEIGHT_UNITS` import from fabric-weight file
