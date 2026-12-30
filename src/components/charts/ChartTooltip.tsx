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
    <div className="rounded-md border border-line bg-white px-2.5 py-2 shadow-pop">
      <p className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-500">
        {labelPrefix ? `${labelPrefix} ` : ""}
        {label}
      </p>
      <div className="mt-1 space-y-1">
        {payload.map((item) => (
          <div key={String(item.dataKey)} className="flex items-center gap-2 text-xs">
            <span className="h-1.5 w-1.5 rounded-sm" style={{ background: item.color }} />
            <span className="text-ink-500">{item.name}</span>
            <span className="tnum ml-auto font-medium text-ink-900">
              {formatCurrency(Number(item.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
