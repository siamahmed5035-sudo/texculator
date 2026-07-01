"use client";

/**
 * ============================================================================
 *  About TEXULATOR Dialog
 * ============================================================================
 *  Shows app description, developer credit, and contact.
 *  Triggered from the sidebar (desktop) / mobile menu.
 * ============================================================================
 */

import {
  Info,
  User,
  Mail,
  GraduationCap,
  ExternalLink,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Translation } from "@/lib/i18n/translations";

interface AboutDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  t: Translation;
}

export function AboutDialog({ open, onOpenChange, t }: AboutDialogProps) {
  const a = t.about;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto scroll-engineering sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Info className="size-5" />
            </span>
            {a.title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {a.title}
          </DialogDescription>
        </DialogHeader>

        {/* App description */}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {a.description}
        </p>

        {/* Developer card */}
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <User className="size-3.5" />
            {a.developedBy}
          </p>
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="text-sm font-bold text-foreground">{a.developerName}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{a.developerRole}</p>
            <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
              <GraduationCap className="mt-0.5 size-3.5 shrink-0" />
              <span className="leading-snug">{a.developerInstitution}</span>
            </p>
          </div>
        </div>

        {/* Contact card */}
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Mail className="size-3.5" />
            {a.contact}
          </p>
          <a
            href={`mailto:${a.emailAddress}`}
            className="group flex items-center justify-between gap-2 rounded-lg border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Mail className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  {a.emailLabel}
                </span>
                <span className="block break-all text-sm font-medium text-foreground group-hover:text-primary">
                  {a.emailAddress}
                </span>
              </span>
            </span>
            <ExternalLink className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
          </a>
        </div>

        {/* Version footer */}
        <div className="flex justify-center border-t pt-4">
          <Badge variant="outline" className="gap-1.5 text-[11px] text-muted-foreground">
            {a.version}
          </Badge>
        </div>
      </DialogContent>
    </Dialog>
  );
}
