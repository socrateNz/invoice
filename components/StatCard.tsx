import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  primary: "bg-accent text-accent-foreground",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  neutral: "bg-muted text-muted-foreground",
} as const;

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  tone?: keyof typeof TONES;
  className?: string;
}

export function StatCard({ icon: Icon, label, value, tone = "primary", className }: StatCardProps) {
  return (
    <div className={cn("flex items-center gap-4 rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-lg", TONES[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
      </div>
    </div>
  );
}
