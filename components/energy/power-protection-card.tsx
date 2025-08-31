"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Activity, Power, Zap, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Device = {
  id: string;
  name: string;
  on: boolean;
  loadKw: number;
  maxKw: number;
};

type LogItem = {
  id: string;
  at: Date;
  type: "info" | "surge" | "overload" | "cutoff";
  message: string;
};

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function PowerProtectionCard() {
  const { toast } = useToast();
  const [autoCut, setAutoCut] = useState(true);
  const [voltage, setVoltage] = useState(230); // Volts
  const [devices, setDevices] = useState<Device[]>([
    {
      id: "lr-light",
      name: "Living Room Light",
      on: true,
      loadKw: 0.06,
      maxKw: 0.1,
    },
    { id: "ac", name: "AC Unit", on: true, loadKw: 0.9, maxKw: 1.5 },
    { id: "tv", name: "Smart TV", on: true, loadKw: 0.12, maxKw: 0.2 },
    { id: "fridge", name: "Fridge", on: true, loadKw: 0.18, maxKw: 0.3 },
  ]);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const timerRef = useRef<number | null>(null);

  const totalLoadKw = useMemo(
    () => devices.filter((d) => d.on).reduce((sum, d) => sum + d.loadKw, 0),
    [devices]
  );

  // Simulate live voltage/load drift
  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setVoltage((v) => {
        const next = Math.max(175, Math.min(260, v + rand(-1.5, 1.5)));
        return Math.round(next * 10) / 10;
      });
      setDevices((prev) =>
        prev.map((d) => {
          // Slight load drift when device is on
          const drift = d.on ? rand(-0.02, 0.02) : 0;
          const nextLoad = Math.max(0, d.loadKw + drift);
          return { ...d, loadKw: Math.round(nextLoad * 100) / 100 };
        })
      );
    }, 2000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  // Detect surge/overload and optionally cut power
  useEffect(() => {
    const surge = voltage > 250 || voltage < 180;
    const overloaded = devices.some((d) => d.on && d.loadKw > d.maxKw);

    if (surge) {
      addLog("surge", `Voltage ${voltage}V out of safe range (180-250V).`);
      if (autoCut) cutAll("Surge detected");
    }
    if (overloaded) {
      const offenders = devices
        .filter((d) => d.on && d.loadKw > d.maxKw)
        .map((d) => d.name)
        .join(", ");
      addLog("overload", `Overload: ${offenders}`);
      if (autoCut) cutOffenders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voltage, devices]);

  function addLog(type: LogItem["type"], message: string) {
    setLogs((l) =>
      [
        {
          id: Math.random().toString(36).slice(2),
          at: new Date(),
          type,
          message,
        },
        ...l,
      ].slice(0, 12)
    );
  }

  function cutAll(reason: string) {
    setDevices((prev) => prev.map((d) => ({ ...d, on: false })));
    addLog("cutoff", `Power cut to all devices. Reason: ${reason}`);
    toast({ title: "Power Cut", description: reason });
  }

  function cutOffenders() {
    setDevices((prev) =>
      prev.map((d) => (d.on && d.loadKw > d.maxKw ? { ...d, on: false } : d))
    );
    addLog("cutoff", "Power cut to overloaded devices only.");
    toast({
      title: "Selective Cut",
      description: "Overloaded devices turned off.",
    });
  }

  function restorePower() {
    setDevices((prev) => prev.map((d) => ({ ...d, on: true })));
    addLog("info", "Power restored to all devices.");
    toast({
      title: "Power Restored",
      description: "All devices turned back on.",
    });
  }

  function simulateSurge() {
    setVoltage(258);
  }

  const statusColor =
    voltage < 180 || voltage > 250
      ? "bg-red-500/20 text-red-300"
      : "bg-emerald-500/20 text-emerald-300";

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-400" />
              Power Surge & Overload Protection
            </CardTitle>
            <CardDescription className="text-slate-400">
              Detect high load or voltage spikes and automatically cut off power
              to protect devices.
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">Auto Cut-off</span>
            <Switch checked={autoCut} onCheckedChange={setAutoCut} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <div className="text-xs text-slate-400">Voltage</div>
            <div className="text-2xl font-semibold">{voltage} V</div>
            <Badge className={`mt-2 ${statusColor}`}>
              {voltage >= 180 && voltage <= 250 ? "Safe" : "Unsafe"}
            </Badge>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <div className="text-xs text-slate-400">Total Load</div>
            <div className="text-2xl font-semibold">
              {totalLoadKw.toFixed(2)} kW
            </div>
            <div className="mt-2">
              <Progress
                value={Math.min(100, (totalLoadKw / 2) * 100)}
                className="h-2 bg-slate-700"
              >
                {/* Using default appearance */}
              </Progress>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <div className="text-xs text-slate-400">Controls</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="default"
                className="bg-indigo-600 hover:bg-indigo-500"
                onClick={simulateSurge}
              >
                <Zap className="h-4 w-4 mr-2" /> Simulate Surge
              </Button>
              <Button size="sm" variant="secondary" onClick={cutOffenders}>
                <AlertTriangle className="h-4 w-4 mr-2" /> Cut Overloaded
              </Button>
              <Button size="sm" variant="outline" onClick={restorePower}>
                <Power className="h-4 w-4 mr-2" /> Restore
              </Button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
            <div className="text-sm font-medium text-slate-300 mb-3">
              Devices
            </div>
            <div className="space-y-3">
              {devices.map((d) => {
                const pct = Math.min(100, (d.loadKw / d.maxKw) * 100);
                const overloaded = d.on && d.loadKw > d.maxKw;
                return (
                  <div
                    key={d.id}
                    className="rounded-md p-3 bg-slate-900/60 border border-slate-700/50"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Activity
                          className={`h-4 w-4 ${
                            d.on ? "text-emerald-400" : "text-slate-500"
                          }`}
                        />
                        <div className="font-medium">{d.name}</div>
                      </div>
                      <div className="text-sm text-slate-400">
                        {d.on ? "On" : "Off"} • {d.loadKw.toFixed(2)} kW /{" "}
                        {d.maxKw.toFixed(2)} kW
                      </div>
                    </div>
                    <Progress
                      value={pct}
                      className={`mt-2 h-2 ${
                        overloaded ? "bg-red-900" : "bg-slate-700"
                      }`}
                    />
                    {overloaded && (
                      <div className="text-xs text-red-300 mt-1">
                        Overload detected — will cut if Auto Cut-off is on.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
            <div className="text-sm font-medium text-slate-300 mb-3">
              Event Log
            </div>
            <div className="space-y-2 max-h-64 overflow-auto pr-1">
              {logs.length === 0 && (
                <div className="text-slate-500 text-sm">No events yet.</div>
              )}
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="text-sm grid grid-cols-[auto,1fr,auto] items-center gap-2 rounded-md border border-slate-700/50 bg-slate-900/60 px-3 py-2"
                >
                  <span className="text-slate-500">
                    {log.at.toLocaleTimeString()}
                  </span>
                  <span className="text-slate-200">{log.message}</span>
                  <Badge
                    variant="outline"
                    className={
                      log.type === "surge"
                        ? "border-amber-400 text-amber-300"
                        : log.type === "overload"
                        ? "border-red-400 text-red-300"
                        : log.type === "cutoff"
                        ? "border-cyan-400 text-cyan-300"
                        : "border-slate-500 text-slate-300"
                    }
                  >
                    {log.type}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
