/**
 * ============================================================================
 *  AI Logic Layer (V3)
 * ============================================================================
 *  The "brain" of the Mini ERP. Pure, framework-agnostic functions:
 *
 *   1. parseNaturalLanguage(query) → structured intent + suggested action
 *   2. optimizeCost(base) → scenarios A (current) / B (optimized) / C (premium)
 *   3. simulateWhatIf(base, changes) → cost / fabric / profit impact
 *   4. predictiveSuggestions(context) → engineering recommendations
 *
 *  Used by the AI Assistant panel (with LLM enhancement via API route)
 *  and by the Optimization / Simulation views directly.
 * ============================================================================
 */

import {
  GARMENT_PRESETS,
  type GarmentType,
  type CostResult,
} from "./formulas";
import {
  FABRIC_DATABASE,
  recommendFabrics,
  type FabricEntry,
  type Season,
} from "./fabric-db";

/* ================================================================== */
/* 1. Natural Language Intent Parser                                  */
/* ================================================================== */

export type AssistantIntent =
  | "fabric-needed"        // "how much fabric for 10000 t-shirts"
  | "gsm-recommend"        // "what gsm for summer hoodie"
  | "cost-reduce"          // "reduce fabric cost by 8%"
  | "yarn-recommend"       // "which yarn for polo"
  | "fabric-recommend"     // "best fabric for winter jacket"
  | "profit-estimate"      // "profit for 5000 pieces at $2"
  | "general-question"     // fallback
  | "navigate";            // "open cost calculator"

export interface ParsedIntent {
  intent: AssistantIntent;
  garmentType?: GarmentType;
  quantity?: number;
  targetReductionPercent?: number;
  season?: Season;
  budgetTier?: "economy" | "standard" | "premium";
  calculatorTarget?: string;
  reasoning: string;
  /** Suggested action the UI can execute automatically */
  suggestedAction?: {
    type: "navigate" | "run-consumption" | "run-cost" | "run-gsm" | "show-optimization";
    payload?: Record<string, unknown>;
  };
}

const GARMENT_KEYWORDS: { type: GarmentType; words: string[] }[] = [
  { type: "tshirt", words: ["t-shirt", "tshirt", "tee", "t shirt"] },
  { type: "polo", words: ["polo"] },
  { type: "hoodie", words: ["hoodie", "sweatshirt", "hoody"] },
  { type: "pants", words: ["pant", "trouser", "jean", "short"] },
];

const SEASON_KEYWORDS: { season: Season; words: string[] }[] = [
  { season: "summer", words: ["summer", "hot", "tropical"] },
  { season: "winter", words: ["winter", "cold", "warm"] },
];

const BUDGET_KEYWORDS: { tier: "economy" | "standard" | "premium"; words: string[] }[] = [
  { tier: "economy", words: ["cheap", "economy", "budget", "low cost", "affordable"] },
  { tier: "premium", words: ["premium", "luxury", "high quality", "best quality"] },
];

function detectGarment(text: string): GarmentType | undefined {
  const lower = text.toLowerCase();
  for (const g of GARMENT_KEYWORDS) {
    if (g.words.some((w) => lower.includes(w))) return g.type;
  }
  return undefined;
}

function detectSeason(text: string): Season | undefined {
  const lower = text.toLowerCase();
  for (const s of SEASON_KEYWORDS) {
    if (s.words.some((w) => lower.includes(w))) return s.season;
  }
  return undefined;
}

function detectBudget(text: string): "economy" | "standard" | "premium" | undefined {
  const lower = text.toLowerCase();
  for (const b of BUDGET_KEYWORDS) {
    if (b.words.some((w) => lower.includes(w))) return b.tier;
  }
  return undefined;
}

function detectQuantity(text: string): number | undefined {
  // match "10,000" or "10000" or "10k"
  const cleaned = text.toLowerCase().replace(/,/g, "");
  const kMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000);
  const numMatch = cleaned.match(/(\d{2,})/);
  if (numMatch) return parseInt(numMatch[1], 10);
  return undefined;
}

function detectReduction(text: string): number | undefined {
  const m = text.toLowerCase().match(/(\d+(?:\.\d+)?)\s*%/);
  if (m) return parseFloat(m[1]);
  return undefined;
}

