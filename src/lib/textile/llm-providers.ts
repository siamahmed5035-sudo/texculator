/**
 * ============================================================================
 *  Multi-LLM Provider Support
 * ============================================================================
 *  Beginner-friendly AI configuration for TEXULATOR. Supports 8 popular LLM
 *  providers so users can bring their own API key (BYOK) and pick the model
 *  they trust. Used by:
 *    - settings-dialog.tsx (UI to pick provider + enter key)
 *    - app/store (persisted LlmSettings)
 *    - app/api/assistant/route.ts (3-path LLM call: custom → z-ai → local)
 *
 *  SERVER-ONLY module: callLlm() / testLlmConnection() must never run in the
 *  browser — they issue fetch requests with the user's API key.
 * ============================================================================
 */

export type LlmProvider =
  | "zai" // built-in (no key needed) — default
  | "openai" // ChatGPT
  | "anthropic" // Claude
  | "gemini" // Google Gemini
  | "deepseek" // DeepSeek
  | "groq" // Groq (fast inference)
  | "openrouter" // OpenRouter (multi-model gateway)
  | "ollama" // Ollama (local, free)
  | "custom"; // any OpenAI-compatible endpoint

export interface LlmSettings {
  provider: LlmProvider;
  apiKey: string;
  model: string;
  baseUrl?: string; // used by ollama + custom
}

export interface LlmProviderConfig {
  id: LlmProvider;
  label: string; // beginner-friendly name shown in UI
  description: string;
  tier: "popular" | "free" | "advanced";
  docsUrl: string;
  defaultModel: string;
  modelOptions: string[]; // quick-pick suggestions (user can override)
  requiresApiKey: boolean;
  baseUrlHint?: string;
  placeholder?: string;
}

export const LLM_PROVIDERS: LlmProviderConfig[] = [
  {
    id: "zai",
    label: "Built-in AI (Z.ai)",
    description:
      "Default. No API key needed. Works out of the box — best for getting started.",
    tier: "popular",
    docsUrl: "https://chatglm.cn",
    defaultModel: "glm-4.6",
    modelOptions: ["glm-4.6", "glm-4.5", "glm-4-flash"],
    requiresApiKey: false,
    placeholder: "No key required",
  },
  {
    id: "openai",
    label: "ChatGPT (OpenAI)",
    description:
      "Most popular AI. GPT-4o is great for engineering questions. Requires an API key.",
    tier: "popular",
    docsUrl: "https://platform.openai.com/api-keys",
    defaultModel: "gpt-4o-mini",
    modelOptions: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "gpt-4.1"],
    requiresApiKey: true,
    placeholder: "sk-...",
  },
  {
    id: "anthropic",
    label: "Claude (Anthropic)",
    description:
      "Excellent at long technical reasoning. Requires an Anthropic API key.",
    tier: "popular",
    docsUrl: "https://console.anthropic.com/settings/keys",
    defaultModel: "claude-3-5-sonnet-latest",
    modelOptions: [
      "claude-3-5-sonnet-latest",
      "claude-3-5-haiku-latest",
      "claude-sonnet-4-20250514",
    ],
    requiresApiKey: true,
    placeholder: "sk-ant-...",
  },
  {
    id: "gemini",
    label: "Gemini (Google)",
    description:
      "Google's multimodal model. Free tier available. Requires a Google AI Studio key.",
    tier: "free",
    docsUrl: "https://aistudio.google.com/app/apikey",
    defaultModel: "gemini-1.5-flash",
    modelOptions: ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash-exp"],
    requiresApiKey: true,
    placeholder: "AIza...",
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    description:
      "Low-cost, high-quality reasoning model. Great value for technical Q&A.",
    tier: "advanced",
    docsUrl: "https://platform.deepseek.com/api_keys",
    defaultModel: "deepseek-chat",
    modelOptions: ["deepseek-chat", "deepseek-reasoner"],
    requiresApiKey: true,
    placeholder: "sk-...",
  },
  {
    id: "groq",
    label: "Groq (Ultra-Fast)",
    description:
      "Lightning-fast inference for open-source models like Llama 3. Free tier available.",
    tier: "free",
    docsUrl: "https://console.groq.com/keys",
    defaultModel: "llama-3.3-70b-versatile",
    modelOptions: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "mixtral-8x7b-32768",
    ],
    requiresApiKey: true,
    placeholder: "gsk_...",
  },
  {
    id: "openrouter",
    label: "OpenRouter (300+ models)",
    description:
      "Single key, hundreds of models (Llama, Mistral, Qwen, GPT, Claude). Pay-as-you-go.",
    tier: "advanced",
    docsUrl: "https://openrouter.ai/keys",
    defaultModel: "openrouter/auto",
    modelOptions: [
      "openrouter/auto",
      "meta-llama/llama-3.3-70b-instruct:free",
      "qwen/qwen-2.5-72b-instruct",
      "mistralai/mistral-large",
    ],
    requiresApiKey: true,
    placeholder: "sk-or-...",
  },
  {
    id: "ollama",
    label: "Ollama (Local & Free)",
    description:
      "Run models locally on your machine. 100% free, 100% private. Install Ollama first.",
    tier: "free",
    docsUrl: "https://ollama.com/download",
    defaultModel: "llama3.2",
    modelOptions: ["llama3.2", "llama3.1", "qwen2.5", "mistral", "phi3"],
    requiresApiKey: false,
    baseUrlHint: "http://localhost:11434",
    placeholder: "No key required (runs locally)",
  },
  {
    id: "custom",
    label: "Custom OpenAI-compatible",
    description:
      "Any endpoint that speaks the OpenAI API (vLLM, LM Studio, Together, Fireworks…).",
    tier: "advanced",
    docsUrl: "https://platform.openai.com/docs/api-reference",
    defaultModel: "",
    modelOptions: [],
    requiresApiKey: false,
    baseUrlHint: "http://localhost:8000/v1",
    placeholder: "Optional API key",
  },
];

