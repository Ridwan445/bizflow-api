import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

const tones = [
  "bg-brand-50 text-brand-700",
  "bg-accent-50 text-accent-600",
  "bg-info-50 text-info-600",
  "bg-ink-200/40 text-ink-700",
];

export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const dimensions = {
    sm: "h-8 w-8 text-[11px]",
    md: "h-10 w-10 text-[12px]",
    lg: "h-12 w-12 text-sm",
  }[size];
  const tone = tones[name.length % tones.length];

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold ring-2 ring-white",
        dimensions,
        tone,
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
