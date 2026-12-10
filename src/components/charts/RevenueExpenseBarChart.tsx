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
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={6}>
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
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f6f7f9" }} />
        <Bar dataKey="revenue" name="Revenue" fill="#4660FE" radius={[6, 6, 0, 0]} maxBarSize={26} />
        <Bar dataKey="expenses" name="Expenses" fill="#0ca8a7" radius={[6, 6, 0, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}