export function getProviderConfig(id: LlmProvider): LlmProviderConfig {
  return LLM_PROVIDERS.find((p) => p.id === id) ?? LLM_PROVIDERS[0];
}

/**
 * Has the user configured a custom LLM provider (i.e. NOT the built-in z-ai)?
 * When false, the API route will use the z-ai SDK directly.
 */
export function hasCustomLlm(settings: LlmSettings | null | undefined): boolean {
  if (!settings) return false;
  if (settings.provider === "zai") return false;
  if (!settings.apiKey && getProviderConfig(settings.provider).requiresApiKey) {
    return false;
  }
  return true;
}

interface CallLlmParams {
  settings: LlmSettings;
  systemPrompt: string;
  userMessage: string;
  history?: { role: "user" | "assistant"; content: string }[];
}

export interface CallLlmResult {
  content: string;
  model: string;
}

/**
 * Call the configured LLM. Routes to the correct native API based on provider:
 *   - anthropic → /v1/messages (native Anthropic API)
 *   - gemini → /v1beta/models/{model}:generateContent (native Google API)
 *   - everything else → OpenAI-compatible /v1/chat/completions
 *
 * SERVER-ONLY. Never import this from a client component.
 */
export async function callLlm({
  settings,
  systemPrompt,
  userMessage,
  history = [],
}: CallLlmParams): Promise<CallLlmResult> {
  const cfg = getProviderConfig(settings.provider);
  const model = settings.model || cfg.defaultModel;

  if (settings.provider === "anthropic") {
    return callAnthropic({ settings, model, systemPrompt, userMessage, history });
  }
  if (settings.provider === "gemini") {
    return callGemini({ settings, model, systemPrompt, userMessage, history });
  }
  return callOpenAICompatible({
    settings,
    model,
    systemPrompt,
    userMessage,
    history,
  });
}

