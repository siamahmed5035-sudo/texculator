"use client";

/**
 * ============================================================================
 *  Beginner AI Settings Dialog
 * ============================================================================
 *  Lets the user pick an LLM provider, enter their API key, choose a model,
 *  and test the connection. Persisted to the Zustand store via onSave.
 *
 *  Three "tiers" of providers shown as cards:
 *    - Popular  (built-in, ChatGPT, Claude)
 *    - Free     (Gemini, Groq, Ollama)
 *    - Advanced (DeepSeek, OpenRouter, Custom)
 *
 *  Test button calls /api/assistant/test (server-side testLlmConnection).
 * ============================================================================
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  KeyRound,
  Check,
  Loader2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Bot,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  LLM_PROVIDERS,
  getProviderConfig,
  type LlmProvider,
  type LlmSettings,
  type TestLlmResult,
} from "@/lib/textile/llm-providers";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: LlmSettings | null;
  onSave: (settings: LlmSettings) => void;
}

const TIER_LABEL: Record<string, string> = {
  popular: "Popular",
  free: "Free / Open",
  advanced: "Advanced",
};

const TIER_ACCENT: Record<string, string> = {
  popular: "text-amber-600 dark:text-amber-400",
  free: "text-emerald-600 dark:text-emerald-400",
  advanced: "text-violet-600 dark:text-violet-400",
};

export function SettingsDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: SettingsDialogProps) {
  const [provider, setProvider] = React.useState<LlmProvider>(
    initial?.provider ?? "zai"
  );
  const [apiKey, setApiKey] = React.useState(initial?.apiKey ?? "");
  const [model, setModel] = React.useState(initial?.model ?? "");
  const [baseUrl, setBaseUrl] = React.useState(initial?.baseUrl ?? "");
  const [testResult, setTestResult] = React.useState<TestLlmResult | null>(null);
  const [testing, setTesting] = React.useState(false);

  // Reset internal state whenever the dialog opens
  React.useEffect(() => {
    if (open) {
      setProvider(initial?.provider ?? "zai");
      setApiKey(initial?.apiKey ?? "");
      setModel(initial?.model ?? "");
      setBaseUrl(initial?.baseUrl ?? "");
      setTestResult(null);
      setTesting(false);
    }
  }, [open, initial]);

  const cfg = getProviderConfig(provider);

  // Group providers by tier for the card grid
  const tiers = React.useMemo(() => {
    const grouped: Record<string, typeof LLM_PROVIDERS> = {
      popular: [],
      free: [],
      advanced: [],
    };
    LLM_PROVIDERS.forEach((p) => {
      grouped[p.tier].push(p);
    });
    return grouped;
  }, []);

  const handleProviderChange = (p: LlmProvider) => {
    setProvider(p);
    const newCfg = getProviderConfig(p);
    setModel(newCfg.defaultModel);
    if (p === "ollama" && !baseUrl) setBaseUrl(newCfg.baseUrlHint ?? "http://localhost:11434");
    if (p === "custom" && !baseUrl) setBaseUrl(newCfg.baseUrlHint ?? "http://localhost:8000/v1");
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/assistant/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          apiKey,
          model: model || cfg.defaultModel,
          baseUrl: baseUrl || undefined,
        } satisfies LlmSettings),
      });
      const data = (await res.json()) as TestLlmResult;
      setTestResult(data);
    } catch (err) {
      setTestResult({
        ok: false,
        message:
          err instanceof Error ? err.message : "Network error during test.",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    onSave({
      provider,
      apiKey: apiKey.trim(),
      model: (model || cfg.defaultModel).trim(),
      baseUrl: baseUrl.trim() || undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto scroll-engineering sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bot className="size-5" />
            </span>
            AI Assistant Settings
          </DialogTitle>
          <DialogDescription>
            Pick your AI provider and connect your API key. Beginners: start
            with the <strong>Built-in AI</strong> option — no key required.
          </DialogDescription>
        </DialogHeader>

        {/* ---------------- Provider cards ---------------- */}
        <div className="space-y-4 py-2">
          {(["popular", "free", "advanced"] as const).map((tier) => (
            <div key={tier} className="space-y-2">
              <p
                className={cn(
                  "text-xs font-semibold uppercase tracking-wide",
                  TIER_ACCENT[tier]
                )}
              >
                {TIER_LABEL[tier]}
              </p>
              <div className="grid grid-cols-1 gap-2 @[480px]:grid-cols-2 @[700px]:grid-cols-3">
                {tiers[tier].map((p) => {
                  const active = provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleProviderChange(p.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex min-w-0 flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-muted/40"
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="min-w-0 truncate text-sm font-semibold">
                          {p.label}
                        </span>
                        {active && (
                          <Check className="size-4 shrink-0 text-primary" />
                        )}
                      </div>
                      <span className="line-clamp-2 text-[11px] leading-tight text-muted-foreground">
                        {p.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* ---------------- Configuration fields ---------------- */}
        <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
          {/* API key (only if required) */}
          {cfg.requiresApiKey && (
            <div className="space-y-1.5">
              <Label htmlFor="llm-api-key" className="flex items-center gap-1.5 text-sm">
                <KeyRound className="size-3.5" />
                API Key
              </Label>
              <Input
                id="llm-api-key"
                type="password"
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder={cfg.placeholder}
                className="h-10 font-mono"
                autoComplete="off"
              />
              <p className="text-[11px] text-muted-foreground">
                Get your key from{" "}
                <a
                  href={cfg.docsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
                >
                  {cfg.docsUrl.replace(/^https?:\/\//, "")}
                  <ExternalLink className="size-3" />
                </a>
                . Stored locally in your browser only.
              </p>
            </div>
          )}

          {/* Model field */}
          <div className="space-y-1.5">
            <Label htmlFor="llm-model" className="text-sm">
              Model
            </Label>
            <Input
              id="llm-model"
              type="text"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setTestResult(null);
              }}
              placeholder={cfg.defaultModel || "model-name"}
              className="h-10 font-mono"
              list="llm-model-options"
            />
            {cfg.modelOptions.length > 0 && (
              <datalist id="llm-model-options">
                {cfg.modelOptions.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            )}
            {cfg.modelOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {cfg.modelOptions.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setModel(m);
                      setTestResult(null);
                    }}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                      model === m
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Base URL (only for ollama / custom) */}
          {(provider === "ollama" || provider === "custom") && (
            <div className="space-y-1.5">
              <Label htmlFor="llm-base-url" className="text-sm">
                Base URL
              </Label>
              <Input
                id="llm-base-url"
                type="text"
                value={baseUrl}
                onChange={(e) => {
                  setBaseUrl(e.target.value);
                  setTestResult(null);
                }}
                placeholder={cfg.baseUrlHint}
                className="h-10 font-mono"
              />
              <p className="text-[11px] text-muted-foreground">
                {provider === "ollama"
                  ? "Default Ollama server URL. Change only if you run Ollama on a different port."
                  : "Any OpenAI-compatible endpoint, including /v1 (e.g. http://localhost:8000/v1)."}
              </p>
            </div>
          )}

          {/* Test button + result */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTest}
              disabled={testing || (cfg.requiresApiKey && !apiKey.trim())}
              className="gap-1.5"
            >
              {testing ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Sparkles className="size-3.5" />
              )}
              Test Connection
            </Button>
            <AnimatePresence>
              {testResult && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    "flex min-w-0 flex-1 items-start gap-1.5 rounded-md border p-2 text-xs",
                    testResult.ok
                      ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
                      : "border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-300"
                  )}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="size-3.5 shrink-0" />
                  ) : (
                    <XCircle className="size-3.5 shrink-0" />
                  )}
                  <span className="min-w-0 break-words">
                    {testResult.message}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Privacy note */}
          <div className="flex items-start gap-1.5 rounded-md bg-amber-500/5 p-2 text-[11px] text-amber-700 dark:text-amber-300">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>
              Your API key is stored only in this browser (localStorage) and is
              sent directly to your chosen provider — never to TEXULATOR's
              servers.
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Badge variant="outline" className="mr-auto gap-1">
            <Sparkles className="size-3 text-primary" />
            Current: {cfg.label}
          </Badge>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="gap-1.5">
            <Check className="size-4" />
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
