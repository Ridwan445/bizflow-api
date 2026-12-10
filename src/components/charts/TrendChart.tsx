import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ngn } from "@/lib/format";

export interface TrendPoint {
  label: string;
  value: number;
}

interface TrendChartProps {
  data: TrendPoint[];
  id: string;
  color?: string;
  height?: number;
  currency?: boolean;
}

export function TrendChart({ data, id, color = "#0B8455", height = 220, currency = true }: TrendChartProps) {
  const gradientId = `trend-${id}`;

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#E3E8E4" strokeDasharray="4 4" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            dy={8}
            tick={{ fill: "#6B7A72", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={56}
            tick={{ fill: "#93A29A", fontSize: 11 }}
            tickFormatter={(value: number) => (currency ? `₦${Math.round(value / 1000)}k` : String(value))}
          />
          <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ stroke: "#A7E7C6", strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 4, stroke: "#ffffff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
  currency: boolean;
}) {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value ?? 0;

  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 shadow-lift">
      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">{label}</p>
      <p className="font-display text-sm font-bold text-ink">{currency ? ngn(value) : value}</p>
    </div>
  );
}
