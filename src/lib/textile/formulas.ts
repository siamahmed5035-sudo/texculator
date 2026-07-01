/**
 * ============================================================================
 *  TEXULATOR — Calculation Engine (Advanced Industrial Edition)
 * ============================================================================
 *  Centralized, framework-agnostic textile engineering formulas.
 *  All conversions normalize to SI base units (metres, grams) internally.
 *
 *  Standards referenced:
 *   - ISO 3801   (GSM — mass per unit area)
 *   - ISO 1144   (yarn count designation)
 *   - ASTM D1059 (yarn number based on short-length)
 *   - RMG industry consumption practice (Bangladesh / regional)
 *
 *  This module is the single source of truth for ALL math in the app.
 *  UI components must never re-implement formulas — they import from here.
 * ============================================================================
 */

/* ------------------------------------------------------------------ */
/* 0. Unit conversions                                                 */
/* ------------------------------------------------------------------ */

export type LengthUnit = "m" | "cm" | "mm" | "in" | "ft" | "yd";
export type WeightUnit = "g" | "kg" | "mg" | "lb" | "oz";

export const LENGTH_UNITS: { value: LengthUnit; label: string }[] = [
  { value: "m", label: "m" },
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
  { value: "in", label: "in" },
  { value: "ft", label: "ft" },
  { value: "yd", label: "yd" },
];

export const WEIGHT_UNITS: { value: WeightUnit; label: string }[] = [
  { value: "g", label: "g" },
  { value: "kg", label: "kg" },
  { value: "mg", label: "mg" },
  { value: "oz", label: "oz" },
  { value: "lb", label: "lb" },
];

export function toMeters(value: number, unit: LengthUnit): number {
  switch (unit) {
    case "m": return value;
    case "cm": return value / 100;
    case "mm": return value / 1000;
    case "in": return value * 0.0254;
    case "ft": return value * 0.3048;
    case "yd": return value * 0.9144;
  }
}

export function fromMeters(meters: number, unit: LengthUnit): number {
  switch (unit) {
    case "m": return meters;
    case "cm": return meters * 100;
    case "mm": return meters * 1000;
    case "in": return meters / 0.0254;
    case "ft": return meters / 0.3048;
    case "yd": return meters / 0.9144;
  }
}

export function toGrams(value: number, unit: WeightUnit): number {
  switch (unit) {
    case "g": return value;
    case "kg": return value * 1000;
    case "mg": return value / 1000;
    case "lb": return value * 453.59237;
    case "oz": return value * 28.3495231;
  }
}

export function fromGrams(grams: number, unit: WeightUnit): number {
  switch (unit) {
    case "g": return grams;
    case "kg": return grams / 1000;
    case "mg": return grams * 1000;
    case "lb": return grams / 453.59237;
    case "oz": return grams / 28.3495231;
  }
}

export function formatNumber(value: number, decimals = 2): string {
  if (!isFinite(value) || isNaN(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  const effectiveDecimals = abs < 0.01 ? 6 : abs < 1 ? 4 : decimals;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: effectiveDecimals,
  });
}

/* ------------------------------------------------------------------ */
/* 1. GSM Calculator (enhanced — rectangular / tubular)                */
/* ------------------------------------------------------------------ */
/**
 *  GSM (ISO 3801) = Fabric Weight (g) / Fabric Area (m²)
 *
 *  Fabric shape:
 *   - Rectangular (open width): the sample is a single flat layer, so the
 *     weighed surface area = length × width. GSM = weight / (length × width).
 *   - Tubular (flat-folded): the user enters the FLAT width (folded width).
 *     A tubular sample is physically a tube — when you cut a piece and weigh
 *     it, you are weighing TWO layers of fabric (front + back of the tube).
 *     The true fabric surface area being weighed is therefore
 *     length × (2 × flatWidth). To obtain the correct GSM (mass per unit
 *     area of the actual fabric), divide the weighed mass by the doubled
 *     area:
 *         GSM = weight / (length × 2 × flatWidth)
 *     This is the standard RMG / textile-mill convention for tubular knits
 *     (e.g. single-jersey body fabric). Using only the flat area would
 *     double-count the GSM — a common regression.
 */
