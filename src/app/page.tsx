"use client";

import * as React from "react";
import { useTheme } from "next-themes";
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
  Factory,
  Github,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/use-language";
import { useHistory } from "@/hooks/use-history";
import { useToast } from "@/hooks/use-toast";
import { LANGUAGES, type Language } from "@/lib/i18n/translations";
import type { CalculatorId, HistoryEntry } from "@/lib/textile/formulas";

import { GsmCalculator } from "@/components/textile/calculators/gsm-calculator";
import { ConsumptionCalculator } from "@/components/textile/calculators/consumption-calculator";
import { YarnCountConverter } from "@/components/textile/calculators/yarn-count-converter";
import { FabricWeightCalculator } from "@/components/textile/calculators/fabric-weight-calculator";
import { CostCalculator } from "@/components/textile/calculators/cost-calculator";
import { HistoryPanel } from "@/components/textile/history-panel";
import { Overview } from "@/components/textile/overview";

type View = CalculatorId | "history" | "overview";

interface NavItem {
  id: View;
  label: string;
  icon: React.ReactNode;
}

function NavList({
  items,
  groupLabel,
  view,
  historyCount,
  onNavigate,
}: {
  items: NavItem[];
  groupLabel: string;
  view: View;
  historyCount: number;
  onNavigate: (v: View) => void;
}) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {groupLabel}
      </p>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.id)}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            view === item.id
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          )}
        >
          {item.icon}
          <span className="truncate">{item.label}</span>
          {item.id === "history" && historyCount > 0 && (
            <span
              className={cn(
                "ml-auto rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums",
                view === "history"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-primary/15 text-primary"
              )}
            >
              {historyCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const { t, language, setLanguage } = useLanguage();
  const { entries, addEntry, removeEntry, clearAll } = useHistory();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = React.useState(false);
  const [view, setView] = React.useState<View>("overview");
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const calcItems: NavItem[] = [
    { id: "gsm", label: t.nav.gsm, icon: <Scale className="size-4" /> },
    { id: "consumption", label: t.nav.consumption, icon: <Scissors className="size-4" /> },
    { id: "yarn", label: t.nav.yarn, icon: <GitCompareArrows className="size-4" /> },
    { id: "fabric-weight", label: t.nav.fabricWeight, icon: <Weight className="size-4" /> },
    { id: "cost", label: t.nav.cost, icon: <Coins className="size-4" /> },
  ];

  const toolItems: NavItem[] = [
    { id: "overview", label: t.nav.overview, icon: <LayoutDashboard className="size-4" /> },
    { id: "history", label: t.nav.history, icon: <History className="size-4" /> },
  ];

  const handleSave = (entry: Omit<HistoryEntry, "id" | "createdAt">) => {
    addEntry(entry);
  };

  const navigate = (v: View) => {
    setView(v);
    setMobileOpen(false);
    // scroll content to top on navigation
    if (typeof window !== "undefined") {
      document.getElementById("main-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Factory className="size-5" />
        </div>
        <div className="min-w-0">
          <span className="block truncate text-sm font-bold text-foreground">
            {t.appName}
          </span>
          <p className="truncate text-xs text-muted-foreground">{t.appTagline}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 scroll-engineering">
        <NavList
          items={calcItems}
          groupLabel={t.groups.calculators}
          view={view}
          historyCount={entries.length}
          onNavigate={navigate}
        />
        <NavList
          items={toolItems}
          groupLabel={t.groups.tools}
          view={view}
          historyCount={entries.length}
          onNavigate={navigate}
        />
      </nav>
      <div className="border-t p-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Textile Calc Pro v1.0</p>
        <p>ISO 3801 · ASTM D1059 · ISO 1144</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 no-print">
        {/* Mobile menu */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="size-5" />
              <span className="sr-only">Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0" aria-label={t.appName}>
            {SidebarContent}
          </SheetContent>
        </Sheet>

        {/* Brand (mobile) */}
        <div className="flex items-center gap-2 md:hidden">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Factory className="size-4" />
          </div>
          <span className="text-sm font-bold">{t.appName}</span>
        </div>

        {/* Desktop brand spacer */}
        <div className="hidden md:block">
          <h1 className="text-sm font-semibold text-muted-foreground">
            {view === "overview"
              ? t.nav.overview
              : view === "history"
              ? t.nav.history
              : t.nav[view as CalculatorId]}
          </h1>
        </div>

        <div className="ml-auto flex items-center gap-1">
          {/* Language toggle */}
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
                  <span className="ml-auto text-xs text-muted-foreground">
                    {l.label}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={t.common.theme}
          >
            {mounted && theme === "dark" ? (
              <Sun className="size-5" />
            ) : (
              <Moon className="size-5" />
            )}
          </Button>
        </div>
      </header>

      {/* Body: sidebar + content */}
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r bg-sidebar md:block no-print">
          {SidebarContent}
        </aside>

        {/* Main content */}
        <main
          id="main-scroll"
          className="flex-1 overflow-y-auto scroll-engineering"
        >
          <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
            {view === "overview" && (
              <Overview t={t} onNavigate={navigate} historyCount={entries.length} />
            )}
            {view === "gsm" && <GsmCalculator t={t} onSave={handleSave} />}
            {view === "consumption" && (
              <ConsumptionCalculator t={t} onSave={handleSave} />
            )}
            {view === "yarn" && <YarnCountConverter t={t} onSave={handleSave} />}
            {view === "fabric-weight" && (
              <FabricWeightCalculator t={t} onSave={handleSave} />
            )}
            {view === "cost" && <CostCalculator t={t} onSave={handleSave} />}
            {view === "history" && (
              <HistoryPanel
                t={t}
                entries={entries}
                onRemove={removeEntry}
                onClear={clearAll}
              />
            )}
          </div>
        </main>
      </div>

      {/* Sticky footer */}
      <footer className="mt-auto border-t bg-background py-3 no-print">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p className="flex items-center gap-1.5">
            <Factory className="size-3.5 text-primary" />
            <span className="font-medium text-foreground">{t.appName}</span>
            <span>· Industrial Textile Engineering Calculator</span>
          </p>
          <p className="flex items-center gap-3">
            <span>Real-time · Formula-verified · Offline-ready</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <Github className="size-3.5" />
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
