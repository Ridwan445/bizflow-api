import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "brand" | "amber" | "blue" | "ink";

const iconTones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700",
  amber: "bg-accent-50 text-accent-600",
  blue: "bg-info-50 text-info-600",
  ink: "bg-ink-200/30 text-ink-700",
};

interface StatProps {
  label: string;
  value: ReactNode;
  hint?: string;
  delta?: { value: string; direction: "up" | "down"; positive?: boolean };
  icon: ReactNode;
  tone?: Tone;
  className?: string;
}

export function Stat({ label, value, hint, delta, icon, tone = "brand", className }: StatProps) {
  const positive = delta?.positive ?? delta?.direction === "up";

  return (
    <div className={cn("rounded-2xl border border-line bg-white p-5 shadow-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-400">{label}</p>
        <span className={cn("grid h-9 w-9 place-items-center rounded-xl", iconTones[tone])}>{icon}</span>
      </div>
      <p className="mt-3 font-display text-[26px] font-extrabold leading-none tracking-tight text-ink">{value}</p>
      <div className="mt-2 flex items-center gap-2">
        {delta ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-[12px] font-semibold",
              positive ? "text-brand-700" : "text-danger-700",
            )}
          >
            {delta.direction === "up" ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {delta.value}
          </span>
        ) : null}
        {hint ? <span className="text-[12px] text-ink-400">{hint}</span> : null}
      </div>
    </div>
  );
}
