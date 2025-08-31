"use client";

import { Sun } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ApplianceSolarConsumptionChart from "./appliance-solar-consumption-chart";
import SolarGenerationChart from "./solar-generation-chart";
import RoomSolarConsumptionChart from "./room-solar-consumption-chart";
import SolarBalanceChart from "./solar-balance-chart";

export default function SolarContent() {
  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between py-4 border-b border-slate-700/50 mb-4">
        <div className="flex items-center space-x-2">
          <Sun className="h-8 w-8 text-cyan-500" />
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            SOLAR
          </span>
        </div>
      </header>

      <div className="grid gap-6">
        <ApplianceSolarConsumptionChart />
        <SolarGenerationChart />
        <RoomSolarConsumptionChart />
        <SolarBalanceChart />
      </div>

      {/* Helpful info */}
      <Card className="bg-slate-900/30 border-slate-700/40">
        <CardContent className="text-xs text-slate-400 p-4">
          Tip: Use the dropdowns on each chart to explore different timeframes,
          rooms, and appliance types.
        </CardContent>
      </Card>
    </div>
  );
}
