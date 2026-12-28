import { cn } from "@/lib/cn";

type Tone = "brand" | "amber" | "ink" | "danger";

const bars: Record<Tone, string> = {
  brand: "bg-brand-500",
  amber: "bg-accent-400",
  ink: "bg-ink-700",
  danger: "bg-danger-600",
};

export function Progress({ value, tone = "brand", className }: { value: number; tone?: Tone; className?: string }) {
  const width = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-ink-200/40", className)}>
      <div className={cn("h-full rounded-full transition-[width]", bars[tone])} style={{ width: `${width}%` }} />
    </div>
  );
}