export type FabricShape = "rectangular" | "tubular";

export interface GsmInput {
  weight: number;
  weightUnit: WeightUnit;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  shape: FabricShape;
}

export interface GsmResult {
  gsm: number;
  /** Flat (single-layer) area = length × width. Kept for display. */
  areaM2: number;
  /** Actual weighed surface area = areaM2 × layers (2 for tubular). */
  totalAreaM2: number;
  /** Layer count: 1 for rectangular (open width), 2 for tubular. */
  layers: number;
  weightGrams: number;
  lengthM: number;
  widthM: number;
  shape: FabricShape;
}

export function calculateGsm(input: GsmInput): GsmResult {
  const weightGrams = toGrams(input.weight, input.weightUnit);
  const lengthM = toMeters(input.length, input.lengthUnit);
  const widthM = toMeters(input.width, input.widthUnit);
  // Flat (single-layer) area — the user-facing "fabric area" of the sample.
  const areaM2 = lengthM * widthM;
  // Tubular samples are weighed as 2 layers (front + back of the tube), so
  // the true surface area being weighed is twice the flat area.
  const layers = input.shape === "tubular" ? 2 : 1;
  const totalAreaM2 = areaM2 * layers;
  const gsm = totalAreaM2 > 0 ? weightGrams / totalAreaM2 : 0;
  return {
    gsm,
    areaM2,
    totalAreaM2,
    layers,
    weightGrams,
    lengthM,
    widthM,
    shape: input.shape,
  };
}

/* ------------------------------------------------------------------ */
/* 2. Fabric Weight Calculator                                         */
/* ------------------------------------------------------------------ */
/**
 *  Inverse of the GSM calculator: given a known GSM and sample dimensions,
 *  compute the total fabric weight.
 *
 *    Rectangular: totalGrams = gsm × length × width
 *    Tubular:     totalGrams = gsm × length × (2 × flatWidth)
 *
 *  The GSM already represents mass per unit area of the actual fabric, so a
 *  tubular piece has 2 layers of that fabric and therefore twice the flat
 *  surface area — matching the GSM calculator's convention.
 */
export interface FabricWeightInput {
  gsm: number;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  outputUnit: WeightUnit;
  shape: FabricShape;
}

export interface FabricWeightResult {
  totalWeight: number;
  totalGrams: number;
  /** Flat (single-layer) area = length × width. Kept for display. */
  areaM2: number;
  /** Actual fabric surface area = areaM2 × layers (2 for tubular). */
  totalAreaM2: number;
  /** Layer count: 1 for rectangular (open width), 2 for tubular. */
  layers: number;
  lengthM: number;
  widthM: number;
}

export function calculateFabricWeight(input: FabricWeightInput): FabricWeightResult {
  const lengthM = toMeters(input.length, input.lengthUnit);
  const widthM = toMeters(input.width, input.widthUnit);
  const areaM2 = lengthM * widthM;
  const layers = input.shape === "tubular" ? 2 : 1;
  const totalAreaM2 = areaM2 * layers;
  const totalGrams = input.gsm * totalAreaM2;
  const totalWeight = fromGrams(totalGrams, input.outputUnit);
  return { totalWeight, totalGrams, areaM2, totalAreaM2, layers, lengthM, widthM };
}

/* ------------------------------------------------------------------ */
/* 3. Yarn Count Converter (pro — with feel categorisation)            */
/* ------------------------------------------------------------------ */
/**
 *  Direct systems:   Tex = g/1000m,  Denier = g/9000m
 *  Indirect systems: Ne = 840yd-hanks/lb,  Nm = km/kg
 *
 *  Conversion (normalize to Tex):
 *    Tex = 590.541 / Ne = 1000 / Nm = Denier / 9
 */
export type YarnCountSystem = "Ne" | "Nm" | "Tex" | "Denier";