export function parseNaturalLanguage(query: string): ParsedIntent {
  const lower = query.toLowerCase();
  const garment = detectGarment(query);
  const season = detectSeason(query);
  const budget = detectBudget(query);
  const quantity = detectQuantity(query);
  const reduction = detectReduction(query);

  // Intent: reduce cost
  if (
    (lower.includes("reduce") || lower.includes("save") || lower.includes("cut") || lower.includes("lower")) &&
    (lower.includes("cost") || lower.includes("fabric") || lower.includes("price"))
  ) {
    return {
      intent: "cost-reduce",
      targetReductionPercent: reduction ?? 8,
      garmentType: garment,
      reasoning: `Detected cost-reduction goal of ${reduction ?? 8}%${garment ? ` for ${GARMENT_PRESETS[garment].label}` : ""}. Launching the optimization engine to generate A/B/C scenarios.`,
      suggestedAction: { type: "show-optimization", payload: { reductionPercent: reduction ?? 8 } },
    };
  }

  // Intent: how much fabric
  if (
    (lower.includes("how much") || lower.includes("fabric needed") || lower.includes("fabric required")) &&
    (lower.includes("fabric") || lower.includes("material"))
  ) {
    return {
      intent: "fabric-needed",
      garmentType: garment,
      quantity,
      reasoning: `Fabric requirement query${garment ? ` for ${GARMENT_PRESETS[garment].label}` : ""}${quantity ? ` × ${quantity.toLocaleString()} pcs` : ""}. Routing to the consumption calculator${quantity ? ` with order quantity ${quantity.toLocaleString()}` : ""}.`,
      suggestedAction: {
        type: "run-consumption",
        payload: { garmentType: garment, quantity },
      },
    };
  }

  // Intent: GSM recommendation
  if (lower.includes("gsm") || (lower.includes("what") && lower.includes("weight"))) {
    return {
      intent: "gsm-recommend",
      garmentType: garment,
      season,
      reasoning: `GSM recommendation${garment ? ` for ${GARMENT_PRESETS[garment].label}` : ""}${season ? ` in ${season}` : ""}. Using the fabric intelligence database to suggest an optimal weight.`,
      suggestedAction: { type: "run-gsm", payload: { garmentType: garment, season } },
    };
  }

  // Intent: fabric recommendation
  if (lower.includes("fabric") && (lower.includes("best") || lower.includes("recommend") || lower.includes("which") || lower.includes("suggest"))) {
    return {
      intent: "fabric-recommend",
      garmentType: garment,
      season,
      budgetTier: budget,
      reasoning: `Fabric recommendation query. Querying the fabric intelligence database (${FABRIC_DATABASE.length} fabrics)${season ? ` for ${season}` : ""}${budget ? ` at ${budget} tier` : ""}.`,
    };
  }

  // Intent: yarn recommendation
  if (lower.includes("yarn") || lower.includes("count") || lower.includes("ne") || lower.includes("tex")) {
    return {
      intent: "yarn-recommend",
      garmentType: garment,
      reasoning: `Yarn count query${garment ? ` for ${GARMENT_PRESETS[garment].label}` : ""}. Suggesting typical yarn counts from the garment database.`,
    };
  }

  // Intent: profit estimate
  if (lower.includes("profit") || (lower.includes("margin") && lower.includes("piece"))) {
    return {
      intent: "profit-estimate",
      quantity,
      reasoning: `Profit estimation query${quantity ? ` for ${quantity.toLocaleString()} pcs` : ""}. Routing to the cost estimator with FOB costing.`,
      suggestedAction: { type: "run-cost", payload: { quantity } },
    };
  }

  // Intent: navigate
  if (lower.includes("open") || lower.includes("go to") || lower.includes("show me the")) {
    let target = "overview";
    if (lower.includes("cost")) target = "cost";
    else if (lower.includes("gsm")) target = "gsm";
    else if (lower.includes("consumption") || lower.includes("fabric needed")) target = "consumption";
    else if (lower.includes("yarn")) target = "yarn";
    else if (lower.includes("production")) target = "production";
    else if (lower.includes("history")) target = "history";
    return {
      intent: "navigate",
      calculatorTarget: target,
      reasoning: `Navigation request → ${target} view.`,
      suggestedAction: { type: "navigate", payload: { target } },
    };
  }

  return {
    intent: "general-question",
    reasoning: `General textile question. I'll answer using my textile engineering knowledge base.`,
  };
}

