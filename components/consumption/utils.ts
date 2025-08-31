export const months = [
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
] as const;
export type Month = (typeof months)[number];

export const rooms = [
  "Living Room",
  "Bedroom",
  "Kitchen",
  "Bathroom",
  "Garage",
] as const;
export type Room = (typeof rooms)[number];

export const appliancesByRoom: Record<Room, string[]> = {
  "Living Room": ["Main Light", "TV", "Speaker", "Fan"],
  Bedroom: ["Light", "AC", "Fan", "Heater"],
  Kitchen: ["Fridge", "Microwave", "Coffee Machine", "Light"],
  Bathroom: ["Light", "Geyser", "Exhaust Fan"],
  Garage: ["Light", "Charger", "Washer", "Dryer"],
};

export function genDaily(count = 30, base = 8, jitter = 4) {
  return Array.from({ length: count }, (_, i) => {
    const kwh = +(
      base +
      Math.sin(i / 3) * jitter +
      (Math.random() - 0.5) * 2
    ).toFixed(1);
    return { label: `Day ${i + 1}`, kwh: Math.max(0, kwh) };
  });
}

export function genMonthly(base = 220, jitter = 60) {
  return months.map((m, i) => {
    const kwh = +(
      base +
      Math.sin(i / 2) * jitter +
      (Math.random() - 0.5) * 30
    ).toFixed(0);
    return { label: m, kwh: Math.max(0, kwh) };
  });
}

export function fmtKwh(v: number) {
  // Show integers for big values, 1 decimal for small
  const num = Math.abs(v) >= 100 ? Math.round(v) : +v.toFixed(1);
  return `${num}kwh`;
}
