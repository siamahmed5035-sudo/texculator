import { NextResponse } from "next/server";
import ZAI, { type ChatMessage } from "z-ai-web-dev-sdk";
import {
  parseNaturalLanguage,
  searchFabrics,
  type ParsedIntent,
} from "@/lib/textile/ai-engine";
import { GARMENT_PRESETS } from "@/lib/textile/formulas";
import { FABRIC_DATABASE, recommendFabrics } from "@/lib/textile/fabric-db";
import {
  callLlm,
  hasCustomLlm,
  TEXULATOR_SYSTEM_PROMPT,
  friendlyError,
  type LlmSettings,
} from "@/lib/textile/llm-providers";

export const runtime = "nodejs";
export const maxDuration = 30;

interface AssistantRequestBody {
  query: string;
  history?: { role: "user" | "assistant"; content: string }[];
  llmSettings?: LlmSettings | null;
}

/**
 * Build a context-rich prompt with parsed intent + database info so the LLM
 * can ground its answer in the app's actual fabric/calculation knowledge.
 */
function buildContextualPrompt(query: string): string {
  const intent: ParsedIntent = parseNaturalLanguage(query);
  let context = `User query: "${query}"\n\nParsed intent: ${intent.intent}\nReasoning: ${intent.reasoning}\n`;

  if (intent.garmentType) {
    const preset = GARMENT_PRESETS[intent.garmentType];
    context += `\nGarment context: ${preset.label} (icon: ${preset.icon}). Default dimensions available in the app.\n`;
  }

  if (intent.intent === "fabric-recommend" || intent.intent === "gsm-recommend") {
    const recs = recommendFabrics({
      garmentType: GARMENT_PRESETS[intent.garmentType ?? "tshirt"]?.label ?? "T-Shirt",
      season: intent.season,
      budgetTier: intent.budgetTier ?? "standard",
      limit: 4,
    });
    context += `\nTop fabric recommendations from our database:\n`;
    recs.forEach((r, i) => {
      context += `${i + 1}. ${r.fabric.name} — GSM ${r.fabric.gsmRange[0]}-${r.fabric.gsmRange[1]} (typical ${r.fabric.typicalGsm}), ৳${r.fabric.typicalCostPerKg.toFixed(2)}/kg, shrinkage ${r.fabric.shrinkagePercent}%, score ${r.score}/100. ${r.reasons.join("; ")}.\n`;
    });
  }

  if (intent.intent === "yarn-recommend" && intent.garmentType) {
    const preset = GARMENT_PRESETS[intent.garmentType];
    context += `\nReference yarn for ${preset.label}: typical Ne counts in the app's intelligence module.\n`;
  }

  return context;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AssistantRequestBody;
    const { query, history = [], llmSettings = null } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    const intent = parseNaturalLanguage(query);
    const contextPrompt = buildContextualPrompt(query);

    let aiResponse = "";
    let usedLLM = false;
    let source: "llm" | "local" = "local";

    /* ---------------------------------------------------------------- */
    /* PATH 1 — Custom LLM (user-supplied API key + provider)            */
    /* ---------------------------------------------------------------- */
    if (hasCustomLlm(llmSettings)) {
      try {
        const { content } = await callLlm({
          settings: llmSettings!,
          systemPrompt: TEXULATOR_SYSTEM_PROMPT,
          userMessage:
            contextPrompt +
            "\n\nAnswer the user's query concisely as a textile engineering expert. If a calculator action is suggested, mention it.",
          history,
        });
        if (content.trim()) {
          aiResponse = content;
          usedLLM = true;
          source = "llm";
        }
      } catch (err) {
        console.error("[assistant] custom LLM failed:", err);
        // Surface the friendly error as a short prefix so the user can act on it,
        // then fall through to the z-ai fallback below.
        const errMsg =
          err instanceof Error ? err.message : "Unknown LLM error";
        aiResponse = `⚠️ Your ${llmSettings!.provider} LLM returned an error: ${friendlyError(
          errMsg,
          llmSettings!.provider
        )}\n\nFalling back to the built-in AI:\n\n`;
      }
    }

    /* ---------------------------------------------------------------- */
    /* PATH 2 — Built-in z-ai SDK                                       */
    /* ---------------------------------------------------------------- */
    if (!usedLLM) {
      try {
        const zai = await ZAI.create();
        const messages: ChatMessage[] = [
          { role: "system", content: TEXULATOR_SYSTEM_PROMPT },
          ...history.slice(-6).map<ChatMessage>((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
          {
            role: "user",
            content:
              contextPrompt +
              "\n\nAnswer the user's query concisely as a textile engineering expert. If a calculator action is suggested, mention it.",
          },
        ];

        const completion = await zai.chat.completions.create({
          messages,
          thinking: { type: "disabled" },
        });
        const zaiContent = completion.choices[0]?.message?.content ?? "";
        if (zaiContent.trim()) {
          // If we had a custom-LLM error prefix, append the z-ai response after it
          aiResponse = aiResponse ? aiResponse + zaiContent : zaiContent;
          usedLLM = true;
          source = "llm";
        }
      } catch (llmErr) {
        console.error("[assistant] z-ai LLM failed, using local fallback:", llmErr);
      }
    }

    /* ---------------------------------------------------------------- */
    /* PATH 3 — Local fallback (deterministic, data-grounded)           */
    /* ---------------------------------------------------------------- */
    if (!usedLLM) {
      aiResponse = (aiResponse ? aiResponse : "") + generateLocalResponse(query, intent);
    }

    return NextResponse.json({
      response: aiResponse,
      intent: intent.intent,
      reasoning: intent.reasoning,
      suggestedAction: intent.suggestedAction ?? null,
      source,
    });
  } catch (err) {
    console.error("[assistant] fatal:", err);
    return NextResponse.json(
      { error: "Assistant unavailable", response: "I'm having trouble right now. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * Deterministic local response generator — used as fallback when the LLM
 * is unavailable. Produces genuinely useful, data-grounded answers.
 */
function generateLocalResponse(query: string, intent: ParsedIntent): string {
  const lower = query.toLowerCase();

  switch (intent.intent) {
    case "fabric-needed": {
      const garment = intent.garmentType
        ? GARMENT_PRESETS[intent.garmentType]
        : null;
      const qty = intent.quantity ?? 1000;
      if (garment) {
        // rough estimate: T-shirt ~0.15kg, hoodie ~0.45kg, pants ~0.35kg
        const estPerPiece: Record<string, number> = {
          tshirt: 0.15,
          polo: 0.18,
          hoodie: 0.45,
          pants: 0.35,
          custom: 0.2,
        };
        const perPiece = estPerPiece[intent.garmentType ?? "tshirt"] ?? 0.2;
        const total = perPiece * qty;
        const withWaste = total * 1.08; // 8% wastage
        return `For ${qty.toLocaleString()} ${garment.label}s, estimate ~${perPiece} kg/piece (GSM-dependent). Net fabric: ${total.toFixed(0)} kg. With 8% wastage: ${withWaste.toFixed(0)} kg. Open the Fabric Consumption calculator for an exact figure using your GSM, dimensions & shrinkage.`;
      }
      return `For ${qty.toLocaleString()} pieces, I need the garment type to estimate fabric. Try: "How much fabric for 10,000 T-shirts?" Open the Consumption calculator to compute it precisely.`;
    }

    case "gsm-recommend": {
      const garment = intent.garmentType
        ? GARMENT_PRESETS[intent.garmentType]
        : null;
      const season = intent.season;
      const recs = recommendFabrics({
        garmentType: garment?.label ?? "T-Shirt",
        season,
        limit: 3,
      });
      if (recs[0]) {
        const f = recs[0].fabric;
        return `For ${garment?.label ?? "this garment"}${season ? ` in ${season}` : ""}, I recommend ${f.name} at ${f.typicalGsm} g/m² (range ${f.gsmRange[0]}–${f.gsmRange[1]}). ${season === "summer" ? "Lighter GSM improves breathability." : season === "winter" ? "Heavier GSM retains warmth." : ""} Cost ≈ ৳${f.typicalCostPerKg.toFixed(2)}/kg, shrinkage ${f.shrinkagePercent}%. Score: ${recs[0].score}/100.`;
      }
      return `Typical GSM for ${garment?.label ?? "apparel"}: 160–220 for knit, 120–240 for woven. Specify season for a sharper recommendation.`;
    }

    case "cost-reduce": {
      const target = intent.targetReductionPercent ?? 8;
      return `To reduce fabric cost by ${target}%, the Optimization Engine can generate three scenarios:\n\n• **Scenario A** — current baseline\n• **Scenario B** — switch to a cheaper fabric (e.g. TC blend) & reduce GSM ~10%\n• **Scenario C** — premium quality benchmark\n\nEach shows savings %, risk level (Low/Med/High) and quality impact. Open the Cost Optimization tool to run it with your actual numbers.`;
    }

    case "fabric-recommend": {
      const recs = recommendFabrics({
        garmentType: GARMENT_PRESETS[intent.garmentType ?? "tshirt"]?.label ?? "T-Shirt",
        season: intent.season,
        budgetTier: intent.budgetTier ?? "standard",
        limit: 3,
      });
      const lines = recs.map(
        (r, i) =>
          `${i + 1}. ${r.fabric.name} — ৳${r.fabric.typicalCostPerKg.toFixed(2)}/kg, GSM ${r.fabric.typicalGsm}, score ${r.score}/100`
      );
      return `Top fabric matches from our database (${FABRIC_DATABASE.length} fabrics):\n\n${lines.join("\n")}\n\nOpen the Fabric Database to see full properties (shrinkage, breathability, durability, seasonal suitability).`;
    }

    case "yarn-recommend": {
      const garment = intent.garmentType ?? "tshirt";
      const map: Record<string, { ne: string; tex: string; note: string }> = {
        tshirt: { ne: "20s–30s", tex: "20–30", note: "Combed cotton singles, ring-spun." },
        polo: { ne: "24s–34s", tex: "17–25", note: "Piqué yarn, slightly finer." },
        hoodie: { ne: "18s–28s", tex: "21–33", note: "Heavier for fleece/loop-back." },
        pants: { ne: "7s–16s", tex: "37–84", note: "Coarse for denim/twill. OE or ring-spun." },
        custom: { ne: "20s–40s", tex: "15–30", note: "Depends on fabric." },
      };
      const y = map[garment] ?? map.tshirt;
      return `For ${GARMENT_PRESETS[garment]?.label ?? "this garment"}, typical yarn: **Ne ${y.ne}** (Tex ${y.tex}). ${y.note} Open the Yarn Count Converter to translate between Ne, Nm, Tex and Denier — it also shows the fabric-feel category.`;
    }

    case "profit-estimate": {
      const qty = intent.quantity ?? 1000;
      return `To estimate profit for ${qty.toLocaleString()} pieces, I need: fabric cost/kg, consumption/piece, wastage%, labour, dyeing, transport, and your target margin %. Open the Cost Estimator — it computes FOB/piece, total profit and realised margin automatically. As a rough benchmark, a 5,000-pc T-shirt order at ৳4/kg fabric, 0.15 kg/piece, 15% margin yields ~৳1,500 profit.`;
    }

    case "navigate": {
      return intent.reasoning;
    }

    default: {
      // try fabric search
      const results = searchFabrics(lower);
      if (results.length > 0 && (lower.includes("fabric") || lower.includes("cotton") || lower.includes("polyester"))) {
        const top = results.slice(0, 3).map((f) => `${f.name} (৳${f.typicalCostPerKg.toFixed(2)}/kg, GSM ${f.typicalGsm})`);
        return `I found these matching fabrics in our database:\n\n${top.join("\n")}\n\nAsk me about GSM, yarn count, cost, or production planning for any of these.`;
      }
      return `I'm your textile engineering assistant. I can help with: fabric selection, GSM recommendations, yarn count conversion, fabric consumption, FOB cost estimation, production planning, and cost optimization. Try asking "How much fabric for 10,000 T-shirts?" or "What GSM is best for a summer hoodie?"`;
    }
  }
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    fabricCount: FABRIC_DATABASE.length,
    calculators: ["gsm", "consumption", "yarn", "fabric-weight", "cost", "production"],
  });
}
