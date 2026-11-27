import { create } from "zustand";
import { isoDay } from "@/utils/format";

export type JobStatus = "request" | "accepted" | "traveling" | "arrived" | "session" | "completed" | "rejected" | "expired";

export interface PhysioJob {
  id: string;
  patient: { name: string; age: number; phone: string };
  service: string;
  address: string;
  landmark: string;
  distanceKm: number;
  date: string;
  time: string;
  earnings: number;
  notes: string;
  status: JobStatus;
  expiresAt?: number;
  /** Linked client booking so both roles stay in sync in the demo. */
  bookingId?: string;
}

export const REQUEST_WINDOW_MS = 60_000;
export const DEMO_ARRIVAL_OTP = "1234";

const seedJobs = (): PhysioJob[] => [
  { id: "J-3101", patient: { name: "Sanjay Kulkarni", age: 52, phone: "+91 98765 11100" }, service: "Back & Neck Pain", address: "18, Sunrise Apartments, HAL 2nd Stage, Indiranagar", landmark: "Next to Cafe Coffee Day", distanceKm: 2.4, date: isoDay(0), time: "02:30 PM", earnings: 720, notes: "Lower back stiffness after long drives. Prefers a female physiotherapist.", status: "request", expiresAt: Date.now() + REQUEST_WINDOW_MS },
  { id: "J-3099", patient: { name: "Alex Morgan", age: 34, phone: "+91 98765 43210" }, service: "Back & Neck Pain", address: "42, Lakeview Residency, 5th Cross, Indiranagar", landmark: "Opp. Metro Station", distanceKm: 4.2, date: isoDay(0), time: "11:30 AM", earnings: 850, notes: "L4–L5 discomfort. Follow-up from last week. Bring resistance bands. Dog at home — friendly.", status: "accepted", bookingId: "HP-482011" },
  { id: "J-3092", patient: { name: "Meena Pillai", age: 68, phone: "+91 99001 22314" }, service: "Elderly Care Physiotherapy", address: "7, Palm Grove, Koramangala 5th Block", landmark: "Behind St. John's Hospital", distanceKm: 3.1, date: isoDay(1), time: "09:00 AM", earnings: 800, notes: "Post hip replacement, week 6. Uses walker. Family member will be present.", status: "accepted" },
  { id: "J-3085", patient: { name: "Ananya Rao", age: 29, phone: "+91 98450 77812" }, service: "Posture Correction", address: "Block C, Prestige Shantiniketan, Whitefield", landmark: "Gate 3", distanceKm: 6.8, date: isoDay(-1), time: "05:00 PM", earnings: 640, notes: "Desk-posture programme.", status: "completed" },
  { id: "J-3078", patient: { name: "Vikram Singh", age: 31, phone: "+91 98860 44120" }, service: "Sports Injury Rehabilitation", address: "22, Cedar Lane, HSR Layout Sector 2", landmark: "Near Bagmane Park", distanceKm: 5.2, date: isoDay(-2), time: "07:00 AM", earnings: 960, notes: "ACL week 14.", status: "completed" },
];

interface PhysioState {
  online: boolean;
  jobs: PhysioJob[];
  notes: Record<string, string>;
  assigned: Record<string, string[]>;
  sessionStart: Record<string, number>;
  sessionSeconds: Record<string, number>;
  extraEarnings: number;
  toggleOnline: () => void;
  accept: (id: string) => void;
  reject: (id: string) => void;
  expire: (id: string) => void;
  setStatus: (id: string, status: JobStatus) => void;
  newRequest: () => void;
  startSession: (id: string) => void;
  saveNote: (id: string, note: string) => void;
  assignExercises: (id: string, ids: string[]) => void;
  completeSession: (id: string, seconds: number) => void;
}

const requestPool: Omit<PhysioJob, "id" | "status" | "expiresAt">[] = [
  { patient: { name: "Kavita Menon", age: 45, phone: "+91 98111 20202" }, service: "Orthopaedic Physiotherapy", address: "9, Orchid Court, Jayanagar 4th Block", landmark: "Opp. Cool Joint", distanceKm: 3.6, date: isoDay(0), time: "04:00 PM", earnings: 880, notes: "Right shoulder pain, limited overhead reach." },
  { patient: { name: "Dev Malhotra", age: 27, phone: "+91 98333 14141" }, service: "Sports Injury Rehabilitation", address: "88, Pine Residency, HSR Layout", landmark: "Near Agara Lake", distanceKm: 1.9, date: isoDay(0), time: "06:00 PM", earnings: 960, notes: "Ankle sprain, 2 weeks post injury." },
];
let poolIdx = 0;

export const usePhysioStore = create<PhysioState>((set) => ({
  online: true,
  jobs: seedJobs(),
  notes: {},
  assigned: {},
  sessionStart: {},
  sessionSeconds: {},
  extraEarnings: 0,
  toggleOnline: () => set((s) => ({ online: !s.online })),
  accept: (id) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, status: "accepted", expiresAt: undefined } : j)) })),
  reject: (id) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, status: "rejected", expiresAt: undefined } : j)) })),
  expire: (id) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id && j.status === "request" ? { ...j, status: "expired" } : j)) })),
  setStatus: (id, status) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, status } : j)) })),
  newRequest: () =>
    set((s) => {
      const base = requestPool[poolIdx++ % requestPool.length];
      return { jobs: [{ ...base, id: "J-" + (3200 + s.jobs.length), status: "request", expiresAt: Date.now() + REQUEST_WINDOW_MS }, ...s.jobs] };
    }),
  startSession: (id) =>
    set((s) => ({
      sessionStart: { ...s.sessionStart, [id]: Date.now() },
      jobs: s.jobs.map((j) => (j.id === id ? { ...j, status: "session" } : j)),
    })),
  saveNote: (id, note) => set((s) => ({ notes: { ...s.notes, [id]: note } })),
  assignExercises: (id, ids) => set((s) => ({ assigned: { ...s.assigned, [id]: ids } })),
  completeSession: (id, seconds) =>
    set((s) => {
      const job = s.jobs.find((j) => j.id === id);
      return {
        sessionSeconds: { ...s.sessionSeconds, [id]: seconds },
        extraEarnings: s.extraEarnings + (job && job.status !== "completed" ? job.earnings : 0),
        jobs: s.jobs.map((j) => (j.id === id ? { ...j, status: "completed" } : j)),
      };
    }),
}));
