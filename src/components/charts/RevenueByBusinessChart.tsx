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
        <CartesianGrid strokeDasharray="4 6" stroke="#eceef2" horizontal={false} />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#8492a7", fontSize: 11 }}
          tickFormatter={(value: number) => formatCompact(value)}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={108}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#515e73", fontSize: 11 }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f6f7f9" }} />
        <Bar dataKey="revenue" name="Revenue" fill="#4660FE" radius={[0, 6, 6, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