/* ================================================================== */
/* 2. Cost Optimization Engine                                         */
/* ================================================================== */

export type RiskLevel = "Low" | "Medium" | "High";

export interface OptimizationScenario {
  id: "A" | "B" | "C";
  label: string;
  description: string;
  fabric: FabricEntry;
  gsm: number;
  fabricCostPerKg: number;
  consumptionKg: number;
  costPerPiece: number;
  totalCost: number;
  savingsPercent: number;        // vs scenario A (A = 0)
  savingsAmount: number;
  riskLevel: RiskLevel;
  qualityImpact: string;
  qualityScore: number;          // 1-5
  changes: string[];
}

export interface OptimizationResult {
  baseCostPerPiece: number;
  baseTotalCost: number;
  scenarios: OptimizationScenario[]; // [A, B, C]
  bestScenarioId: "A" | "B" | "C";
  recommendation: string;
}

/**
 * Generate 3 cost-optimization scenarios from a base cost context.
 *   A = current (as-is)
 *   B = optimized (cheaper fabric / lower GSM — controlled risk)
 *   C = premium (higher quality — benchmark)
 */
export function optimizeCost(base: {
  garmentType: GarmentType;
  quantity: number;
  currentGsm: number;
  currentConsumptionKg: number;     // per piece
  currentFabricCostPerKg: number;
  labourCostPerPiece: number;
  dyeingCostPerKg: number;
  transportCostPerPiece: number;
  profitMarginPercent: number;
  season?: Season;
  targetReductionPercent?: number;
}): OptimizationResult {
  const target = base.targetReductionPercent ?? 8;

  // fabric recommendations to source alternatives
  const recs = recommendFabrics({
    garmentType: GARMENT_PRESETS[base.garmentType]?.label ?? base.garmentType,
    season: base.season,
    budgetTier: "standard",
    limit: 6,
  });

  // pick: current stays; optimized = cheapest compatible; premium = highest quality compatible
  const currentFabric =
    FABRIC_DATABASE.find(
      (f) =>
        f.typicalCostPerKg >= base.currentFabricCostPerKg * 0.9 &&
        f.typicalCostPerKg <= base.currentFabricCostPerKg * 1.1
    ) ?? recs[0]?.fabric ?? FABRIC_DATABASE[0];

  const optimizedFabric =
    recs
      .filter((r) => r.fabric.typicalCostPerKg < base.currentFabricCostPerKg)
      .sort((a, b) => a.fabric.typicalCostPerKg - b.fabric.typicalCostPerKg)[0]?.fabric ??
    FABRIC_DATABASE.reduce((min, f) =>
      f.typicalCostPerKg < min.typicalCostPerKg ? f : min
    );

  const premiumFabric =
    recs
      .filter((r) => r.fabric.typicalCostPerKg > base.currentFabricCostPerKg)
      .sort((a, b) => b.fabric.typicalCostPerKg - a.fabric.typicalCostPerKg)[0]?.fabric ??
    FABRIC_DATABASE.reduce((max, f) =>
      f.typicalCostPerKg > max.typicalCostPerKg ? f : max
    );

  // GSM adjustments per scenario (optimized reduces, premium keeps/raises)
  const optimizedGsm = Math.max(
    currentFabric.gsmRange[0],
    Math.round(base.currentGsm * 0.9)
  );
  const premiumGsm = Math.min(
    premiumFabric.gsmRange[1],
    Math.round(base.currentGsm * 1.05)
  );

  // consumption scales linearly with GSM
  const optimizedConsumption = base.currentConsumptionKg * (optimizedGsm / base.currentGsm);
  const premiumConsumption = base.currentConsumptionKg * (premiumGsm / base.currentGsm);

  const computeCostPerPiece = (
    fabricCostPerKg: number,
    consumptionKg: number,
    labourCostPerPiece: number,
    dyeingCostPerKg: number,
    transportCostPerPiece: number,
    margin: number
  ): number => {
    const fabricCost = consumptionKg * fabricCostPerKg;
    const dyeingCost = consumptionKg * dyeingCostPerKg;
    const subtotal = fabricCost + labourCostPerPiece + dyeingCost + transportCostPerPiece;
    return subtotal * (1 + margin / 100);
  };

  const baseCostPerPiece = computeCostPerPiece(
    base.currentFabricCostPerKg,
    base.currentConsumptionKg,
    base.labourCostPerPiece,
    base.dyeingCostPerKg,
    base.transportCostPerPiece,
    base.profitMarginPercent
  );
  const baseTotalCost = baseCostPerPiece * base.quantity;

  const buildScenario = (
    id: "A" | "B" | "C",
    label: string,
    description: string,
    fabric: FabricEntry,
    gsm: number,
    consumptionKg: number,
    fabricCostPerKg: number,
    riskLevel: RiskLevel,
    qualityImpact: string,
    qualityScore: number,
    changes: string[]
  ): OptimizationScenario => {
    const costPerPiece = computeCostPerPiece(
      fabricCostPerKg,
      consumptionKg,
      base.labourCostPerPiece,
      base.dyeingCostPerKg,
      base.transportCostPerPiece,
      base.profitMarginPercent
    );
    const totalCost = costPerPiece * base.quantity;
    const savingsAmount = baseTotalCost - totalCost;
    const savingsPercent = baseTotalCost > 0 ? (savingsAmount / baseTotalCost) * 100 : 0;
    return {
      id, label, description, fabric, gsm, fabricCostPerKg, consumptionKg,
      costPerPiece, totalCost, savingsPercent, savingsAmount,
      riskLevel, qualityImpact, qualityScore, changes,
    };
  };

  const scenarioA = buildScenario(
    "A",
    "Current Baseline",
    "Your existing fabric & GSM — no change.",
    currentFabric,
    base.currentGsm,
    base.currentConsumptionKg,
    base.currentFabricCostPerKg,
    "Low",
    "No change — baseline quality.",
    4,
    []
  );

  const scenarioB = buildScenario(
    "B",
    "Optimized (Cost-Saving)",
    `Switch to ${optimizedFabric.name} and reduce GSM to ${optimizedGsm} to hit ~${target}% savings.`,
    optimizedFabric,
    optimizedGsm,
    optimizedConsumption,
    optimizedFabric.typicalCostPerKg,
    optimizedFabric.breathability >= 4 && optimizedGsm >= currentFabric.gsmRange[0] ? "Low" : "Medium",
    `GSM reduced ${(base.currentGsm - optimizedGsm)} g/m². Fabric switched to ${optimizedFabric.name}. ${optimizedFabric.breathability >= 4 ? "Breathability preserved." : "Breathability slightly lower."}`,
    optimizedFabric.breathability >= 4 ? 4 : 3,
    [
      `Fabric: ${currentFabric.name} → ${optimizedFabric.name}`,
      `GSM: ${base.currentGsm} → ${optimizedGsm}`,
      `Cost/kg: ৳${base.currentFabricCostPerKg.toFixed(2)} → ৳${optimizedFabric.typicalCostPerKg.toFixed(2)}`,
    ]
  );

  const scenarioC = buildScenario(
    "C",
    "Premium Quality",
    `Upgrade to ${premiumFabric.name} for higher durability & feel — benchmark against current.`,
    premiumFabric,
    premiumGsm,
    premiumConsumption,
    premiumFabric.typicalCostPerKg,
    "Low",
    `Premium fabric (${premiumFabric.name}), higher durability (${premiumFabric.durability}/5) and GSM ${premiumGsm}.`,
    5,
    [
      `Fabric: ${currentFabric.name} → ${premiumFabric.name}`,
      `GSM: ${base.currentGsm} → ${premiumGsm}`,
      `Durability: ${premiumFabric.durability}/5`,
    ]
  );

  // best = highest savings with acceptable risk (not premium)
  const candidates = [scenarioA, scenarioB];
  const best = candidates.reduce((best, s) =>
    s.savingsPercent > best.savingsPercent && s.riskLevel !== "High" ? s : best
  );

  const recommendation =
    best.id === "B"
      ? `Scenario B saves ৳${best.savingsAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })} (${best.savingsPercent.toFixed(1)}%) at ${best.riskLevel.toLowerCase()} risk. Quality impact: ${best.qualityImpact} Recommended for cost-sensitive orders.`
      : `Current setup (Scenario A) is already efficient. Scenario C offers a quality upgrade for premium positioning.`;

  return {
    baseCostPerPiece,
    baseTotalCost,
    scenarios: [scenarioA, scenarioB, scenarioC],
    bestScenarioId: best.id,
    recommendation,
  };
}

