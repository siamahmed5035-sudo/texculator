/**
 * ============================================================================
 *  Smart Textile Intelligence Module
 * ============================================================================
 *  Rule-based "AI-like" advisory engine that:
 *   - Suggests GSM ranges based on fabric type
 *   - Suggests yarn count ranges based on garment type
 *   - Warns when a computed GSM is unrealistic for apparel
 *   - Detects probable unit-entry mistakes (cm vs m, etc.)
 *
 *  Pure functions only — no React. Consumed by calculator components.
 * ============================================================================
 */

import type { GarmentType } from "./formulas";

export type AdvisorySeverity = "info" | "success" | "warning" | "danger";

export interface Advisory {
  id: string;
  severity: AdvisorySeverity;
  title: string;
  message: string;
}

/* ------------------------------------------------------------------ */
/* Fabric type → GSM reference table                                   */
/* ------------------------------------------------------------------ */
export interface FabricTypeGsm {
  id: string;
  label: string;
  category: "knit" | "woven";
  gsmRange: [number, number];
  typical: number;
}

export const FABRIC_TYPE_GSM: FabricTypeGsm[] = [
  { id: "single-jersey", label: "Single Jersey (Knit)", category: "knit", gsmRange: [130, 190], typical: 160 },
  { id: "pique", label: "Piqué (Polo Knit)", category: "knit", gsmRange: [180, 230], typical: 200 },
  { id: "interlock", label: "Interlock (Knit)", category: "knit", gsmRange: [200, 260], typical: 230 },
  { id: "rib", label: "Rib (1×1 / 2×2)", category: "knit", gsmRange: [180, 280], typical: 220 },
  { id: "fleece", label: "Fleece (Knit)", category: "knit", gsmRange: [280, 350], typical: 320 },
  { id: "terry", label: "French Terry", category: "knit", gsmRange: [240, 320], typical: 280 },
  { id: "poplin", label: "Poplin (Woven)", category: "woven", gsmRange: [100, 140], typical: 120 },
  { id: "twill", label: "Twill (Woven)", category: "woven", gsmRange: [200, 280], typical: 240 },
  { id: "canvas", label: "Canvas (Woven)", category: "woven", gsmRange: [250, 400], typical: 300 },
  { id: "denim", label: "Denim (Woven)", category: "woven", gsmRange: [300, 450], typical: 360 },
  { id: "flannel", label: "Flannel (Woven)", category: "woven", gsmRange: [150, 220], typical: 180 },
];

export function suggestGsmForFabric(fabricId: string): FabricTypeGsm | undefined {
  return FABRIC_TYPE_GSM.find((f) => f.id === fabricId);
}

/* ------------------------------------------------------------------ */
/* Garment type → yarn count reference                                 */
/* ------------------------------------------------------------------ */
export interface GarmentYarnRange {
  garment: GarmentType;
  neRange: [number, number];
  texRange: [number, number];
  note: string;
}

export const GARMENT_YARN_RANGE: GarmentYarnRange[] = [
  { garment: "tshirt", neRange: [20, 30], texRange: [20, 30], note: "Combed cotton, singles. 20s–30s Ne standard." },
  { garment: "polo", neRange: [24, 34], texRange: [17, 25], note: "Piqué yarn, slightly finer than T-shirt." },
  { garment: "hoodie", neRange: [18, 28], texRange: [21, 33], note: "Heavier yarn for fleece/loop-back." },
  { garment: "pants", neRange: [7, 16], texRange: [37, 84], note: "Coarse yarn for denim/twill. OE or ring-spun." },
  { garment: "custom", neRange: [20, 40], texRange: [15, 30], note: "Depends on fabric — set manually." },
];

export function suggestYarnForGarment(g: GarmentType): GarmentYarnRange {
  return GARMENT_YARN_RANGE.find((r) => r.garment === g) ?? GARMENT_YARN_RANGE[0];
}

/* ------------------------------------------------------------------ */
/* GSM realism checks                                                  */
/* ------------------------------------------------------------------ */

/**
 * Returns advisories about a computed GSM value.
 * Apparel GSM typically falls in 30–600; outside this is suspicious.
 */
export function checkGsmRealism(gsm: number, fabricId?: string): Advisory[] {
  const out: Advisory[] = [];

  if (gsm <= 0) return out;

  if (gsm < 20) {
    out.push({
      id: "gsm-too-low",
      severity: "danger",
      title: "GSM unrealistically low",
      message:
        "GSM below 20 g/m² is extremely rare for apparel. Please check that length/width are in the correct units (a width entered in cm while the unit is set to m would inflate area 100× and shrink GSM 100×).",
    });
  } else if (gsm > 700) {
    out.push({
      id: "gsm-too-high",
      severity: "danger",
      title: "GSM unrealistically high",
      message:
        "GSM above 700 g/m² is unusual even for heavy industrial fabric. Verify the weight unit (kg vs g) and dimensions — a 100× unit error is the most common cause.",
    });
  } else if (gsm > 450 && gsm <= 700) {
    out.push({
      id: "gsm-heavy",
      severity: "warning",
      title: "Heavy fabric range",
      message:
        "This GSM is in the heavy industrial / thick coating range. Acceptable for denim or canvas, but double-check units if you expected apparel weight.",
    });
  }

  if (fabricId) {
    const ref = suggestGsmForFabric(fabricId);
    if (ref) {
      const [lo, hi] = ref.gsmRange;
      if (gsm < lo * 0.7 || gsm > hi * 1.3) {
        out.push({
          id: "gsm-fabric-mismatch",
          severity: "warning",
          title: `Outside typical ${ref.label} range`,
          message: `${ref.label} typically runs ${lo}–${hi} g/m² (≈${ref.typical} typical). Your value of ${gsm.toFixed(1)} g/m² is well outside this range.`,
        });
      } else if (gsm >= lo && gsm <= hi) {
        out.push({
          id: "gsm-fabric-match",
          severity: "success",
          title: `Within ${ref.label} range`,
          message: `${gsm.toFixed(1)} g/m² is within the typical ${lo}–${hi} g/m² range for ${ref.label}.`,
        });
      }
    }
  }

  return out;
}