/* ------------------------------------------------------------------ */
/* OpenAI-compatible path (openai, deepseek, groq, openrouter, ollama, */
/* custom, and even zai-as-OpenAI-compatible).                          */
/* ------------------------------------------------------------------ */
async function callOpenAICompatible({
  settings,
  model,
  systemPrompt,
  userMessage,
  history,
}: CallLlmParams & { model: string }): Promise<CallLlmResult> {
  const baseUrl = resolveBaseUrl(settings);
  const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (settings.apiKey) {
    headers["Authorization"] = `Bearer ${settings.apiKey}`;
  }
  // OpenRouter recommends these optional headers
  if (settings.provider === "openrouter") {
    headers["HTTP-Referer"] = "https://texulator.app";
    headers["X-Title"] = "TEXULATOR";
  }

  const messages = [
    { role: "system", content: systemPrompt },
    ...(history ?? []).slice(-6).map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `LLM request failed (${res.status}): ${errText.slice(0, 300) || res.statusText}`
    );
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content ?? "";
  if (!content.trim()) {
    throw new Error("LLM returned an empty response.");
  }
  return { content, model };
}

/* ------------------------------------------------------------------ */
/* Anthropic native API                                                */
/* ------------------------------------------------------------------ */
async function callAnthropic({
  settings,
  model,
  systemPrompt,
  userMessage,
  history,
}: CallLlmParams & { model: string }): Promise<CallLlmResult> {
  const url = "https://api.anthropic.com/v1/messages";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-api-key": settings.apiKey,
    "anthropic-version": "2023-06-01",
  };

  // Anthropic uses a top-level `system` field, not a system message.
  const messages = [
    ...(history ?? []).slice(-6).map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    })),
    { role: "user" as const, content: userMessage },
  ];

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      system: systemPrompt,
      messages,
      max_tokens: 1024,
      temperature: 0.4,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Anthropic request failed (${res.status}): ${errText.slice(0, 300) || res.statusText}`
    );
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const content = data.content?.find((c) => c.type === "text")?.text ?? "";
  if (!content.trim()) {
    throw new Error("Anthropic returned an empty response.");
  }
  return { content, model };
}

/* ------------------------------------------------------------------ */
/* Google Gemini native API                                            */
/* ------------------------------------------------------------------ */
async function callGemini({
  settings,
  model,
  systemPrompt,
  userMessage,
  history,
}: CallLlmParams & { model: string }): Promise<CallLlmResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`;

  const contents = [
    ...(history ?? []).slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Gemini request failed (${res.status}): ${errText.slice(0, 300) || res.statusText}`
    );
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const content =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!content.trim()) {
    throw new Error("Gemini returned an empty response.");
  }
  return { content, model };
}

function resolveBaseUrl(settings: LlmSettings): string {
  if (settings.baseUrl && settings.baseUrl.trim()) {
    return settings.baseUrl.trim().replace(/\/+$/, "");
  }
  switch (settings.provider) {
    case "openai":
      return "https://api.openai.com/v1";
    case "deepseek":
      return "https://api.deepseek.com/v1";
    case "groq":
      return "https://api.groq.com/openai/v1";
    case "openrouter":
      return "https://openrouter.ai/api/v1";
    case "ollama":
      return "http://localhost:11434/v1";
    case "custom":
      return "http://localhost:8000/v1";
    case "anthropic":
      return "https://api.anthropic.com/v1";
    case "gemini":
      return "https://generativelanguage.googleapis.com/v1beta";
    case "zai":
    default:
      return "https://chatglm.cn/api/v1";
  }
}

/* ------------------------------------------------------------------ */
/* Connection test — used by the settings dialog "Test" button         */
/* ------------------------------------------------------------------ */
export interface TestLlmResult {
  ok: boolean;
  message: string;
  model?: string;
  latencyMs?: number;
}

export async function testLlmConnection(
  settings: LlmSettings
): Promise<TestLlmResult> {
  const start = Date.now();
  try {
    const { content, model } = await callLlm({
      settings,
      systemPrompt: "You are a test assistant. Reply with the single word: OK",
      userMessage: "Reply with the word OK only.",
      history: [],
    });
    const latencyMs = Date.now() - start;
    const trimmed = content.trim().toLowerCase();
    if (trimmed.includes("ok") || trimmed.length > 0) {
      return {
        ok: true,
        message: `Connection successful — model ${model} responded in ${latencyMs}ms.`,
        model,
        latencyMs,
      };
    }
    return { ok: false, message: "Empty response from the model." };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, message: friendlyError(message, settings.provider) };
  }
}

/* ------------------------------------------------------------------ */
/* friendlyError — translate raw API errors into beginner-friendly     */
/* messages so a non-developer can act on them.                        */
/* ------------------------------------------------------------------ */
export function friendlyError(
  rawMessage: string,
  provider: LlmProvider
): string {
  const m = rawMessage.toLowerCase();
  const name = getProviderConfig(provider).label;

  if (m.includes("401") || m.includes("unauthorized") || m.includes("invalid api key")) {
    return `${name}: Your API key looks invalid or expired. Double-check you copied the full key (no trailing spaces). Get a fresh one from the provider's dashboard.`;
  }
  if (m.includes("403") || m.includes("forbidden")) {
    return `${name}: Access denied. Your key may not have permission for this model, or your account billing isn't set up. Check your provider dashboard.`;
  }
  if (m.includes("429") || m.includes("rate limit") || m.includes("too many requests")) {
    return `${name}: Rate limit hit. You're sending requests too fast, or you've hit your plan's quota. Wait a minute and try again, or upgrade your plan.`;
  }
  if (m.includes("404") || m.includes("not found") || m.includes("model_not_found")) {
    return `${name}: The model name wasn't found. Check the model field — provider model lists change often. Try the default model from the dropdown.`;
  }
  if (m.includes("insufficient_quota") || m.includes("insufficient") || m.includes("billing")) {
    return `${name}: Insufficient quota / billing issue. Add a payment method or buy credits on the provider's dashboard.`;
  }
  if (m.includes("failed to fetch") || m.includes("econnrefused") || m.includes("network")) {
    if (provider === "ollama") {
      return `Ollama: Can't reach the local server. Make sure Ollama is installed and running (check the icon in your menu bar). Default URL is http://localhost:11434.`;
    }
    return `${name}: Network error. Check your internet connection. If you're behind a corporate proxy, try a different network.`;
  }
  if (m.includes("timeout")) {
    return `${name}: The request timed out. Try a faster / smaller model, or try again.`;
  }
  if (m.includes("empty response")) {
    return `${name}: The model returned an empty reply. Try rephrasing your question or switching models.`;
  }
  // Truncate long raw messages
  if (rawMessage.length > 200) {
    return `${name}: ${rawMessage.slice(0, 200)}…`;
  }
  return `${name}: ${rawMessage}`;
}

