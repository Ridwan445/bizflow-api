import colorLogo from "@/assets/logo-color.png";
import whiteLogo from "@/assets/logo-white.png";
import { cn } from "@/utils/format";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
  height?: number;
}

/**
 * The BizFlow lockup, used exactly as supplied — light artwork for dark
 * surfaces and the teal lockup for white surfaces.
 */
export function Logo({ variant = "light", className, height = 30 }: LogoProps) {
  return (
    <img
      src={variant === "light" ? whiteLogo : colorLogo}
      alt="BizFlow"
      height={height}
      style={{ height }}
      className={cn("w-auto select-none", className)}
      draggable={false}
    />
  );
}
