import { cn } from "@/lib/cn";

interface LogoMarkProps {
  size?: number;
  variant?: "brand" | "light";
  className?: string;
}

/**
 * Temporary HUBER logo placeholder.
 *
 * The approved HUBER logo artwork has not been supplied yet, so this inline
 * mark stands in for it. Swap this SVG for the real artwork when it arrives —
 * do not redesign or reinterpret the logo in the meantime.
 */
export function LogoMark({ size = 36, variant = "brand", className }: LogoMarkProps) {
  const tile = variant === "light" ? "#FFFFFF" : "#0B8455";
  const glyph = variant === "light" ? "#0B8455" : "#FFFFFF";
  const dot = variant === "light" ? "#12B76A" : "#F5B93F";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="HUBER logo placeholder"
      className={cn("shrink-0", className)}
    >
      <rect width="40" height="40" rx="11" fill={tile} />
      <path
        d="M13 11v18M27 11v18M13 20h14"
        stroke={glyph}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx="31.5" cy="9.5" r="2.5" fill={dot} />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  variant?: "dark" | "light";
  className?: string;
}

/** HUBER lockup: placeholder mark plus wordmark. */
export function Logo({ size = 34, variant = "dark", className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} variant={variant === "light" ? "light" : "brand"} />
      <span
        className={cn(
          "font-display text-[19px] font-extrabold tracking-[0.14em]",
          variant === "light" ? "text-white" : "text-ink",
        )}
      >
        HUBER
      </span>
    </span>
  );
}
