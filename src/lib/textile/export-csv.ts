/**
 * ============================================================================
 *  Export Utilities — CSV + Excel-like cost sheet
 * ============================================================================
 *  Generates downloadable files client-side. No server round-trip.
 * ============================================================================
 */

import type { HistoryEntry, CalculatorId } from "./formulas";

/* ------------------------------------------------------------------ */
/* CSV — full history export                                           */
/* ------------------------------------------------------------------ */

function escapeCsv(value: string | number): string {
  const s = String(value);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportHistoryCsv(entries: HistoryEntry[]): void {
  const headers = [
    "Date",
    "Calculator",
    "Title",
    "Summary",
    ...commonMetricKeys(entries),
  ];
  const rows = entries.map((e) => {
    const date = new Date(e.createdAt).toLocaleString();
    const base = [date, e.calculator, e.title, e.summary];
    const metrics = commonMetricKeys(entries).map((k) =>
      e.metrics?.[k] != null ? String(e.metrics[k]) : ""
    );
    return [...base, ...metrics];
  });
  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");

  downloadBlob(csv, "text/csv;charset=utf-8;", "textile-calc-history.csv");
}

function commonMetricKeys(entries: HistoryEntry[]): string[] {
  const set = new Set<string>();
  for (const e of entries) {
    if (e.metrics) Object.keys(e.metrics).forEach((k) => set.add(k));
  }
  return Array.from(set);
}

/* ------------------------------------------------------------------ */
/* Excel-like cost sheet (HTML table with .xls extension — opens in Excel) */
/* ------------------------------------------------------------------ */

export interface CostSheetRow {
  description: string;
  quantity: number;
  unit: string;
  unitCost: number;
  amount: number;
}

export function exportCostSheet(
  opts: {
    title: string;
    currency: string;
    orderQuantity: number;
    rows: CostSheetRow[];
    perPieceSubtotal: number;
    fobPerPiece: number;
    totalCost: number;
    totalRevenue: number;
    totalProfit: number;
    marginPct: number;
  }
): void {
  const {
    title,
    currency,
    orderQuantity,
    rows,
    perPieceSubtotal,
    fobPerPiece,
    totalCost,
    totalRevenue,
    totalProfit,
    marginPct,
  } = opts;

  const cur = (n: number) =>
    `${currency}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const bodyRows = rows
    .map(
      (r) => `<tr>
        <td>${escapeHtml(r.description)}</td>
        <td style="text-align:right">${r.quantity}</td>
        <td style="text-align:center">${escapeHtml(r.unit)}</td>
        <td style="text-align:right">${cur(r.unitCost)}</td>
        <td style="text-align:right">${cur(r.amount)}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8">
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
<x:Name>Cost Sheet</x:Name>
<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
<style>
  body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; }
  h2 { margin: 0 0 4px; }
  .sub { color:#666; margin: 0 0 12px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #999; padding: 6px 8px; }
  th { background: #f59e0b; color: #fff; text-align: left; font-weight: 600; }
  .total td { font-weight: bold; background: #fff7ed; }
  .grand td { font-weight: bold; background: #fef3c7; font-size: 12pt; }
  .meta { margin: 8px 0; color:#444; }
</style>
</head>
<body>
  <h2>${escapeHtml(title)}</h2>
  <p class="sub">Industrial Cost Sheet — Textile Calc Pro</p>
  <div class="meta">Order Quantity: <b>${orderQuantity}</b> pcs · Currency: <b>${currency}</b> · Generated: ${new Date().toLocaleString()}</div>
  <table>
    <thead>
      <tr><th>Description</th><th>Qty</th><th>Unit</th><th>Unit Cost</th><th>Amount</th></tr>
    </thead>
    <tbody>
      ${bodyRows}
      <tr class="total"><td colspan="4">Subtotal Cost per Piece</td><td style="text-align:right">${cur(perPieceSubtotal)}</td></tr>
      <tr class="total"><td colspan="4">FOB Price per Piece (incl. margin)</td><td style="text-align:right">${cur(fobPerPiece)}</td></tr>
      <tr class="grand"><td colspan="4">Total Order Cost (${orderQuantity} pcs)</td><td style="text-align:right">${cur(totalCost)}</td></tr>
      <tr class="grand"><td colspan="4">Total Order Revenue (FOB)</td><td style="text-align:right">${cur(totalRevenue)}</td></tr>
      <tr class="grand"><td colspan="4">Total Profit (Margin ${marginPct.toFixed(1)}%)</td><td style="text-align:right">${cur(totalProfit)}</td></tr>
    </tbody>
  </table>
</body>
</html>`;

  downloadBlob(html, "application/vnd.ms-excel", "textile-cost-sheet.xls");
}

/* ------------------------------------------------------------------ */
/* Yarn conversion sheet                                               */
/* ------------------------------------------------------------------ */

export function exportYarnSheet(rows: {
  inputSystem: string;
  inputValue: number;
  Ne: number;
  Nm: number;
  Tex: number;
  Denier: number;
  feel: string;
  note: string;
}[]): void {
  const headers = [
    "Input System",
    "Input Value",
    "Ne",
    "Nm",
    "Tex",
    "Denier",
    "Feel Category",
    "Spinner Note",
  ];
  const lines = rows.map((r) =>
    [
      r.inputSystem,
      r.inputValue,
      r.Ne.toFixed(3),
      r.Nm.toFixed(3),
      r.Tex.toFixed(3),
      r.Denier.toFixed(3),
      r.feel,
      r.note,
    ]
      .map(escapeCsv)
      .join(",")
  );
  const csv = [headers.map(escapeCsv).join(","), ...lines].join("\r\n");
  downloadBlob(csv, "text/csv;charset=utf-8;", "yarn-conversion-sheet.csv");
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadBlob(content: string, mime: string, filename: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
