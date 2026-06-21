/**
 * ============================================================================
 *  Fabric Intelligence Database (V3 Data Layer)
 * ============================================================================
 *  Industry-referenced fabric knowledge base. Each entry encodes realistic
 *  ranges for GSM, shrinkage, cost and end-use suitability so the AI engine
 *  can reason about fabric selection without external calls.
 *
 *  Sources: standard RMG / textile merchandising reference tables.
 * ============================================================================
 */

export type FabricCategory = "cotton" | "polyester" | "lycra" | "blend" | "wool" | "linen";
export type Season = "summer" | "winter" | "all-season";

export interface FabricEntry {
  id: string;
  name: string;
  category: FabricCategory;
  subcategory: string;
  /** Typical finished-fabric GSM range */
  gsmRange: [number, number];
  typicalGsm: number;
  /** Expected shrinkage % after wash (warp + weft avg) */
  shrinkagePercent: number;
  /** Cost range in USD per kg */
  costRangePerKg: [number, number];
  typicalCostPerKg: number;
  uses: string[];
  seasonal: Season[];
  /** Breathability / comfort rating 1-5 */
  breathability: number;
  /** Durability rating 1-5 */
  durability: number;
  /** Typical yarn count (Ne) used to spin this fabric */
  typicalYarnNe: number;
  notes: string;
}

