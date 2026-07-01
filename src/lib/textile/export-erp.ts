"use client";

/**
 * ============================================================================
 *  ERP Export Package (V3)
 * ============================================================================
 *  Generates the full production package as branded PDF reports via jsPDF:
 *    1. Production Sheet       — size breakdown, fabric, timeline
 *    2. Cost Breakdown Report  — per-piece cost stack + totals
 *    3. Fabric Order Sheet     — fabric requirement for procurement
 *    4. Yarn Requirement Sheet — yarn count + qty for spinning/sourcing
 *    5. Profit Analysis Report — revenue, cost, profit, margin
 *
 *  All reports share the TEXULATOR industrial layout.
 * ============================================================================
 */

import { jsPDF } from "jspdf";
import type { ProductionPlanResult } from "./formulas";

const BRAND = "TEXULATOR";
const ACCENT: [number, number, number] = [245, 158, 11];

/* ------------------------------------------------------------------ */
/* Shared layout helpers                                               */
/* ------------------------------------------------------------------ */

function header(doc: jsPDF, title: string, subtitle: string) {
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, w, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(20, 20, 20);
  doc.text(BRAND, 14, 18);
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text(title, 14, 27);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(subtitle, 14, 33);
  doc.text(`Generated: ${new Date().toLocaleString()}`, w - 14, 18, { align: "right" });
  doc.setDrawColor(220, 220, 220);
  doc.line(14, 37, w - 14, 37);
  return 44;
}

function footer(doc: jsPDF) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.setDrawColor(220, 220, 220);
  doc.line(14, h - 16, w - 14, h - 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.text(`${BRAND} — ERP Production Package`, 14, h - 10);
    doc.text(`Page ${i} of ${pages}`, w - 14, h - 10, { align: "right" });
  }
}

