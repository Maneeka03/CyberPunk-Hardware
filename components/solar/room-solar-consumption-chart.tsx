"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarDays } from "lucide-react";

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

type DeviceType =
  | "light"
  | "fan"
  | "window"
  | "door"
  | "thermostat"
  | "tv"
  | "coffeeMaker"
  | "speaker";

type Device = {
  id: string;
  name: string;
  type: DeviceType;
  location: string;
  roomId: string | null;
};

type Room = { id: string; name: string; type: string };

const months = [
  { value: "1", label: "Jan" },
  { value: "2", label: "Feb" },
  { value: "3", label: "Mar" },
  { value: "4", label: "Apr" },
  { value: "5", label: "May" },
  { value: "6", label: "Jun" },
  { value: "7", label: "Jul" },
  { value: "8", label: "Aug" },
  { value: "9", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
];

const years = ["2024", "2025", "2026"];

// Local demo data (no external context)
const rooms: Room[] = [
  { id: "r1", name: "Living Room", type: "living" },
  { id: "r2", name: "Bedroom", type: "bedroom" },
  { id: "r3", name: "Kitchen", type: "kitchen" },
  { id: "r4", name: "Bathroom", type: "bathroom" },
];

const devices: Device[] = [
  {
    id: "d1",
    name: "Main Light",
    type: "light",
    location: "Living Room",
    roomId: "r1",
  },
  {
    id: "d2",
    name: "Ceiling Fan",
    type: "fan",
    location: "Bedroom",
    roomId: "r2",
  },
  {
    id: "d3",
    name: "Smart TV",
    type: "tv",
    location: "Living Room",
    roomId: "r1",
  },
  {
    id: "d4",
    name: "Coffee Machine",
    type: "coffeeMaker",
    location: "Kitchen",
    roomId: "r3",
  },
  {
    id: "d6",
    name: "Kitchen Light",
    type: "light",
    location: "Kitchen",
    roomId: "r3",
  },
  {
    id: "d7",
    name: "Speaker",
    type: "speaker",
    location: "Bedroom",
    roomId: "r2",
  },
  {
    id: "d8",
    name: "Bathroom Light",
    type: "light",
    location: "Bathroom",
    roomId: "r4",
  },
];

function seedNumber(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++)
    hash = (hash << 5) - hash + str.charCodeAt(i);
  return Math.abs(hash);
}

export default function RoomSolarConsumptionChart() {
  const [month, setMonth] = React.useState<string>(
    `${new Date().getMonth() + 1}`
  );
  const [year, setYear] = React.useState<string>(`${new Date().getFullYear()}`);

  const data = rooms.map((room) => {
    const roomDevices = devices.filter((d) => d.roomId === room.id);
    const base = roomDevices.reduce(
      (sum, d) => sum + ((seedNumber(d.id) % 25) / 10 + 0.2),
      0
    ); // per-day base
    const seasonal = (Number.parseInt(month) / 12) * 0.2 + 0.9; // 0.9 - 1.1 factor
    const usage = +(base * seasonal).toFixed(2);
    return { name: room.name, usage };
  });

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader className="pb-2 flex items-center justify-between gap-4">
        <div>
          <CardTitle className="text-slate-100 text-base">
            Solar Consumption by Room (per day)
          </CardTitle>
          <CardDescription className="text-slate-400">
            Adjust readings by month and year to view seasonal patterns.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-slate-500 hidden sm:block" />
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-[110px] bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700 text-slate-100">
              {months.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-[110px] bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700 text-slate-100">
              {years.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            usage: {
              label: "kWh",
              color: "hsl(var(--chart-5))",
            },
          }}
          className="h-[320px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 24, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                vertical={false}
              />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar
                dataKey="usage"
                fill="var(--color-usage)"
                name="Usage (kWh)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
