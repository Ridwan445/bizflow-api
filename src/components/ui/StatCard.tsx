import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/format";

type Tone = "brand" | "accent" | "amber" | "rose" | "sky" | "violet";

const ICON_TONES: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-600",
  accent: "bg-accent-50 text-accent-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  sky: "bg-sky-50 text-sky-600",
  violet: "bg-violet-50 text-violet-600",
};

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: ReactNode;
  tone?: Tone;
  hint?: string;
  invertChange?: boolean;
}

export function StatCard({ label, value, change, icon, tone = "brand", hint, invertChange }: StatCardProps) {
  const isUp = (change ?? 0) >= 0;
  const positive = invertChange ? !isUp : isUp;

  return (
    <div className="rounded-2xl border border-ink-200/70 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{label}</p>
          <p className="mt-2 text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">{value}</p>
        </div>
        {icon ? (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", ICON_TONES[tone])}>
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-center gap-2">
        {typeof change === "number" ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
              positive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
            )}
          >
            {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change).toFixed(1)}%
          </span>
        ) : null}
        {hint ? <span className="text-[11px] text-ink-400">{hint}</span> : null}
      </div>
    </div>
  );
}