/* ================================================================== */
/* 3. Simulation Engine (What-If)                                     */
/* ================================================================== */

export interface SimulationChange {
  label: string;
  field: "gsm" | "wastage" | "quantity" | "fabricCost" | "margin" | "labour";
  deltaPercent: number; // e.g. +10, -5
}

export interface SimulationImpact {
  change: SimulationChange;
  baseCost: number;
  newCost: number;
  baseFabric: number;
  newFabric: number;
  baseProfit: number;
  newProfit: number;
  costDelta: number;
  fabricDelta: number;
  profitDelta: number;
  costDeltaPercent: number;
  profitDeltaPercent: number;
  verdict: string;
}

export function simulateWhatIf(base: {
  costPerPiece: number;
  totalCost: number;
  totalProfit: number;
  totalFabric: number;
  consumptionKg: number;
  gsm: number;
  wastagePercent: number;
  quantity: number;
  fabricCostPerKg: number;
  profitMarginPercent: number;
  labourCostPerPiece: number;
}, change: SimulationChange): SimulationImpact {
  let multiplier = 1;
  switch (change.field) {
    case "gsm":
      // consumption scales with GSM; fabric cost & total scale with consumption
      multiplier = 1 + change.deltaPercent / 100;
      break;
    case "wastage":
    case "quantity":
    case "fabricCost":
    case "margin":
    case "labour":
      multiplier = 1 + change.deltaPercent / 100;
      break;
  }

  let newCost = base.totalCost;
  let newFabric = base.totalFabric;
  let newProfit = base.totalProfit;

  switch (change.field) {
    case "gsm": {
      // consumption ∝ GSM → fabric weight ∝ GSM → fabric cost ∝ GSM
      newFabric = base.totalFabric * multiplier;
      const fabricCostPortion = base.consumptionKg * base.fabricCostPerKg * base.quantity;
      const otherCosts = base.totalCost - fabricCostPortion;
      newCost = fabricCostPortion * multiplier + otherCosts;
      newProfit = base.totalProfit - (newCost - base.totalCost);
      break;
    }
    case "wastage": {
      // wastage only affects fabric cost portion
      const fabricCostPortion = base.consumptionKg * (1 + base.wastagePercent / 100) * base.fabricCostPerKg * base.quantity;
      const newWastageFactor = 1 + (base.wastagePercent + change.deltaPercent) / 100;
      const oldWastageFactor = 1 + base.wastagePercent / 100;
      const newFabricCostPortion = fabricCostPortion * (newWastageFactor / oldWastageFactor);
      const otherCosts = base.totalCost - fabricCostPortion;
      newCost = newFabricCostPortion + otherCosts;
      newFabric = base.totalFabric * (newWastageFactor / oldWastageFactor);
      newProfit = base.totalProfit - (newCost - base.totalCost);
      break;
    }
    case "quantity": {
      newCost = base.totalCost * multiplier;
      newFabric = base.totalFabric * multiplier;
      newProfit = base.totalProfit * multiplier;
      break;
    }
    case "fabricCost": {
      const fabricCostPortion = base.consumptionKg * base.fabricCostPerKg * base.quantity;
      const newFabricCostPortion = fabricCostPortion * multiplier;
      const otherCosts = base.totalCost - fabricCostPortion;
      newCost = newFabricCostPortion + otherCosts;
      newProfit = base.totalProfit - (newCost - base.totalCost);
      break;
    }
    case "margin": {
      // margin change affects revenue/profit, not cost
      const subtotal = base.totalCost;
      const newMargin = base.profitMarginPercent + change.deltaPercent;
      const newRevenue = subtotal * (1 + newMargin / 100);
      newProfit = newRevenue - subtotal;
      newCost = base.totalCost;
      break;
    }
    case "labour": {
      const labourPortion = base.labourCostPerPiece * base.quantity;
      const newLabourPortion = labourPortion * multiplier;
      const otherCosts = base.totalCost - labourPortion;
      newCost = newLabourPortion + otherCosts;
      newProfit = base.totalProfit - (newCost - base.totalCost);
      break;
    }
  }

  const costDelta = newCost - base.totalCost;
  const fabricDelta = newFabric - base.totalFabric;
  const profitDelta = newProfit - base.totalProfit;
  const costDeltaPercent = base.totalCost > 0 ? (costDelta / base.totalCost) * 100 : 0;
  const profitDeltaPercent = base.totalProfit !== 0 ? (profitDelta / Math.abs(base.totalProfit)) * 100 : 0;

  let verdict: string;
  if (change.field === "margin") {
    verdict = change.deltaPercent > 0
      ? `Increasing margin by ${change.deltaPercent}% boosts profit by ${profitDeltaPercent >= 0 ? "+" : ""}${profitDeltaPercent.toFixed(1)}%.`
      : `Cutting margin by ${Math.abs(change.deltaPercent)}% reduces profit by ${Math.abs(profitDeltaPercent).toFixed(1)}%.`;
  } else if (costDelta < 0) {
    verdict = `This change reduces total cost by ৳${Math.abs(costDelta).toLocaleString("en-US", { maximumFractionDigits: 0 })} (${Math.abs(costDeltaPercent).toFixed(1)}%) and ${profitDelta >= 0 ? "improves" : "reduces"} profit.`;
  } else if (costDelta > 0) {
    verdict = `This change increases total cost by ৳${costDelta.toLocaleString("en-US", { maximumFractionDigits: 0 })} (${costDeltaPercent.toFixed(1)}%) and ${profitDelta >= 0 ? "improves" : "reduces"} profit.`;
  } else {
    verdict = `No net cost impact — fabric/profit shift only.`;
  }

  return {
    change,
    baseCost: base.totalCost,
    newCost,
    baseFabric: base.totalFabric,
    newFabric,
    baseProfit: base.totalProfit,
    newProfit,
    costDelta,
    fabricDelta,
    profitDelta,
    costDeltaPercent,
    profitDeltaPercent,
    verdict,
  };
}

