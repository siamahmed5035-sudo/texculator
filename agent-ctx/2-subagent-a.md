# Task 2 — Subagent A — AI Assistant chat panel + Command palette

## Scope
Created two new V3 UI components (no existing files modified):
- `src/components/textile/ai-assistant-panel.tsx` — chat panel UI calling POST /api/assistant
- `src/components/textile/command-palette.tsx` — Ctrl+K / Cmd+K command palette using shadcn CommandDialog

## Exact prop signatures (for main-agent wiring)

### AiAssistantPanel
```tsx
interface AiAssistantPanelProps {
  t: Translation;                                   // from useLanguage()
  onNavigate?: (view: string) => void;              // optional, used as fallback for action clicks
  onAction?: (action: AssistantAction) => void;     // optional, preferred for action clicks
  className?: string;                                // applied to root flex column
}

// Exported helper types
export interface AssistantAction {
  type: string;                                      // "navigate" | "run-consumption" | "run-cost" | "run-gsm" | "show-optimization" | custom
  payload?: Record<string, unknown>;
}
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  intent?: string;
  action?: AssistantAction;
  source?: string;        // "llm" | "local"
  loading?: boolean;
}
```
Usage: `<AiAssistantPanel t={t} onNavigate={(v) => setView(v)} onAction={(a) => handleAssistantAction(a)} className="h-full" />`

### CommandPalette
```tsx
interface CommandPaletteProps {
  t: Translation;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onNavigate: (view: string) => void;
  onAction?: (action: string) => void;   // "assistant" | "theme" | "highContrast" | "formulas" | "erp-export"
}
```
Usage: parent registers Ctrl+K / Cmd+K shortcut, controls `open` state, passes `onNavigate` + optional `onAction`.

## Key decisions

### AI Assistant Panel
- Layout: `flex h-full min-h-0 flex-col` — Header (shrink-0, border-b) + Messages (flex-1, min-h-0, overflow-y-auto scroll-engineering) + Suggestions (shrink-0, conditional when messages.length <= 1) + Input bar (shrink-0, border-t with poweredBy footer).
- Messages state initialised lazily with a single greeting assistant message (id "greeting") using `t.assistant.greeting`.
- Auto-scroll: `useEffect` on `[messages]` calls `scrollRef.scrollTo({ top: scrollHeight, behavior: "smooth" })`.
- User bubble: `rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-3 py-2 max-w-[85%]`, right-aligned (`justify-end`).
- Assistant bubble: `rounded-2xl rounded-bl-sm bg-muted text-foreground px-3 py-2 max-w-[85%]`, left-aligned with a Sparkles avatar (`size-6 rounded-full bg-primary/10 text-primary`) to the left of the bubble.
- Loading state: assistant bubble with 3 staggered `animate-bounce` dots (delays -0.3s / -0.15s / 0s) + `t.assistant.thinking` label.
- Local-mode badge: amber outline Badge (`t.assistant.localFallback`) shown when `message.source === "local"`.
- Action button: outline Button (`h-8 gap-1.5 border-primary/40 text-primary`) with Sparkles icon + `t.assistant.runAction` label, rendered below the bubble when `message.action` exists. Clicking calls `onAction(action)` if provided, else falls back to `onNavigate(deriveViewFromAction(action))`.
- `deriveViewFromAction` maps: navigate→payload.view||overview, run-consumption→consumption, run-cost→cost, run-gsm→gsm, show-optimization→optimization, default→action.type.
- API call: `fetch("/api/assistant", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ query: trimmed }) })`. Parses `{response, intent, suggestedAction, source}` and updates the in-place loading message (same id) with the final assistant content. On fetch failure or non-OK response, replaces loading content with "I'm having trouble right now. Please try again."
- Input: single-line `<input>` (h-10, rounded-full) + Send icon Button (size-10 rounded-full). Enter sends; Shift+Enter is a no-op for single-line input. Send disabled while `!input.trim() || loading`. Input refocuses after each send/clear.
- Clear button: header ghost Button with Trash2 icon; resets messages to a fresh greeting, clears input, resets loading, refocuses input.
- Suggested question chips: `t.assistant.examples` rendered as rounded-full outline buttons above the input bar, only when `messages.length <= 1`. Clicking sends that question directly.
- Footer: `t.assistant.poweredBy` as tiny muted text below the input row.
- Animation: framer-motion `AnimatePresence` wraps the message list; each message `motion.div` with `initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.2,ease:"easeOut"}}`.
- Accessibility: messages container `role="log" aria-live="polite"`; input has `aria-label`; clear & send buttons have `aria-label`; send button has disabled state.
- Responsive: header clear-button label hidden on `xs` (`hidden sm:inline`); padding adapts (`px-3 sm:px-4`). Works full-width on mobile (parent provides width).
- No indigo/blue. Primary = amber (inherited from CSS vars). All shadcn primitives.

### Command Palette
- Wraps `CommandDialog` (shadcn cmdk + Dialog). `open`/`onOpenChange` controlled by parent. Passes `title={t.common.commandPalette}` and `description={t.common.searchOrType}` for sr-only DialogHeader.
- `CommandInput` placeholder = `t.common.searchOrType`.
- `CommandList` with `CommandEmpty` "No results found.".
- Three groups, each item has `value={label}` for cmdk fuzzy search:
  1. **Navigate** (12 items): overview/LayoutDashboard, gsm/Scale, consumption/Scissors, yarn/GitCompareArrows, fabric-weight/Weight, cost/Coins, production/Factory, optimization/TrendingDown, simulation/FlaskConical, fabric-db/Database, comparison/GitCompareArrows, history/History. All call `onNavigate(id)` + close.
  2. **Actions** (6 items): openAssistant/Bot → onAction("assistant"); runOptimization/TrendingDown → onNavigate("optimization"); runSimulation/FlaskConical → onNavigate("simulation"); erpExport/FileText → onNavigate("erp-export"); theme/Sun → onAction("theme"); highContrast/Contrast → onAction("highContrast").
  3. **Help** (1 item): "Show Formulas"/BookOpen → onAction("formulas").
- `handleNavigate` and `handleAction` both call `onOpenChange(false)` before delegating, so the dialog closes on selection.
- Group headings are English literals ("Navigate", "Actions", "Help") — no translation key exists for these in the i18n schema; item labels are fully localized via `t.nav.*` and `t.common.*`.
- Parent must register Ctrl+K / Cmd+K shortcut (e.g. `useEffect` listening for `(e.metaKey || e.ctrlKey) && e.key === "k"` → `setOpen(true)`). Component only renders the dialog.

## Lint / import hygiene
- All imports used. File 1 imports: React, motion/AnimatePresence, Sparkles/Send/Trash2/Bot, Button, Badge, cn, Translation. File 2 imports: 15 lucide icons (LayoutDashboard, Scale, Scissors, GitCompareArrows, Weight, Coins, Factory, TrendingDown, FlaskConical, Database, History, Bot, FileText, Contrast, Sun, BookOpen), 7 command primitives, Translation.
- No `any` types. All types explicit. `AssistantAction` and `ChatMessage` exported so parent can reuse them when wiring `onAction`.
- Did NOT run lint or dev server per instructions.
