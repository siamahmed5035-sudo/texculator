"use client";

/**
 * ============================================================================
 *  Tech Pack PDF Generator
 * ============================================================================
 *  Generates a multi-section branded PDF tech pack from a saved calculation.
 *  Used by every calculator's "Export" button + the ERP Export view's
 *  dedicated "Tech Pack" card.
 *
 *  Sections:
 *    1. Cover Header  — brand bar, report name, timestamp, calculator badge
 *    2. Order Summary — title, summary line, ISO/ASTM standard references
 *    3. Inputs        — every key/value from the saved calculation's inputs
 *    4. Results       — every key/value from `detail` (the breakdown)
 *    5. Metrics       — every numeric metric (KPI block)
 *    6. Advisories    — optional smart advisories (warnings + tips)
 *    7. Sign-off      — produced by / reviewed by lines for factory use
 *
 *  Built on top of the existing export-pdf.ts helpers but lives separately
 *  because the layout is richer (multi-column inputs/results, KPI tiles,
 *  sign-off block) and accepts a custom filename.
 * ============================================================================
 */

import { jsPDF } from "jspdf";
import type { HistoryEntry, CalculatorId } from "./formulas";

const BRAND = "TEXULATOR";
const ACCENT: [number, number, number] = [245, 158, 11];
const ACCENT_DARK: [number, number, number] = [180, 100, 0];
const MUTED: [number, number, number] = [120, 120, 120];
const FG: [number, number, number] = [25, 25, 25];
const BG_ALT: [number, number, number] = [248, 248, 248];

const CALCULATOR_LABEL: Record<CalculatorId, string> = {
  gsm: "GSM Calculator",
  consumption: "Fabric Consumption",
  yarn: "Yarn Count Converter",
  "fabric-weight": "Fabric Weight Calculator",
  cost: "Cost Estimator",
  production: "Production Planner",
};

export interface TechPackInput {
  entry: HistoryEntry;
  filename: string; // without extension
  reportName?: string; // human-friendly title (defaults to entry.title)
  advisories?: { title: string; message: string; severity?: "info" | "warning" | "success" }[];
  producedBy?: string;
  reviewedBy?: string;
}

