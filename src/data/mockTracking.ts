import type { Point } from "@/types";

/** Route in map-percentage space (0–100). Follows the roads drawn by <MockMap />. */
export const TRACK_ROUTE: Point[] = [
  { x: 10, y: 84 },
  { x: 10, y: 62 },
  { x: 34, y: 62 },
  { x: 34, y: 38 },
  { x: 62, y: 38 },
  { x: 62, y: 22 },
  { x: 86, y: 22 },
];

export const TRIP = {
  totalMinutes: 12,
  totalKm: 4.2,
  /** Real-time seconds for the full simulated journey. */
  demoSeconds: 48,
  startLabel: "Koramangala 4th Block",
  destLabel: "Lakeview Residency, Indiranagar",
};

export const TIMELINE_STAGES = [
  "Booking Confirmed",
  "Physiotherapist Assigned",
  "On The Way",
  "Arrived",
  "Session Started",
] as const;

export type AdminLiveState = "online" | "en-route" | "in-session" | "offline";

export interface LiveEntry {
  physioId: string;
  state: AdminLiveState;
  bookingId?: string;
  updated: string;
  speed?: string;
}

export const adminLive: LiveEntry[] = [
  { physioId: "p1", state: "en-route", bookingId: "HP-482011", updated: "12 sec ago", speed: "24 km/h" },
  { physioId: "p2", state: "in-session", bookingId: "HP-483021", updated: "38 sec ago" },
  { physioId: "p4", state: "online", updated: "1 min ago" },
  { physioId: "p6", state: "en-route", bookingId: "HP-483028", updated: "8 sec ago", speed: "31 km/h" },
  { physioId: "p3", state: "offline", updated: "2 hr ago" },
  { physioId: "p5", state: "offline", updated: "5 hr ago" },
];

/** Mock “last known” positions for admin map (percentage space). */
export const adminLivePos: Record<string, Point> = {
  p1: { x: 34, y: 50 },
  p2: { x: 62, y: 30 },
  p4: { x: 20, y: 28 },
  p6: { x: 74, y: 22 },
  p3: { x: 80, y: 70 },
  p5: { x: 48, y: 82 },
};

export const PHYSIO_JOB_ROUTE: Point[] = [
  { x: 14, y: 80 },
  { x: 14, y: 62 },
  { x: 34, y: 62 },
  { x: 34, y: 38 },
  { x: 62, y: 38 },
  { x: 62, y: 22 },
  { x: 80, y: 22 },
];
