"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Lightbulb,
  Lock,
  Power,
  CheckCircle,
  AlertCircle,
  Loader2,
  LucideIcon,
} from "lucide-react";

// Types for better type safety
interface ApplianceData {
  Condition?: number;
  condition?: number;
}

interface RoomData {
  [key: string]: ApplianceData;
}

interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "default" | "destructive";
  className?: string;
}

// ActionButton Component
function ActionButton({
  icon: Icon,
  label,
  onClick,
  loading = false,
  disabled = false,
  variant = "default",
  className = "",
}: ActionButtonProps) {
  const baseClasses =
    "flex flex-col items-center gap-2 p-4 rounded-lg transition-all duration-200 relative overflow-hidden group";

  const variantClasses = {
    default:
      "bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600/40 hover:border-slate-500/60",
    destructive:
      "bg-red-900/30 hover:bg-red-800/40 border border-red-600/40 hover:border-red-500/60",
  };

  const textColorClasses = {
    default: "text-slate-300 group-hover:text-slate-100",
    destructive: "text-red-300 group-hover:text-red-100",
  };

  const iconColorClasses = {
    default: "text-slate-400 group-hover:text-slate-200",
    destructive: "text-red-400 group-hover:text-red-200",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${variantClasses[variant]} ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${loading ? "cursor-wait" : ""} ${
        !disabled && !loading ? "hover:scale-[1.02] active:scale-[0.98]" : ""
      } ${className}`}
    >
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
        </div>
      )}

      {/* Pulse effect when loading */}
      {loading && (
        <div className="absolute inset-0 bg-blue-500/10 animate-pulse rounded-lg" />
      )}

      <Icon
        className={`w-6 h-6 transition-colors duration-200 ${
          iconColorClasses[variant]
        } ${loading ? "opacity-30" : ""}`}
      />
      <span
        className={`text-sm font-medium transition-colors duration-200 ${
          textColorClasses[variant]
        } ${loading ? "opacity-30" : ""}`}
      >
        {label}
      </span>
    </button>
  );
}

// API endpoints and tokens configuration
const API_CONFIG = {
  baseUrl: "http://localhost:8888",
  livingRoom: {
    dataEndpoint: "/Applicances_data",
    toggleEndpoint: "/apptoogle",
    authToken: "A*MlaUWI0x2rYph6vng$OPeGFsVSifL8",
    toggleToken: "5G%6wtJuohaDKnOHbQzVTl*IA3ixgN8@",
  },
  bedroom: {
    dataEndpoint: "/Room1_Applicances_data",
    toggleEndpoint: "/Room1_apptoogle",
    authToken: "ApMaXzcFoSvjB*&KlGP0CTtsR#H4N8m7",
    toggleToken: "W67hxfsn8BPTGbO5yzA9VgNFXmk1it*v",
  },
};

interface QuickActionsProps {
  onAfterAction?: () => void; // parent can pass a function to refresh HomeOverview
}
export function QuickActions({ onAfterAction }: QuickActionsProps) {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>(
    {}
  );
  const [lastAction, setLastAction] = useState<{
    type: "success" | "error";
    message: string;
    timestamp: number;
  } | null>(null);

  // Helper function to show feedback messages
  const showFeedback = (type: "success" | "error", message: string) => {
    setLastAction({ type, message, timestamp: Date.now() });
    setTimeout(() => setLastAction(null), 5000); // Clear after 5 seconds
  };

  // Helper function to set loading state
  const setLoading = (action: string, loading: boolean) => {
    setLoadingStates((prev) => ({ ...prev, [action]: loading }));
  };

  // Generic function to fetch room data
  const fetchRoomData = async (
    roomConfig: typeof API_CONFIG.livingRoom
  ): Promise<RoomData> => {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${roomConfig.dataEndpoint}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${roomConfig.authToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch data: ${response.status} ${response.statusText}`
      );
    }

    return response.json();
  };

  // Generic function to toggle appliance
  const toggleAppliance = async (
    applianceName: string,
    state: number,
    roomConfig: typeof API_CONFIG.livingRoom
  ): Promise<Response> => {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${roomConfig.toggleEndpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${roomConfig.toggleToken}`,
        },
        body: JSON.stringify({ Appliance_name: applianceName, state }),
      }
    );

    if (!response.ok) {
      throw new Error(
        `Failed to toggle ${applianceName}: ${response.status} ${response.statusText}`
      );
    }

    return response;
  };

  // Helper to get appliance condition (handles both Condition and condition)
  const getApplianceCondition = (appliance: ApplianceData): number => {
    return appliance.Condition ?? appliance.condition ?? 0;
  };

  const lockAllDoors = async () => {
    setLoading("lockDoors", true);
    try {
      const [livingData, bedroomData] = await Promise.all([
        fetchRoomData(API_CONFIG.livingRoom),
        fetchRoomData(API_CONFIG.bedroom),
      ]);

      const doorTasks: Promise<Response>[] = [];
      let doorsToLock = 0;

      // Check living room door
      if (livingData.Door && getApplianceCondition(livingData.Door) !== 0) {
        doorTasks.push(toggleAppliance("Door", 0, API_CONFIG.livingRoom));
        doorsToLock++;
      }

      // Check bedroom door
      if (bedroomData.Door && getApplianceCondition(bedroomData.Door) !== 0) {
        doorTasks.push(toggleAppliance("Door", 0, API_CONFIG.bedroom));
        doorsToLock++;
      }

      if (doorsToLock === 0) {
        showFeedback("success", "All doors are already locked");
        return;
      }

      await Promise.all(doorTasks);
      showFeedback(
        "success",
        `Successfully locked ${doorsToLock} door${doorsToLock > 1 ? "s" : ""}`
      );
      onAfterAction?.();
    } catch (error) {
      console.error("Error locking doors:", error);
      showFeedback("error", "Failed to lock doors. Please try again.");
    } finally {
      setLoading("lockDoors", false);
    }
  };

  const turnOffAllLights = async () => {
    setLoading("lightsOff", true);
    try {
      const [livingData, bedroomData] = await Promise.all([
        fetchRoomData(API_CONFIG.livingRoom),
        fetchRoomData(API_CONFIG.bedroom),
      ]);

      const lightTasks: Promise<Response>[] = [];
      let lightsToTurnOff = 0;

      // Check living room lights (both Light and Bulb)
      const livingLightOn =
        (livingData.Light && getApplianceCondition(livingData.Light) !== 0) ||
        (livingData.Bulb && getApplianceCondition(livingData.Bulb) !== 0);

      if (livingLightOn) {
        lightTasks.push(toggleAppliance("Light", 0, API_CONFIG.livingRoom));
        lightsToTurnOff++;
      }

      // Check bedroom lights (both Light and Bulb)
      const bedroomLightOn =
        (bedroomData.Light && getApplianceCondition(bedroomData.Light) !== 0) ||
        (bedroomData.Bulb && getApplianceCondition(bedroomData.Bulb) !== 0);

      if (bedroomLightOn) {
        lightTasks.push(toggleAppliance("Light", 0, API_CONFIG.bedroom));
        lightsToTurnOff++;
      }

      if (lightsToTurnOff === 0) {
        showFeedback("success", "All lights are already off");
        return;
      }

      await Promise.all(lightTasks);
      showFeedback(
        "success",
        `Successfully turned off ${lightsToTurnOff} light${
          lightsToTurnOff > 1 ? "s" : ""
        }`
      );
      onAfterAction?.();
    } catch (error) {
      console.error("Error turning off lights:", error);
      showFeedback("error", "Failed to turn off lights. Please try again.");
    } finally {
      setLoading("lightsOff", false);
    }
  };

  const turnOnAllLights = async () => {
    setLoading("lightsOn", true);
    try {
      const [livingData, bedroomData] = await Promise.all([
        fetchRoomData(API_CONFIG.livingRoom),
        fetchRoomData(API_CONFIG.bedroom),
      ]);

      const lightTasks: Promise<Response>[] = [];
      let lightsToTurnOn = 0;

      // Check living room lights (both Light and Bulb)
      const livingLightOff =
        (livingData.Light && getApplianceCondition(livingData.Light) === 0) ||
        (livingData.Bulb && getApplianceCondition(livingData.Bulb) === 0);

      if (livingLightOff) {
        lightTasks.push(toggleAppliance("Light", 1, API_CONFIG.livingRoom));
        lightsToTurnOn++;
      }

      // Check bedroom lights (both Light and Bulb)
      const bedroomLightOff =
        (bedroomData.Light && getApplianceCondition(bedroomData.Light) === 0) ||
        (bedroomData.Bulb && getApplianceCondition(bedroomData.Bulb) === 0);

      if (bedroomLightOff) {
        lightTasks.push(toggleAppliance("Light", 1, API_CONFIG.bedroom));
        lightsToTurnOn++;
      }

      if (lightsToTurnOn === 0) {
        showFeedback("success", "All lights are already on");
        return;
      }

      await Promise.all(lightTasks);
      showFeedback(
        "success",
        `Successfully turned on ${lightsToTurnOn} light${
          lightsToTurnOn > 1 ? "s" : ""
        }`
      );
      onAfterAction?.();
    } catch (error) {
      console.error("Error turning on lights:", error);
      showFeedback("error", "Failed to turn on lights. Please try again.");
    } finally {
      setLoading("lightsOn", false);
    }
  };

  const powerOffAll = async () => {
    setLoading("powerOff", true);
    try {
      const [livingData, bedroomData] = await Promise.all([
        fetchRoomData(API_CONFIG.livingRoom),
        fetchRoomData(API_CONFIG.bedroom),
      ]);

      const tasks: Promise<Response>[] = [];
      let appliancesCount = 0;

      // Living room appliances
      for (const [applianceName, data] of Object.entries(livingData)) {
        if (data && getApplianceCondition(data) !== 0) {
          tasks.push(toggleAppliance(applianceName, 0, API_CONFIG.livingRoom));
          appliancesCount++;
        }
      }

      // Bedroom appliances
      for (const [applianceName, data] of Object.entries(bedroomData)) {
        if (data && getApplianceCondition(data) !== 0) {
          tasks.push(toggleAppliance(applianceName, 0, API_CONFIG.bedroom));
          appliancesCount++;
        }
      }

      if (appliancesCount === 0) {
        showFeedback("success", "All appliances are already off");
        return;
      }

      await Promise.all(tasks);
      showFeedback(
        "success",
        `Successfully turned off ${appliancesCount} appliance${
          appliancesCount > 1 ? "s" : ""
        }`
      );
      onAfterAction?.();
    } catch (error) {
      console.error("Error turning off all appliances:", error);
      showFeedback("error", "Failed to turn off appliances. Please try again.");
    } finally {
      setLoading("powerOff", false);
    }
  };

  // ActionButton Component (inline)
  const ActionButton = ({
    icon: Icon,
    label,
    onClick,
    loading = false,
    disabled = false,
    variant = "default",
    className = "",
  }: ActionButtonProps) => {
    const baseClasses =
      "flex flex-col items-center gap-2 p-4 rounded-lg transition-all duration-200 relative overflow-hidden group";

    const variantClasses = {
      default:
        "bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600/40 hover:border-slate-500/60",
      destructive:
        "bg-red-900/30 hover:bg-red-800/40 border border-red-600/40 hover:border-red-500/60",
    };

    const textColorClasses = {
      default: "text-slate-300 group-hover:text-slate-100",
      destructive: "text-red-300 group-hover:text-red-100",
    };

    const iconColorClasses = {
      default: "text-slate-400 group-hover:text-slate-200",
      destructive: "text-red-400 group-hover:text-red-200",
    };

    return (
      <button
        onClick={onClick}
        disabled={disabled || loading}
        className={`${baseClasses} ${variantClasses[variant]} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${loading ? "cursor-wait" : ""} ${
          !disabled && !loading ? "hover:scale-[1.02] active:scale-[0.98]" : ""
        } ${className}`}
      >
        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
          </div>
        )}

        {/* Pulse effect when loading */}
        {loading && (
          <div className="absolute inset-0 bg-blue-500/10 animate-pulse rounded-lg" />
        )}

        <Icon
          className={`w-6 h-6 transition-colors duration-200 ${
            iconColorClasses[variant]
          } ${loading ? "opacity-30" : ""}`}
        />
        <span
          className={`text-sm font-medium transition-colors duration-200 ${
            textColorClasses[variant]
          } ${loading ? "opacity-30" : ""}`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-slate-100 text-base flex items-center justify-between">
          Quick Actions
          {lastAction && (
            <div
              className={`flex items-center gap-1 text-xs px-3 py-1 rounded-full transition-all duration-300 animate-fade-in ${
                lastAction.type === "success"
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "bg-red-500/20 text-red-400 border border-red-500/30"
              }`}
            >
              {lastAction.type === "success" ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              <span className="max-w-32 truncate">{lastAction.message}</span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            icon={Lock}
            label="Lock All Doors"
            onClick={lockAllDoors}
            loading={loadingStates.lockDoors}
            disabled={Object.values(loadingStates).some(Boolean)}
          />
          <ActionButton
            icon={Lightbulb}
            label="All Lights OFF"
            onClick={turnOffAllLights}
            loading={loadingStates.lightsOff}
            disabled={Object.values(loadingStates).some(Boolean)}
          />
          <ActionButton
            icon={Lightbulb}
            label="All Lights ON"
            onClick={turnOnAllLights}
            loading={loadingStates.lightsOn}
            disabled={Object.values(loadingStates).some(Boolean)}
          />
          <ActionButton
            icon={Power}
            label="Power Off All"
            onClick={powerOffAll}
            loading={loadingStates.powerOff}
            disabled={Object.values(loadingStates).some(Boolean)}
            variant="destructive"
          />
        </div>

        {/* Global loading indicator */}
        {Object.values(loadingStates).some(Boolean) && (
          <div className="mt-4 flex items-center justify-center gap-2 text-blue-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processing smart home commands...</span>
          </div>
        )}
      </CardContent>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </Card>
  );
}
