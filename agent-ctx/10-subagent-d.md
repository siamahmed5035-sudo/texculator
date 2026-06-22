# Task ID 10 — Subagent D: Analytics Dashboard + History Panel

## Files produced / modified
- `/home/z/my-project/src/components/textile/analytics-dashboard.tsx` (NEW)
- `/home/z/my-project/src/components/textile/history-panel.tsx` (REWRITTEN)

## Summary
Built the upgraded analytics dashboard that replaces `overview.tsx` as the landing view, plus a fully upgraded history panel with filters, search, and comparison actions.

### Analytics Dashboard (`analytics-dashboard.tsx`)
- `"use client"`, props `{ t: Translation; onNavigate: (view: View) => void }`
- Reads `history` from `useAppStore`, computes `computeAnalytics(history)` via `useMemo`
- Hero: `GlassCard` with `hero-glow` + `grid-bg` classes, ISO 3801 / ASTM D1059 badge, title + subtitle
- KPI row (sm:grid-cols-2 lg:grid-cols-4) of animated `StatCard`s:
  - totalToday (amber, CalendarDays, delay 0)
  - totalAllTime (primary, History, delay 0.05)
  - mostUsed (emerald, Trophy, delay 0.1)
  - avgGsm (violet, Scale, delay 0.15) with `formatNumber` + "g/m²" unit
- Second row (lg:grid-cols-3):
  - Cost insights GlassCard (col-span-1): StatRows for totalOrderCost (¥/$ formatNumber), avgFob, costOrders — "—" when costEntries===0
  - Usage chart GlassCard (col-span-2): recharts `BarChart` layout="vertical" of `usageBreakdown` (X=count, Y=label), CartesianGrid, ChartTooltip/ChartTooltipContent, Bar fill `var(--chart-1)` radius `[0,4,4,0]`, height 220px, noActivity fallback
- Recent activity timeline GlassCard: a.recent.slice(0,6), each row has a coloured dot + Badge (gsm→amber, consumption→emerald, yarn→rose, fabric-weight→violet, cost→sky), title, mono summary, `formatDistanceToNow` relative time
- Quick actions row: 3 outline buttons (newGsm/newCost/newConsumption) each with icon + label + sub-label + ArrowRight, calling onNavigate

### History Panel (`history-panel.tsx`)
- `"use client"`, props `{ t: Translation }` only (reads from store directly)
- Uses `useAppStore` selectors: `history`, `removeEntry`, `clearHistory`, `setComparison`
- Header: title + filtered/total count + Export CSV (exportHistoryCsv) + Export PDF (exportHistoryPdf) + Clear All (AlertDialog-confirmed, destructive)
- Filters GlassCard:
  - Calculator type toggle row: All + 5 calc buttons (each with icon + nav label) — default variant switches when active
  - Native `<input type="date">` filter (uses date-fns `parseISO` + `isSameDay`) with a clear "X" button when set
  - Search Input (with Search icon + clear button) matching title + summary
  - "Showing X of Y" + "Clear filters" appears only when filters are active
- List: `ScrollArea` h-[calc(100vh-280px)], each row has coloured calculator icon badge, title, mono summary, 2-col detail grid, formatted timestamp; row actions: Compare A / Compare B (small outline buttons calling setComparison), delete (ghost destructive button calling removeEntry)
- Empty states: no history at all → Inbox icon + historyEmpty; no matches → Search icon + "Clear filters" button

## Foundation dependencies consumed
- `computeAnalytics` from `@/lib/textile/analytics`
- `formatNumber`, `CalculatorId` from `@/lib/textile/formulas`
- `useAppStore` from `@/store/use-app-store`
- `exportHistoryCsv` from `@/lib/textile/export-csv`
- `exportHistoryPdf` from `@/lib/textile/export-pdf`
- `GlassCard`, `StatCard`, `StatRow` from `@/components/textile/primitives`
- `ChartContainer`, `ChartTooltip`, `ChartTooltipContent` from `@/components/ui/chart`
- shadcn `Button`, `Badge`, `Input`, `ScrollArea`, `AlertDialog*`
- `recharts` BarChart/Bar/XAxis/YAxis/CartesianGrid/ResponsiveContainer
- `date-fns` format, isSameDay, parseISO, formatDistanceToNow
- lucide-react icons (no unused imports)

## Notes for main integrator
- The analytics dashboard expects to be wired as the landing "overview" view. The legacy `overview.tsx` was not deleted but is now superseded — main can swap it out at the routing layer.
- The history panel's prop signature changed from `{ t, entries, onRemove, onClear }` to `{ t }`. Any parent that previously rendered `<HistoryPanel t entries onRemove onClear />` must be updated to `<HistoryPanel t />`.
- Both files avoid all indigo/blue colours — primary amber accent + per-calculator accents only.
- All static strings outside translations are minimal (filter labels "All", "Clear filters", "No entries match…", "Search title or summary…", "Cancel") and match the existing overview.tsx convention of leaving UI helper strings in English.
