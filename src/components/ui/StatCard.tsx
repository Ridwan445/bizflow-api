import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/format";

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: ReactNode;
  tone?: string;
  hint?: string;
  invertChange?: boolean;
  className?: string;
}

/**
 * A single figure with its label and movement. Deliberately quiet: the number
 * is the only thing that carries weight.
 */
export function StatCard({ label, value, change, icon, hint, invertChange, className }: StatCardProps) {
  const isUp = (change ?? 0) >= 0;
  const positive = invertChange ? !isUp : isUp;

  return (
    <div className={cn("rounded-lg border border-line bg-white p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-ink-500">{label}</p>
        {icon ? <span className="text-ink-300">{icon}</span> : null}
      </div>
      <p className="tnum mt-2 text-2xl font-semibold tracking-tight text-ink-900">{value}</p>
      <div className="mt-1.5 flex items-center gap-1.5">
        {typeof change === "number" ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-2xs font-medium",
              positive ? "text-emerald-700" : "text-rose-600",
            )}
          >
            {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change).toFixed(1)}%
          </span>
        ) : null}
        {hint ? <span className="truncate text-2xs text-ink-400">{hint}</span> : null}
      </div>
    </div>
  );
}