/* ================================================================== */
/* 4. Predictive Suggestions Engine                                   */
/* ================================================================== */

export type SuggestionSeverity = "info" | "success" | "warning" | "danger";

export interface Suggestion {
  id: string;
  severity: SuggestionSeverity;
  category: "cost" | "fabric" | "production" | "quality" | "yarn";
  title: string;
  message: string;
  action?: { label: string; target: string };
}

/**
 * Generate proactive suggestions from a factory snapshot.
 */
export function predictiveSuggestions(ctx: {
  recentGsmValues: number[];
  avgMarginPct?: number;
  wastagePercent?: number;
  orderQuantity?: number;
  mostUsedCalculator?: string;
  fabricCostPerKg?: number;
  garmentType?: GarmentType;
  season?: Season;
}): Suggestion[] {
  const out: Suggestion[] = [];

  // GSM outliers
  if (ctx.recentGsmValues.length > 0) {
    const avg = ctx.recentGsmValues.reduce((a, b) => a + b, 0) / ctx.recentGsmValues.length;
    const max = Math.max(...ctx.recentGsmValues);
    const min = Math.min(...ctx.recentGsmValues);
    if (max > avg * 1.5) {
      out.push({
        id: "gsm-outlier-high",
        severity: "warning",
        category: "fabric",
        title: "Fabric overuse detected",
        message: `Your highest GSM (${max.toFixed(0)}) is ${(((max - avg) / avg) * 100).toFixed(0)}% above your average (${avg.toFixed(0)}). Consider GSM optimisation to save fabric cost.`,
        action: { label: "Optimise", target: "optimization" },
      });
    }
    if (min < avg * 0.6) {
      out.push({
        id: "gsm-outlier-low",
        severity: "warning",
        category: "quality",
        title: "Low GSM may affect quality",
        message: `Your lowest GSM (${min.toFixed(0)}) is well below average. Check if this garment will meet durability standards.`,
      });
    }
  }

  // Margin alerts
  if (typeof ctx.avgMarginPct === "number") {
    if (ctx.avgMarginPct < 5) {
      out.push({
        id: "low-margin",
        severity: "danger",
        category: "cost",
        title: "Profit margin critically low",
        message: `Average margin is ${ctx.avgMarginPct.toFixed(1)}% — below the 5% sustainability threshold. Review pricing or reduce fabric cost.`,
        action: { label: "Open Cost Estimator", target: "cost" },
      });
    } else if (ctx.avgMarginPct > 40) {
      out.push({
        id: "high-margin",
        severity: "info",
        category: "cost",
        title: "High margin — competitive risk",
        message: `Average margin ${ctx.avgMarginPct.toFixed(1)}% is aggressive. Buyers in RMG typically accept 10–30%. Consider rebating for volume.`,
      });
    }
  }

  // Wastage alerts
  if (typeof ctx.wastagePercent === "number") {
    if (ctx.wastagePercent > 10) {
      out.push({
        id: "high-wastage",
        severity: "warning",
        category: "production",
        title: "Wastage above industry benchmark",
        message: `Wastage at ${ctx.wastagePercent}% exceeds the 8% knit benchmark. Improving marker efficiency could save material.`,
        action: { label: "Run Simulation", target: "simulation" },
      });
    }
  }

  // Production bottleneck
  if (typeof ctx.orderQuantity === "number" && ctx.orderQuantity > 50000) {
    out.push({
      id: "large-order",
      severity: "info",
      category: "production",
      title: "Large order — plan capacity",
      message: `Order of ${ctx.orderQuantity.toLocaleString()} pcs requires capacity planning. Use the Production Planner to size the timeline.`,
      action: { label: "Open Production Planner", target: "production" },
    });
  }

  // Fabric cost benchmark
  if (typeof ctx.fabricCostPerKg === "number") {
    const avgMarket = FABRIC_DATABASE.reduce((s, f) => s + f.typicalCostPerKg, 0) / FABRIC_DATABASE.length;
    if (ctx.fabricCostPerKg > avgMarket * 1.3) {
      out.push({
        id: "fabric-cost-high",
        severity: "warning",
        category: "cost",
        title: "Fabric cost above market average",
        message: `Your fabric cost (৳${ctx.fabricCostPerKg.toFixed(2)}/kg) is ${(((ctx.fabricCostPerKg - avgMarket) / avgMarket) * 100).toFixed(0)}% above the database average (৳${avgMarket.toFixed(2)}/kg). Consider TC blends or polyester alternatives.`,
        action: { label: "Optimise Cost", target: "optimization" },
      });
    }
  }

  // Seasonal recommendation
  if (ctx.season && ctx.garmentType) {
    const recs = recommendFabrics({
      garmentType: GARMENT_PRESETS[ctx.garmentType]?.label ?? ctx.garmentType,
      season: ctx.season,
      limit: 1,
    });
    if (recs[0] && recs[0].score > 70) {
      out.push({
        id: "seasonal-fabric",
        severity: "success",
        category: "fabric",
        title: `Recommended ${ctx.season} fabric`,
        message: `${recs[0].fabric.name} is a strong fit (${recs[0].score}/100) for ${GARMENT_PRESETS[ctx.garmentType]?.label} in ${ctx.season}. ${recs[0].reasons.join(". ")}.`,
      });
    }
  }

  return out;
}

/* ================================================================== */
/* 5. Fabric search + detail helpers (used by assistant + views)      */
/* ================================================================== */

export function searchFabrics(query: string): FabricEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return FABRIC_DATABASE;
  return FABRIC_DATABASE.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q) ||
      f.uses.some((u) => u.toLowerCase().includes(q)) ||
      f.notes.toLowerCase().includes(q)
  );
}
