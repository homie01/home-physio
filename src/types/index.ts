export type Role = "patient" | "physio" | "admin";

export interface Point {
  x: number;
  y: number;
}

export interface Service {
  id: string;
  title: string;
  short: string;
  description: string;
  image: string;
  price: number;
  duration: number;
  enabled: boolean;
}

export type PhysioStatus = "approved" | "pending" | "rejected" | "suspended";

export interface Physio {
  id: string;
  name: string;
  qualification: string;
  experience: number;
  specialisation: string;
  rating: number;
  sessions: number;
  fee: number;
  image: string;
  distance: number;
  availability: string;
  status: PhysioStatus;
  online: boolean;
  regNo: string;
  pos: Point;
  languages: string[];
  bio: string;
  phone: string;
  city: string;
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "En Route"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Pending" | "Refunded" | "Failed";
export type PaymentMethod = "UPI" | "Card" | "Cash";

export interface Booking {
  id: string;
  patientId: string;
  patientName: string;
  physioId: string | null;
  serviceId: string;
  date: string;
  time: string;
  durationMin: number;
  status: BookingStatus;
  payment: PaymentStatus;
  method: PaymentMethod;
  amount: number;
  address: string;
}

export interface SessionReport {
  bookingId: string;
  observations: string;
  treatment: string;
  progress: string;
  exercises: string[];
  nextAppointment: string;
}

export interface Exercise {
  id: string;
  title: string;
  description: string;
  duration: string;
  reps: string;
  difficulty: "Easy" | "Moderate" | "Challenging";
  image: string;
  category: string;
  assignedBy: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  tone: "info" | "success" | "warning";
}

export interface Review {
  id: string;
  patient: string;
  physioId: string;
  service: string;
  rating: number;
  comment: string;
  date: string;
  status: "published" | "flagged" | "hidden";
}

export interface Ticket {
  id: string;
  subject: string;
  requester: string;
  role: "Patient" | "Physiotherapist";
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  created: string;
  message: string;
  replies: string[];
}

export interface PackagePlan {
  id: string;
  name: string;
  sessions: number;
  price: number;
  discount: number;
  validityDays: number;
  description: string;
  enabled: boolean;
  custom?: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discount: string;
  uses: number;
  limit: number;
  expiry: string;
  enabled: boolean;
}

export interface Transaction {
  id: string;
  bookingId: string;
  patient: string;
  method: PaymentMethod;
  amount: number;
  commission: number;
  status: PaymentStatus;
  date: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  city: string;
  sessions: number;
  joined: string;
  condition: string;
  status: "Active" | "Inactive";
}

export interface SavedAddress {
  id: string;
  label: "Home" | "Office" | "Other";
  full: string;
  unit: string;
  landmark: string;
  city: string;
  pincode: string;
  pin: Point;
}
