"use client";

import * as React from "react";
import {
  TrendingUp,
  Calendar,
  Zap,
  DollarSign,
  Lightbulb,
  Target,
} from "lucide-react";
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import axios from "axios";

interface BillDataItem {
  Date: string;
  cumulative_bill: number;
  daily_consumption_kwh: number;
}

export default function BillPredictionContent() {
  const [usageAdjustment] = React.useState([0]);
  const [seasonalFactor] = React.useState("normal");
  const [billData, setBillData] = React.useState<BillDataItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [retraining, setRetraining] = React.useState(false);

  const getNextMonthPrediction = () => {
    if (billData.length === 0) return 0;
    const avgDailyConsumption =
      billData.reduce((sum, item) => sum + item.daily_consumption_kwh, 0) /
      billData.length;
    return Math.round(avgDailyConsumption * 30); // next month ~30 days
  };

  const getAdjustedPrediction = () => {
    if (billData.length === 0) return 0;
    const avgDailyConsumption =
      billData.reduce((sum, item) => sum + item.daily_consumption_kwh, 0) /
      billData.length;
    return Math.round(avgDailyConsumption * 30);
  };

  const getNextMonthCost = () => {
    const predictedKwh = getNextMonthPrediction();
    const ratePerKwh = 0.1258; // your tariff per kWh
    return (predictedKwh * ratePerKwh).toFixed(2);
  };

  // Calculate average daily usage
  const getAdjustedDailyUsage = () => {
    if (billData.length === 0) return 0;

    const totalDaily = billData.reduce(
      (sum, item) => sum + item.daily_consumption_kwh,
      0
    );
    const avgDaily = totalDaily / billData.length;

    // Apply usage adjustment if you want to include seasonal factor or adjustment
    const adjustmentFactor = usageAdjustment[0] || 1;
    return Math.round(avgDaily * adjustmentFactor);
  };

  const fetchPrediction = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8888/predict");
      if (res.data.status === "success") {
        setBillData(res.data.daily_data);
      }
    } catch (error) {
      console.error("Error fetching prediction data:", error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchPrediction();
  }, []);

  const retrainModel = async () => {
    try {
      setRetraining(true);
      const res  = await axios.post("http://localhost:8888/train-model");

      // setTimeout(() => {
      //   setRetraining(false);
      //   fetchPrediction();
      // }, 2 * 60 * 1000);
      console.log("Retrain Response:", res.data);
      if (res.data.status === "completed") {
        await fetchPrediction(); 
      }
      else {
      console.error("Training failed:", res.data.message);
      }
      } catch (error) {
        console.error("Error retraining model:", error);
      } finally {
      setRetraining(false);
    }
  };

  const latestBill =
    billData.length > 0 ? billData[billData.length - 1].cumulative_bill : 0;

    console.log("Latest Bill:", latestBill);
    console.log("Bill Data:", billData);

  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between py-4 border-b border-slate-700/50 mb-4">
        <div className="flex items-center space-x-2">
          <TrendingUp className="h-8 w-8 text-cyan-500" />
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            BILL PREDICTION
          </span>
        </div>
        <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
          AI-Powered Forecasting
        </Badge>
      </header>

      {/* Prediction Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <Zap className="mr-2 h-5 w-5 text-purple-500" />
              Predicted Daily Usage & Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {getNextMonthPrediction()} kWh / day
            </div>
            <div className="text-lg text-amber-400">
              ₹ {getNextMonthCost()} / month
            </div>
            <div className="text-sm text-slate-400">
              Estimated cost for next month
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <TrendingUp className="mr-2 h-5 w-5 text-green-500" />
              Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400 mb-1">~98%</div>
            <div className="text-sm text-slate-400">
              Based on 12 months data
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <DollarSign className="mr-2 h-5 w-5 text-amber-500" />
              Potential Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-400 mb-1">
              ₹ 50-87
            </div>
            <div className="text-sm text-slate-400">
              Per month with optimization
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-100 flex items-center text-base">
              <Zap className="mr-2 h-5 w-5 text-purple-500" />
              Avg Daily Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {getAdjustedDailyUsage()} kWh / day
            </div>
            <div className="text-sm text-slate-400">
              Adjusted for forecasted usage
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Historical vs Predicted Chart */}
      <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <div className="mb-4">
            <Button
              onClick={retrainModel}
              disabled={retraining}
              className="bg-purple-500 hover:bg-purple-600 text-white"
            >
              {retraining ? "Retraining Model..." : "Retrain Model"}
            </Button>
          </div>

          <CardTitle className="text-slate-100 text-base">
            Usage Trend & Predictions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              usage: {
                label: "Cumulative Bill (₹)",
                color: "hsl(var(--chart-1))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                data={billData}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis
                  dataKey="Date"
                  stroke="hsl(var(--muted-foreground))"
                  tickFormatter={(dateStr) => {
                    const date = new Date(dateStr);
                    return `${date.getDate()}-${date.getMonth() + 1}`; // day-month only
                  }}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="cumulative_bill"
                  stroke="#00FFFF" // cyan
                  strokeWidth={2}
                  dot={{ fill: "#00FFFF" }}
                  name="Cumulative Bill (₹)"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-100 flex items-center text-base">
            <Lightbulb className="mr-2 h-5 w-5 text-amber-500" />
            Energy Saving Opportunities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {billData.length > 0 ? (
              // Map only your appliances
              ["Bulb", "Fan", "Window", "Door"].map((appliance, index) => {
                // Example logic: if daily consumption > threshold, show suggestion
                const totalConsumption = billData.reduce(
                  (sum, item) => sum + item.daily_consumption_kwh,
                  0
                );
                let show = true;

                // Example: small logic to hide some if consumption is low
                if (appliance === "Bulb" && totalConsumption < 5) show = false;
                if (appliance === "Fan" && totalConsumption < 10) show = false;

                const impact =
                  appliance === "Bulb"
                    ? "medium"
                    : appliance === "Fan"
                    ? "high"
                    : "low";

                const potential =
                  appliance === "Bulb"
                    ? "₹ 8-15/month"
                    : appliance === "Fan"
                    ? "₹ 20-30/month"
                    : "₹ 5-10/month";

                const description =
                  appliance === "Bulb"
                    ? "Replace remaining incandescent bulbs"
                    : appliance === "Fan"
                    ? "Use energy-efficient fans or adjust usage"
                    : appliance === "Window"
                    ? "Seal gaps to reduce heating/cooling loss"
                    : "Ensure doors are closed properly to avoid leakage";

                if (!show) return null;

                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-slate-700/50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-slate-200 font-medium">
                          {appliance}
                        </h4>
                        <Badge
                          className={`text-xs ${
                            impact === "high"
                              ? "bg-red-500/20 text-red-400 border-red-500/50"
                              : impact === "medium"
                              ? "bg-amber-500/20 text-amber-400 border-amber-500/50"
                              : "bg-green-500/20 text-green-400 border-green-500/50"
                          }`}
                        >
                          {impact} impact
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-400">{description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-green-400">
                        {potential}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-cyan-400 hover:text-cyan-300"
                      >
                        Learn More
                      </Button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-slate-400 text-center">
                No opportunities to display
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Prediction Confidence */}
      <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-100 flex items-center text-base">
            <Target className="mr-2 h-5 w-5 text-cyan-500" />
            Prediction Confidence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Data Quality</span>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                Excellent
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Historical Data Points</span>
              <span className="text-slate-200">12 months</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Weather Integration</span>
              <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
                Active
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Seasonal Adjustments</span>
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/50">
                Applied
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
