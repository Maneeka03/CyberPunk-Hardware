"use client";

import { useMemo, useState } from "react";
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
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

type Timeframe = "today" | "month" | "year";

const COLORS = ["#22d3ee", "#64748b"]; // cyan for solar, slate for grid

export default function SolarGridSplitCard() {
  const [timeframe, setTimeframe] = useState<Timeframe>("today");

  const data = useMemo(() => {
    // Demo data; replace with real values later
    if (timeframe === "today")
      return [
        { name: "Solar", value: 12 },
        { name: "Grid", value: 8 },
      ];
    if (timeframe === "month")
      return [
        { name: "Solar", value: 260 },
        { name: "Grid", value: 340 },
      ];
    return [
      { name: "Solar", value: 3100 },
      { name: "Grid", value: 2900 },
    ];
  }, [timeframe]);

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-slate-100">
            Solar Energy Integration
          </CardTitle>
          <CardDescription className="text-slate-400">
            Track solar contribution vs grid usage
          </CardDescription>
        </div>
        <Select
          value={timeframe}
          onValueChange={(v: Timeframe) => setTimeframe(v)}
        >
          <SelectTrigger className="w-40 bg-slate-900 border-slate-700 text-slate-200">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid #334155",
                color: "#e2e8f0",
              }}
              formatter={(value: any, name: any) => [`${value} kWh`, name]}
            />
            <Legend />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              isAnimationActive={false}
              label={(d: any) => `${d.name} ${(d.percent * 100).toFixed(0)}%`}
              //   labelStyle={{ fill: "#cbd5e1", fontSize: 12 }}
            >
              {data.map((entry, idx) => (
                <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
