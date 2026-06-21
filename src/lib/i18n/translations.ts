/**
 * Internationalization — English (en) + Bengali (bn)
 * Lightweight dictionary-based system (no external i18n lib needed for this scope).
 */

export type Language = "en" | "bn";

export const LANGUAGES: { value: Language; label: string; nativeLabel: string }[] = [
  { value: "en", label: "English", nativeLabel: "English" },
  { value: "bn", label: "Bengali", nativeLabel: "বাংলা" },
];

export const translations = {
  en: {
    appName: "Textile Calc Pro",
    appTagline: "Industrial Textile Engineering Calculator",
    nav: {
      gsm: "GSM Calculator",
      consumption: "Fabric Consumption",
      yarn: "Yarn Count Converter",
      fabricWeight: "Fabric Weight",
      cost: "Cost Estimator",
      history: "History",
      overview: "Overview",
    },
    groups: {
      calculators: "Calculators",
      tools: "Tools",
    },
    common: {
      result: "Result",
      reset: "Reset",
      showFormula: "Show Formula",
      hideFormula: "Hide Formula",
      saveToHistory: "Save to History",
      saved: "Saved",
      exportPdf: "Export PDF",
      weight: "Weight",
      length: "Length",
      width: "Width",
      gsm: "GSM",
      area: "Area",
      fabricWidth: "Fabric Width",
      wastage: "Wastage / Allowance",
      unit: "Unit",
      value: "Value",
      from: "From",
      to: "To",
      perPiece: "per piece",
      total: "Total",
      currency: "Currency",
      quantity: "Order Quantity",
      garmentType: "Garment Type",
      dimensions: "Dimensions",
      noData: "No data yet",
      clearHistory: "Clear All",
      historyEmpty: "No saved calculations yet. Results auto-save when you compute.",
      deleteItem: "Delete",
      copyValue: "Copy",
      copied: "Copied!",
      formula: "Formula",
      explanation: "How it works",
      inputs: "Inputs",
      details: "Breakdown",
      theme: "Theme",
      language: "Language",
      overview: "Overview",
    },
    gsm: {
      title: "GSM Calculator",
      subtitle: "Compute fabric weight per square meter (g/m²) — ISO 3801",
      fabricWeight: "Fabric Weight",
      fabricLength: "Fabric Length",
      fabricWidth: "Fabric Width",
      resultGsm: "GSM",
      areaLabel: "Fabric Area",
      formulaText: "GSM = Fabric Weight (g) ÷ Fabric Area (m²)",
      formulaExplain:
        "Fabric area is calculated from length × width after converting to meters. " +
        "Weight is normalized to grams. GSM (grams per square meter) is the universal " +
        "indicator of fabric weight used across the textile industry.",
    },
    consumption: {
      title: "Fabric Consumption Calculator",
      subtitle: "Estimate fabric required per garment with allowance & wastage",
      bodyLength: "Body Length",
      chestWidth: "Chest / Body Width",
      sleeveLength: "Sleeve Length",
      sleeveWidth: "Sleeve Width",
      hemAllowance: "Hem Allowance",
      resultLength: "Fabric per Piece (length)",
      resultWeight: "Fabric per Piece (weight)",
      patternArea: "Pattern Area",
      totalArea: "Total Area (with wastage)",
      formulaText:
        "Area = (Body Length + Hem) × Chest × 2  +  Sleeve Length × Sleeve Width × 2",
      formulaExplain:
        "Body panel counts front + back (×2); two sleeves (×2). " +
        "Hem allowance is added to body length. Wastage % inflates the total area. " +
        "Fabric length = total area ÷ (fabric width × 100). Fabric weight = area(m²) × GSM ÷ 1000.",
    },
    yarn: {
      title: "Yarn Count Converter",
      subtitle: "Convert between Ne, Nm, Tex and Denier yarn numbering systems",
      inputValue: "Count Value",
      inputSystem: "Source System",
      convertedValues: "Converted Values",
      formulaText: "Normalize to Tex first, then derive Ne, Nm, Denier",
      formulaExplain:
        "Tex (g/1000m) and Denier (g/9000m) are direct systems — higher = heavier. " +
        "Ne (840-yd hanks/lb) and Nm (km/kg) are indirect — higher = finer. " +
        "Constants: Tex = 590.541/Ne = 1000/Nm = Denier/9.",
    },
    fabricWeight: {
      title: "Fabric Weight Calculator",
      subtitle: "Compute total fabric weight from GSM and dimensions",
      outputUnit: "Output Unit",
      resultWeight: "Total Fabric Weight",
      formulaText: "Total Weight (g) = GSM × Length (m) × Width (m)",
      formulaExplain:
        "Multiply GSM by the fabric's area in square meters to get total weight in grams, " +
        "then convert to your preferred output unit.",
    },
    cost: {
      title: "Cost Estimator",
      subtitle: "Industrial cost estimation for bulk garment orders",
      costBasis: "Cost Basis",
      perKg: "Per kg",
      perMeter: "Per meter",
      unitCost: "Unit Cost",
      consumption: "Consumption per Piece",
      resultPerPiece: "Cost per Piece",
      resultTotal: "Total Order Cost",
      resultFabric: "Total Fabric Needed",
      wastageCost: "Wastage Cost",
      formulaText: "Cost/piece = Consumption × (1 + Wastage) × Unit Cost",
      formulaExplain:
        "Fabric per piece is inflated by the wastage factor, then multiplied by unit cost " +
        "to get cost per piece. Total order cost = cost per piece × quantity. " +
        "Wastage cost isolates the pure material loss.",
    },
    overview: {
      title: "Textile Calculator Dashboard",
      subtitle: "Select a tool from the sidebar to begin",
      tools: "Available Tools",
      gsmDesc: "Fabric grams per square meter",
      consumptionDesc: "Fabric needed per garment",
      yarnDesc: "Convert Ne / Nm / Tex / Denier",
      fabricWeightDesc: "Total weight from GSM",
      costDesc: "Bulk order cost estimation",
    },
  },
  bn: {
    appName: "টেক্সটাইল ক্যালক প্রো",
    appTagline: "শিল্পমান টেক্সটাইল ইঞ্জিনিয়ারিং ক্যালকুলেটর",
    nav: {
      gsm: "জিএসএম ক্যালকুলেটর",
      consumption: "ফ্যাব্রিক কনজাম্পশন",
      yarn: "সুতা কাউন্ট কনভার্টার",
      fabricWeight: "ফ্যাব্রিক ওজন",
      cost: "খরচ নিরূপণ",
      history: "ইতিহাস",
      overview: "সংক্ষিপ্ত",
    },
    groups: {
      calculators: "ক্যালকুলেটর",
      tools: "টুলস",
    },
    common: {
      result: "ফলাফল",
      reset: "রিসেট",
      showFormula: "সূত্র দেখান",
      hideFormula: "সূত্র লুকান",
      saveToHistory: "ইতিহাসে সংরক্ষণ",
      saved: "সংরক্ষিত",
      exportPdf: "পিডিএফ রপ্তানি",
      weight: "ওজন",
      length: "দৈর্ঘ্য",
      width: "প্রস্থ",
      gsm: "জিএসএম",
      area: "ক্ষেত্রফল",
      fabricWidth: "ফ্যাব্রিক প্রস্থ",
      wastage: "ক্ষয়ক্ষতি / ভাতা",
      unit: "একক",
      value: "মান",
      from: "থেকে",
      to: "প্রতি",
      perPiece: "প্রতি পিস",
      total: "মোট",
      currency: "মুদ্রা",
      quantity: "অর্ডার পরিমাণ",
      garmentType: "পোশাকের ধরন",
      dimensions: "পরিমাপ",
      noData: "এখনো কোনো তথ্য নেই",
      clearHistory: "সব মুছুন",
      historyEmpty: "এখনো কোনো হিসাব সংরক্ষিত হয়নি। হিসাব করলে স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।",
      deleteItem: "মুছুন",
      copyValue: "কপি",
      copied: "কপি হয়েছে!",
      formula: "সূত্র",
      explanation: "কিভাবে কাজ করে",
      inputs: "ইনপুট",
      details: "বিস্তারিত",
      theme: "থিম",
      language: "ভাষা",
      overview: "সংক্ষিপ্ত",
    },
    gsm: {
      title: "জিএসএম ক্যালকুলেটর",
      subtitle: "প্রতি বর্গমিটারে ফ্যাব্রিকের ওজন (g/m²) নিরূপণ — আইএসও ৩৮০১",
      fabricWeight: "ফ্যাব্রিকের ওজন",
      fabricLength: "ফ্যাব্রিকের দৈর্ঘ্য",
      fabricWidth: "ফ্যাব্রিকের প্রস্থ",
      resultGsm: "জিএসএম",
      areaLabel: "ফ্যাব্রিকের ক্ষেত্রফল",
      formulaText: "জিএসএম = ফ্যাব্রিকের ওজন (g) ÷ ফ্যাব্রিকের ক্ষেত্রফল (m²)",
      formulaExplain:
        "ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ (মিটারে রূপান্তরের পর)। " +
        "ওজন গ্রামে নরমালাইজ করা হয়। জিএসএম (প্রতি বর্গমিটারে গ্রাম) টেক্সটাইল শিল্পে " +
        "ফ্যাব্রিকের ওজনের সার্বজনীন সূচক।",
    },
    consumption: {
      title: "ফ্যাব্রিক কনজাম্পশন ক্যালকুলেটর",
      subtitle: "ভাতা ও ক্ষয়ক্ষতি সহ প্রতি পোশাকে প্রয়োজনীয় ফ্যাব্রিক নিরূপণ",
      bodyLength: "বডির দৈর্ঘ্য",
      chestWidth: "বুক / বডির প্রস্থ",
      sleeveLength: "হাতার দৈর্ঘ্য",
      sleeveWidth: "হাতার প্রস্থ",
      hemAllowance: "হেম ভাতা",
      resultLength: "প্রতি পিসে ফ্যাব্রিক (দৈর্ঘ্য)",
      resultWeight: "প্রতি পিসে ফ্যাব্রিক (ওজন)",
      patternArea: "প্যাটার্ন ক্ষেত্রফল",
      totalArea: "মোট ক্ষেত্রফল (ক্ষয়ক্ষতি সহ)",
      formulaText:
        "ক্ষেত্রফল = (বডি দৈর্ঘ্য + হেম) × বুক × ২ + হাতার দৈর্ঘ্য × হাতার প্রস্থ × ২",
      formulaExplain:
        "বডি প্যানেল: সামনে + পেছনে (×২); দুটি হাতা (×২)। " +
        "ক্ষয়ক্ষতি % মোট ক্ষেত্রফল বাড়ায়। ফ্যাব্রিক দৈর্ঘ্য = মোট ক্ষেত্রফল ÷ (প্রস্থ × ১০০)। " +
        "ওজন = ক্ষেত্রফল(m²) × জিএসএম ÷ ১০০০।",
    },
    yarn: {
      title: "সুতা কাউন্ট কনভার্টার",
      subtitle: "Ne, Nm, Tex ও Denier কাউন্ট ব্যবস্থার মধ্যে রূপান্তর",
      inputValue: "কাউন্ট মান",
      inputSystem: "উৎস ব্যবস্থা",
      convertedValues: "রূপান্তরিত মান",
      formulaText: "প্রথমে Tex-এ নরমালাইজ করুন, তারপর Ne, Nm, Denier বের করুন",
      formulaExplain:
        "Tex (g/1000m) ও Denier (g/9000m) সরাসরি ব্যবস্থা — বেশি = ভারী। " +
        "Ne (840-গজ হ্যাঙ্ক/lb) ও Nm (কিমি/কেজি) পরোক্ষ — বেশি = সরু।",
    },
    fabricWeight: {
      title: "ফ্যাব্রিক ওজন ক্যালকুলেটর",
      subtitle: "জিএসএম ও পরিমাপ থেকে মোট ফ্যাব্রিকের ওজন নিরূপণ",
      outputUnit: "আউটপুট একক",
      resultWeight: "মোট ফ্যাব্রিকের ওজন",
      formulaText: "মোট ওজন (g) = জিএসএম × দৈর্ঘ্য (m) × প্রস্থ (m)",
      formulaExplain:
        "জিএসএম কে ফ্যাব্রিকের বর্গমিটার ক্ষেত্রফল দিয়ে গুণ করে মোট ওজন গ্রামে পাওয়া যায়, " +
        "তারপর পছন্দের এককে রূপান্তর করুন।",
    },
    cost: {
      title: "খরচ নিরূপণ",
      subtitle: "বাল্ক পোশাক অর্ডারের জন্য শিল্পমান খরচ নিরূপণ",
      costBasis: "খরচের ভিত্তি",
      perKg: "প্রতি কেজি",
      perMeter: "প্রতি মিটার",
      unitCost: "একক খরচ",
      consumption: "প্রতি পিসে কনজাম্পশন",
      resultPerPiece: "প্রতি পিসে খরচ",
      resultTotal: "মোট অর্ডার খরচ",
      resultFabric: "মোট ফ্যাব্রিক প্রয়োজন",
      wastageCost: "ক্ষয়ক্ষতি খরচ",
      formulaText: "খরচ/পিস = কনজাম্পশন × (১ + ক্ষয়ক্ষতি) × একক খরচ",
      formulaExplain:
        "ক্ষয়ক্ষতি ফ্যাক্টর দিয়ে প্রতি পিসে ফ্যাব্রিক বাড়ানো হয়, তারপর একক খরচ গুণ করে " +
        "প্রতি পিসে খরচ পাওয়া যায়। মোট খরচ = প্রতি পিস খরচ × পরিমাণ।",
    },
    overview: {
      title: "টেক্সটাইল ক্যালকুলেটর ড্যাশবোর্ড",
      subtitle: "শুরু করতে সাইডবার থেকে একটি টুল নির্বাচন করুন",
      tools: "উপলব্ধ টুল",
      gsmDesc: "প্রতি বর্গমিটারে ফ্যাব্রিকের গ্রাম",
      consumptionDesc: "প্রতি পোশাকে প্রয়োজনীয় ফ্যাব্রিক",
      yarnDesc: "Ne / Nm / Tex / Denier রূপান্তর",
      fabricWeightDesc: "জিএসএম থেকে মোট ওজন",
      costDesc: "বাল্ক অর্ডার খরচ নিরূপণ",
    },
  },
} as const;

export type TranslationKey = typeof translations.en;

export function getTranslation(lang: Language) {
  return translations[lang];
}

/** Deep accessor: t.gsm.title etc. works because of the nested structure. */
export type Translation = typeof translations.en;