export const YARN_SYSTEMS: {
  value: YarnCountSystem;
  label: string;
  fullName: string;
}[] = [
  { value: "Ne", label: "Ne", fullName: "English Cotton Count (hanks/lb)" },
  { value: "Nm", label: "Nm", fullName: "Metric Count (km/kg)" },
  { value: "Tex", label: "Tex", fullName: "Tex (g/1000 m)" },
  { value: "Denier", label: "Denier", fullName: "Denier (g/9000 m)" },
];

export interface YarnConversionResult {
  Ne: number;
  Nm: number;
  Tex: number;
  Denier: number;
  feel: YarnFeelCategory;
}

export type YarnFeelCategory =
  | "ultra-fine"
  | "fine"
  | "medium"
  | "medium-coarse"
  | "coarse"
  | "very-coarse";

export interface FeelInfo {
  value: YarnFeelCategory;
  label: string;
  description: string;
  uses: string;
}

export const YARN_FEEL: Record<YarnFeelCategory, FeelInfo> = {
  "ultra-fine": {
    value: "ultra-fine",
    label: "Ultra Fine",
    description: "Tex < 10 · Very delicate, sheer yarn",
    uses: "Lingerie, sheer fabrics, fine voile, premium shirting",
  },
  fine: {
    value: "fine",
    label: "Fine",
    description: "Tex 10–15 · Lightweight apparel yarn",
    uses: "Fine shirting, lightweight dresses, premium knitwear",
  },
  medium: {
    value: "medium",
    label: "Medium",
    description: "Tex 15–30 · Standard apparel yarn",
    uses: "T-shirts, polo shirts, regular knit apparel",
  },
  "medium-coarse": {
    value: "medium-coarse",
    label: "Medium-Coarse",
    description: "Tex 30–50 · Heavier apparel yarn",
    uses: "Heavy shirts, light denim, sweatshirts",
  },
  coarse: {
    value: "coarse",
    label: "Coarse",
    description: "Tex 50–100 · Heavy-duty yarn",
    uses: "Denim, workwear, upholstery, fleece",
  },
  "very-coarse": {
    value: "very-coarse",
    label: "Very Coarse",
    description: "Tex > 100 · Industrial-grade yarn",
    uses: "Carpets, industrial fabrics, heavy canvas",
  },
};

export function categorizeYarnFeel(tex: number): YarnFeelCategory {
  if (tex < 10) return "ultra-fine";
  if (tex < 15) return "fine";
  if (tex < 30) return "medium";
  if (tex < 50) return "medium-coarse";
  if (tex < 100) return "coarse";
  return "very-coarse";
}

export function convertYarnCount(
  value: number,
  from: YarnCountSystem
): YarnConversionResult {
  if (!isFinite(value) || value <= 0) {
    return { Ne: 0, Nm: 0, Tex: 0, Denier: 0, feel: "medium" };
  }
  let tex: number;
  switch (from) {
    case "Tex":    tex = value; break;
    case "Denier": tex = value / 9; break;
    case "Nm":     tex = 1000 / value; break;
    case "Ne":     tex = 590.541 / value; break;
  }
  const denier = tex * 9;
  const nm = tex > 0 ? 1000 / tex : 0;
  const ne = tex > 0 ? 590.541 / tex : 0;
  return { Ne: ne, Nm: nm, Tex: tex, Denier: denier, feel: categorizeYarnFeel(tex) };
}

/** Spinner-friendly contextual notes keyed off the Tex value. */
export function spinnerNote(tex: number): string {
  if (tex < 10)
    return "Ultra-fine count — requires combed cotton, high-twist spinning. Ring-spun recommended.";
  if (tex < 20)
    return "Fine count — typical for combed cotton singles. Suitable for high-speed knitting.";
  if (tex < 30)
    return "Standard apparel count — carded or combed. Versatile for knit & woven.";
  if (tex < 50)
    return "Medium-coarse — often OE (open-end) or ring-spun. Good for heavy knits.";
  if (tex < 100)
    return "Coarse count — OE spinning common. Used for denim & workwear.";
  return "Very coarse — cable/cord yarns, often plyed. Industrial applications.";
}

