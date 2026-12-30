import { cn, initials } from "@/utils/format";

const SIZES = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-14 w-14 text-base",
};

export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-ink-100 font-medium uppercase text-ink-600 ring-1 ring-inset ring-ink-200/60",
        SIZES[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