function tableHeader(doc: jsPDF, cols: string[], y: number, widths: number[]) {
  doc.setFillColor(...ACCENT);
  let x = 14;
  doc.rect(x, y - 4, widths.reduce((a, b) => a + b, 0), 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  cols.forEach((c, i) => {
    doc.text(c, x + 2, y + 0.5);
    x += widths[i];
  });
  return y + 9;
}

function cur(n: number, currency = "৳") {
  return `${currency}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function num(n: number, d = 2) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: d });
}

/* ------------------------------------------------------------------ */
/* 1. Production Sheet                                                 */
/* ------------------------------------------------------------------ */
export function exportProductionSheet(opts: {
  orderQuantity: number;
  gsm: number;
  fabricWidthCm: number;
  wastagePercent: number;
  cuttingEfficiencyPercent: number;
  result: ProductionPlanResult;
  reportName?: string;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const subtitle = `Order: ${num(opts.orderQuantity, 0)} pcs · GSM ${opts.gsm} · Width ${opts.fabricWidthCm} cm`;
  const fullSubtitle = opts.reportName ? `${subtitle}  ·  ${opts.reportName}` : subtitle;
  let y = header(doc, "Production Sheet", fullSubtitle);

  // Summary block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Production Summary", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const summary: [string, string][] = [
    ["Order Quantity", `${num(opts.orderQuantity, 0)} pcs`],
    ["Total Fabric (net)", `${num(opts.result.totalFabricKg, 1)} kg`],
    ["Total Fabric (wastage)", `${num(opts.result.totalFabricWithWastageKg, 1)} kg`],
    ["Effective Fabric (after efficiency)", `${num(opts.result.effectiveFabricKg, 1)} kg`],
    ["Wastage", `${opts.wastagePercent}% · ${num(opts.result.wastageKg, 1)} kg`],
    ["Cutting Efficiency", `${opts.cuttingEfficiencyPercent}%`],
    ["Avg Consumption / piece", `${num(opts.result.avgConsumptionPerPieceKg, 4)} kg`],
    ["Total Fabric Cost", cur(opts.result.fabricCost)],
  ];
  summary.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(v, 100, y);
    y += 6;
  });
  y += 4;

  // Size breakdown table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Size Breakdown", 14, y);
  y += 4;
  const cols = ["Size", "Ratio", "Quantity", "Fabric (kg)"];
  const widths = [40, 40, 50, 52];
  y = tableHeader(doc, cols, y, widths);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  opts.result.sizeBreakdown.forEach((s, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 248, 248);
      doc.rect(14, y - 4, widths.reduce((a, b) => a + b, 0), 6.5, "F");
    }
    let x = 14;
    doc.setTextColor(40, 40, 40);
    [s.size, `${s.ratio}`, `${num(s.quantity, 0)}`, `${num(s.fabricKg, 2)}`].forEach((v, i) => {
      doc.text(v, x + 2, y);
      x += widths[i];
    });
    y += 6.5;
  });
  y += 6;

  // Timeline
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Production Timeline", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const timeline: [string, string][] = [
    ["Cutting days", `${opts.result.cuttingDays} days`],
    ["Sewing days", `${opts.result.sewingDays} days`],
    ["Finishing days", `${opts.result.finishingDays} days`],
    ["Total lead time", `${opts.result.totalDays} days`],
    ["Daily output (bottleneck)", `${num(opts.result.dailyOutput, 0)} pcs/day`],
    ["Bottleneck process", opts.result.bottleneck],
  ];
  timeline.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 18, y);
    doc.setTextColor(opts.result.bottleneck === k.split(" ")[0].toLowerCase() ? 180 : 20, 20, 20);
    doc.text(v, 100, y);
    y += 6;
  });

  footer(doc);
  const _slug = opts.reportName ? opts.reportName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) : "";
  doc.save(_slug ? `production-planner-${_slug}.pdf` : "production-planner.pdf");
}

/* ------------------------------------------------------------------ */
/* 2. Cost Breakdown Report                                            */
/* ------------------------------------------------------------------ */
export interface CostReportData {
  currency: string;
  orderQuantity: number;
  costBasis: string;
  fabricCostPerPiece: number;
  labourCostPerPiece: number;
  dyeingCostPerPiece: number;
  transportCostPerPiece: number;
  subtotalCostPerPiece: number;
  fobPerPiece: number;
  profitMarginPercent: number;
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  marginPct: number;
  wastageCost: number;
}

export function exportCostReport(d: CostReportData) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = header(doc, "Cost Breakdown Report", `Order: ${num(d.orderQuantity, 0)} pcs · Basis: ${d.costBasis} · Currency: ${d.currency}`);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Per-Piece Cost Stack", 14, y);
  y += 4;
  const cols = ["Component", "Amount / piece", "% of subtotal"];
  const widths = [70, 60, 52];
  y = tableHeader(doc, cols, y, widths);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const rows: [string, number][] = [
    ["Fabric", d.fabricCostPerPiece],
    ["Labour", d.labourCostPerPiece],
    ["Dyeing", d.dyeingCostPerPiece],
    ["Transport", d.transportCostPerPiece],
  ];
  rows.forEach((r, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 248, 248);
      doc.rect(14, y - 4, widths.reduce((a, b) => a + b, 0), 6.5, "F");
    }
    doc.setTextColor(40, 40, 40);
    doc.text(r[0], 16, y);
    doc.text(cur(r[1]), 86, y);
    const pct = d.subtotalCostPerPiece > 0 ? (r[1] / d.subtotalCostPerPiece) * 100 : 0;
    doc.text(`${pct.toFixed(1)}%`, 146, y);
    y += 6.5;
  });
  // subtotal + FOB rows
  doc.setFillColor(255, 247, 237);
  doc.rect(14, y - 4, widths.reduce((a, b) => a + b, 0), 6.5, "F");
  doc.setFont("helvetica", "bold");
  doc.text("Subtotal / piece", 16, y);
  doc.text(cur(d.subtotalCostPerPiece), 86, y);
  y += 6.5;
  doc.setFillColor(254, 243, 199);
  doc.rect(14, y - 4, widths.reduce((a, b) => a + b, 0), 7, "F");
  doc.setFontSize(11);
  doc.text(`FOB / piece (+${d.profitMarginPercent}% margin)`, 16, y + 1);
  doc.text(cur(d.fobPerPiece), 86, y + 1);
  y += 12;

  // Order totals
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Order Totals", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const totals: [string, string][] = [
    ["Order Quantity", `${num(d.orderQuantity, 0)} pcs`],
    ["Total Order Cost", cur(d.totalCost)],
    ["Total Revenue (FOB)", cur(d.totalRevenue)],
    ["Total Profit", cur(d.totalProfit)],
    ["Realised Margin", `${d.marginPct.toFixed(1)}%`],
    ["Wastage Cost", cur(d.wastageCost)],
  ];
  totals.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(v, 100, y);
    y += 6;
  });

  footer(doc);
  doc.save("texulator-cost-breakdown.pdf");
}

/* ------------------------------------------------------------------ */
/* 3. Fabric Order Sheet                                               */
/* ------------------------------------------------------------------ */
export function exportFabricOrder(opts: {
  fabricName: string;
  fabricCategory: string;
  gsm: number;
  fabricWidthCm: number;
  totalFabricKg: number;
  totalFabricWithWastageKg: number;
  effectiveFabricKg: number;
  fabricCostPerKg: number;
  totalCost: number;
  shrinkagePercent: number;
  supplier?: string;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = header(doc, "Fabric Order Sheet", `${opts.fabricName} (${opts.fabricCategory}) · ${opts.gsm} g/m² · ${opts.fabricWidthCm} cm`);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Fabric Specification", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const spec: [string, string][] = [
    ["Fabric", `${opts.fabricName} (${opts.fabricCategory})`],
    ["GSM", `${opts.gsm} g/m²`],
    ["Width", `${opts.fabricWidthCm} cm`],
    ["Shrinkage", `${opts.shrinkagePercent}%`],
    ["Supplier", opts.supplier ?? "— to be sourced —"],
  ];
  spec.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(v, 100, y);
    y += 6;
  });
  y += 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Quantity & Cost", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const qty: [string, string][] = [
    ["Net fabric required", `${num(opts.totalFabricKg, 1)} kg`],
    ["With wastage allowance", `${num(opts.totalFabricWithWastageKg, 1)} kg`],
    ["Effective (after cutting efficiency)", `${num(opts.effectiveFabricKg, 1)} kg`],
    ["Unit cost", `${cur(opts.fabricCostPerKg)}/kg`],
    ["ORDER TOTAL", cur(opts.totalCost)],
  ];
  qty.forEach(([k, v], i) => {
    if (i === qty.length - 1) {
      doc.setFillColor(254, 243, 199);
      doc.rect(14, y - 4.5, 182, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(20, 20, 20);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(110, 110, 110);
    }
    doc.text(k, 18, y);
    if (i === qty.length - 1) {
      doc.setTextColor(180, 90, 0);
    } else {
      doc.setTextColor(20, 20, 20);
    }
    doc.text(v, 100, y);
    y += i === qty.length - 1 ? 9 : 6;
  });

  // signature block
  y += 10;
  doc.setDrawColor(180, 180, 180);
  doc.line(14, y, 90, y);
  doc.line(110, y, 186, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text("Prepared by", 14, y + 5);
  doc.text("Approved by", 110, y + 5);

  footer(doc);
  doc.save("texulator-fabric-order-sheet.pdf");
}

/* ------------------------------------------------------------------ */
/* 4. Yarn Requirement Sheet                                           */
/* ------------------------------------------------------------------ */
export function exportYarnRequirement(opts: {
  garmentType: string;
  fabricName: string;
  totalFabricKg: number;
  yarnNe: number;
  yarnTex: number;
  yarnNm: number;
  yarnDenier: number;
  feelCategory: string;
  spinnerNote: string;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = header(doc, "Yarn Requirement Sheet", `${opts.garmentType} · ${opts.fabricName} · ${num(opts.totalFabricKg, 1)} kg fabric`);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Yarn Specification", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const spec: [string, string][] = [
    ["Garment", opts.garmentType],
    ["Fabric", opts.fabricName],
    ["Total fabric to produce", `${num(opts.totalFabricKg, 1)} kg`],
    ["Recommended yarn (Ne)", `${num(opts.yarnNe, 1)} Ne`],
    ["Tex", `${num(opts.yarnTex, 2)} Tex`],
    ["Nm", `${num(opts.yarnNm, 1)} Nm`],
    ["Denier", `${num(opts.yarnDenier, 1)} D`],
    ["Feel category", opts.feelCategory],
  ];
  spec.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(v, 100, y);
    y += 6;
  });

  // Conversion reference table
  y += 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Count Conversion Reference", 14, y);
  y += 4;
  const cols = ["System", "Value", "Type"];
  const widths = [50, 60, 72];
  y = tableHeader(doc, cols, y, widths);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const conv: [string, string, string][] = [
    ["Ne", `${num(opts.yarnNe, 2)}`, "Indirect (840 yd hanks/lb)"],
    ["Nm", `${num(opts.yarnNm, 2)}`, "Indirect (km/kg)"],
    ["Tex", `${num(opts.yarnTex, 2)}`, "Direct (g/1000 m)"],
    ["Denier", `${num(opts.yarnDenier, 2)}`, "Direct (g/9000 m)"],
  ];
  conv.forEach((r, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 248, 248);
      doc.rect(14, y - 4, widths.reduce((a, b) => a + b, 0), 6.5, "F");
    }
    doc.setTextColor(40, 40, 40);
    doc.text(r[0], 16, y);
    doc.text(r[1], 66, y);
    doc.setTextColor(110, 110, 110);
    doc.text(r[2], 126, y);
    y += 6.5;
  });

  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(180, 90, 0);
  doc.text("Spinner Note:", 14, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(90, 90, 90);
  const lines = doc.splitTextToSize(opts.spinnerNote, 178);
  doc.text(lines, 14, y + 5);

  footer(doc);
  doc.save("texulator-yarn-requirement.pdf");
}

/* ------------------------------------------------------------------ */
/* 5. Profit Analysis Report                                           */
/* ------------------------------------------------------------------ */
export function exportProfitAnalysis(opts: {
  orderQuantity: number;
  fobPerPiece: number;
  subtotalCostPerPiece: number;
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  marginPct: number;
  profitMarginPercent: number;
  wastageCost: number;
  scenarios?: {
    id: string;
    label: string;
    costPerPiece: number;
    totalCost: number;
    savingsPercent: number;
    riskLevel: string;
  }[];
  /** Optional base filename (without extension). */
  filename?: string;
  /** Optional user-supplied report name (shown in the subtitle). */
  reportName?: string;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const subtitleParts: string[] = [
    `Order: ${num(opts.orderQuantity, 0)} pcs`,
    `Margin target: ${opts.profitMarginPercent}%`,
  ];
  if (opts.reportName && opts.reportName.trim()) {
    subtitleParts.unshift(`Report: ${opts.reportName.trim()}`);
  }
  let y = header(doc, "Profit Analysis Report", subtitleParts.join(" · "));

  // KPIs
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Profitability Summary", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const kpis: [string, string][] = [
    ["FOB Price / piece", cur(opts.fobPerPiece)],
    ["Cost / piece (subtotal)", cur(opts.subtotalCostPerPiece)],
    ["Profit / piece", cur(opts.fobPerPiece - opts.subtotalCostPerPiece)],
    ["Order Quantity", `${num(opts.orderQuantity, 0)} pcs`],
    ["Total Revenue", cur(opts.totalRevenue)],
    ["Total Cost", cur(opts.totalCost)],
    ["Total Profit", cur(opts.totalProfit)],
    ["Realised Margin", `${opts.marginPct.toFixed(1)}%`],
    ["Wastage Cost", cur(opts.wastageCost)],
  ];
  kpis.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(v, 100, y);
    y += 6;
  });

  // Optimization scenarios if provided
  if (opts.scenarios && opts.scenarios.length > 0) {
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.text("Optimization Scenarios", 14, y);
    y += 4;
    const cols = ["Scenario", "Cost/pc", "Total Cost", "Savings", "Risk"];
    const widths = [44, 34, 38, 34, 32];
    y = tableHeader(doc, cols, y, widths);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    opts.scenarios.forEach((s, idx) => {
      if (idx % 2 === 0) {
        doc.setFillColor(248, 248, 248);
        doc.rect(14, y - 4, widths.reduce((a, b) => a + b, 0), 6.5, "F");
      }
      doc.setTextColor(40, 40, 40);
      let x = 14;
      [s.label, cur(s.costPerPiece), cur(s.totalCost), `${s.savingsPercent.toFixed(1)}%`, s.riskLevel].forEach((v, i) => {
        doc.text(v, x + 2, y);
        x += widths[i];
      });
      y += 6.5;
    });
  }

  footer(doc);
  const baseSlug =
    opts.filename && opts.filename.trim()
      ? opts.filename
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "")
      : "profit-analysis";
  doc.save(`texulator-${baseSlug}.pdf`);
}
