"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale,
  Scissors,
  GitCompareArrows,
  Weight,
  Coins,
  History,
  LayoutDashboard,
  Menu,
  Sun,
  Moon,
  Languages,
  PanelLeftClose,
  PanelLeftOpen,
  Contrast,
  Sparkles,
  Factory,
  TrendingDown,
  FlaskConical,
  Database,
  FileDown,
  X,
  Command as CommandIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/use-language";
import { useAppStore } from "@/store/use-app-store";
import { useToast } from "@/hooks/use-toast";
import { LANGUAGES, type Language } from "@/lib/i18n/translations";
import type { HistoryEntry } from "@/lib/textile/formulas";
import type { AssistantAction } from "@/components/textile/ai-assistant-panel";

// Lazy-load calculators & views for faster initial paint
const AnalyticsDashboard = dynamic(
  () => import("@/components/textile/analytics-dashboard").then((m) => m.AnalyticsDashboard),
  { loading: () => <ViewSkeleton /> }
);
const GsmCalculator = dynamic(
  () => import("@/components/textile/calculators/gsm-calculator").then((m) => m.GsmCalculator),
  { loading: () => <ViewSkeleton /> }
);
const ConsumptionCalculator = dynamic(
  () => import("@/components/textile/calculators/consumption-calculator").then((m) => m.ConsumptionCalculator),
  { loading: () => <ViewSkeleton /> }
);
const YarnCountConverter = dynamic(
  () => import("@/components/textile/calculators/yarn-count-converter").then((m) => m.YarnCountConverter),
  { loading: () => <ViewSkeleton /> }
);
const FabricWeightCalculator = dynamic(
  () => import("@/components/textile/calculators/fabric-weight-calculator").then((m) => m.FabricWeightCalculator),
  { loading: () => <ViewSkeleton /> }
);
const CostCalculator = dynamic(
  () => import("@/components/textile/calculators/cost-calculator").then((m) => m.CostCalculator),
  { loading: () => <ViewSkeleton /> }
);
const ComparisonView = dynamic(
  () => import("@/components/textile/comparison-view").then((m) => m.ComparisonView),
  { loading: () => <ViewSkeleton /> }
);
const HistoryPanel = dynamic(
  () => import("@/components/textile/history-panel").then((m) => m.HistoryPanel),
  { loading: () => <ViewSkeleton /> }
);
// V3 views
const OptimizationView = dynamic(
  () => import("@/components/textile/optimization-view").then((m) => m.OptimizationView),
  { loading: () => <ViewSkeleton /> }
);
const SimulationView = dynamic(
  () => import("@/components/textile/simulation-view").then((m) => m.SimulationView),
  { loading: () => <ViewSkeleton /> }
);
const ProductionPlanner = dynamic(
  () => import("@/components/textile/production-planner").then((m) => m.ProductionPlanner),
  { loading: () => <ViewSkeleton /> }
);
const FabricDatabaseView = dynamic(
  () => import("@/components/textile/fabric-database-view").then((m) => m.FabricDatabaseView),
  { loading: () => <ViewSkeleton /> }
);
const ErpExportView = dynamic(
  () => import("@/components/textile/erp-export-view").then((m) => m.ErpExportView),
  { loading: () => <ViewSkeleton /> }
);
// AI assistant + command palette (NOT lazy — small, always-available)
import { AiAssistantPanel } from "@/components/textile/ai-assistant-panel";
import { CommandPalette } from "@/components/textile/command-palette";

type View =
  | "overview"
  | "gsm"
  | "consumption"
  | "yarn"
  | "fabric-weight"
  | "cost"
  | "production"
  | "optimization"
  | "simulation"
  | "fabric-db"
  | "comparison"
  | "history"
  | "erp-export";

interface NavItem {
  id: View;
  label: string;
  icon: React.ReactNode;
}

function ViewSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="h-64 animate-pulse rounded-xl bg-muted lg:col-span-3" />
        <div className="h-64 animate-pulse rounded-xl bg-muted lg:col-span-2" />
      </div>
    </div>
  );
}

