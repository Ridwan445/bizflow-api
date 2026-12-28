import { cn } from "@/lib/cn";
import lockupForest from "@/assets/brand/lockup-forest.png";
import lockupLime from "@/assets/brand/lockup-lime.png";
import markForest from "@/assets/brand/mark-forest.png";
import markLime from "@/assets/brand/mark-lime.png";

/** Approved HUBER mark. `brand` is forest for light surfaces, `light` is lime for dark ones. */
interface LogoMarkProps {
  size?: number;
  variant?: "brand" | "light";
  className?: string;
}

export function LogoMark({ size = 36, variant = "brand", className }: LogoMarkProps) {
  return (
    <img
      src={variant === "light" ? markLime : markForest}
      alt="HUBER"
      width={size}
      height={size}
      className={cn("shrink-0 select-none", className)}
    />
  );
}

interface LogoProps {
  size?: number;
  variant?: "dark" | "light";
  className?: string;
}

/** Approved HUBER lockup — the supplied artwork, never a redrawn wordmark. */
export function Logo({ size = 34, variant = "dark", className }: LogoProps) {
  return (
    <img
      src={variant === "light" ? lockupLime : lockupForest}
      alt="HUBER"
      style={{ height: size, width: "auto" }}
      className={cn("shrink-0 select-none", className)}
    />
  );
}
