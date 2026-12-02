"use client";

import { UseFormRegister, UseFormWatch, FieldValues, Path } from "react-hook-form";
import { Palette, Check } from "lucide-react";
import { SECTION_CARD, SECTION_BODY, SECTION_HEADER, SECTION_TITLE } from "./styles";
import { cn } from "@/lib/utils";

export interface TemplateOption {
  value: string;
  label: string;
  desc: string;
}

interface Props<T extends FieldValues> {
  register: UseFormRegister<T>;
  watch: UseFormWatch<T>;
  /** Field name holding the selected style tier, e.g. "template". */
  name: Path<T>;
  /** @deprecated Ignored since the redesign: the picker follows the global theme. */
  gradientFrom?: string;
  /** @deprecated Ignored since the redesign. */
  gradientTo?: string;
  options: TemplateOption[];
}

/** The 3-way document style picker shared by every document form. */
export function TemplateSelector<T extends FieldValues>({ register, watch, name, options }: Props<T>) {
  const current = (watch(name) as string) || options[0]?.value;

  return (
    <fieldset className={SECTION_CARD}>
      <legend className="sr-only">Modèle de document</legend>
      <div className={SECTION_HEADER} aria-hidden>
        <Palette size={16} />
        <span className={SECTION_TITLE}>Modèle de document</span>
      </div>
      <div className={SECTION_BODY}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {options.map(({ value, label, desc }) => {
            const isActive = current === value;
            return (
              <label
                key={value}
                className={cn(
                  "relative flex cursor-pointer flex-col gap-0.5 rounded-lg border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  isActive ? "border-primary bg-accent" : "border-border hover:border-primary/40 hover:bg-muted/50"
                )}
              >
                <input type="radio" value={value} {...register(name)} className="sr-only" />
                <span className={cn("text-sm font-semibold", isActive ? "text-accent-foreground" : "text-foreground")}>{label}</span>
                <span className="text-xs text-muted-foreground">{desc}</span>
                {isActive && (
                  <span className="absolute top-2.5 right-2.5 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden />
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>
    </fieldset>
  );
}
