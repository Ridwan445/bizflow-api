import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { formatCompact } from "@/utils/format";

interface RevenueByBusinessChartProps {
  data: { label: string; revenue: number }[];
  height?: number;
}

/** Horizontal bars, one per business — used by the super admin overview. */
export function RevenueByBusinessChart({ data, height = 260 }: RevenueByBusinessChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 4" stroke="#f1f1ee" horizontal={false} />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#a5a59d", fontSize: 11 }}
          tickFormatter={(value: number) => formatCompact(value)}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={108}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#5f5f57", fontSize: 11 }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8f8f6" }} />
        <Bar dataKey="revenue" name="Revenue" fill="#078a8b" radius={[0, 3, 3, 0]} maxBarSize={16} />
      </BarChart>
    </ResponsiveContainer>
  );
}
