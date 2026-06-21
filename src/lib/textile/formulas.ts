/**
 * Textile Engineering Formulas Library
 * ------------------------------------
 * Industrially-validated formulas for garment & textile manufacturing.
 * All conversions use SI base units internally (meters, grams) then convert to display units.
 *
 * References:
 *  - Yarn count systems: ASTM D1059, ISO 1144
 *  - GSM (Grams per Square Meter): ISO 3801
 *  - Garment consumption: standard Bangladesh/RMG industry practice
 */

/* ------------------------------------------------------------------ */
/* Unit conversions                                                    */
/* ------------------------------------------------------------------ */

export type LengthUnit = "m" | "cm" | "mm" | "in" | "ft" | "yd";
export type WeightUnit = "g" | "kg" | "mg" | "lb" | "oz";

/** Convert a length value to meters. */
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

/** Convert a length value from meters to target unit. */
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

/** Convert a weight value to grams. */
export function toGrams(value: number, unit: WeightUnit): number {
  switch (unit) {
    case "g": return value;
    case "kg": return value * 1000;
    case "mg": return value / 1000;
    case "lb": return value * 453.59237;
    case "oz": return value * 28.3495231;
  }
}

/** Convert a weight value from grams to target unit. */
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
/* 1. GSM Calculator                                                   */
/* ------------------------------------------------------------------ */
/**
 * GSM (Grams per Square Meter) — ISO 3801
 *
 *   GSM = Fabric Weight (g) / Fabric Area (m²)
 *
 * Area is computed from Length × Width after unit normalization to meters.
 */
export interface GsmInput {
  weight: number;
  weightUnit: WeightUnit;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
}

export interface GsmResult {
  gsm: number;
  areaM2: number;
  weightGrams: number;
  lengthM: number;
  widthM: number;
}

export function calculateGsm(input: GsmInput): GsmResult {
  const weightGrams = toGrams(input.weight, input.weightUnit);
  const lengthM = toMeters(input.length, input.lengthUnit);
  const widthM = toMeters(input.width, input.widthUnit);
  const areaM2 = lengthM * widthM;
  const gsm = areaM2 > 0 ? weightGrams / areaM2 : 0;
  return { gsm, areaM2, weightGrams, lengthM, widthM };
}

/* ------------------------------------------------------------------ */
/* 2. Fabric Weight Calculator                                         */
/* ------------------------------------------------------------------ */
/**
 * Total Fabric Weight from GSM.
 *
 *   Total Weight (g) = GSM × Area (m²)
 *   Area (m²) = Length (m) × Width (m)
 */
export interface FabricWeightInput {
  gsm: number;
  length: number;
  lengthUnit: LengthUnit;
  width: number;
  widthUnit: LengthUnit;
  outputUnit: WeightUnit;
}

export interface FabricWeightResult {
  totalWeight: number;
  totalGrams: number;
  areaM2: number;
  lengthM: number;
  widthM: number;
}

export function calculateFabricWeight(input: FabricWeightInput): FabricWeightResult {
  const lengthM = toMeters(input.length, input.lengthUnit);
  const widthM = toMeters(input.width, input.widthUnit);
  const areaM2 = lengthM * widthM;
  const totalGrams = input.gsm * areaM2;
  const totalWeight = fromGrams(totalGrams, input.outputUnit);
  return { totalWeight, totalGrams, areaM2, lengthM, widthM };
}

/* ------------------------------------------------------------------ */
/* 3. Yarn Count Converter                                             */
/* ------------------------------------------------------------------ */
/**
 * Yarn Count Systems (ISO 1144 / ASTM D1059)
 *
 *  Direct systems (fixed length, variable weight — higher = heavier yarn):
 *    • Tex     = grams per 1000 m
 *    • Denier  = grams per 9000 m
 *
 *  Indirect systems (fixed weight, variable length — higher = finer yarn):
 *    • Ne (English Cotton Count) = number of 840-yard hanks per 1 lb
 *    • Nm (Metric Count)         = number of 1000-m hanks per 1 kg
 *
 *  Conversion constants (derived from SI):
 *    1 lb = 453.59237 g
 *    1 yd = 0.9144 m
 *    Ne=1 → 840 yd/lb = 768.096 m / 453.592 g → 0.590541 g/m → 590.541 Tex
 */
export type YarnCountSystem = "Ne" | "Nm" | "Tex" | "Denier";

export const YARN_SYSTEMS: { value: YarnCountSystem; label: string; fullName: string }[] = [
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
}

