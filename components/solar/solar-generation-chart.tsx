"use client";

import * as React from "react";
import {
  Line,
  LineChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Gauge } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

type Range = "day" | "month";

const monthLabels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function genDailyDataForMonth(days = 30, seed = 1) {
  // Daily kWh for the current month: Day 1..Day N
  return Array.from({ length: days }, (_, i) => {
    const base = 22 + (Math.sin((i / days) * Math.PI * 2 * seed) + 1) * 4; // ~22–30 kWh/day
    const day = i + 1;
    return { name: `Day ${day}`, generation: +base.toFixed(1) };
  });
}

function genMonthlyDataForYear(seed = 2) {
  // Monthly kWh totals for the year: Jan..Dec
  return monthLabels.map((label, i) => {
    const base = 650 + Math.sin(((i + seed) / 12) * Math.PI * 2) * 120; // ~530–770 kWh/month
    return { name: label, generation: +base.toFixed(0) };
  });
}

export default function SolarGenerationChart() {
  const [range, setRange] = React.useState<Range>("day");
  const data =
    range === "day" ? genDailyDataForMonth(30, 2) : genMonthlyDataForYear(2);

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader className="pb-2 flex items-center justify-between gap-4">
        <div>
          <CardTitle className="text-slate-100 text-base">
            Solar Electricity Generation
          </CardTitle>
          <CardDescription className="text-slate-400">
            {range === "day"
              ? "Daily total for the month (kWh/day)"
              : "Monthly total for the year (kWh/month)"}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-slate-500 hidden sm:block" />
          <Select value={range} onValueChange={(v) => setRange(v as Range)}>
            <SelectTrigger className="w-[180px] bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Range" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700 text-slate-100">
              <SelectItem value="day">Per Day (Daily)</SelectItem>
              <SelectItem value="month">Per Month (Monthly)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            generation: {
              label: "kWh",
              color: "hsl(var(--chart-2))",
            },
          }}
          className="h-[320px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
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
              <Legend />
              <Line
                type="monotone"
                dataKey="generation"
                stroke="var(--color-generation)"
                strokeWidth={2}
                dot={false}
                name="Generation"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
