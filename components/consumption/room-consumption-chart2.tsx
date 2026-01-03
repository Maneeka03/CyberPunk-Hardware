"use client";

import { useEffect, useState, useRef } from "react";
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
import { fmtKwh } from "./utils";
import { Fuel as Funnel } from "lucide-react";

type RoomType = "Living Room" | "Bedroom";

interface WSData {
  power: number;
  timestamp: string;
}

export default function LiveRoomChart() {
  const [room, setRoom] = useState<RoomType>("Living Room");
  const [data, setData] = useState<{ label: string; kwh: number }[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Close previous WebSocket if switching room
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const wsUrl =
      room === "Living Room"
        ? "ws://localhost:8888/ws/Hall_light"
        : "ws://localhost:8888/ws/room_light";

    setData([]); // clear previous data
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onmessage = (event) => {
      try {
        const parsed: WSData = JSON.parse(event.data);
        const timeLabel = new Date(parsed.timestamp).toLocaleTimeString(
          "en-US",
          {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }
        );

        setData((prev) => {
          const newData = [...prev, { label: timeLabel, kwh: parsed.power }];
          if (newData.length > 50) newData.shift(); // keep last 50 points
          return newData;
        });
      } catch (err) {
        console.error("Error parsing WS data:", err);
      }
    };

    wsRef.current.onerror = (err) => console.error("WebSocket error:", err);

    return () => {
      wsRef.current?.close();
    };
  }, [room]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Funnel className="h-4 w-4 text-slate-500" aria-hidden />
        <Select value={room} onValueChange={(v) => setRoom(v as RoomType)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select room" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Living Room">Living Room</SelectItem>
            <SelectItem value="Bedroom">Bedroom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ChartContainer
        config={{ room: { label: "Power", color: "hsl(199 89% 48%)" } }}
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
              name="Power"
              stroke="var(--color-room)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
