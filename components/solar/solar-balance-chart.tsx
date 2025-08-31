"use client";
import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Component } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";

type SeriesSelection = "both" | "generation" | "consumption";

function genBalanceData(days = 14) {
  return Array.from({ length: days }, (_, i) => {
    const gen = 24 + Math.sin((i / days) * Math.PI * 2) * 6 + (i % 3); // 18–31 kWh
    const cons = gen * (0.7 + (i % 5) / 20); // 70%–95% of generation
    return {
      name: `D${i + 1}`,
      generation: +gen.toFixed(1),
      consumption: +cons.toFixed(1),
    };
  });
}

export default function SolarBalanceChart() {
  const data = genBalanceData(14);
  const [selection, setSelection] = React.useState<SeriesSelection>("both");

  const showGeneration = selection === "both" || selection === "generation";
  const showConsumption = selection === "both" || selection === "consumption";

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader className="pb-2 flex items-center justify-between gap-4">
        <div>
          <CardTitle className="text-slate-100 text-base">
            Solar Balance: Generation vs Consumption
          </CardTitle>
          <CardDescription className="text-slate-400">
            Two-week overview (kWh per day)
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <ToggleGroup
          type="single"
          value={selection}
          onValueChange={(v) => setSelection((v as SeriesSelection) || "both")}
          className="mb-3"
        >
          <ToggleGroupItem
            value="both"
            className="
              h-8 px-3 text-xs
              border border-slate-700/50 bg-slate-800/60 text-slate-300
              data-[state=on]:bg-blue-950 data-[state=on]:text-cyan-400 data-[state=on]:border-cyan-500/50
              rounded-md
            "
          >
            Both
          </ToggleGroupItem>
          <ToggleGroupItem
            value="consumption"
            className="
              h-8 px-3 text-xs
              border border-slate-700/50 bg-slate-800/60 text-slate-300
              data-[state=on]:bg-blue-950 data-[state=on]:text-cyan-400 data-[state=on]:border-cyan-500/50
              rounded-md
            "
          >
            Consumption
          </ToggleGroupItem>
          <ToggleGroupItem
            value="generation"
            className="
              h-8 px-3 text-xs
              border border-slate-700/50 bg-slate-800/60 text-slate-300
              data-[state=on]:bg-blue-950 data-[state=on]:text-cyan-400 data-[state=on]:border-cyan-500/50
              rounded-md
            "
          >
            Generation
          </ToggleGroupItem>
        </ToggleGroup>

        <ChartContainer
          config={{
            generation: {
              label: "Generation",
              color: "hsl(var(--chart-2))",
            },
            consumption: {
              label: "Consumption",
              color: "hsl(var(--chart-3))",
            },
          }}
          className="h-[320px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 24, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <ChartTooltip content={<ChartTooltipContent />} />
              {showGeneration && (
                <Area
                  type="monotone"
                  dataKey="generation"
                  stroke="var(--color-generation)"
                  fill="var(--color-generation)"
                  fillOpacity={0.25}
                  name="Generation"
                />
              )}
              {showConsumption && (
                <Area
                  type="monotone"
                  dataKey="consumption"
                  stroke="var(--color-consumption)"
                  fill="var(--color-consumption)"
                  fillOpacity={0.25}
                  name="Consumption"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
