"use client";

import { Pie, PieChart, Cell, ResponsiveContainer, Legend } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export default function SavingsBreakdownChart({
  emittedKgTotal = 0,
  savedKgTotal = 0,
}: {
  emittedKgTotal?: number;
  savedKgTotal?: number;
}) {
  const data = [
    {
      name: "Emitted",
      value: Number(emittedKgTotal.toFixed(1)),
      fill: "hsl(0 84% 60%)",
    },
    {
      name: "Saved",
      value: Number(savedKgTotal.toFixed(1)),
      fill: "hsl(156 72% 40%)",
    },
  ];

  return (
    <ChartContainer
      config={{
        emitted: { label: "Emitted", color: "hsl(0 84% 60%)" },
        saved: { label: "Saved", color: "hsl(156 72% 40%)" },
      }}
      className="h-[280px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={70}
            outerRadius={110}
            isAnimationActive={false}
          >
            {data.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={entry.fill} />
            ))}
          </Pie>
          <Legend />
          <ChartTooltip
            content={<ChartTooltipContent formatter={(v) => `${v} kg CO₂e`} />}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