export const FABRIC_DATABASE: FabricEntry[] = [
  // ---------------- Cotton ----------------
  {
    id: "cotton-single-jersey",
    name: "Cotton Single Jersey",
    category: "cotton",
    subcategory: "Knit",
    gsmRange: [130, 190],
    typicalGsm: 160,
    shrinkagePercent: 5,
    costRangePerKg: [3.2, 4.8],
    typicalCostPerKg: 4.0,
    uses: ["T-Shirts", "Undergarments", "Light knitwear"],
    seasonal: ["summer", "all-season"],
    breathability: 5,
    durability: 3,
    typicalYarnNe: 30,
    notes: "Most common knit for apparel. Combed cotton 20s–30s Ne.",
  },
  {
    id: "cotton-pique",
    name: "Cotton Piqué",
    category: "cotton",
    subcategory: "Knit",
    gsmRange: [180, 230],
    typicalGsm: 200,
    shrinkagePercent: 5,
    costRangePerKg: [3.8, 5.5],
    typicalCostPerKg: 4.6,
    uses: ["Polo Shirts", "Sportswear"],
    seasonal: ["summer", "all-season"],
    breathability: 4,
    durability: 4,
    typicalYarnNe: 26,
    notes: "Honeycomb texture; standard for polos.",
  },
  {
    id: "cotton-fleece",
    name: "Cotton Fleece",
    category: "cotton",
    subcategory: "Knit",
    gsmRange: [280, 350],
    typicalGsm: 320,
    shrinkagePercent: 6,
    costRangePerKg: [4.2, 6.0],
    typicalCostPerKg: 5.0,
    uses: ["Hoodies", "Sweatshirts", "Joggers"],
    seasonal: ["winter"],
    breathability: 3,
    durability: 4,
    typicalYarnNe: 20,
    notes: "Brushed back for warmth. 3-end fleece common.",
  },
  {
    id: "cotton-poplin",
    name: "Cotton Poplin",
    category: "cotton",
    subcategory: "Woven",
    gsmRange: [100, 140],
    typicalGsm: 120,
    shrinkagePercent: 3,
    costRangePerKg: [3.0, 4.5],
    typicalCostPerKg: 3.8,
    uses: ["Shirts", "Dresses", "Lining"],
    seasonal: ["summer", "all-season"],
    breathability: 5,
    durability: 3,
    typicalYarnNe: 40,
    notes: "Plain weave, fine yarn. Shirting standard.",
  },
  {
    id: "cotton-twill",
    name: "Cotton Twill",
    category: "cotton",
    subcategory: "Woven",
    gsmRange: [200, 280],
    typicalGsm: 240,
    shrinkagePercent: 4,
    costRangePerKg: [3.5, 5.2],
    typicalCostPerKg: 4.3,
    uses: ["Pants", "Workwear", "Shorts"],
    seasonal: ["all-season"],
    breathability: 3,
    durability: 5,
    typicalYarnNe: 16,
    notes: "Diagonal weave. Chinos & trousers.",
  },
  {
    id: "cotton-denim",
    name: "Cotton Denim",
    category: "cotton",
    subcategory: "Woven",
    gsmRange: [300, 450],
    typicalGsm: 360,
    shrinkagePercent: 5,
    costRangePerKg: [4.0, 6.5],
    typicalCostPerKg: 5.2,
    uses: ["Jeans", "Jackets", "Shorts"],
    seasonal: ["winter", "all-season"],
    breathability: 2,
    durability: 5,
    typicalYarnNe: 10,
    notes: "3×1 twill, indigo dyed. OE yarn common.",
  },

  // ---------------- Polyester ----------------
  {
    id: "polyester-microfleece",
    name: "Polyester Microfleece",
    category: "polyester",
    subcategory: "Knit",
    gsmRange: [180, 280],
    typicalGsm: 220,
    shrinkagePercent: 1,
    costRangePerKg: [2.8, 4.0],
    typicalCostPerKg: 3.3,
    uses: ["Activewear", "Linings", "Light jackets"],
    seasonal: ["winter", "all-season"],
    breathability: 3,
    durability: 4,
    typicalYarnNe: 30,
    notes: "Quick-dry, low shrink. Cheaper than cotton fleece.",
  },
  {
    id: "polyester-taffeta",
    name: "Polyester Taffeta",
    category: "polyester",
    subcategory: "Woven",
    gsmRange: [50, 90],
    typicalGsm: 70,
    shrinkagePercent: 0.5,
    costRangePerKg: [2.2, 3.5],
    typicalCostPerKg: 2.8,
    uses: ["Linings", "Umbrellas", "Light shells"],
    seasonal: ["all-season"],
    breathability: 2,
    durability: 4,
    typicalYarnNe: 50,
    notes: "Thin, crisp. Lining fabric.",
  },
  {
    id: "polyester-mesh",
    name: "Polyester Mesh",
    category: "polyester",
    subcategory: "Knit",
    gsmRange: [100, 160],
    typicalGsm: 130,
    shrinkagePercent: 1,
    costRangePerKg: [2.5, 3.8],
    typicalCostPerKg: 3.0,
    uses: ["Sportswear", "Jerseys", "Lining"],
    seasonal: ["summer"],
    breathability: 5,
    durability: 3,
    typicalYarnNe: 40,
    notes: "Open structure for ventilation.",
  },

  // ---------------- Lycra / Spandex ----------------
  {
    id: "cotton-lycra-jersey",
    name: "Cotton-Lycra Jersey (2%)",
    category: "lycra",
    subcategory: "Knit",
    gsmRange: [160, 220],
    typicalGsm: 180,
    shrinkagePercent: 3,
    costRangePerKg: [4.0, 5.8],
    typicalCostPerKg: 4.8,
    uses: ["Fitted T-Shirts", "Activewear", "Yoga"],
    seasonal: ["all-season"],
    breathability: 4,
    durability: 4,
    typicalYarnNe: 30,
    notes: "2–5% spandex for stretch. Reduces shrinkage vs pure cotton.",
  },
  {
    id: "poly-lycra-stretch",
    name: "Polyester-Lycra Stretch (5%)",
    category: "lycra",
    subcategory: "Knit",
    gsmRange: [150, 220],
    typicalGsm: 190,
    shrinkagePercent: 0.5,
    costRangePerKg: [3.2, 4.8],
    typicalCostPerKg: 3.9,
    uses: ["Sportswear", "Compression", "Swimwear lining"],
    seasonal: ["summer", "all-season"],
    breathability: 4,
    durability: 5,
    typicalYarnNe: 34,
    notes: "High stretch, low shrink. Performance apparel.",
  },

  // ---------------- Blends ----------------
  {
    id: "tc-blend-jersey",
    name: "TC Blend Jersey (65/35)",
    category: "blend",
    subcategory: "Knit",
    gsmRange: [140, 200],
    typicalGsm: 170,
    shrinkagePercent: 3,
    costRangePerKg: [2.8, 4.0],
    typicalCostPerKg: 3.3,
    uses: ["T-Shirts", "Uniforms", "Promotional"],
    seasonal: ["all-season"],
    breathability: 4,
    durability: 4,
    typicalYarnNe: 30,
    notes: "65% poly / 35% cotton. Cheaper, stronger, less breathable.",
  },
  {
    id: "cvc-blend-jersey",
    name: "CVC Blend Jersey (60/40)",
    category: "blend",
    subcategory: "Knit",
    gsmRange: [150, 210],
    typicalGsm: 180,
    shrinkagePercent: 4,
    costRangePerKg: [3.0, 4.5],
    typicalCostPerKg: 3.7,
    uses: ["T-Shirts", "Casualwear"],
    seasonal: ["all-season"],
    breathability: 4,
    durability: 4,
    typicalYarnNe: 30,
    notes: "60% cotton / 40% poly. Balance of comfort & cost.",
  },
  {
    id: "tc-blend-twill",
    name: "TC Twill (65/35)",
    category: "blend",
    subcategory: "Woven",
    gsmRange: [180, 260],
    typicalGsm: 220,
    shrinkagePercent: 2,
    costRangePerKg: [3.0, 4.2],
    typicalCostPerKg: 3.5,
    uses: ["Uniforms", "Workwear", "Trousers"],
    seasonal: ["all-season"],
    breathability: 3,
    durability: 5,
    typicalYarnNe: 20,
    notes: "Wrinkle-resistant, durable. School & uniform pants.",
  },

  // ---------------- Wool & Linen ----------------
  {
    id: "wool-flannel",
    name: "Wool Flannel",
    category: "wool",
    subcategory: "Woven",
    gsmRange: [250, 350],
    typicalGsm: 300,
    shrinkagePercent: 4,
    costRangePerKg: [8.0, 14.0],
    typicalCostPerKg: 10.5,
    uses: ["Suits", "Blazers", "Trousers"],
    seasonal: ["winter"],
    breathability: 3,
    durability: 4,
    typicalYarnNe: 36,
    notes: "Premium winter fabric. High cost.",
  },
  {
    id: "linen-plain",
    name: "Linen Plain",
    category: "linen",
    subcategory: "Woven",
    gsmRange: [120, 180],
    typicalGsm: 150,
    shrinkagePercent: 4,
    costRangePerKg: [6.0, 10.0],
    typicalCostPerKg: 8.0,
    uses: ["Summer shirts", "Dresses", "Trousers"],
    seasonal: ["summer"],
    breathability: 5,
    durability: 3,
    typicalYarnNe: 36,
    notes: "Cool, breathable. Wrinkles easily.",
  },
];

