"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, Trash2, Bot, X, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Translation } from "@/lib/i18n/translations";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface AssistantAction {
  type: string;
  payload?: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  intent?: string;
  action?: AssistantAction;
  source?: string;
  loading?: boolean;
}

interface AiAssistantPanelProps {
  t: Translation;
  onNavigate?: (view: string) => void;
  onAction?: (action: AssistantAction) => void;
  onClose?: () => void;
  className?: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `msg-${Date.now()}-${idCounter}`;
}

/**
 * Map a suggestedAction returned by the assistant API to a view id that the
 * parent app shell can navigate to. Only used as a fallback when `onAction`
 * is not provided by the parent.
 */
function deriveViewFromAction(action: AssistantAction): string {
  switch (action.type) {
    case "navigate":
      return (action.payload?.view as string) || "overview";
    case "run-consumption":
      return "consumption";
    case "run-cost":
      return "cost";
    case "run-gsm":
      return "gsm";
    case "show-optimization":
      return "optimization";
    default:
      return action.type;
  }
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function AiAssistantPanel({
  t,
  onNavigate,
  onAction,
  onClose,
  className,
}: AiAssistantPanelProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Whether the user has sent any message — controls welcome screen
  const hasUserMessages = messages.some((m) => m.role === "user");

  // Auto-scroll to the latest message
  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  const handleActionClick = React.useCallback(
    (action: AssistantAction | undefined) => {
      if (!action) return;
      if (onAction) {
        onAction(action);
      } else if (onNavigate) {
        onNavigate(deriveViewFromAction(action));
      }
    },
    [onAction, onNavigate]
  );

  const handleSend = React.useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const userMsg: ChatMessage = {
        id: nextId(),
        role: "user",
        content: trimmed,
      };
      const loadingId = nextId();
      const loadingMsg: ChatMessage = {
        id: loadingId,
        role: "assistant",
        content: t.assistant.thinking,
        loading: true,
      };

      setMessages((prev) => [...prev, userMsg, loadingMsg]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: trimmed }),
        });
        const data = await res.json();
        const content: string =
          (data && (data.response as string)) ||
          "I'm having trouble right now. Please try again.";
        const assistantMsg: ChatMessage = {
          id: loadingId,
          role: "assistant",
          content,
          intent: data?.intent,
          action: data?.suggestedAction ?? undefined,
          source: data?.source,
          loading: false,
        };
        setMessages((prev) =>
          prev.map((m) => (m.id === loadingId ? assistantMsg : m))
        );
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === loadingId
              ? {
                  ...m,
                  content: "I'm having trouble right now. Please try again.",
                  loading: false,
                }
              : m
          )
        );
      } finally {
        setLoading(false);
        inputRef.current?.focus();
      }
    },
    [loading, t.assistant.thinking]
  );

  const handleClear = React.useCallback(() => {
    setMessages([]);
    setInput("");
    setLoading(false);
    inputRef.current?.focus();
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const prompts = (t.assistant.prompts ?? t.assistant.examples.slice(0, 3));

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-background",
        className
      )}
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="break-words text-sm font-bold leading-tight tracking-tight">
              {t.assistant.title}
            </p>
            <p className="break-words text-[11px] leading-tight text-muted-foreground">
              {t.assistant.subtitle}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {hasUserMessages && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClear}
              className="size-8 text-muted-foreground hover:text-foreground"
              aria-label={t.assistant.clear}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="size-8 text-muted-foreground hover:text-foreground"
              aria-label="Close"
            >
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Body: welcome screen (no user messages) OR chat messages */}
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto scroll-engineering"
        role="log"
        aria-live="polite"
        aria-label={t.assistant.title}
      >
        {!hasUserMessages ? (
          /* ---------------- Welcome screen ---------------- */
          <div className="flex h-full flex-col px-4 py-5">
            {/* Welcome chat bubble */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="mx-auto w-full max-w-[95%]"
            >
              <div className="rounded-2xl rounded-bl-sm border border-primary/15 bg-gradient-to-br from-primary/5 to-muted/40 p-4 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Bot className="size-4" />
                  </span>
                  <p className="text-sm font-semibold leading-tight text-foreground">
                    {t.assistant.welcomeTitle}
                  </p>
                </div>
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  {t.assistant.welcomeBody}
                </p>
              </div>
            </motion.div>

            {/* Prompt chips — 3 clickable suggestions */}
            <div className="mt-4 space-y-2">
              <p className="flex items-center gap-1.5 px-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                <MessageCircle className="size-3" />
                {t.assistant.suggestedQuestions}
              </p>
              <div className="space-y-1.5">
                {prompts.map((q, i) => (
                  <motion.button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    disabled={loading}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: 0.05 * i }}
                    className="flex w-full items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="size-3.5 shrink-0 text-primary/60" />
                    <span className="min-w-0 break-words leading-snug">{q}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ---------------- Chat messages ---------------- */
          <div className="space-y-3 px-3 py-4 sm:px-4">
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const isUser = m.role === "user";
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className={cn(
                      "flex w-full min-w-0 items-end gap-2",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    {!isUser && (
                      <span
                        aria-hidden
                        className="mb-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                      >
                        <Sparkles className="size-3.5" />
                      </span>
                    )}
                    <div
                      className={cn(
                        "min-w-0 max-w-[85%] px-3 py-2 text-sm shadow-sm",
                        isUser
                          ? "rounded-2xl rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-2xl rounded-bl-sm bg-muted text-foreground"
                      )}
                    >
                      {m.loading ? (
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <span className="flex gap-1" aria-hidden>
                            <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-current" />
                          </span>
                          <span className="text-xs">{t.assistant.thinking}</span>
                        </span>
                      ) : (
                        <div className="min-w-0 space-y-1.5">
                          <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {m.content}
                          </p>
                          {m.source === "local" && (
                            <Badge
                              variant="outline"
                              className="border-amber-500/40 bg-amber-500/5 px-1.5 py-0 text-[10px] font-medium text-amber-700 dark:text-amber-300"
                            >
                              {t.assistant.localFallback}
                            </Badge>
                          )}
                          {m.action && (
                            <div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleActionClick(m.action)}
                                className="h-8 gap-1.5 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                              >
                                <Sparkles className="size-3.5" />
                                {t.assistant.runAction}
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="shrink-0 border-t px-3 py-3 sm:px-4">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t.assistant.placeholder}
            disabled={loading}
            className="h-10 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            aria-label={t.assistant.placeholder}
          />
          <Button
            type="button"
            size="icon"
            onClick={() => handleSend(input)}
            disabled={!input.trim() || loading}
            className="size-10 shrink-0 rounded-full"
            aria-label={t.assistant.send}
          >
            <Send className="size-4" />
          </Button>
        </div>
        <p className="mt-1.5 break-words text-center text-[10px] text-muted-foreground">
          {t.assistant.poweredBy}
        </p>
      </div>
    </div>
  );
}
