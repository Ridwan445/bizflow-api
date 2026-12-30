import type { ReactNode } from "react";
import { cn } from "@/utils/format";

export interface MetricItem {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "positive" | "negative";
}

/**
 * The headline figures of a dashboard, read as one row of a ledger rather than
 * a wall of separate cards.
 */
export function MetricStrip({ items, className }: { items: MetricItem[]; className?: string }) {
  return (
    <div
      className={cn(
        "grid gap-px overflow-hidden rounded-lg border border-line bg-line",
        items.length === 2 && "grid-cols-1 sm:grid-cols-2",
        items.length === 3 && "grid-cols-1 sm:grid-cols-3",
        items.length === 4 && "grid-cols-2 lg:grid-cols-4",
        items.length === 5 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
        className,
      )}
    >
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cn(
            "bg-white px-4 py-4 sm:px-5",
            items.length % 2 === 1 && index === items.length - 1 && "col-span-2 sm:col-span-1",
          )}
        >
          <p className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-500">{item.label}</p>
          <p
            className={cn(
              "tnum mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl",
              item.tone === "negative" ? "text-rose-600" : "text-ink-900",
            )}
          >
            {item.value}
          </p>
          {item.hint ? <p className="mt-0.5 truncate text-2xs text-ink-400">{item.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}

export function Metric({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div>
      <p className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-500">{label}</p>
      <p className="tnum mt-1 text-lg font-semibold tracking-tight text-ink-900">{value}</p>
      {hint ? <p className="mt-0.5 text-2xs text-ink-400">{hint}</p> : null}
    </div>
  );
}
