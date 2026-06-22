"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Scale,
  Scissors,
  GitCompareArrows,
  Weight,
  Coins,
  Factory,
  TrendingDown,
  FlaskConical,
  Database,
  History,
  Bot,
  FileText,
  Contrast,
  Sun,
  BookOpen,
} from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import type { Translation } from "@/lib/i18n/translations";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface CommandPaletteProps {
  t: Translation;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onNavigate: (view: string) => void;
  onAction?: (action: string) => void;
}

interface NavEntry {
  id: string;
  label: string;
  icon: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function CommandPalette({
  t,
  open,
  onOpenChange,
  onNavigate,
  onAction,
}: CommandPaletteProps) {
  const navigateItems: NavEntry[] = [
    { id: "overview", label: t.nav.overview, icon: <LayoutDashboard className="size-4" /> },
    { id: "gsm", label: t.nav.gsm, icon: <Scale className="size-4" /> },
    { id: "consumption", label: t.nav.consumption, icon: <Scissors className="size-4" /> },
    { id: "yarn", label: t.nav.yarn, icon: <GitCompareArrows className="size-4" /> },
    { id: "fabric-weight", label: t.nav.fabricWeight, icon: <Weight className="size-4" /> },
    { id: "cost", label: t.nav.cost, icon: <Coins className="size-4" /> },
    { id: "production", label: t.nav.production, icon: <Factory className="size-4" /> },
    { id: "optimization", label: t.nav.optimization, icon: <TrendingDown className="size-4" /> },
    { id: "simulation", label: t.nav.simulation, icon: <FlaskConical className="size-4" /> },
    { id: "fabric-db", label: t.nav.fabricDb, icon: <Database className="size-4" /> },
    { id: "comparison", label: t.nav.comparison, icon: <GitCompareArrows className="size-4" /> },
    { id: "history", label: t.nav.history, icon: <History className="size-4" /> },
  ];

  const handleNavigate = (id: string) => {
    onOpenChange(false);
    onNavigate(id);
  };

  const handleAction = (action: string) => {
    onOpenChange(false);
    onAction?.(action);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t.common.commandPalette}
      description={t.common.searchOrType}
    >
      <CommandInput placeholder={t.common.searchOrType} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigate">
          {navigateItems.map((item) => (
            <CommandItem
              key={item.id}
              value={item.label}
              onSelect={() => handleNavigate(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem
            value={t.common.openAssistant}
            onSelect={() => handleAction("assistant")}
          >
            <Bot className="size-4" />
            <span>{t.common.openAssistant}</span>
          </CommandItem>
          <CommandItem
            value={t.common.runOptimization}
            onSelect={() => handleNavigate("optimization")}
          >
            <TrendingDown className="size-4" />
            <span>{t.common.runOptimization}</span>
          </CommandItem>
          <CommandItem
            value={t.common.runSimulation}
            onSelect={() => handleNavigate("simulation")}
          >
            <FlaskConical className="size-4" />
            <span>{t.common.runSimulation}</span>
          </CommandItem>
          <CommandItem
            value={t.common.erpExport}
            onSelect={() => handleNavigate("erp-export")}
          >
            <FileText className="size-4" />
            <span>{t.common.erpExport}</span>
          </CommandItem>
          <CommandItem
            value={t.common.theme}
            onSelect={() => handleAction("theme")}
          >
            <Sun className="size-4" />
            <span>{t.common.theme}</span>
          </CommandItem>
          <CommandItem
            value={t.common.highContrast}
            onSelect={() => handleAction("highContrast")}
          >
            <Contrast className="size-4" />
            <span>{t.common.highContrast}</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Help">
          <CommandItem
            value="Show Formulas"
            onSelect={() => handleAction("formulas")}
          >
            <BookOpen className="size-4" />
            <span>Show Formulas</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
