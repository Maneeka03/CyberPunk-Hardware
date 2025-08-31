"use client";

import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

type Point = {
  label: string;
  emittedKg: number;
  savedKg: number;
};

export default function EmissionsTrendChart({ data = [] }: { data?: Point[] }) {
  return (
    <ChartContainer
      config={{
        emitted: { label: "Emitted (kg)", color: "hsl(0 84% 60%)" },
        saved: { label: "Saved (kg)", color: "hsl(156 72% 40%)" },
      }}
      className="h-[320px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: 12, bottom: 8 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(215 16% 22% / 0.6)"
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "hsl(215 20% 65%)", fontSize: 12 }}
          />
          <YAxis
            tickFormatter={(v) => `${v} kg`}
            tick={{ fill: "hsl(215 20% 65%)", fontSize: 12 }}
            width={70}
          />
          <ChartTooltip
            content={<ChartTooltipContent formatter={(v) => `${v} kg CO₂e`} />}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="emittedKg"
            name="Emitted (kg)"
            stroke="var(--color-emitted)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="savedKg"
            name="Saved (kg)"
            stroke="var(--color-saved)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
