import { formatCurrency } from "@/utils/format";

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: TooltipPayloadItem[];
  labelPrefix?: string;
}

export function ChartTooltip({ active, label, payload, labelPrefix }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-ink-200/70 bg-white/95 px-3 py-2 shadow-pop backdrop-blur">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
        {labelPrefix ? `${labelPrefix} ` : ""}
        {label}
      </p>
      <div className="mt-1 space-y-1">
        {payload.map((item) => (
          <div key={String(item.dataKey)} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
            <span className="capitalize text-ink-500">{item.name}</span>
            <span className="ml-auto font-semibold text-ink-900">
              {formatCurrency(Number(item.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
