import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { formatCompact } from "@/utils/format";

interface RevenueExpenseBarChartProps {
  data: { label: string; revenue: number; expenses: number }[];
  height?: number;
}

export function RevenueExpenseBarChart({ data, height = 260 }: RevenueExpenseBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={4}>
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
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8f8f6" }} />
        <Bar dataKey="revenue" name="Revenue" fill="#078a8b" radius={[3, 3, 0, 0]} maxBarSize={22} />
        <Bar dataKey="expenses" name="Expenses" fill="#d6b48a" radius={[3, 3, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
