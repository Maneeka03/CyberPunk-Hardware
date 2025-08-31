"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Leaf, Factory, PiggyBank } from "lucide-react";
import EmissionsTrendChart from "./emissions-trend-chart";
import SavingsBreakdownChart from "./savings-breakdown-chart";

type Timeframe = "day" | "month";

type DataPoint = {
  label: string; // Day 1, Jan, etc.
  consumptionKWh: number;
  solarKWh: number;
  gridKWh: number;
  emittedKg: number;
  savedKg: number;
};

const GRID_EMISSION_FACTOR_KG_PER_KWH = 0.5; // default avg factor; adjust per region

function generateDailyData(days = 30) {
  const arr: { label: string; consumptionKWh: number; solarKWh: number }[] = [];
  for (let i = 1; i <= days; i++) {
    const base = 18 + Math.sin(i / 4) * 3; // smooth daily variation
    const consumption = Math.max(12, base + (Math.random() - 0.5) * 4);
    const solar = Math.max(
      0,
      6 + Math.sin((i + 2) / 3) * 2 + (Math.random() - 0.5) * 1.5
    );
    arr.push({
      label: `Day ${i}`,
      consumptionKWh: Number(consumption.toFixed(1)),
      solarKWh: Number(solar.toFixed(1)),
    });
  }
  return arr;
}

function generateMonthlyData() {
  const months = [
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
  return months.map((m, i) => {
    const base = 500 + Math.sin(i / 1.8) * 60;
    const consumption = Math.max(380, base + (Math.random() - 0.5) * 70);
    const solar = Math.max(
      0,
      180 + Math.sin((i + 1) / 2) * 40 + (Math.random() - 0.5) * 30
    );
    return {
      label: m,
      consumptionKWh: Number(consumption.toFixed(0)),
      solarKWh: Number(solar.toFixed(0)),
    };
  });
}

export default function CarbonFootprintContent() {
  const [timeframe, setTimeframe] = useState<Timeframe>("day");
  const [factor, setFactor] = useState<number>(GRID_EMISSION_FACTOR_KG_PER_KWH);

  const raw = useMemo(() => {
    return timeframe === "day" ? generateDailyData(30) : generateMonthlyData();
  }, [timeframe]);

  const data: DataPoint[] = useMemo(() => {
    return raw.map((r) => {
      const solarUsed = Math.min(r.solarKWh, r.consumptionKWh);
      const gridKWh = Math.max(0, r.consumptionKWh - solarUsed);
      const emittedKg = gridKWh * factor;
      const savedKg = solarUsed * factor;
      return {
        label: r.label,
        consumptionKWh: r.consumptionKWh,
        solarKWh: r.solarKWh,
        gridKWh,
        emittedKg: Number(emittedKg.toFixed(2)),
        savedKg: Number(savedKg.toFixed(2)),
      };
    });
  }, [raw, factor]);

  const totals = useMemo(() => {
    const emitted = data.reduce((acc, d) => acc + d.emittedKg, 0);
    const saved = data.reduce((acc, d) => acc + d.savedKg, 0);
    const totalGridKWh = data.reduce((acc, d) => acc + d.gridKWh, 0);
    return {
      emittedKg: Number(emitted.toFixed(1)),
      savedKg: Number(saved.toFixed(1)),
      totalGridKWh: Number(totalGridKWh.toFixed(0)),
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Carbon Footprint Tracker
          </h1>
          <p className="text-sm text-muted-foreground">
            Estimate CO₂e emitted from grid electricity and how much your solar
            offset saved.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={timeframe}
            onValueChange={(v: Timeframe) => setTimeframe(v)}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Per Day</SelectItem>
              <SelectItem value="month">Per Month</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={String(factor)}
            onValueChange={(v) => setFactor(Number(v))}
          >
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Emission factor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.7">
                0.70 kg CO₂e / kWh (carbon-heavy grid)
              </SelectItem>
              <SelectItem value="0.5">0.50 kg CO₂e / kWh (average)</SelectItem>
              <SelectItem value="0.35">
                0.35 kg CO₂e / kWh (cleaner grid)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Factory className="h-4 w-4 text-red-400" />
              Emitted
            </CardTitle>
            <CardDescription className="text-xs">
              Estimated CO₂e from grid electricity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tabular-nums">
              {totals.emittedKg} kg
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Grid kWh: {totals.totalGridKWh}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Leaf className="h-4 w-4 text-emerald-400" />
              Saved
            </CardTitle>
            <CardDescription className="text-xs">
              CO₂e avoided due to solar usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tabular-nums">
              {totals.savedKg} kg
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Factor: {factor} kg/kWh
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-cyan-400" />
              Net Impact
            </CardTitle>
            <CardDescription className="text-xs">
              Emitted minus Saved (lower is better)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tabular-nums">
              {(totals.emittedKg - totals.savedKg).toFixed(1)} kg
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {totals.savedKg >= totals.emittedKg
                ? "Net-zero or better"
                : "Reduce more with efficiency or solar"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Emissions vs Savings</CardTitle>
          <CardDescription>
            CO₂e per {timeframe === "day" ? "day" : "month"} (kg)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmissionsTrendChart data={data} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Savings Breakdown</CardTitle>
          <CardDescription>How solar offsets grid emissions</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <SavingsBreakdownChart
            emittedKgTotal={data.reduce((a, d) => a + d.emittedKg, 0)}
            savedKgTotal={data.reduce((a, d) => a + d.savedKg, 0)}
          />
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              This estimate uses your selected emission factor and simulated
              energy data. Plug in your real kWh readings and a region-specific
              factor for accurate results.
            </p>
            <Separator />
            <ul className="list-disc pl-5 space-y-1">
              <li>Shift heavy loads to daytime to increase solar usage.</li>
              <li>Replace old bulbs with LEDs; reduce standby loads.</li>
              <li>Automate temperature set points when away.</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
