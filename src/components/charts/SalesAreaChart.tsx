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
            <stop offset="0%" stopColor="#4660FE" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#4660FE" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 6" stroke="#eceef2" vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#8492a7", fontSize: 11 }}
          dy={6}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#8492a7", fontSize: 11 }}
          tickFormatter={(value: number) => formatCompact(value)}
          width={52}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#c6ceff", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#4660FE"
          strokeWidth={2.4}
          fill="url(#revenueFill)"
          activeDot={{ r: 4, strokeWidth: 2, stroke: "#ffffff" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