export function exportTechPack(opts: TechPackInput): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = w - margin * 2;
  let y = 0;

  /* -------------------------------------------------------------- */
  /* 1. Cover header                                                 */
  /* -------------------------------------------------------------- */
  // Top accent bar
  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, w, 6, "F");

  y = 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...FG);
  doc.text(BRAND, margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text("Industrial Textile Tech Pack", margin, y + 5);

  // Right side: report name + timestamp
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(`Generated: ${new Date().toLocaleString()}`, w - margin, y, {
    align: "right",
  });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...FG);
  const reportName = opts.reportName?.trim() || opts.entry.title;
  doc.text(doc.splitTextToSize(reportName, contentW * 0.6), w - margin, y + 6, {
    align: "right",
  });

  y += 14;
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, y, w - margin, y);
  y += 8;

  /* -------------------------------------------------------------- */
  /* 2. Order summary banner                                         */
  /* -------------------------------------------------------------- */
  const calcLabel = CALCULATOR_LABEL[opts.entry.calculator] ?? "Calculator";
  doc.setFillColor(...ACCENT);
  doc.roundedRect(margin, y, contentW, 14, 1.5, 1.5, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(calcLabel.toUpperCase(), margin + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  // Mask emoji in summary (jsPDF standard fonts can't render them)
  const safeSummary = opts.entry.summary.replace(
    /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,
    ""
  );
  const summaryLines = doc.splitTextToSize(safeSummary, contentW - 8);
  doc.text(summaryLines.slice(0, 2), margin + 4, y + 11);
  y += 14 + 6;

  /* -------------------------------------------------------------- */
  /* Helper: section header                                          */
  /* -------------------------------------------------------------- */
  const sectionHeader = (label: string) => {
    if (y > h - 30) {
      doc.addPage();
      y = 18;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...ACCENT_DARK);
    doc.text(label, margin, y);
    y += 2;
    doc.setDrawColor(...ACCENT);
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + 28, y);
    doc.setLineWidth(0.2);
    y += 6;
  };

  const renderKvTable = (
    rows: [string, string][],
    opts2?: { keyCol?: number; valCol?: number }
  ) => {
    const keyCol = opts2?.keyCol ?? 70;
    const valCol = opts2?.valCol ?? contentW - keyCol;
    rows.forEach(([k, v], idx) => {
      if (y > h - 18) {
        doc.addPage();
        y = 18;
      }
      if (idx % 2 === 0) {
        doc.setFillColor(...BG_ALT);
        doc.rect(margin, y - 4, contentW, 7, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...MUTED);
      doc.text(doc.splitTextToSize(k, keyCol - 4), margin + 2, y);
      doc.setTextColor(...FG);
      doc.setFont("helvetica", "bold");
      doc.text(doc.splitTextToSize(v, valCol - 4), margin + keyCol, y);
      y += 7;
    });
    y += 3;
  };

  /* -------------------------------------------------------------- */
  /* 3. Inputs section                                               */
  /* -------------------------------------------------------------- */
  const inputEntries = Object.entries(opts.entry.inputs);
  if (inputEntries.length > 0) {
    sectionHeader("1. Inputs");
    renderKvTable(inputEntries as [string, string][]);
  }

  /* -------------------------------------------------------------- */
  /* 4. Results / breakdown                                          */
  /* -------------------------------------------------------------- */
  const detailEntries = Object.entries(opts.entry.detail);
  if (detailEntries.length > 0) {
    sectionHeader("2. Results & Breakdown");
    renderKvTable(detailEntries as [string, string][]);
  }

  /* -------------------------------------------------------------- */
  /* 5. Metrics KPI tiles                                            */
  /* -------------------------------------------------------------- */
  const metricEntries = Object.entries(opts.entry.metrics).filter(
    ([, v]) => typeof v === "number" && isFinite(v)
  );
  if (metricEntries.length > 0) {
    sectionHeader("3. Key Metrics");
    // 3-column tiles
    const tileW = (contentW - 8) / 3;
    const tileH = 16;
    let x = margin;
    metricEntries.slice(0, 9).forEach(([k, v], idx) => {
      if (idx > 0 && idx % 3 === 0) {
        x = margin;
        y += tileH + 3;
        if (y > h - 20) {
          doc.addPage();
          y = 18;
        }
      }
      doc.setFillColor(...BG_ALT);
      doc.roundedRect(x, y, tileW, tileH, 1.5, 1.5, "F");
      doc.setDrawColor(...ACCENT);
      doc.setLineWidth(0.3);
      doc.line(x, y, x + tileW, y);
      doc.setLineWidth(0.2);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text(doc.splitTextToSize(k, tileW - 4), x + 2, y + 5);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...FG);
      const valStr = formatMetric(v);
      doc.text(doc.splitTextToSize(valStr, tileW - 4), x + 2, y + 12);
      x += tileW + 4;
    });
    y += tileH + 6;
  }

  /* -------------------------------------------------------------- */
  /* 6. Advisories                                                   */
  /* -------------------------------------------------------------- */
  if (opts.advisories && opts.advisories.length > 0) {
    sectionHeader("4. Smart Advisories");
    opts.advisories.forEach((a) => {
      if (y > h - 20) {
        doc.addPage();
        y = 18;
      }
      const sevColor: [number, number, number] =
        a.severity === "success"
          ? [22, 163, 74]
          : a.severity === "warning"
          ? [180, 100, 0]
          : [70, 100, 180];
      doc.setFillColor(...sevColor);
      doc.rect(margin, y - 4, 1.5, 12, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(...sevColor);
      doc.text(a.title, margin + 4, y);
      y += 4.5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(90, 90, 90);
      const lines = doc.splitTextToSize(a.message, contentW - 6);
      doc.text(lines, margin + 4, y);
      y += lines.length * 4 + 3;
    });
    y += 2;
  }

  /* -------------------------------------------------------------- */
  /* 7. Sign-off block                                               */
  /* -------------------------------------------------------------- */
  if (y > h - 40) {
    doc.addPage();
    y = 18;
  }
  sectionHeader("5. Sign-off");
  const lineH = 10;
  const signW = (contentW - 6) / 2;
  // Produced by
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.3);
  doc.line(margin, y + lineH, margin + signW, y + lineH);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Produced by", margin, y + lineH + 4);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...FG);
  doc.text(opts.producedBy || "________________", margin, y + lineH - 1);

  // Reviewed by
  doc.line(margin + signW + 6, y + lineH, margin + signW + 6 + signW, y + lineH);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Reviewed by", margin + signW + 6, y + lineH + 4);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...FG);
  doc.text(opts.reviewedBy || "________________", margin + signW + 6, y + lineH - 1);
  y += lineH + 8;

  /* -------------------------------------------------------------- */
  /* Footer (applies to every page)                                  */
  /* -------------------------------------------------------------- */
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, h - 14, w - margin, h - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `${BRAND} — Tech Pack · ISO 3801 · ASTM D1059 · ISO 1144`,
      margin,
      h - 8
    );
    doc.text(`Page ${i} of ${totalPages}`, w - margin, h - 8, {
      align: "right",
    });
  }

  const safeName = (opts.filename || "texulator-tech-pack")
    .replace(/[^a-z0-9-]+/gi, "-")
    .toLowerCase()
    .replace(/^-+|-+$/g, "");
  doc.save(`${safeName || "texulator-tech-pack"}.pdf`);
}

function formatMetric(v: number): string {
  if (!isFinite(v)) return "—";
  if (Math.abs(v) >= 10000) {
    return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  if (Math.abs(v) >= 100) {
    return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
  }
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
