// "use client";

// import { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Bar,
//   BarChart,
//   CartesianGrid,
//   XAxis,
//   YAxis,
//   ResponsiveContainer,
//   Tooltip,
//   BarProps,
// } from "recharts";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   ChartContainer,
//   ChartTooltip,
//   ChartTooltipContent,
// } from "@/components/ui/chart";
// import { fmtKwh } from "./utils";
// import { Fuel as Funnel } from "lucide-react";

// type TimeScale = "month" | "year";

// interface ChartData {
//   label: string;
//   kwh: number;
// }

// export default function WholeHouseConsumptionChart() {
//   const [scale, setScale] = useState<TimeScale>("month");
//   const [data, setData] = useState<ChartData[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       try {
//         if (scale === "month") {
//           const response = await axios.get(
//             "http://10.74.221.58:8000/last-month-total-consumption-by-day"
//           );
//           const formatted: ChartData[] = response.data.daily_totals.map(
//             (item: any) => ({
//               label: item.Date,
//               kwh: item.House_Daily_Total_kW,
//             })
//           );
//           setData(formatted);
//         } else {
//           const response = await axios.get(
//             "http://10.74.221.58:8000/previous-year-total-consumption-by-month"
//           );
//           const formatted: ChartData[] = response.data.monthly_totals.map(
//             (item: any) => ({
//               label: item.Month,
//               kwh: item.House_Monthly_Total_kW,
//             })
//           );
//           setData(formatted);
//         }
//       } catch (err) {
//         console.error("Error fetching chart data:", err);
//         setData([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [scale]);

//   return (
//     <div className="space-y-4">
//       <div className="flex items-center gap-3">
//         <Funnel className="h-4 w-4 text-slate-500" aria-hidden />
//         <Select value={scale} onValueChange={(v: TimeScale) => setScale(v)}>
//           <SelectTrigger className="w-44">
//             <SelectValue placeholder="Timeframe" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="month">Per Month (days)</SelectItem>
//             <SelectItem value="year">Per Year (months)</SelectItem>
//           </SelectContent>
//         </Select>
//       </div>

//       {loading ? (
//         <p className="text-slate-400">Loading data...</p>
//       ) : (
//         <ChartContainer
//           config={{
//             consumption: { label: "Consumption", color: "hsl(142 70% 45%)" },
//           }}
//           className="h-[320px] w-full"
//         >
//           <ResponsiveContainer width="100%" height="100%">
//             <BarChart
//               data={data}
//               margin={{ left: 8, right: 8, top: 8, bottom: 8 }}
//             >
//               <CartesianGrid
//                 strokeDasharray="3 3"
//                 className="stroke-slate-700/40"
//               />
//               <XAxis
//                 dataKey="label"
//                 tick={{ fill: "currentColor" }}
//                 tickLine={false}
//                 axisLine={false}
//               />
//               <YAxis
//                 tick={{ fill: "currentColor" }}
//                 tickLine={false}
//                 axisLine={false}
//                 tickFormatter={(v: number) => fmtKwh(v)}
//                 width={56}
//               />
//               <ChartTooltip
//                 cursor={{ fill: "hsla(215, 22%, 15%, 0.35)" }}
//                 content={
//                   <ChartTooltipContent
//                     indicator="dot"
//                     labelFormatter={(l) => `${l}`}
//                   />
//                 }
//               />
//               <Bar
//                 dataKey="kwh"
//                 name="Consumption"
//                 fill="var(--color-consumption)"
//                 radius={4}
//                 isAnimationActive={false}
//                 animationDuration={0}
//               />
//             </BarChart>
//           </ResponsiveContainer>
//         </ChartContainer>
//       )}
//     </div>
//   );
// }
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { fmtKwh } from "./utils";
import { Fuel as Funnel } from "lucide-react";

type TimeScale = "month" | "year";

interface ChartData {
  label: string;
  kwh: number;
}

export default function WholeHouseConsumptionChart() {
  const [scale, setScale] = useState<TimeScale>("month");
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (scale === "month") {
          const response = await axios.get(
            "http://10.74.221.58:8000/last-month-total-consumption-by-day"
          );
          const formatted: ChartData[] = response.data.daily_totals.map((item: any) => ({
            label: item.Date,
            kwh: item.House_Daily_Total_kW,
          }));
          setData(formatted);
        } else {
          const response = await axios.get(
            "http://10.74.221.58:8000/previous-year-total-consumption-by-month"
          );
          const formatted: ChartData[] = response.data.monthly_totals.map((item: any) => ({
            label: item.Month,
            kwh: item.House_Monthly_Total_kW,
          }));
          setData(formatted);
        }
      } catch (err) {
        console.error("Error fetching chart data:", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [scale]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Funnel className="h-4 w-4 text-slate-500" aria-hidden />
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
          config={{ consumption: { label: "Consumption", color: "hsl(142 70% 45%)" } }}
          className="h-[320px] w-full flex items-center justify-center"
        >
          <p className="text-slate-400">Loading data...</p>
        </ChartContainer>
      ) : (
        <ChartContainer
          config={{ consumption: { label: "Consumption", color: "hsl(142 70% 45%)" } }}
          className="h-[320px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-700/40" />
              <XAxis dataKey="label" tick={{ fill: "currentColor" }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fill: "currentColor" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => fmtKwh(v)}
                width={56}
              />
              <ChartTooltip
                cursor={{ fill: "hsla(215, 22%, 15%, 0.35)" }}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(l) => `${l}`}
                  />
                }
              />
              <Bar
                dataKey="kwh"
                name="Consumption"
                fill="var(--color-consumption)"
                radius={4}
                isAnimationActive={false}
                animationDuration={0}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </div>
  );
}
