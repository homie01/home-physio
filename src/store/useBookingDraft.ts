import { create } from "zustand";
import type { Booking, PaymentMethod, Point } from "@/types";

export interface AddressDraft {
  full: string;
  unit: string;
  landmark: string;
  city: string;
  pincode: string;
}

interface DraftState {
  step: number;
  serviceId: string | null;
  assignMode: "auto" | "choose";
  physioId: string | null;
  date: string | null;
  time: string | null;
  savedAddressId: string | null;
  address: AddressDraft;
  pin: Point;
  payment: PaymentMethod;
  confirmed: Booking | null;
  set: (patch: Partial<Omit<DraftState, "set" | "reset">>) => void;
  reset: () => void;
}

const initial = {
  step: 0,
  serviceId: null,
  assignMode: "auto" as const,
  physioId: null,
  date: null,
  time: null,
  savedAddressId: null,
  address: { full: "", unit: "", landmark: "", city: "Bengaluru", pincode: "" },
  pin: { x: 62, y: 44 },
  payment: "UPI" as PaymentMethod,
  confirmed: null,
};

export const useBookingDraft = create<DraftState>((set) => ({
  ...initial,
  set: (patch) => set(patch),
  reset: () => set({ ...initial }),
}));
