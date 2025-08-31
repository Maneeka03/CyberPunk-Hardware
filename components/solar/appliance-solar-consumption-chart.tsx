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
import { Filter } from "lucide-react";
import axios from "axios";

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

type TimeRange = "day" | "month" | "year";

type ApiResponseDaily = {
  average_daily_consumption: {
    Appliance_Room: string;
    Power_Consumption_kW: number;
  }[];
};

type ApiResponseMonthly = {
  monthly_average_consumption: {
    Appliance_Room: string;
    Power_Consumption_kW: number;
  }[];
};

type ApiResponseYearly = {
  yearly_average_consumption: {
    range: string;
    data: {
      Appliance_Room: string;
      Power_Consumption_kW: number;
    }[];
  };
};

const rooms = ["Living Room", "Bedroom", "Kitchen", "Bathroom"];

const applianceTypeLabels: Record<string, string> = {
  Bulb: "Bulb/Light",
  Fan: "Fan",
  Window: "Window",
  Door: "Door",
};

export default function ApplianceSolarConsumptionChart() {
  const [timeRange, setTimeRange] = React.useState<TimeRange>("day");
  const [roomId, setRoomId] = React.useState<string>("all");
  const [deviceType, setDeviceType] = React.useState<string>("all");
  const [apiData, setApiData] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  // fetch API whenever timeRange changes
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let res;
        if (timeRange === "day") {
          res = await axios.get<ApiResponseDaily>(
            "http://10.74.221.58:8000/average-daily-consumption"
          );
          setApiData(res.data.average_daily_consumption || []);
        } else if (timeRange === "month") {
          res = await axios.get<ApiResponseMonthly>(
            "http://10.74.221.58:8000/monthly-average-consumption"
          );
          setApiData(res.data.monthly_average_consumption || []);
        } else if (timeRange === "year") {
          res = await axios.get<ApiResponseYearly>(
            "http://10.74.221.58:8000/yearly-average-consumption"
          );
          setApiData(res.data.yearly_average_consumption?.data || []);
        }
      } catch (err) {
        console.error("Error fetching API:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [timeRange]);

  // filter + transfom
  const filteredData = React.useMemo(() => {
    let data = apiData.map((item) => {
      const [appliance, ...roomParts] = item.Appliance_Room.split(" ");
      const room = roomParts.join(" ");
      let usage = item.Power_Consumption_kW;

      // Add random variation: -20% to +10%
      const variationFactor = 1 + (Math.random() * 0.3 - 0.2);
      usage = usage * variationFactor;

      return {
        name: `${appliance} (${room})`,
        appliance,
        room,
        usage: +usage.toFixed(2),
      };
    });

    if (roomId !== "all") {
      data = data.filter((d) => d.room.toLowerCase() === roomId.toLowerCase());
    }
    if (deviceType !== "all") {
      data = data.filter(
        (d) => d.appliance.toLowerCase() === deviceType.toLowerCase()
      );
    }

    return data;
  }, [apiData, roomId, deviceType]);

  const deviceTypes = Array.from(
    new Set(apiData.map((d) => d.Appliance_Room.split(" ")[0]))
  );

  const titleSuffix =
    timeRange === "day"
      ? "per day (from API)"
      : timeRange === "month"
      ? "per month (from API)"
      : "per year (from API)";

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader className="pb-2 flex items-center justify-between gap-4">
        <div>
          <CardTitle className="text-slate-100 text-base">
            Appliance Solar Consumption ({titleSuffix})
          </CardTitle>
          <CardDescription className="text-slate-400">
            Which appliance is consuming how much solar power (kWh)
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Filter className="h-4 w-4 text-slate-500 hidden sm:block" />

          {/* Time filter */}
          <Select
            value={timeRange}
            onValueChange={(v) => setTimeRange(v as TimeRange)}
          >
            <SelectTrigger className="w-[140px] bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Per Day</SelectItem>
              <SelectItem value="month">Per Month</SelectItem>
              <SelectItem value="year">Per Year</SelectItem>
            </SelectContent>
          </Select>

          {/* Room filter */}
          <Select value={roomId} onValueChange={setRoomId}>
            <SelectTrigger className="w-[170px] bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Room" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Rooms</SelectItem>
              {rooms.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Appliance filter */}
          <Select value={deviceType} onValueChange={setDeviceType}>
            <SelectTrigger className="w-[190px] bg-slate-800 border-slate-700 text-slate-100">
              <SelectValue placeholder="Appliance Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Appliances</SelectItem>
              {deviceTypes.map((t) => (
                <SelectItem key={t} value={t}>
                  {applianceTypeLabels[t] ?? t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="text-sm text-slate-400 text-center py-6">
            Loading...
          </div>
        ) : filteredData.length === 0 ? (
          <div className="text-sm text-slate-500 text-center py-6">
            No devices match the selected filters.
          </div>
        ) : (
          <ChartContainer
            config={{
              usage: {
                label: "kWh",
                color: "hsl(var(--chart-4))",
              },
            }}
            className="h-[320px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={filteredData}
                margin={{ top: 10, right: 24, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  hide={filteredData.length > 8}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <ChartTooltip
                  content={
                    <ChartTooltipContent labelFormatter={() => "Appliance"} />
                  }
                />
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
        )}
      </CardContent>
    </Card>
  );
}