/* ------------------------------------------------------------------ */
/* 4. Fabric Consumption Calculator (advanced)                         */
/* ------------------------------------------------------------------ */
/**
 *  Garment templates: T-shirt, Polo, Hoodie, Pants (trousers), Custom.
 *
 *  Pattern area:
 *    Body  = (bodyLength + hem) × chestWidth × 2      (front + back)
 *    Sleeve= sleeveLength × sleeveWidth × 2            (two sleeves)
 *    Hoodie add-on = hood area (approx bodyLen × 22 cm)
 *
 *  Shrinkage: fabric must be cut larger so the finished size is correct.
 *    fabricArea = patternArea × (1 + shrinkage%)
 *
 *  Wastage breakdown (cutting + end/edge):
 *    cuttingWastage%  — marker-making & cutting loss
 *    endWastage%      — fabric tail / edge waste
 *    total fabric = fabricArea × (1 + cutting%) × (1 + end%)
 *
 *  Outputs:
 *    fabricLengthM = totalAreaCm2 / (fabricWidthCm × 100)
 *    fabricWeightKg = totalAreaM2 × GSM / 1000
 */
export type GarmentType = "tshirt" | "polo" | "hoodie" | "pants" | "custom";

export interface GarmentDimensions {
  bodyLength: number;   // cm
  chestWidth: number;   // cm (full chest)
  sleeveLength: number; // cm
  sleeveWidth: number;  // cm
  hemAllowance: number; // cm
  hoodAreaCm2?: number; // cm² extra for hoodie hood
}

export interface ConsumptionInput {
  garmentType: GarmentType;
  dimensions: GarmentDimensions;
  fabricWidth: number;     // cm
  gsm: number;             // g/m²
  shrinkagePercent: number;   // %
  cuttingWastagePercent: number; // %
  endWastagePercent: number;     // %
}

export interface ConsumptionResult {
  bodyAreaCm2: number;
  sleeveAreaCm2: number;
  extraAreaCm2: number;        // hood etc.
  patternAreaCm2: number;
  shrinkageFactor: number;
  fabricAreaCm2: number;       // after shrinkage
  cuttingFactor: number;
  endFactor: number;
  totalAreaCm2: number;        // after all wastage
  totalAreaM2: number;
  fabricLengthM: number;
  fabricWeightG: number;
  fabricWeightKg: number;
  // breakdown of extra fabric consumed by shrinkage & wastage (cm²)
  shrinkageExtraCm2: number;
  cuttingExtraCm2: number;
  endExtraCm2: number;
}

export const GARMENT_PRESETS: Record<
  GarmentType,
  Partial<GarmentDimensions> & { label: string; icon: string }
> = {
  tshirt: {
    label: "T-Shirt",
    icon: "tshirt",
    bodyLength: 70, chestWidth: 50, sleeveLength: 22, sleeveWidth: 18, hemAllowance: 2,
  },
  polo: {
    label: "Polo Shirt",
    icon: "shirt",
    bodyLength: 72, chestWidth: 52, sleeveLength: 24, sleeveWidth: 19, hemAllowance: 2,
  },
  hoodie: {
    label: "Hoodie",
    icon: "hoodie",
    bodyLength: 72, chestWidth: 56, sleeveLength: 60, sleeveWidth: 22, hemAllowance: 3,
    hoodAreaCm2: 1400,
  },
  pants: {
    label: "Pants / Trousers",
    icon: "pants",
    bodyLength: 105, chestWidth: 50, sleeveLength: 0, sleeveWidth: 0, hemAllowance: 3,
  },
  custom: {
    label: "Custom",
    icon: "custom",
    bodyLength: 0, chestWidth: 0, sleeveLength: 0, sleeveWidth: 0, hemAllowance: 0,
  },
};

