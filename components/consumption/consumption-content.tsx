"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import RoomConsumptionChart from "./room-consumption-chart";
import WholeHouseConsumptionChart from "./whole-house-consumption-chart";
import ApplianceConsumptionChart from "./appliance-consumption-chart";
import LiveRoomChart from "./room-consumption-chart2";

export default function ConsumptionContent() {
  return (
    <main className="p-4 md:p-6 lg:p-8 space-y-6">
      <header>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-100">
          Electricity Consumption
        </h1>
        <p className="text-sm text-slate-400">
          Analyze whole-home, per-room, and per-appliance electricity usage.
        </p>
      </header>

      <section className="grid gap-6">
        {/* Whole House Consumption (you can later fetch API data similarly) */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle>Whole House Consumption</CardTitle>
            <CardDescription>
              Total electricity consumption over time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WholeHouseConsumptionChart />
          </CardContent>
        </Card>

        {/* Room Consumption */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle>Live Room Consumption </CardTitle>
            <CardDescription>
              Electricity consumption per room over time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LiveRoomChart/>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle>Room Consumption</CardTitle>
            <CardDescription>
              Electricity consumption per room over time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RoomConsumptionChart />
          </CardContent>
        </Card>

        {/* Appliance Consumption */}
        <Card className="bg-slate-900/50 border-slate-700/50">
          <CardHeader className="pb-2">
            <CardTitle>Appliance Consumption</CardTitle>
            <CardDescription>
              Electricity consumption per appliance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ApplianceConsumptionChart />
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