export function convertYarnCount(value: number, from: YarnCountSystem): YarnConversionResult {
  if (!isFinite(value) || value <= 0) {
    return { Ne: 0, Nm: 0, Tex: 0, Denier: 0 };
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
  return { Ne: ne, Nm: nm, Tex: tex, Denier: denier };
}

/* ------------------------------------------------------------------ */
/* 4. Fabric Consumption Calculator                                    */
/* ------------------------------------------------------------------ */
/**
 * Garment Fabric Consumption (RMG industry method).
 *
 *  Body panel area  = (Body Length + Hem) (cm) × Chest/Width (cm) × 2  (front + back)
 *  Sleeve area      = Sleeve Length (cm) × Sleeve Width (cm) × 2  (two sleeves)
 *  Total with allowance = (Body + Sleeve) × (1 + wastage%)
 *
 *  Fabric Length (m) = Total Area (cm²) / (Fabric Width (cm) × 100)
 *  Fabric Weight (kg) = Total Area (m²) × GSM / 1000
 */
export type GarmentType = "tshirt" | "shirt" | "pants" | "custom";

export interface GarmentDimensions {
  bodyLength: number;
  chestWidth: number;
  sleeveLength: number;
  sleeveWidth: number;
  hemAllowance: number;
}

export interface ConsumptionInput {
  garmentType: GarmentType;
  dimensions: GarmentDimensions;
  fabricWidth: number;
  gsm: number;
  wastagePercent: number;
}

export interface ConsumptionResult {
  bodyAreaCm2: number;
  sleeveAreaCm2: number;
  patternAreaCm2: number;
  totalAreaCm2: number;
  totalAreaM2: number;
  fabricLengthM: number;
  fabricWeightG: number;
  fabricWeightKg: number;
  wastageFactor: number;
}

export const GARMENT_PRESETS: Record<GarmentType, Partial<GarmentDimensions> & { label: string }> = {
  tshirt: {
    label: "T-Shirt (Knit)",
    bodyLength: 70, chestWidth: 50, sleeveLength: 22, sleeveWidth: 18, hemAllowance: 2,
  },
  shirt: {
    label: "Woven Shirt",
    bodyLength: 75, chestWidth: 56, sleeveLength: 60, sleeveWidth: 20, hemAllowance: 2,
  },
  pants: {
    label: "Pants / Trousers",
    bodyLength: 105, chestWidth: 50, sleeveLength: 0, sleeveWidth: 0, hemAllowance: 3,
  },
  custom: {
    label: "Custom Garment",
    bodyLength: 0, chestWidth: 0, sleeveLength: 0, sleeveWidth: 0, hemAllowance: 0,
  },
};

export function calculateConsumption(input: ConsumptionInput): ConsumptionResult {
  const d = input.dimensions;
  const effectiveBodyLength = d.bodyLength + d.hemAllowance;
  const bodyAreaCm2 = effectiveBodyLength * d.chestWidth * 2;
  const sleeveAreaCm2 = d.sleeveLength * d.sleeveWidth * 2;
  const patternAreaCm2 = bodyAreaCm2 + sleeveAreaCm2;

  const wastageFactor = 1 + input.wastagePercent / 100;
  const totalAreaCm2 = patternAreaCm2 * wastageFactor;
  const totalAreaM2 = totalAreaCm2 / 10000;

  const fabricLengthM = input.fabricWidth > 0 ? totalAreaCm2 / (input.fabricWidth * 100) : 0;
  const fabricWeightG = totalAreaM2 * input.gsm;
  const fabricWeightKg = fabricWeightG / 1000;

  return {
    bodyAreaCm2, sleeveAreaCm2, patternAreaCm2,
    totalAreaCm2, totalAreaM2,
    fabricLengthM, fabricWeightG, fabricWeightKg, wastageFactor,
  };
}

/* ------------------------------------------------------------------ */
/* 5. Cost Calculator                                                  */
/* ------------------------------------------------------------------ */
/**
 * Industrial Cost Estimation.
 *
 *  Fabric needed per piece (with wastage) = Consumption × (1 + wastage%)
 *  Cost per piece = Fabric per piece × Unit cost
 *  Total order cost = Cost per piece × Order quantity
 */
export type CostBasis = "perKg" | "perMeter";

export interface CostInput {
  costBasis: CostBasis;
  unitCost: number;
  consumption: number;
  wastagePercent: number;
  orderQuantity: number;
}

export interface CostResult {
  fabricPerPiece: number;
  costPerPiece: number;
  totalFabric: number;
  totalCost: number;
  wastageFactor: number;
  wastageCost: number;
}

export function calculateCost(input: CostInput): CostResult {
  const wastageFactor = 1 + input.wastagePercent / 100;
  const fabricPerPiece = input.consumption * wastageFactor;
  const costPerPiece = fabricPerPiece * input.unitCost;
  const totalFabric = fabricPerPiece * input.orderQuantity;
  const totalCost = costPerPiece * input.orderQuantity;
  const wastageCost = input.consumption * (input.wastagePercent / 100) * input.unitCost * input.orderQuantity;
  return { fabricPerPiece, costPerPiece, totalFabric, totalCost, wastageFactor, wastageCost };
}

/* ------------------------------------------------------------------ */
/* History entry type (shared)                                         */
/* ------------------------------------------------------------------ */
export type CalculatorId = "gsm" | "consumption" | "yarn" | "fabric-weight" | "cost";

export interface HistoryEntry {
  id: string;
  calculator: CalculatorId;
  title: string;
  summary: string;
  detail: Record<string, string>;
  inputs: Record<string, string>;
  createdAt: number;
}
