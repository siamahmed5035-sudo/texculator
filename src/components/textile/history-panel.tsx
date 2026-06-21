"use client";

import * as React from "react";
import { format } from "date-fns";
import {
  History,
  Trash2,
  FileDown,
  Scale,
  Scissors,
  GitCompareArrows,
  Weight,
  Coins,
  Inbox,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { HistoryEntry, CalculatorId } from "@/lib/textile/formulas";
import type { Translation } from "@/lib/i18n/translations";
import { exportHistoryPdf } from "@/lib/textile/export-pdf";

const CALC_ICON: Record<CalculatorId, React.ReactNode> = {
  gsm: <Scale className="size-3.5" />,
  consumption: <Scissors className="size-3.5" />,
  yarn: <GitCompareArrows className="size-3.5" />,
  "fabric-weight": <Weight className="size-3.5" />,
  cost: <Coins className="size-3.5" />,
};

const CALC_LABEL_KEY: Record<CalculatorId, keyof Translation["nav"]> = {
  gsm: "gsm",
  consumption: "consumption",
  yarn: "yarn",
  "fabric-weight": "fabricWeight",
  cost: "cost",
};

interface Props {
  t: Translation;
  entries: HistoryEntry[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({ t, entries, onRemove, onClear }: Props) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <History className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              {t.nav.history}
            </h1>
            <p className="text-sm text-muted-foreground">
              {entries.length} {entries.length === 1 ? "entry" : "entries"} ·{" "}
              {t.common.historyEmpty.length > 0 ? "localStorage" : ""}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={entries.length === 0}
            onClick={() => exportHistoryPdf(entries)}
          >
            <FileDown className="size-4" />
            {t.common.exportPdf}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={entries.length === 0}
              >
                <Trash2 className="size-4" />
                {t.common.clearHistory}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t.common.clearHistory}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {entries.length} saved
                  calculations. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onClear}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {t.common.clearHistory}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {entries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
              <Inbox className="size-6 text-muted-foreground" />
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">
              {t.common.historyEmpty}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-220px)] rounded-lg border">
          <div className="divide-y">
            {entries.map((e) => (
              <div
                key={e.id}
                className="flex gap-3 p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {CALC_ICON[e.calculator]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="font-normal">
                      {t.nav[CALC_LABEL_KEY[e.calculator]]}
                    </Badge>
                    <span className="truncate text-sm font-semibold">
                      {e.title}
                    </span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                      {format(new Date(e.createdAt), "MMM d, yyyy · HH:mm")}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-sm font-medium text-foreground">
                    {e.summary}
                  </p>
                  <div className="mt-2 grid gap-x-4 gap-y-0.5 sm:grid-cols-2">
                    {Object.entries(e.detail).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex justify-between gap-2 text-xs"
                      >
                        <span className="text-muted-foreground">{k}</span>
                        <span className="font-mono font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => onRemove(e.id)}
                  aria-label={t.common.deleteItem}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
