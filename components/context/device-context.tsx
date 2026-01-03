"use client";

import * as React from "react";

interface Device {
  id: string;
  name: string;
  type: "light" | "fan" | "window" | "door" | "tv" | "roof";
  location: string;
  status: boolean;
}

interface Room {
  id: string;
  name: string;
  type: string;
  devices: Device[];
}

interface TempData {
  average: number;
  sunrise: string;
  sunset: string;
}

interface DeviceContextType {
  devices: Device[];
  rooms: Room[];
  temperature: TempData | null;
  addDevice: (device: Omit<Device, "id">) => void;
  toggleDevice: (deviceId: string) => void;
  addRoom: (name: string, type: string) => void;
  addDeviceToRoom: (
    roomId: string,
    deviceName: string,
    deviceType: Device["type"]
  ) => void;
  getDevicesByRoom: (roomName: string) => Device[];
  refreshDevices: () => Promise<void>;
}

const DeviceContext = React.createContext<DeviceContextType | undefined>(
  undefined
);

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = React.useState<Device[]>([]);
  const [rooms, setRooms] = React.useState<Room[]>([
    { id: "r1", name: "Living Room", type: "living", devices: [] },
    { id: "r2", name: "Bedroom", type: "bedroom", devices: [] },
    { id: "r3", name: "Kitchen", type: "kitchen", devices: [] },
    { id: "r4", name: "Bathroom", type: "bathroom", devices: [] },
    { id: "r6", name: "Entrance", type: "other", devices: [] },
  ]);

  const [temperature, setTemperature] = React.useState<TempData | null>(null);

  const token = "A*MlaUWI0x2rYph6vng$OPeGFsVSifL8";

  // Extract device fetching logic into a separate function
  const fetchDevices = React.useCallback(async () => {
    try {
      // --- Living Room API ---
      const livingResponse = await fetch(
        "http://localhost:8888/Applicances_data",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!livingResponse.ok) {
        throw new Error(`HTTP error! status: ${livingResponse.status}`);
      }

      const livingData = await livingResponse.json();

      const livingDevices: Device[] = Object.entries(livingData).map(
        ([key, value]: [string, any], index) => {
          let deviceType: Device["type"] = "light";

          const lowerKey = key.toLowerCase();
          if (lowerKey.includes("fan")) deviceType = "fan";
          else if (lowerKey.includes("door")) deviceType = "door";
          else if (lowerKey.includes("window")) deviceType = "window";
          else if (lowerKey.includes("tv")) deviceType = "tv";
          else if (lowerKey.includes("roof")) deviceType = "roof";
          else deviceType = "light";

          const statusValue = value?.Condition;
          const status =
            statusValue === "on" || statusValue === 1 || statusValue === true;

          return {
            id: `lr-${index + 1}`,
            name: key,
            type: deviceType,
            location: "Living Room",
            status,
          };
        }
      );

      // --- Bedroom API ---
      // const bedroomResponse = await fetch(
      //   "http://localhost:8888/Room1_Applicances_data",
      //   {
      //     method: "GET",
      //     headers: {
      //       "Content-Type": "application/json",
      //       Authorization: `Bearer ${"ApMaXzcFoSvjB*&KlGP0CTtsR#H4N8m7"}`,
      //     },
      //   }
      // );

      // if (!bedroomResponse.ok) {
      //   throw new Error(`HTTP error! status: ${bedroomResponse.status}`);
      // }

      // const bedroomData = await bedroomResponse.json();

      // const bedroomDevices: Device[] = Object.entries(bedroomData).map(
      //   ([key, value]: [string, any], index) => {
      //     let deviceType: Device["type"] = "light";

      //     const lowerKey = key.toLowerCase();
      //     if (lowerKey.includes("fan")) deviceType = "fan";
      //     else if (lowerKey.includes("door")) deviceType = "door";
      //     else if (lowerKey.includes("window")) deviceType = "window";
      //     else if (lowerKey.includes("tv")) deviceType = "tv";
      //     else deviceType = "light";

      //     const statusValue = value?.Condition;
      //     const status =
      //       statusValue === "on" || statusValue === 1 || statusValue === true;

      //     return {
      //       id: `br-${index + 1}`,
      //       name: key,
      //       type: deviceType,
      //       location: "Bedroom",
      //       status,
      //     };
      //   }
      // );
      const bedroomResponse = await fetch(
        "http://localhost:8888/Room1_Applicances_data", 
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer ApMaXzcFoSvjB*&KlGP0CTtsR#H4N8m7",
          },
        }
      );

      if (!bedroomResponse.ok) {
        throw new Error(`HTTP error! status: ${bedroomResponse.status}`);
      }

      const bedroomData = await bedroomResponse.json();

      const bedroomDevices: Device[] = Object.entries(bedroomData).map(
        ([key, value]: [string, any], index) => {
          let deviceType: Device["type"] = "light";

          const lowerKey = key.toLowerCase();
          if (lowerKey.includes("fan")) deviceType = "fan";
          else if (lowerKey.includes("door")) deviceType = "door";
          else if (lowerKey.includes("window")) deviceType = "window";
          else if (lowerKey.includes("tv")) deviceType = "tv";
          else if (lowerKey.includes("roof")) deviceType = "roof";

          const statusValue = value?.condition;

          const status =
            statusValue === 1 || statusValue === "on" || statusValue === true;

          return {
            id: `br-${index + 1}`,
            name: key,
            type: deviceType,
            location: "Bedroom",
            status,
          };
        }
      );

      // Merge both room devices
      setDevices([...livingDevices, ...bedroomDevices]);
    } catch (error) {
      console.error("Error fetching devices:", error);
    }
  }, [token]);

  // Create refreshDevices function that can be called externally
  const refreshDevices = React.useCallback(async () => {
    await fetchDevices();
  }, [fetchDevices]);

  // React.useEffect(() => {
  //   async function fetchTemperature() {
  //     try {
  //       const response = await fetch("http://localhost:8888/tempAverage", {
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer jcN0tgGXS7JUiv*dxeAaP5uokRsIpmZD`,
  //         },
  //       });
  //       if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

  //       const data = await response.json();
  //       setTemperature({
  //         average: data[0],
  //         sunrise: data[1],
  //         sunset: data[2],
  //       });
  //     } catch (err) {
  //       console.error("Failed to fetch temperature:", err);
  //     }
  //   }

  //   fetchTemperature();
  // }, []);

  // Use the extracted fetchDevices function
  
  React.useEffect(() => {
  async function fetchTemperature() {
    try {
      const response = await fetch("http://localhost:8888/tempAverage", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer jcN0tgGXS7JUiv*dxeAaP5uokRsIpmZD`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      console.log("tempAverage API raw response:", data);

      // ❕ If backend returns null → just keep temperature as null and exit
      if (data == null) {
        // No data available yet
        setTemperature(null);
        return;
      }

      // ✅ Case 1: array like [avg, sunrise, sunset]
      if (Array.isArray(data) && data.length >= 3) {
        setTemperature({
          average: Number(data[0]) ?? 0,
          sunrise: String(data[1] ?? ""),
          sunset: String(data[2] ?? ""),
        });
      }
      // ✅ Case 2: object like { average, sunrise, sunset }
      else if (typeof data === "object") {
        setTemperature({
          average: Number((data as any).average ?? 0),
          sunrise: String((data as any).sunrise ?? ""),
          sunset: String((data as any).sunset ?? ""),
        });
      } else {
        // Still unexpected, but don't spam logs
        console.warn("Unexpected temperature format:", data);
        setTemperature(null);
      }
    } catch (err) {
      console.error("Failed to fetch temperature:", err);
      setTemperature(null);
    }
  }

  fetchTemperature();
}, []);





  React.useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  // Keep rooms updated with their devices
  React.useEffect(() => {
    setRooms((prevRooms) =>
      prevRooms.map((room) => ({
        ...room,
        devices: devices.filter((device) => device.location === room.name),
      }))
    );
  }, [devices]);

  // Define addDevice function
  const addDevice = React.useCallback((deviceData: Omit<Device, "id">) => {
    const newDevice: Device = {
      ...deviceData,
      id: `d${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    };
    setDevices((prev) => [...prev, newDevice]);
  }, []);

  // Define toggleDevice function
  const toggleDevice = React.useCallback(
    async (deviceId: string) => {
      // Optimistic UI update
      setDevices((prev) =>
        prev.map((device) =>
          device.id === deviceId
            ? { ...device, status: !device.status }
            : device
        )
      );

      const device = devices.find((d) => d.id === deviceId);
      if (!device) return;

      // Default to device-based endpoint
      let endpoint = "http://localhost:8888/apptoogle";
      let authToken = "5G%6wtJuohaDKnOHbQzVTl*IA3ixgN8@";

      // If device is tied to a room, use the room endpoint
      if (device.location === "Bedroom") {
        endpoint = "http://localhost:8888/Room1_apptoogle";
        authToken = "W67hxfsn8BPTGbO5yzA9VgNFXmk1it*v";
      }

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            Appliance_name: device.name,
            state: device.status ? 0 : 1, // flip on/off
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const result = await response.json();
        console.log(`Toggle result for ${device.name}:`, result);
      } catch (error) {
        console.error("Failed to toggle device:", error);
      }
    },
    [devices]
  );

  // Define addRoom function
  const addRoom = React.useCallback((name: string, type: string) => {
    const newRoom: Room = {
      id: `r${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name,
      type,
      devices: [],
    };
    setRooms((prev) => [...prev, newRoom]);
  }, []);

  // Define addDeviceToRoom function
  const addDeviceToRoom = React.useCallback(
    (roomId: string, deviceName: string, deviceType: Device["type"]) => {
      const room = rooms.find((r) => r.id === roomId);
      if (room) {
        addDevice({
          name: deviceName,
          type: deviceType,
          location: room.name,
          status: false,
        });
      }
    },
    [rooms, addDevice]
  );

  // Define getDevicesByRoom function
  const getDevicesByRoom = React.useCallback(
    (roomName: string) =>
      devices.filter((device) => device.location === roomName),
    [devices]
  );

  const value = React.useMemo(
    () => ({
      devices,
      rooms,
      temperature,
      addDevice,
      toggleDevice,
      addRoom,
      addDeviceToRoom,
      getDevicesByRoom,
      refreshDevices,
    }),
    [
      devices,
      rooms,
      temperature,
      addDevice,
      toggleDevice,
      addRoom,
      addDeviceToRoom,
      getDevicesByRoom,
      refreshDevices,
    ]
  );

  return (
    <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>
  );
}

export function useDevices() {
  const context = React.useContext(DeviceContext);
  if (context === undefined) {
    throw new Error("useDevices must be used within a DeviceProvider");
  }
  return context;
}
