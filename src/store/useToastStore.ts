import { create } from "zustand";

export type ToastTone = "success" | "info" | "warning" | "danger";
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastState {
  items: ToastItem[];
  push: (message: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: (message, tone = "success") => {
    const id = ++counter;
    set((s) => ({ items: [...s.items.slice(-3), { id, message, tone }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 3200);
  },
  dismiss: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}));

export const toast = (message: string, tone: ToastTone = "success") =>
  useToastStore.getState().push(message, tone);