export function calculateConsumption(input: ConsumptionInput): ConsumptionResult {
  const d = input.dimensions;
  const effectiveBodyLength = d.bodyLength + d.hemAllowance;
  const bodyAreaCm2 = effectiveBodyLength * d.chestWidth * 2;
  const sleeveAreaCm2 = d.sleeveLength * d.sleeveWidth * 2;
  const extraAreaCm2 = d.hoodAreaCm2 ?? 0;
  const patternAreaCm2 = bodyAreaCm2 + sleeveAreaCm2 + extraAreaCm2;

  const shrinkageFactor = 1 + input.shrinkagePercent / 100;
  const fabricAreaCm2 = patternAreaCm2 * shrinkageFactor;
  const shrinkageExtraCm2 = fabricAreaCm2 - patternAreaCm2;

  const cuttingFactor = 1 + input.cuttingWastagePercent / 100;
  const afterCutting = fabricAreaCm2 * cuttingFactor;
  const cuttingExtraCm2 = afterCutting - fabricAreaCm2;

  const endFactor = 1 + input.endWastagePercent / 100;
  const totalAreaCm2 = afterCutting * endFactor;
  const endExtraCm2 = totalAreaCm2 - afterCutting;

  const totalAreaM2 = totalAreaCm2 / 10000;
  const fabricLengthM =
    input.fabricWidth > 0 ? totalAreaCm2 / (input.fabricWidth * 100) : 0;
  const fabricWeightG = totalAreaM2 * input.gsm;
  const fabricWeightKg = fabricWeightG / 1000;

  return {
    bodyAreaCm2, sleeveAreaCm2, extraAreaCm2, patternAreaCm2,
    shrinkageFactor, fabricAreaCm2,
    cuttingFactor, endFactor,
    totalAreaCm2, totalAreaM2,
    fabricLengthM, fabricWeightG, fabricWeightKg,
    shrinkageExtraCm2, cuttingExtraCm2, endExtraCm2,
  };
}

/* ------------------------------------------------------------------ */
/* 5. Cost Calculator (industrial — full FOB costing)                  */
/* ------------------------------------------------------------------ */
/**
 *  Per-piece cost stack:
 *    fabricCost   = consumption × (1 + wastage%) × fabricUnitCost
 *    labourCost   = (per piece)
 *    dyeingCost   = dyeingPerKg × consumptionKg   (or 0 if priced per meter)
 *    transportCost= (per piece)
 *    subtotal     = fabric + labour + dyeing + transport
 *
 *  Pricing:
 *    profitMargin%
 *    fobPerPiece  = subtotal × (1 + profitMargin%)
 *    totalCost    = subtotal × quantity
 *    totalRevenue = fobPerPiece × quantity
 *    totalProfit  = totalRevenue − totalCost
 *    marginPct    = totalProfit / totalRevenue × 100
 */
export type CostBasis = "perKg" | "perMeter";

export interface CostInput {
  costBasis: CostBasis;
  fabricUnitCost: number;    // currency per kg or per m
  consumption: number;       // per piece (kg or m, matching basis)
  consumptionKg: number;     // kg per piece (for dyeing calc) — caller supplies
  wastagePercent: number;    // %
  labourCostPerPiece: number;
  dyeingCostPerKg: number;   // currency per kg (0 if N/A)
  transportCostPerPiece: number;
  profitMarginPercent: number;
  orderQuantity: number;
}

export interface CostResult {
  fabricPerPiece: number;
  fabricCostPerPiece: number;
  labourCostPerPiece: number;
  dyeingCostPerPiece: number;
  transportCostPerPiece: number;
  subtotalCostPerPiece: number;
  profitMarginPercent: number;
  fobPerPiece: number;
  profitPerPiece: number;
  totalFabric: number;
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  marginPct: number;
  wastageCost: number;
}