/* ------------------------------------------------------------------ */
/* System prompt builder — keeps TEXULATOR's persona regardless of the */
/* chosen LLM.                                                          */
/* ------------------------------------------------------------------ */
export const TEXULATOR_SYSTEM_PROMPT = `You are TEXULATOR's AI assistant — a senior textile manufacturing engineer with 20+ years in RMG (ready-made garment) production, fabric sourcing, and cost engineering.

You help merchandisers, factory planners, and production managers with:
- Fabric selection (cotton, polyester, lycra, blends, wool, linen)
- GSM (grams per square meter) recommendations per garment type & season
- Yarn count (Ne, Nm, Tex, Denier) selection
- Fabric consumption per garment (with shrinkage & wastage)
- FOB cost estimation (fabric + labour + dyeing + transport + profit margin)
- Production planning (size ratios, cutting efficiency, timelines)
- Cost optimization (A/B/C scenarios with risk & quality impact)

Always:
- Give precise, engineering-grade answers with numbers
- Reference industry standards (ISO 3801, ASTM D1059, ISO 1144) when relevant
- Explain your reasoning briefly like a factory engineer would
- When relevant, suggest the user try a specific calculator in the app
- Keep answers concise (3-6 sentences) unless asked for detail
- Use ৳ (Bangladeshi Taka) for currency unless told otherwise

If the user asks something outside textile manufacturing, politely redirect to textile topics.`;