export default function Home() {
  const { t, language, setLanguage } = useLanguage();
  const history = useAppStore((s) => s.history);
  const addEntry = useAppStore((s) => s.addEntry);
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const highContrast = useAppStore((s) => s.highContrast);
  const toggleHighContrast = useAppStore((s) => s.toggleHighContrast);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = React.useState(false);
  const [view, setView] = React.useState<View>("overview");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [assistantOpen, setAssistantOpen] = React.useState(false);
  const [commandOpen, setCommandOpen] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  // apply high-contrast class to <html>
  React.useEffect(() => {
    const root = document.documentElement;
    if (highContrast) root.classList.add("hc");
    else root.classList.remove("hc");
  }, [highContrast]);

  // Command palette keyboard shortcut (Ctrl+K / Cmd+K)
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSave = (entry: Omit<HistoryEntry, "id" | "createdAt">) => {
    addEntry(entry);
  };

  const navigate = (v: string) => {
    setView(v as View);
    setMobileOpen(false);
    if (typeof window !== "undefined") {
      document.getElementById("main-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handle assistant suggested actions
  const handleAssistantAction = (action: AssistantAction) => {
    if (!action) return;
    switch (action.type) {
      case "navigate":
        navigate((action.payload?.view as string) ?? "overview");
        break;
      case "run-consumption":
        navigate("consumption");
        break;
      case "run-cost":
        navigate("cost");
        break;
      case "run-gsm":
        navigate("gsm");
        break;
      case "show-optimization":
        navigate("optimization");
        break;
      default:
        toast({ title: "Action", description: action.type });
    }
  };

  // Handle command palette actions
  const handleCommandAction = (action: string) => {
    setCommandOpen(false);
    switch (action) {
      case "assistant":
        setAssistantOpen((o) => !o);
        break;
      case "theme":
        setTheme(theme === "dark" ? "light" : "dark");
        break;
      case "highContrast":
        toggleHighContrast();
        break;
      default:
        toast({ title: action });
    }
  };

  const calcItems: NavItem[] = [
    { id: "gsm", label: t.nav.gsm, icon: <Scale className="size-4" /> },
    { id: "consumption", label: t.nav.consumption, icon: <Scissors className="size-4" /> },
    { id: "yarn", label: t.nav.yarn, icon: <GitCompareArrows className="size-4" /> },
    { id: "fabric-weight", label: t.nav.fabricWeight, icon: <Weight className="size-4" /> },
    { id: "cost", label: t.nav.cost, icon: <Coins className="size-4" /> },
  ];
  const toolItems: NavItem[] = [
    { id: "overview", label: t.nav.overview, icon: <LayoutDashboard className="size-4" /> },
    { id: "production", label: t.nav.production, icon: <Factory className="size-4" /> },
    { id: "optimization", label: t.nav.optimization, icon: <TrendingDown className="size-4" /> },
    { id: "simulation", label: t.nav.simulation, icon: <FlaskConical className="size-4" /> },
    { id: "fabric-db", label: t.nav.fabricDb, icon: <Database className="size-4" /> },
    { id: "comparison", label: t.nav.comparison, icon: <GitCompareArrows className="size-4" /> },
    { id: "erp-export", label: t.common.erpExport, icon: <FileDown className="size-4" /> },
    { id: "history", label: t.nav.history, icon: <History className="size-4" /> },
  ];

  // Mobile bottom nav — 5 most important for thumb reach
  const bottomItems: NavItem[] = [
    { id: "overview", label: t.nav.overview, icon: <LayoutDashboard className="size-5" /> },
    { id: "gsm", label: t.nav.gsm, icon: <Scale className="size-5" /> },
    { id: "cost", label: t.nav.cost, icon: <Coins className="size-5" /> },
    { id: "optimization", label: "Optimize", icon: <TrendingDown className="size-5" /> },
    { id: "history", label: t.nav.history, icon: <History className="size-5" /> },
  ];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Command palette */}
      <CommandPalette
        t={t}
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onNavigate={navigate}
        onAction={handleCommandAction}
      />

      {/* Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur no-print sm:px-4">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="size-5" />
              <span className="sr-only">Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0" aria-label={t.appName}>
            <SheetTitle className="sr-only">{t.appName}</SheetTitle>
            <SheetDescription className="sr-only">{t.appTagline}</SheetDescription>
            <MobileNav
              t={t}
              view={view}
              onNavigate={navigate}
              calcItems={calcItems}
              toolItems={toolItems}
              historyCount={history.length}
            />
          </SheetContent>
        </Sheet>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="hidden md:inline-flex"
          aria-label={sidebarCollapsed ? t.common.expandSidebar : t.common.collapseSidebar}
        >
          {sidebarCollapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
        </Button>

        <div className="flex items-center gap-2 md:hidden">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <FactoryMark className="size-4" />
          </div>
          <span className="text-sm font-bold">{t.appName}</span>
        </div>

        <div className="hidden md:block">
          <h1 className="text-sm font-semibold text-muted-foreground">
            {view === "overview" ? t.nav.overview : t.nav[view as Exclude<View, "overview">] ?? t.common.erpExport}
          </h1>
        </div>

        <div className="ml-auto flex items-center gap-1">
          {/* Command palette trigger */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCommandOpen(true)}
            className="gap-1.5"
            aria-label={t.common.commandPalette}
          >
            <CommandIcon className="size-4" />
            <span className="hidden lg:inline text-xs text-muted-foreground">⌘K</span>
          </Button>

          {/* AI Assistant toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setAssistantOpen((o) => !o)}
            aria-label={t.common.openAssistant}
            className={cn(assistantOpen && "text-primary bg-primary/10")}
          >
            <Sparkles className="size-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleHighContrast}
            aria-label={t.common.highContrast}
            className={cn(highContrast && "text-primary")}
          >
            <Contrast className="size-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Languages className="size-4" />
                <span className="hidden sm:inline">
                  {LANGUAGES.find((l) => l.value === language)?.nativeLabel}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {LANGUAGES.map((l) => (
                <DropdownMenuItem
                  key={l.value}
                  onClick={() => {
                    setLanguage(l.value as Language);
                    toast({ title: l.nativeLabel });
                  }}
                  className={cn(language === l.value && "bg-accent")}
                >
                  <span className="font-medium">{l.nativeLabel}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{l.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={t.common.theme}
          >
            {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </Button>
        </div>
      </header>

      {/* Body: sidebar | main | assistant panel */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <DesktopSidebar
          t={t}
          view={view}
          onNavigate={navigate}
          calcItems={calcItems}
          toolItems={toolItems}
          collapsed={sidebarCollapsed}
          historyCount={history.length}
        />

        {/* Main content (resizes when assistant open) */}
        <main
          id="main-scroll"
          className="flex-1 min-h-0 overflow-y-auto scroll-engineering pb-24 md:pb-0 transition-[margin] duration-200"
        >
          <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                {view === "overview" && (
                  <AnalyticsDashboard t={t} onNavigate={navigate} />
                )}
                {view === "gsm" && <GsmCalculator t={t} onSave={handleSave} />}
                {view === "consumption" && <ConsumptionCalculator t={t} onSave={handleSave} />}
                {view === "yarn" && <YarnCountConverter t={t} onSave={handleSave} />}
                {view === "fabric-weight" && <FabricWeightCalculator t={t} onSave={handleSave} />}
                {view === "cost" && <CostCalculator t={t} onSave={handleSave} />}
                {view === "production" && <ProductionPlanner t={t} />}
                {view === "optimization" && <OptimizationView t={t} />}
                {view === "simulation" && <SimulationView t={t} />}
                {view === "fabric-db" && <FabricDatabaseView t={t} />}
                {view === "comparison" && <ComparisonView t={t} />}
                {view === "history" && <HistoryPanel t={t} />}
                {view === "erp-export" && <ErpExportView t={t} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* AI Assistant side panel (desktop) */}
        <AnimatePresence>
          {assistantOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 384, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="hidden md:block shrink-0 border-l bg-sidebar/60 backdrop-blur overflow-hidden no-print"
            >
              <div className="relative h-full w-[384px]">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 z-10 size-7 text-muted-foreground hover:text-foreground"
                  onClick={() => setAssistantOpen(false)}
                  aria-label="Close"
                >
                  <X className="size-4" />
                </Button>
                <AiAssistantPanel
                  t={t}
                  onNavigate={navigate}
                  onAction={handleAssistantAction}
                  className="h-full"
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* AI Assistant mobile sheet */}
      <Sheet open={assistantOpen} onOpenChange={setAssistantOpen}>
        <SheetContent side="bottom" className="h-[80vh] p-0 md:hidden" aria-label={t.assistant.title}>
          <SheetTitle className="sr-only">{t.assistant.title}</SheetTitle>
          <SheetDescription className="sr-only">{t.assistant.subtitle}</SheetDescription>
          <div className="relative h-full">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2 z-10 size-7 text-muted-foreground hover:text-foreground"
              onClick={() => setAssistantOpen(false)}
              aria-label="Close"
            >
              <X className="size-4" />
            </Button>
            <AiAssistantPanel t={t} onNavigate={navigate} onAction={handleAssistantAction} className="h-full" />
          </div>
        </SheetContent>
      </Sheet>

      {/* Sticky footer (desktop only) */}
      <footer className="mt-auto hidden border-t bg-background py-3 md:block no-print">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p className="flex items-center gap-1.5">
            <FactoryMark className="size-3.5 text-primary" />
            <span className="font-medium text-foreground">{t.appName}</span>
            <span>· AI-Powered Textile Manufacturing OS · ISO 3801 · ASTM D1059</span>
          </p>
          <p>Press ⌘K for commands · Real-time · Offline-ready</p>
        </div>
      </footer>

      {/* Mobile bottom navigation */}
      <BottomNav items={bottomItems} view={view} onNavigate={(v) => navigate(v)} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop sidebar — collapsible with animated active pill             */
/* ------------------------------------------------------------------ */
function DesktopSidebar({
  t,
  view,
  onNavigate,
  calcItems,
  toolItems,
  collapsed,
  historyCount,
}: {
  t: ReturnType<typeof useLanguage>["t"];
  view: View;
  onNavigate: (v: string) => void;
  calcItems: NavItem[];
  toolItems: NavItem[];
  collapsed: boolean;
  historyCount: number;
}) {
  return (
    <aside
      className={cn(
        "hidden shrink-0 border-r bg-sidebar md:flex md:flex-col transition-[width] duration-200 no-print",
        collapsed ? "w-[68px]" : "w-64"
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b px-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <FactoryMark className="size-5" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">{t.appName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{t.appTagline}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-2 scroll-engineering">
        <NavGroup label={t.groups.calculators} items={calcItems} view={view} onNavigate={onNavigate} collapsed={collapsed} historyCount={historyCount} />
        <NavGroup label={t.groups.tools} items={toolItems} view={view} onNavigate={onNavigate} collapsed={collapsed} historyCount={historyCount} />
      </nav>

      <div className="border-t p-3">
        {!collapsed ? (
          <>
            <p className="text-[11px] font-medium text-foreground">Textile Calc Pro v3.0</p>
            <p className="text-[10px] text-muted-foreground">AI Textile Intelligence OS</p>
          </>
        ) : (
          <div className="flex justify-center">
            <FactoryMark className="size-4 text-muted-foreground" />
          </div>
        )}
      </div>
    </aside>
  );
}

function NavGroup({
  label,
  items,
  view,
  onNavigate,
  collapsed,
  historyCount,
}: {
  label: string;
  items: NavItem[];
  view: View;
  onNavigate: (v: string) => void;
  collapsed: boolean;
  historyCount: number;
}) {
  return (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
      )}
      {items.map((item) => {
        const active = view === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              collapsed && "justify-center px-0",
              active
                ? "text-primary-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId="sidebar-active"
                className="absolute inset-0 rounded-md bg-primary shadow-sm"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10 shrink-0">{item.icon}</span>
            {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
            {!collapsed && item.id === "history" && historyCount > 0 && (
              <span
                className={cn(
                  "relative z-10 ml-auto rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                  active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/15 text-primary"
                )}
              >
                {historyCount}
              </span>
            )}
            {collapsed && item.id === "history" && historyCount > 0 && (
              <span className="absolute right-1.5 top-1.5 z-10 size-2 rounded-full bg-primary" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile nav (inside Sheet)                                           */
/* ------------------------------------------------------------------ */
function MobileNav({
  t,
  view,
  onNavigate,
  calcItems,
  toolItems,
  historyCount,
}: {
  t: ReturnType<typeof useLanguage>["t"];
  view: View;
  onNavigate: (v: string) => void;
  calcItems: NavItem[];
  toolItems: NavItem[];
  historyCount: number;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <FactoryMark className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{t.appName}</p>
          <p className="truncate text-[11px] text-muted-foreground">{t.appTagline}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 scroll-engineering">
        <NavGroup label={t.groups.calculators} items={calcItems} view={view} onNavigate={onNavigate} collapsed={false} historyCount={historyCount} />
        <NavGroup label={t.groups.tools} items={toolItems} view={view} onNavigate={onNavigate} collapsed={false} historyCount={historyCount} />
      </nav>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bottom nav (mobile)                                                 */
/* ------------------------------------------------------------------ */
function BottomNav({
  items,
  view,
  onNavigate,
}: {
  items: NavItem[];
  view: View;
  onNavigate: (v: string) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden no-print">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="bottomnav-active"
                  className="absolute -top-px h-0.5 w-8 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{item.icon}</span>
              <span className="truncate">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* Local factory mark icon */
function FactoryMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M17 18h1M12 18h1M7 18h1" />
    </svg>
  );
}
