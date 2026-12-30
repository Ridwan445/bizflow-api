import { cn } from "@/utils/format";

export interface TabItem {
  key: string;
  label: string;
  count?: number;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}

export function Tabs({ items, value, onChange, className }: TabsProps) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <div role="tablist" className="flex min-w-max items-center gap-5 border-b border-line">
        {items.map((item) => {
          const active = item.key === value;
          return (
            <button
              key={item.key}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChange(item.key)}
              className={cn(
                "relative -mb-px whitespace-nowrap border-b-2 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-brand-700 text-ink-900"
                  : "border-transparent text-ink-500 hover:border-ink-300 hover:text-ink-800",
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                {item.label}
                {typeof item.count === "number" ? (
                  <span className={cn("tnum text-2xs", active ? "text-brand-700" : "text-ink-400")}>
                    {item.count}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