export function calculateCost(input: CostInput): CostResult {
  const wastageFactor = 1 + input.wastagePercent / 100;
  const fabricPerPiece = input.consumption * wastageFactor;
  const fabricCostPerPiece = fabricPerPiece * input.fabricUnitCost;
  const labourCostPerPiece = input.labourCostPerPiece;
  const dyeingCostPerPiece = input.dyeingCostPerKg * input.consumptionKg;
  const transportCostPerPiece = input.transportCostPerPiece;

  const subtotalCostPerPiece =
    fabricCostPerPiece + labourCostPerPiece + dyeingCostPerPiece + transportCostPerPiece;

  const profitMarginPercent = input.profitMarginPercent;
  const fobPerPiece = subtotalCostPerPiece * (1 + profitMarginPercent / 100);
  const profitPerPiece = fobPerPiece - subtotalCostPerPiece;

  const totalFabric = fabricPerPiece * input.orderQuantity;
  const totalCost = subtotalCostPerPiece * input.orderQuantity;
  const totalRevenue = fobPerPiece * input.orderQuantity;
  const totalProfit = totalRevenue - totalCost;
  const marginPct = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const wastageCost =
    input.consumption * (input.wastagePercent / 100) * input.fabricUnitCost * input.orderQuantity;

  return {
    fabricPerPiece, fabricCostPerPiece, labourCostPerPiece,
    dyeingCostPerPiece, transportCostPerPiece, subtotalCostPerPiece,
    profitMarginPercent, fobPerPiece, profitPerPiece,
    totalFabric, totalCost, totalRevenue, totalProfit, marginPct, wastageCost,
  };
}

/* ------------------------------------------------------------------ */
/* 6. Production Planning (bulk order with size ratio)                 */
/* ------------------------------------------------------------------ */
/**
 *  Size ratio production planning.
 *
 *  A size ratio like S:M:L:XL = 1:2:2:1 means every 6 garments = 1S+2M+2L+1XL.
 *  Total order quantity is split across sizes proportionally.
 *
 *  Fabric per piece can vary slightly by size; we compute weighted average.
 *
 *  Cutting efficiency = marker efficiency × layer utilisation.
 *    Typically 80–88% for knit, 85–92% for woven.
 *
 *  Production timeline (days) = max(cuttingDays, sewingDays, finishingDays)
 *    where each = (quantity / dailyCapacity) + setupDays
 */
export interface SizeRatioEntry {
  size: string;
  ratio: number;
  consumptionPerPiece: number; // kg per piece for THIS size
}

export interface ProductionPlanInput {
  orderQuantity: number;
  sizeRatio: SizeRatioEntry[];
  gsm: number;
  fabricWidthCm: number;
  wastagePercent: number;
  cuttingEfficiencyPercent: number; // marker+layer, e.g. 85
  /** daily capacity per line */
  cuttingCapacityPerDay: number;
  sewingCapacityPerDay: number;
  finishingCapacityPerDay: number;
  setupDays: number;
  fabricCostPerKg: number;
}

export interface ProductionPlanResult {
  totalRatio: number;
  sizeBreakdown: { size: string; ratio: number; quantity: number; fabricKg: number }[];
  totalFabricKg: number;            // net (no wastage)
  totalFabricWithWastageKg: number; // gross
  wastageKg: number;
  fabricCost: number;
  avgConsumptionPerPieceKg: number;
  cuttingEfficiencyPercent: number;
  effectiveFabricKg: number;        // after efficiency loss
  cuttingDays: number;
  sewingDays: number;
  finishingDays: number;
  totalDays: number;
  dailyOutput: number;              // pieces/day (bottleneck)
  bottleneck: "cutting" | "sewing" | "finishing";
}

