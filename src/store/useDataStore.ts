import { create } from "zustand";
import { mockServices } from "@/data/mockServices";
import { mockPhysios } from "@/data/mockPhysios";
import { allBookings } from "@/data/mockBookings";
import { mockCoupons, mockPackages, mockReviews, mockTickets, mockTransactions } from "@/data/mockAdmin";
import { seedNotifications } from "@/data/mockContent";
import type {
  AppNotification, Booking, Coupon, PackagePlan, Physio, PhysioStatus, Review, Service, Ticket, Transaction,
} from "@/types";

interface DataState {
  services: Service[];
  physios: Physio[];
  bookings: Booking[];
  notifications: AppNotification[];
  reviews: Review[];
  tickets: Ticket[];
  packages: PackagePlan[];
  coupons: Coupon[];
  transactions: Transaction[];
  completedExercises: string[];

  addBooking: (b: Booking) => void;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  setPhysioStatus: (id: string, status: PhysioStatus) => void;
  upsertService: (s: Service) => void;
  deleteService: (id: string) => void;
  toggleService: (id: string) => void;
  upsertPackage: (p: PackagePlan) => void;
  deletePackage: (id: string) => void;
  togglePackage: (id: string) => void;
  upsertCoupon: (c: Coupon) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
  setReviewStatus: (id: string, status: Review["status"]) => void;
  updateTicket: (id: string, patch: Partial<Ticket>) => void;
  replyTicket: (id: string, text: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  pushNotification: (n: Omit<AppNotification, "id" | "read" | "time">) => void;
  toggleExercise: (id: string) => void;
}

export const useDataStore = create<DataState>((set) => ({
  services: mockServices,
  physios: mockPhysios,
  bookings: allBookings,
  notifications: seedNotifications,
  reviews: mockReviews,
  tickets: mockTickets,
  packages: mockPackages,
  coupons: mockCoupons,
  transactions: mockTransactions,
  completedExercises: ["e1"],

  addBooking: (b) =>
    set((s) => ({
      bookings: [b, ...s.bookings],
      notifications: [
        { id: "n-" + b.id, title: "Booking confirmed", body: `Your session ${b.id} has been booked for ${b.time}.`, time: "Just now", read: false, tone: "success" },
        ...s.notifications,
      ],
    })),
  updateBooking: (id, patch) => set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
  setPhysioStatus: (id, status) =>
    set((s) => ({ physios: s.physios.map((p) => (p.id === id ? { ...p, status, online: status === "approved" ? p.online : false } : p)) })),
  upsertService: (svc) =>
    set((s) => ({ services: s.services.some((x) => x.id === svc.id) ? s.services.map((x) => (x.id === svc.id ? svc : x)) : [...s.services, svc] })),
  deleteService: (id) => set((s) => ({ services: s.services.filter((x) => x.id !== id) })),
  toggleService: (id) => set((s) => ({ services: s.services.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)) })),
  upsertPackage: (p) =>
    set((s) => ({ packages: s.packages.some((x) => x.id === p.id) ? s.packages.map((x) => (x.id === p.id ? p : x)) : [...s.packages, p] })),
  deletePackage: (id) => set((s) => ({ packages: s.packages.filter((x) => x.id !== id) })),
  togglePackage: (id) => set((s) => ({ packages: s.packages.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)) })),
  upsertCoupon: (c) =>
    set((s) => ({ coupons: s.coupons.some((x) => x.id === c.id) ? s.coupons.map((x) => (x.id === c.id ? c : x)) : [c, ...s.coupons] })),
  toggleCoupon: (id) => set((s) => ({ coupons: s.coupons.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)) })),
  deleteCoupon: (id) => set((s) => ({ coupons: s.coupons.filter((x) => x.id !== id) })),
  setReviewStatus: (id, status) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, status } : r)) })),
  updateTicket: (id, patch) => set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
  replyTicket: (id, text) =>
    set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? { ...t, replies: [...t.replies, text], status: t.status === "Open" ? "In Progress" : t.status } : t)) })),
  markRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
  markAllRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  pushNotification: (n) =>
    set((s) => ({ notifications: [{ ...n, id: "n" + Date.now(), read: false, time: "Just now" }, ...s.notifications] })),
  toggleExercise: (id) =>
    set((s) => ({
      completedExercises: s.completedExercises.includes(id) ? s.completedExercises.filter((e) => e !== id) : [...s.completedExercises, id],
    })),
}));