/* ------------------------------------------------------------------ */
/* Unit-mistake detection                                              */
/* ------------------------------------------------------------------ */

export interface UnitContext {
  width: number;
  widthUnit: string;
  length: number;
  lengthUnit: string;
  weight: number;
  weightUnit: string;
}

/**
 * Detects common unit-entry mistakes:
 *  - Fabric width entered as a large number (e.g. 150) while unit = "m"
 *    (real fabric widths are ~0.9–3.2 m, or 90–320 cm).
 *  - Weight entered as a small number while unit = "g" (could be kg).
 *  - Length entered as a tiny decimal while unit = "m" (could be cm).
 */
export function detectUnitMistakes(ctx: UnitContext): Advisory[] {
  const out: Advisory[] = [];

  // Width checks
  if (ctx.widthUnit === "m" && ctx.width > 10) {
    out.push({
      id: "width-m-large",
      severity: "warning",
      title: "Width looks like centimetres",
      message:
        `A width of ${ctx.width} m is far wider than any loom (max ~3.2 m). Did you mean ${ctx.width} cm? Switch the width unit to "cm".`,
    });
  }
  if (ctx.widthUnit === "cm" && ctx.width > 0 && ctx.width < 20) {
    out.push({
      id: "width-cm-small",
      severity: "info",
      title: "Width is quite narrow",
      message:
        `${ctx.width} cm is narrower than standard fabric widths (90–180 cm). If you meant metres, switch the unit to "m".`,
    });
  }

  // Length checks
  if (ctx.lengthUnit === "m" && ctx.length > 0 && ctx.length < 0.05) {
    out.push({
      id: "length-m-tiny",
      severity: "info",
      title: "Length is very small",
      message:
        `${ctx.length} m is only a few centimetres. If you measured in cm, switch the length unit to "cm".`,
    });
  }

  // Weight checks
  if (ctx.weightUnit === "g" && ctx.weight > 5000) {
    out.push({
      id: "weight-g-large",
      severity: "warning",
      title: "Weight looks like kilograms",
      message:
        `${ctx.weight} g = ${(ctx.weight / 1000).toFixed(2)} kg. For large sample weights, switch the unit to "kg" for readability.`,
    });
  }
  if (ctx.weightUnit === "kg" && ctx.weight > 0 && ctx.weight < 0.005) {
    out.push({
      id: "weight-kg-tiny",
      severity: "info",
      title: "Weight is very small for kg",
      message:
        `${ctx.weight} kg is only a few grams. Switch to "g" for a more natural reading.`,
    });
  }

  return out;
}

/* ------------------------------------------------------------------ */
/* Yarn count realism                                                  */
/* ------------------------------------------------------------------ */
export function checkYarnRealism(
  value: number,
  system: "Ne" | "Nm" | "Tex" | "Denier"
): Advisory[] {
  const out: Advisory[] = [];
  if (!isFinite(value) || value <= 0) return out;

  // Convert to Ne for a unified check
  let ne: number;
  switch (system) {
    case "Ne": ne = value; break;
    case "Nm": ne = value * 0.5905; break;
    case "Tex": ne = 590.541 / value; break;
    case "Denier": ne = 590.541 / (value / 9); break;
  }

  if (ne > 200) {
    out.push({
      id: "yarn-too-fine",
      severity: "warning",
      title: "Extremely fine yarn",
      message:
        `Ne ${ne.toFixed(1)} is finer than almost all commercial cotton yarns. Verify the value — counts above Ne 120 are rare and costly.`,
    });
  } else if (ne < 1) {
    out.push({
      id: "yarn-too-coarse",
      severity: "warning",
      title: "Very coarse / plyed yarn",
      message:
        `Ne ${ne.toFixed(2)} indicates a very coarse or multi-ply yarn. Common for rope & industrial textiles.`,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Cost sanity checks                                                  */
/* ------------------------------------------------------------------ */
export function checkCostRealism(opts: {
  fobPerPiece: number;
  subtotalCostPerPiece: number;
  marginPct: number;
  profitMarginPercent: number;
}): Advisory[] {
  const out: Advisory[] = [];
  const { fobPerPiece, subtotalCostPerPiece, marginPct, profitMarginPercent } = opts;

  if (fobPerPiece <= 0 || subtotalCostPerPiece <= 0) return out;

  if (fobPerPiece > 1000) {
    out.push({
      id: "cost-very-high",
      severity: "warning",
      title: "Very high per-piece cost",
      message:
        `FOB $${fobPerPiece.toFixed(2)}/pc is unusually high for RMG. Verify consumption, unit cost, and quantity units.`,
    });
  }

  if (profitMarginPercent > 100) {
    out.push({
      id: "margin-very-high",
      severity: "info",
      title: "High profit margin",
      message:
        `A ${profitMarginPercent}% margin is aggressive. Buyers in competitive RMG markets typically accept 10–30%. Adjust if needed.`,
    });
  }
  if (marginPct < 0) {
    out.push({
      id: "margin-negative",
      severity: "danger",
      title: "Order runs at a loss",
      message:
        `At this FOB the order loses money (margin ${marginPct.toFixed(1)}%). Increase the profit margin % or reduce costs.`,
    });
  }
  return out;
}
