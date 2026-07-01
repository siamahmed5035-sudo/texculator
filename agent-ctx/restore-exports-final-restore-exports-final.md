# Task: restore-exports-final — Restore lost ExportDialog + handleExportPdf on 7 calculators

## Context
A prior crash lost the export buttons (ExportDialog + handleExportPdf) from 7 calculators.
Production Planner already has them (uses `exportProductionSheet` directly — single button, no dialog).
Cost Calculator already has an Excel export button via `extraActions`.

## Plan
1. Extend `ResultPdfInput` (export-pdf.ts) with optional `filename` and `reportName` so the
   `ExportDialog`-supplied slug actually controls the saved filename.
2. Extend `exportProfitAnalysis` (export-erp.ts) with optional `filename` for the same reason
   (optimization-view uses this exporter, not `exportResultPdf`).
3. For each of 5 calculators (GSM, consumption, yarn, fabric-weight, cost): add
   `FileDown`, `exportResultPdf`, `ExportDialog`, `Button` imports; add `exportOpen` state;
   add `handleExportPdf(filename)` that builds a `ResultPdfInput`; render `<ExportDialog>` and
   an "Export PDF" button inside `extraActions` (for cost: alongside the existing Excel button).
4. For optimization-view & simulation-view: render the ExportDialog + Export PDF button in the
   header (next to the title). Optimization uses `exportProfitAnalysis` with scenarios built from
   `result.scenarios`; Simulation uses `exportResultPdf`.
5. `currency = "৳"` already exists in optimization/simulation views. Cost has `currency` as state
   (don't add a const). GSM/consumption/yarn/fabric-weight have no money values — skip currency.
6. Verify: `npx tsc --noEmit` and `bun run lint` clean; then commit.

## Files to modify
- src/lib/textile/export-pdf.ts
- src/lib/textile/export-erp.ts
- src/components/textile/calculators/gsm-calculator.tsx
- src/components/textile/calculators/consumption-calculator.tsx
- src/components/textile/calculators/yarn-count-converter.tsx
- src/components/textile/calculators/fabric-weight-calculator.tsx
- src/components/textile/calculators/cost-calculator.tsx
- src/components/textile/optimization-view.tsx
- src/components/textile/simulation-view.tsx
