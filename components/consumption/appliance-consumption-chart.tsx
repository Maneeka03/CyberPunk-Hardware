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
// type Room = "Living Room" | "Bedroom";

// interface ChartData {
//   appliance: string;
//   kwh: number;
// }

// export default function ApplianceConsumptionChart() {
//   const [room, setRoom] = useState<Room>("Living Room");
//   const [scale, setScale] = useState<TimeScale>("month");
//   const [data, setData] = useState<ChartData[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       try {
//         if (scale === "month") {
//           const response = await axios.get(
//             "http://10.74.221.58:8000/consumption-by-room-monthly"
//           );
//           const filtered = response.data.room_appliance_totals
//             .filter((item: any) => item.Room === room)
//             .map((item: any) => ({
//               appliance: item.Appliance,
//               kwh: item.Monthly_Consumption_kW,
//             }));
//           setData(filtered);
//         } else {
//           const response = await axios.get(
//             "http://10.74.221.58:8000/consumption-by-room-yearly"
//           );
//           const filtered = response.data.room_appliance_totals
//             .filter((item: any) => item.Room === room)
//             .map((item: any) => ({
//               appliance: item.Appliance,
//               kwh: item.Yearly_Consumption_kW,
//             }));
//           setData(filtered);
//         }
//       } catch (err) {
//         console.error("Error fetching appliance consumption:", err);
//         setData([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [room, scale]);

//   return (
//     <div className="space-y-4">
//       <div className="flex flex-wrap items-center gap-3">
//         <Funnel className="h-4 w-4 text-slate-500" aria-hidden />
//         <Select value={room} onValueChange={(v) => setRoom(v as Room)}>
//           <SelectTrigger className="w-48">
//             <SelectValue placeholder="Select room" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="Living Room">Living Room</SelectItem>
//             <SelectItem value="Bedroom">Bedroom</SelectItem>
//           </SelectContent>
//         </Select>

//         <Select value={scale} onValueChange={(v: TimeScale) => setScale(v)}>
//           <SelectTrigger className="w-44">
//             <SelectValue placeholder="Timeframe" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="month">Per Month</SelectItem>
//             <SelectItem value="year">Per Year</SelectItem>
//           </SelectContent>
//         </Select>
//       </div>

//       {loading ? (
//         <p className="text-slate-400">Loading data...</p>
//       ) : (
//         <ChartContainer
//           config={{
//             appliance: {
//               label: "Appliance",
//               color: "hsla(195, 89%, 48%, 1.00)",
//             },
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
//                 dataKey="appliance"
//                 tick={{ fill: "currentColor" }}
//                 tickLine={false}
//                 axisLine={false}
//               />
//               <YAxis
//                 tick={{ fill: "currentColor" }}
//                 tickLine={false}
//                 axisLine={false}
//                 width={56}
//                 tickFormatter={(v: number) => fmtKwh(v)}
//               />
//               <ChartTooltip content={<ChartTooltipContent />} />
//               <Bar
//                 dataKey="kwh"
//                 name="Consumption"
//                 fill="var(--color-appliance)"
//                 radius={4}
//                 isAnimationActive={true}
//                 animationDuration={800}
//                 animationEasing="ease-in-out"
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
import {
  Bar,
  BarChart,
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

type TimeScale = "month" | "year";
type Room = "Living Room" | "Bedroom";

interface ChartData {
  appliance: string;
  kwh: number;
}

export default function ApplianceConsumptionChart() {
  const [room, setRoom] = useState<Room>("Living Room");
  const [scale, setScale] = useState<TimeScale>("month");
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (scale === "month") {
          const response = await axios.get(
            "http://10.74.221.58:8000/consumption-by-room-monthly"
          );
          const filtered = response.data.room_appliance_totals
            .filter((item: any) => item.Room === room)
            .map((item: any) => ({
              appliance: item.Appliance,
              kwh: item.Monthly_Consumption_kW,
            }));
          setData(filtered);
        } else {
          const response = await axios.get(
            "http://10.74.221.58:8000/consumption-by-room-yearly"
          );
          const filtered = response.data.room_appliance_totals
            .filter((item: any) => item.Room === room)
            .map((item: any) => ({
              appliance: item.Appliance,
              kwh: item.Yearly_Consumption_kW,
            }));
          setData(filtered);
        }
      } catch (err) {
        console.error("Error fetching appliance consumption:", err);
        setData([]);
      } finally {
        setLoading(false);
      }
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
            <SelectItem value="Living Room">Living Room</SelectItem>
            <SelectItem value="Bedroom">Bedroom</SelectItem>
          </SelectContent>
        </Select>

        <Select value={scale} onValueChange={(v: TimeScale) => setScale(v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Per Month</SelectItem>
            <SelectItem value="year">Per Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <ChartContainer
          config={{
            appliance: {
              label: "Appliance",
              color: "hsla(195, 89%, 48%, 1.00)",
            },
          }}
          className="h-[320px] w-full flex items-center justify-center"
        >
          <p className="text-slate-400">Loading data...</p>
        </ChartContainer>
      ) : (
        <ChartContainer
          config={{
            appliance: {
              label: "Appliance",
              color: "hsla(195, 89%, 48%, 1.00)",
            },
          }}
          className="h-[320px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ left: 8, right: 8, top: 8, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-slate-700/40"
              />
              <XAxis
                dataKey="appliance"
                tick={{ fill: "currentColor" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: "currentColor" }}
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={(v: number) => fmtKwh(v)}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="kwh"
                name="Consumption"
                fill="var(--color-appliance)"
                radius={4}
                isAnimationActive={true}
                animationDuration={800}
                animationEasing="ease-in-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </div>
  );
}