/* ------------------------------------------------------------------ */
/* Query helpers                                                       */
/* ------------------------------------------------------------------ */

export function getFabricById(id: string): FabricEntry | undefined {
  return FABRIC_DATABASE.find((f) => f.id === id);
}

export function getFabricsByCategory(cat: FabricCategory): FabricEntry[] {
  return FABRIC_DATABASE.filter((f) => f.category === cat);
}

export function listCategories(): { value: FabricCategory; label: string }[] {
  return [
    { value: "cotton", label: "Cotton" },
    { value: "polyester", label: "Polyester" },
    { value: "lycra", label: "Lycra / Spandex" },
    { value: "blend", label: "Blends (TC / CVC)" },
    { value: "wool", label: "Wool" },
    { value: "linen", label: "Linen" },
  ];
}

export interface FabricRecommendation {
  fabric: FabricEntry;
  score: number; // 0-100 fit score
  reasons: string[];
}

/**
 * Recommend fabrics for a given garment type + season + budget tier.
 * `budgetTier`: "economy" | "standard" | "premium"
 */
export function recommendFabrics(opts: {
  garmentType: string;
  season?: Season;
  budgetTier?: "economy" | "standard" | "premium";
  limit?: number;
}): FabricRecommendation[] {
  const { garmentType, season, budgetTier = "standard", limit = 5 } = opts;
  const g = garmentType.toLowerCase();

  const scored = FABRIC_DATABASE.map((fabric) => {
    let score = 50;
    const reasons: string[] = [];

    // garment match (keyword overlap)
    const usesStr = fabric.uses.join(" ").toLowerCase();
    if (g.includes("t-shirt") && usesStr.includes("t-shirt")) {
      score += 25;
      reasons.push("Designed for T-shirts");
    }
    if (g.includes("polo") && usesStr.includes("polo")) {
      score += 25;
      reasons.push("Standard polo fabric");
    }
    if (g.includes("hoodie") && (usesStr.includes("hoodie") || usesStr.includes("sweatshirt"))) {
      score += 25;
      reasons.push("Ideal for hoodies/sweatshirts");
    }
    if (g.includes("pant") && (usesStr.includes("pant") || usesStr.includes("trouser") || usesStr.includes("jean"))) {
      score += 25;
      reasons.push("Suitable for bottoms");
    }
    if (g.includes("shirt") && !g.includes("t-shirt") && usesStr.includes("shirt")) {
      score += 20;
      reasons.push("Woven shirting fabric");
    }

    // season match
    if (season && fabric.seasonal.includes(season)) {
      score += 15;
      reasons.push(`${season} suitable`);
    } else if (season && !fabric.seasonal.includes("all-season")) {
      score -= 10;
    }

    // budget match
    if (budgetTier === "economy" && fabric.typicalCostPerKg <= 4.0) {
      score += 12;
      reasons.push("Economy price point");
    } else if (budgetTier === "premium" && fabric.typicalCostPerKg >= 5.0) {
      score += 10;
      reasons.push("Premium quality");
    } else if (budgetTier === "standard" && fabric.typicalCostPerKg > 3.5 && fabric.typicalCostPerKg < 5.5) {
      score += 8;
      reasons.push("Standard price range");
    }

    // breathability for summer
    if (season === "summer" && fabric.breathability >= 4) {
      score += 8;
      reasons.push("High breathability");
    }
    if (season === "winter" && fabric.gsmRange[0] >= 250) {
      score += 8;
      reasons.push("Warm weight");
    }

    return { fabric, score: Math.min(100, Math.max(0, score)), reasons };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