export function calculateProductionPlan(input: ProductionPlanInput): ProductionPlanResult {
  const totalRatio = input.sizeRatio.reduce((s, r) => s + r.ratio, 0);

  // weighted average consumption per piece
  const weightedConsumption =
    totalRatio > 0
      ? input.sizeRatio.reduce((s, r) => s + r.consumptionPerPiece * r.ratio, 0) / totalRatio
      : 0;

  // ----- Size breakdown via Largest Remainder (Hamilton) apportionment -----
  // Naive Math.round((ratio/totalRatio) × qty) can overshoot or undershoot
  // the order quantity when ratios don't divide evenly (e.g. qty=5, ratio
  // 1:2:2:1 → 1+2+2+1 = 6, not 5). The Hamilton method guarantees the
  // breakdown sums exactly to orderQuantity:
  //   1. raw      = (ratio / totalRatio) × orderQuantity  (per size)
  //   2. floor    = ⌊raw⌋
  //   3. remainder= raw − floor
  //   4. shortfall= orderQuantity − Σ floors   (number of +1s to distribute)
  //   5. Sort sizes by remainder DESC (stable on original index for ties),
  //      then add +1 to the top `shortfall` sizes.
  // -------------------------------------------------------------------------
  const sizeBreakdown: { size: string; ratio: number; quantity: number; fabricKg: number }[] =
    (() => {
      if (totalRatio <= 0 || input.orderQuantity <= 0) {
        return input.sizeRatio.map((r) => ({
          size: r.size,
          ratio: r.ratio,
          quantity: 0,
          fabricKg: 0,
        }));
      }
      const raw = input.sizeRatio.map((r) => (r.ratio / totalRatio) * input.orderQuantity);
      const floors = raw.map((v) => Math.floor(v));
      const sumFloors = floors.reduce((s, v) => s + v, 0);
      // Clamp shortfall to a valid range so we never distribute more +1s than sizes.
      let shortfall = input.orderQuantity - sumFloors;
      if (shortfall < 0) shortfall = 0;
      if (shortfall > input.sizeRatio.length) shortfall = input.sizeRatio.length;
      // Sort indices by remainder DESC; ties broken by original index (stable).
      const order = input.sizeRatio
        .map((_, i) => i)
        .sort((a, b) => {
          const ra = raw[a] - floors[a];
          const rb = raw[b] - floors[b];
          if (rb !== ra) return rb - ra;
          return a - b;
        });
      const extra = new Set<number>(order.slice(0, shortfall));
      return input.sizeRatio.map((r, i) => {
        const quantity = floors[i] + (extra.has(i) ? 1 : 0);
        const fabricKg = quantity * r.consumptionPerPiece;
        return { size: r.size, ratio: r.ratio, quantity, fabricKg };
      });
    })();

  const totalFabricKg = sizeBreakdown.reduce((s, x) => s + x.fabricKg, 0);
  const wastageFactor = 1 + input.wastagePercent / 100;
  const totalFabricWithWastageKg = totalFabricKg * wastageFactor;
  const wastageKg = totalFabricWithWastageKg - totalFabricKg;

  // cutting efficiency reduces usable fabric
  const effFactor = input.cuttingEfficiencyPercent / 100;
  const effectiveFabricKg = effFactor > 0 ? totalFabricWithWastageKg / effFactor : totalFabricWithWastageKg;

  const fabricCost = effectiveFabricKg * input.fabricCostPerKg;

  const cuttingDays = Math.ceil(input.orderQuantity / Math.max(1, input.cuttingCapacityPerDay)) + input.setupDays;
  const sewingDays = Math.ceil(input.orderQuantity / Math.max(1, input.sewingCapacityPerDay)) + input.setupDays;
  const finishingDays = Math.ceil(input.orderQuantity / Math.max(1, input.finishingCapacityPerDay)) + input.setupDays;
  const totalDays = Math.max(cuttingDays, sewingDays, finishingDays);

  const bottleneck =
    cuttingDays >= sewingDays && cuttingDays >= finishingDays
      ? "cutting"
      : sewingDays >= finishingDays
      ? "sewing"
      : "finishing";
  const dailyOutput = totalDays > 0 ? input.orderQuantity / totalDays : 0;

  return {
    totalRatio,
    sizeBreakdown,
    totalFabricKg,
    totalFabricWithWastageKg,
    wastageKg,
    fabricCost,
    avgConsumptionPerPieceKg: weightedConsumption,
    cuttingEfficiencyPercent: input.cuttingEfficiencyPercent,
    effectiveFabricKg,
    cuttingDays,
    sewingDays,
    finishingDays,
    totalDays,
    dailyOutput,
    bottleneck,
  };
}

/* ------------------------------------------------------------------ */
/* 7. Shared types — history & comparison                              */
/* ------------------------------------------------------------------ */
export type CalculatorId =
  | "gsm"
  | "consumption"
  | "yarn"
  | "fabric-weight"
  | "cost"
  | "production";

export interface HistoryEntry {
  id: string;
  calculator: CalculatorId;
  title: string;
  summary: string;
  detail: Record<string, string>;
  inputs: Record<string, string>;
  metrics: Record<string, number>;
  createdAt: number;
}

