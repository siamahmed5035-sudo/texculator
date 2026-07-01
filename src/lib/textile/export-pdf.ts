"use client";

/**
 * ============================================================================
 *  PDF Export — single result + full history + analytics
 * ============================================================================
 *  Uses jsPDF. Industrial report layout with amber accent branding.
 * ============================================================================
 */

import { jsPDF } from "jspdf";
import type { HistoryEntry } from "./formulas";

const BRAND = "TEXULATOR";
const ACCENT: [number, number, number] = [245, 158, 11];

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
  doc.text(`Generated: ${new Date().toLocaleString()}`, w - 14, 18, {
    align: "right",
  });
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
    doc.text(`${BRAND} — Industrial Textile Calculator`, 14, h - 10);
    doc.text(`Page ${i} of ${pages}`, w - 14, h - 10, { align: "right" });
  }
}

export interface ResultPdfInput {
  title: string;
  subtitle: string;
  inputs: { label: string; value: string }[];
  results: { label: string; value: string; unit?: string }[];
  formula?: string;
  advisories?: { title: string; message: string }[];
  /** Base filename (without extension) — defaults to slugified title. */
  filename?: string;
  /** User-provided report name (shown at the top of the PDF body). */
  reportName?: string;
}

function slugifyFilename(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function exportResultPdf(opts: ResultPdfInput) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = header(doc, opts.title, opts.subtitle);

  // Optional user-supplied report name banner
  if (opts.reportName && opts.reportName.trim()) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(180, 90, 0);
    doc.text(`Report Name: ${opts.reportName.trim()}`, 14, y);
    y += 6;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Inputs", 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  opts.inputs.forEach((i) => {
    doc.setTextColor(110, 110, 110);
    doc.text(i.label, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(i.value, 100, y);
    y += 6;
  });
  y += 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text("Results", 14, y);
  y += 6;
  doc.setFillColor(...ACCENT);
  doc.rect(14, y - 4, 182, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text("Metric", 18, y + 0.5);
  doc.text("Value", 100, y + 0.5);
  y += 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  opts.results.forEach((r, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 248, 248);
      doc.rect(14, y - 4, 182, 6.5, "F");
    }
    doc.setTextColor(80, 80, 80);
    doc.text(r.label, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.text(r.unit ? `${r.value} ${r.unit}` : r.value, 100, y);
    y += 6.5;
  });

  if (opts.formula) {
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.text("Formula", 14, y);
    y += 6;
    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    doc.text(doc.splitTextToSize(opts.formula, 180), 14, y);
    y += 10;
  }

  if (opts.advisories && opts.advisories.length > 0) {
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.text("Smart Advisories", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    opts.advisories.forEach((a) => {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(180, 90, 0);
      doc.text(a.title, 14, y);
      y += 4.5;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(90, 90, 90);
      const lines = doc.splitTextToSize(a.message, 178);
      doc.text(lines, 14, y);
      y += lines.length * 4.5 + 3;
    });
  }

  footer(doc);
  const baseSlug =
    opts.filename && opts.filename.trim()
      ? slugifyFilename(opts.filename)
      : slugifyFilename(opts.title);
  doc.save(`texulator-${baseSlug || "report"}.pdf`);
}

export function exportHistoryPdf(entries: HistoryEntry[]) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  let y = header(
    doc,
    "Calculation History",
    `${entries.length} saved calculation(s)`
  );

  doc.setFontSize(10);
  entries.forEach((e, idx) => {
    if (y > h - 30) {
      doc.addPage();
      y = 20;
    }
    doc.setFillColor(...ACCENT);
    doc.rect(14, y - 4, 2, 14, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text(`${idx + 1}. ${e.title}`, 20, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text(new Date(e.createdAt).toLocaleString(), w - 14, y, {
      align: "right",
    });
    y += 5;
    doc.setFontSize(9);
    doc.setTextColor(90, 90, 90);
    doc.text(`Summary: ${e.summary}`, 20, y);
    y += 6;
    doc.setFontSize(8.5);
    Object.entries(e.detail).forEach(([k, v]) => {
      if (y > h - 20) {
        doc.addPage();
        y = 20;
      }
      doc.setTextColor(130, 130, 130);
      doc.text(k, 24, y);
      doc.setTextColor(30, 30, 30);
      doc.text(v, 80, y);
      y += 5;
    });
    y += 4;
    doc.setDrawColor(230, 230, 230);
    doc.line(14, y, w - 14, y);
    y += 6;
  });

  footer(doc);
  doc.save("texulator-history.pdf");
}
