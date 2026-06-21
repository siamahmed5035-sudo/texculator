# Task ID 8 — Subagent B — Upgrade Consumption + Yarn Calculators

## Files Written
1. `/home/z/my-project/src/components/textile/calculators/consumption-calculator.tsx` (full rewrite)
2. `/home/z/my-project/src/components/textile/calculators/yarn-count-converter.tsx` (full rewrite)

## What was built

### Consumption Calculator
- 5-button garment selector (tshirt/polo/hoodie/pants/custom) — `grid grid-cols-2 sm:grid-cols-5`, active style `border-primary bg-primary text-primary-foreground`
- 6 dimension inputs (bodyLength, chestWidth, hemAllowance, sleeveLength, sleeveWidth, fabricWidth) — all `NumberWithSuffix` with "cm" suffix, in `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`
- Advanced group (dashed bordered, lg:grid-cols-4): gsm (g/m²), shrinkage/cuttingWastage/endWastage (%)
- `useMemo` builds `GarmentDimensions` inline (hoodAreaCm2 = 1400 when garmentType === "hoodie", else 0); deps = garmentType + all 10 field strings
- Result: `PrimaryResult` for fabricLengthM (m) + `PrimaryResult` for fabricWeightKg (kg, accent=false) + `StatRow` block (patternArea cm² / fabricArea cm² / totalArea m²)
- Wastage breakdown: `GlassCard` with amber left-border, showing shrinkageExtra / cuttingExtra / endExtra (cm²) via `StatRow`
- Advisories: `suggestYarnForGarment(garmentType)` → info Advisory "Suggested yarn range"; plus `checkGsmRealism(gsm)`; passed to CalculatorShell via `<AdvisoryList advisories=... label=... />`
- Save metrics: `{ gsm, fabricLength, fabricWeightKg }`
- Reset defaults: tshirt, 70/50/2/22/18, fabricWidth 180, gsm 160, shrinkage 3, cutting 5, end 3
- Scissors icon

### Yarn Count Converter
- Value input (h-11 large) + fromSystem select (YARN_SYSTEMS with value+label+fullName)
- `useMemo` calls `convertYarnCount(parseFloat(value)||0, fromSystem)` → result has Ne/Nm/Tex/Denier/feel
- Result: 3 `PrimaryResult` cards for the OTHER systems (accent=true only for first), label `${s.value} · ${s.fullName}`, value `formatNumber(result[s.value])`
- Dashed echo box showing input value + system
- Fabric Feel card: `GlassCard` with colored left border (sky/emerald/amber/orange/rose/violet by feel category) + colored bold label, description, uses stacked
- Spinner note: muted info box with `Info` icon, label `t.yarn.spinnerNote`, body = `spinnerNote(result.Tex)`
- Advisories: `checkYarnRealism(parseFloat(value)||0, fromSystem)` → `AdvisoryList`
- Save metrics: `{ Tex, Ne, Nm, Denier }`
- Reset defaults: value 30, fromSystem "Ne"
- GitCompareArrows icon

## Style/Convention Decisions
- Imported `Field`, `NumberWithSuffix`, `PrimaryResult`, `StatRow`, `ResultGroup`, `AdvisoryList`, `GlassCard` all from `../primitives` (fixed prior broken imports from `calculator-shell` which only exports `CalculatorShell`)
- `CalculatorShell` imported from `../calculator-shell`
- Advisory type imported as type-only from `@/lib/textile/intelligence`
- All inputs are touch-friendly (h-11 via `NumberWithSuffix` primitive + explicit h-11 on value input)
- Responsive grids per spec
- No unused imports

## Notes for downstream agents
- The `metrics` field is populated on save — analytics engine can use `gsm`, `fabricLength`, `fabricWeightKg` (consumption) and `Tex/Ne/Nm/Denier` (yarn)
- Advisory IDs: "yarn-suggest" (info, consumption) — do not collide with GSM/cost advisory IDs
- Worklog appended at `/home/z/my-project/worklog.md`
