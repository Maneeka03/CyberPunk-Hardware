"use client";

import {
  Zap,
  DollarSign,
  TrendingUp,
  Download,
  IndianRupee,
} from "lucide-react";
import { useState, useEffect } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import axios from "axios";

const monthNames = [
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

interface BillRecord {
  monthYear: string;
  usage: number;
  cost: number;
}

export default function ElectricityBillContent() {
  const [monthlyHistory, setMonthlyHistory] = useState<BillRecord[]>([]);
  const [currentMonth, setCurrentMonth] = useState("");

  const billData = {
    currentAmount: 156.78,
    totalUsage: 1247,
    averageDaily: 41.6,
    ratePerKwh: 0.1258,
  };

  const usageBreakdown = [
    { category: "Lighting", usage: 149, cost: 18.74, percentage: 12 },
    { category: "HVAC", usage: 473, cost: 59.51, percentage: 38 },
    { category: "Appliances", usage: 374, cost: 47.05, percentage: 30 },
    { category: "Electronics", usage: 187, cost: 23.53, percentage: 15 },
    { category: "Other", usage: 64, cost: 8.05, percentage: 5 },
  ];

  const getMonthYearString = (month: number, year: number) =>
    `${monthNames[month - 1]} ${year}`;
  const getRelativeTime = (index: number) =>
    index === 0 ? "Current" : `${index} month${index > 1 ? "s" : ""} ago`;

  useEffect(() => {
    const fetchMonthlyData = async () => {
      try {
        const response = await axios.get(
          "http://10.74.221.58:8000/previous-year-total-consumption-by-month"
        );

        const bills: BillRecord[] = response.data.monthly_totals.map(
          (record: any) => {
            const usage = record.House_Monthly_Total_kW;

            // Compute cost
            let energyCharge = 0;
            if (usage <= 50) energyCharge = usage * 3.05;
            else if (usage <= 100)
              energyCharge = 50 * 3.05 + (usage - 50) * 3.5;
            else if (usage <= 250)
              energyCharge = 50 * 3.05 + 50 * 3.5 + (usage - 100) * 4.15;
            else
              energyCharge =
                50 * 3.05 + 50 * 3.5 + 150 * 4.15 + (usage - 250) * 5.2;

            const fuelSurcharge = usage * 2.85;
            const electricityDuty = energyCharge * 0.15;
            const fixedCharge = 15;
            const totalCost =
              energyCharge + fuelSurcharge + electricityDuty + fixedCharge;

            // Parse month and year from API string "YYYY-MM"
            const [yearStr, monthStr] = record.Month.split("-");
            const year = parseInt(yearStr);
            const month = parseInt(monthStr);

            return {
              monthYear: getMonthYearString(month, year),
              usage: usage,
              cost: parseFloat(totalCost.toFixed(2)),
            };
          }
        );

        const sortedBills = bills.reverse();
        setMonthlyHistory(sortedBills);
        if (sortedBills.length > 0) setCurrentMonth(sortedBills[0].monthYear);
      } catch (err) {
        console.error("Error fetching monthly data:", err);
        setMonthlyHistory([]);
        setCurrentMonth("");
      }
    };

    fetchMonthlyData();
  }, []);

  return (
    <div className="grid gap-6">
      {/* Header */}
      <header className="flex items-center justify-between py-4 border-b border-slate-700/50 mb-4">
        <div className="flex items-center space-x-2">
          <Zap className="h-8 w-8 text-cyan-500" />
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            ELECTRICITY BILL
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="secondary"
            className="text-cyan-400 border-cyan-500/50"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </header>

      {/* Current Bill, Total Usage, Rate */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <IndianRupee className="mr-2 h-5 w-5 text-green-500" />
              Current Bill
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400 mb-2">
              ₹{billData.currentAmount}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <Zap className="mr-2 h-5 w-5 text-cyan-500" />
              Total Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-cyan-400 mb-2">
              {billData.totalUsage} kWh
            </div>
            <div className="text-sm text-slate-400">
              Avg: {billData.averageDaily} kWh/day
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <TrendingUp className="mr-2 h-5 w-5 text-purple-500" />
              Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-purple-400 mb-2">
              ₹ 5.20 /kWh
            </div>
            <div className="text-sm text-slate-400">Standard rate</div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly History */}
      <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-2 flex justify-between items-center">
          <CardTitle className="text-slate-100 text-base">
            Monthly History
          </CardTitle>
          <div className="text-sm text-slate-400">{currentMonth}</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {monthlyHistory.map((month, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg"
              >
                <div>
                  <div className="text-slate-200 font-medium">
                    {month.monthYear}
                  </div>
                  <div className="text-sm text-slate-400">
                    {month.usage.toFixed(2)} kWh
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-200 font-semibold">
                    ₹{month.cost.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {getRelativeTime(index)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
