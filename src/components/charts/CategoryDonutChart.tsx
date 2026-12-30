import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { formatCurrency } from "@/utils/format";

/* One hue, stepped — a report should read as a single system, not a palette. */
const COLORS = ["#0a6d6f", "#0ca8a7", "#3bc1bf", "#75d7d4", "#ace7e4", "#d1d1ca", "#a5a59d"];

interface CategoryDonutChartProps {
  data: { name: string; value: number }[];
  height?: number;
}

export function CategoryDonutChart({ data, height = 220 }: CategoryDonutChartProps) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="60%"
            outerRadius="88%"
            paddingAngle={2}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="mt-2 space-y-1.5">
        {data.slice(0, 5).map((entry, index) => (
          <li key={entry.name} className="flex items-center gap-2 text-xs">
            <span
              className="h-2 w-2 rounded-sm"
              style={{ background: COLORS[index % COLORS.length] }}
            />
            <span className="flex-1 truncate text-ink-600">{entry.name}</span>
            <span className="tnum font-medium text-ink-800">{formatCurrency(entry.value)}</span>
            <span className="tnum w-8 text-right text-ink-400">
              {total ? Math.round((entry.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
