"use client";

import * as React from "react";
import {
  Scale,
  Scissors,
  GitCompareArrows,
  Weight,
  Coins,
  ArrowRight,
  Layers,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CalculatorId } from "@/lib/textile/formulas";
import type { Translation } from "@/lib/i18n/translations";

type View = CalculatorId | "history" | "overview";

const TOOLS: {
  id: CalculatorId;
  icon: React.ReactNode;
  descKey: keyof Translation["overview"];
  titleKey: keyof Translation["nav"];
  accent: string;
}[] = [
  {
    id: "gsm",
    icon: <Scale className="size-6" />,
    descKey: "gsmDesc",
    titleKey: "gsm",
    accent: "from-amber-500/15 to-amber-500/0",
  },
  {
    id: "consumption",
    icon: <Scissors className="size-6" />,
    descKey: "consumptionDesc",
    titleKey: "consumption",
    accent: "from-emerald-500/15 to-emerald-500/0",
  },
  {
    id: "yarn",
    icon: <GitCompareArrows className="size-6" />,
    descKey: "yarnDesc",
    titleKey: "yarn",
    accent: "from-rose-500/15 to-rose-500/0",
  },
  {
    id: "fabric-weight",
    icon: <Weight className="size-6" />,
    descKey: "fabricWeightDesc",
    titleKey: "fabricWeight",
    accent: "from-violet-500/15 to-violet-500/0",
  },
  {
    id: "cost",
    icon: <Coins className="size-6" />,
    descKey: "costDesc",
    titleKey: "cost",
    accent: "from-cyan-500/15 to-cyan-500/0",
  },
];

interface Props {
  t: Translation;
  onNavigate: (v: View) => void;
  historyCount: number;
}

export function Overview({ t, onNavigate, historyCount }: Props) {
  const o = t.overview;
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-card to-card p-6 sm:p-8">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Layers className="size-3.5 text-primary" />
            Industrial Grade · ISO 3801 · ASTM D1059
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {o.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
            {o.subtitle}
          </p>
        </div>
      </div>

      {/* Tools grid */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {o.tools}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onNavigate(tool.id)}
              className="group text-left"
            >
              <Card
                className={`h-full border-border/60 bg-gradient-to-br ${tool.accent} transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md`}
              >
                <CardContent className="flex h-full flex-col gap-3 p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-background/80 text-foreground shadow-sm">
                      {tool.icon}
                    </div>
                    <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold leading-tight">
                      {t.nav[tool.titleKey]}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {o[tool.descKey]}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
