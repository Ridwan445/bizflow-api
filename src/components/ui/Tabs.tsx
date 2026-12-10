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
      <div role="tablist" className="flex min-w-max items-center gap-1 border-b border-ink-200/70">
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
                "relative whitespace-nowrap px-3 py-2.5 text-[13px] font-semibold transition",
                active ? "text-brand-700" : "text-ink-500 hover:text-ink-800",
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                {item.label}
                {typeof item.count === "number" ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      active ? "bg-brand-100 text-brand-700" : "bg-ink-100 text-ink-500",
                    )}
                  >
                    {item.count}
                  </span>
                ) : null}
              </span>
              {active ? (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
