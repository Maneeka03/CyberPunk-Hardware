"use client";

import { useEffect, useState } from "react";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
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
import { fmtKwh, rooms, type Room } from "./utils";
import { Fuel as Funnel } from "lucide-react";

type TimeScale = "month" | "year";

interface DailyData {
  date: string | number | Date;
  day: number;
  total_consumption_kW: number;
}

export default function RoomConsumptionChart() {
  const [room, setRoom] = useState<Room>("Living Room");
  const [scale, setScale] = useState<TimeScale>("month");
  const [data, setData] = useState<{ label: string; kwh: number }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const roomQuery = encodeURIComponent(room);
        const res = await fetch(
          `http://10.74.221.58:8000/daily-consumption?rooms=${roomQuery}`
        );
        const json = await res.json();

        const currentMonth = json[room]?.current_month || "";
        const currentData: DailyData[] =
          json[room]?.current_month_daily_consumption || [];
        const previousMonth = json[room]?.previous_month || "";
        const previousData: DailyData[] =
          json[room]?.previous_month_daily_consumption || [];

        let chartData: { label: string; kwh: number }[] = [];

        if (currentMonth === "August 2025") {
          chartData =
            scale === "month"
              ? previousData.map((d) => ({
                  label: d.day.toString(),
                  kwh: d.total_consumption_kW,
                }))
              : []; // yearly handling if needed
        } else {
          chartData =
            scale === "month"
              ? currentData.map((d) => ({
                  label: d.day.toString(),
                  kwh: d.total_consumption_kW,
                }))
              : [];
        }

        setData(chartData);
      } catch (err) {
        console.error("Error fetching room consumption:", err);
        setData([]);
      }
      setLoading(false);
    };

    fetchData();
  }, [room, scale]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Funnel className="h-4 w-4 text-slate-500" aria-hidden />
        <Select value={room} onValueChange={(v) => setRoom(v as Room)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select room" />
          </SelectTrigger>
          <SelectContent>
            {rooms.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={scale} onValueChange={(v: TimeScale) => setScale(v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Per Month (days)</SelectItem>
            <SelectItem value="year">Per Year (months)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <ChartContainer
          config={{
            room: { label: "Room", color: "hsl(199 89% 48%)" },
          }}
          className="h-[320px] w-full flex items-center justify-center"
        >
          <p className="text-slate-400">Loading data...</p>
        </ChartContainer>
      ) : (
        <ChartContainer
          config={{
            room: { label: "Room", color: "hsl(199 89% 48%)" },
          }}
          className="h-[320px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ left: 8, right: 8, top: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-slate-700/40"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "currentColor" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: "currentColor" }}
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={fmtKwh}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="kwh"
                name="Consumption"
                stroke="var(--color-room)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </div>
  );
}
