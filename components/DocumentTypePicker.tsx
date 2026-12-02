"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CATEGORY_LABELS, CATEGORY_ORDER, DOCUMENT_META, type DocumentMeta } from "@/lib/document-types/meta";
import { cn } from "@/lib/utils";

/** Toolbar button showing the active document type; opens a grouped grid to switch type. */
export function DocumentTypePicker({
  active,
  onSelect,
  savedTypes,
}: {
  active: DocumentMeta;
  onSelect: (id: string) => void;
  /** Types that currently hold a saved document in this session (shown with a check). */
  savedTypes: Set<string>;
}) {
  const [open, setOpen] = useState(false);
  const ActiveIcon = active.icon;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="flex min-h-10 min-w-0 items-center gap-3 rounded-lg border border-border bg-card py-1.5 pr-3 pl-1.5 text-left shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Type de document : ${active.singular}. Changer de type`}
      >
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-md ring-1", active.chip)}>
          <ActiveIcon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-[11px] leading-tight font-medium text-muted-foreground uppercase tracking-wide">Type</span>
          <span className="block truncate text-sm font-semibold text-foreground">{active.singular}</span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Choisir un type de document</DialogTitle>
          <DialogDescription>Chaque type garde ses propres données pendant votre session.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          {CATEGORY_ORDER.map((cat) => (
            <section key={cat} aria-label={CATEGORY_LABELS[cat]}>
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{CATEGORY_LABELS[cat]}</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {DOCUMENT_META.filter((m) => m.category === cat).map((m) => {
                  const Icon = m.icon;
                  const isActive = m.id === active.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { onSelect(m.id); setOpen(false); }}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive ? "border-primary bg-accent" : "border-border hover:border-primary/40 hover:bg-muted/60"
                      )}
                    >
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-md ring-1", m.chip)}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                          {m.singular}
                          {savedTypes.has(m.id) && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-success">
                              <Check className="size-3" aria-hidden /> enregistré
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{m.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
