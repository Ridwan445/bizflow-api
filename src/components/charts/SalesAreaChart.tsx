import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { formatCompact } from "@/utils/format";

interface SalesAreaChartProps {
  data: { label: string; revenue: number }[];
  height?: number;
}

export function SalesAreaChart({ data, height = 240 }: SalesAreaChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#078a8b" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#078a8b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 4" stroke="#f1f1ee" vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#a5a59d", fontSize: 11 }}
          dy={6}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#a5a59d", fontSize: 11 }}
          tickFormatter={(value: number) => formatCompact(value)}
          width={52}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#d1d1ca", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#078a8b"
          strokeWidth={1.8}
          fill="url(#revenueFill)"
          activeDot={{ r: 3.5, strokeWidth: 2, stroke: "#ffffff" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
