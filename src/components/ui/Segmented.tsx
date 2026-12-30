import { cn } from "@/utils/format";

export interface SegmentItem {
  key: string;
  label: string;
}

/**
 * A compact range or view selector. Used where the choice changes what the
 * whole page reports, not which records are listed.
 */
export function Segmented({
  items,
  value,
  onChange,
  className,
}: {
  items: SegmentItem[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      className={cn("inline-flex items-center rounded-md border border-line bg-white p-0.5", className)}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.key)}
            className={cn(
              "whitespace-nowrap rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors",
              active ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
