"use client";

/**
 * ============================================================================
 *  Export Dialog — generic "name your report" modal used by every calculator
 * ============================================================================
 *  Props:
 *    - open / onOpenChange  (controlled open state)
 *    - defaultFilename      (e.g. "gsm-report")
 *    - onConfirm(filename)  (called when user clicks Generate)
 *
 *  Shows:
 *    - Input for "Report Name" (free text, e.g. "Summer T-Shirt Order")
 *    - Live filename preview: "{slugified-name OR default}.pdf"
 *    - Cancel + Generate buttons
 * ============================================================================
 */

import * as React from "react";
import { FileDown, Check } from "lucide-react";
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

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultFilename: string;
  title?: string;
  description?: string;
  onConfirm: (filename: string) => void;
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff\s-]/g, "") // keep alphanumerics + Bengali + spaces + hyphens
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ExportDialog({
  open,
  onOpenChange,
  defaultFilename,
  title = "Export Report",
  description = "Give your report a memorable name. A timestamped .pdf extension is added automatically.",
  onConfirm,
}: ExportDialogProps) {
  const [name, setName] = React.useState("");

  // Reset the input whenever the dialog opens fresh
  React.useEffect(() => {
    if (open) setName("");
  }, [open]);

  const trimmed = name.trim();
  const finalSlug = trimmed ? slugify(trimmed) || defaultFilename : defaultFilename;
  const filename = `${finalSlug}.pdf`;

  const handleConfirm = () => {
    onConfirm(finalSlug);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileDown className="size-5 text-primary" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="report-name" className="text-sm font-medium">
              Report Name
            </Label>
            <Input
              id="report-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={defaultFilename.replace(/-/g, " ")}
              className="h-11"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirm();
              }}
            />
          </div>

          <div className="rounded-md border border-border bg-muted/40 p-3">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Filename preview
            </p>
            <p className="mt-1 break-all font-mono text-sm font-medium text-foreground">
              {filename}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} className="gap-1.5">
            <Check className="size-4" />
            Generate PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
