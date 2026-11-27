import type { Booking, BookingStatus, PaymentMethod, PaymentStatus, SessionReport } from "@/types";
import { isoDay } from "@/utils/format";

const A = "42, Lakeview Residency, Indiranagar, Bengaluru 560038";

export const clientBookings: Booking[] = [
  { id: "HP-482011", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p1", serviceId: "s1", date: isoDay(0), time: "11:30 AM", durationMin: 60, status: "En Route", payment: "Paid", method: "UPI", amount: 1062, address: A },
  { id: "HP-482140", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p1", serviceId: "s7", date: isoDay(3), time: "05:00 PM", durationMin: 45, status: "Confirmed", payment: "Pending", method: "Cash", amount: 944, address: A },
  { id: "HP-481733", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p1", serviceId: "s1", date: isoDay(-4), time: "11:00 AM", durationMin: 60, status: "Completed", payment: "Paid", method: "UPI", amount: 1062, address: A },
  { id: "HP-481390", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p1", serviceId: "s1", date: isoDay(-11), time: "10:30 AM", durationMin: 60, status: "Completed", payment: "Paid", method: "Card", amount: 1062, address: A },
  { id: "HP-481002", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p6", serviceId: "s7", date: isoDay(-18), time: "04:00 PM", durationMin: 45, status: "Completed", payment: "Paid", method: "UPI", amount: 944, address: A },
  { id: "HP-480655", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p3", serviceId: "s8", date: isoDay(-8), time: "09:00 AM", durationMin: 45, status: "Cancelled", payment: "Refunded", method: "Card", amount: 1121, address: A },
  { id: "HP-480311", patientId: "u-alex", patientName: "Alex Morgan", physioId: "p1", serviceId: "s1", date: isoDay(-25), time: "11:00 AM", durationMin: 60, status: "Completed", payment: "Paid", method: "Cash", amount: 1062, address: A },
];

export const sessionReports: Record<string, SessionReport> = {
  "HP-481733": {
    bookingId: "HP-481733",
    observations: "Reduced paraspinal tightness at L4–L5 compared with last visit. Pelvic tilt improved when seated. Mild hip flexor shortening on the right.",
    treatment: "Soft tissue release (lumbar paraspinals), hip flexor mobilisation, core activation with transverse abdominis bracing, postural re-education.",
    progress: "Pain score reduced from 6/10 to 3/10 over four weeks. Sitting tolerance improved to ~90 minutes.",
    exercises: ["Cat-Camel Mobilisation – 2×12", "Bird-Dog Hold – 3×30s", "Glute Bridge – 3×12", "Hip Flexor Stretch – 2×45s"],
    nextAppointment: "In 3 days – Posture Correction session",
  },
  "HP-481390": {
    bookingId: "HP-481390",
    observations: "Moderate lumbar stiffness, limited forward flexion (60% of expected range). Guarded movement pattern noted.",
    treatment: "Heat application, gentle spinal mobilisation, nerve glide techniques, introduction to pain-free ROM exercises.",
    progress: "Patient reports improved morning stiffness. Pain 5/10 at rest.",
    exercises: ["Pelvic Tilts – 3×10", "Knee-to-Chest Stretch – 2×30s", "Walking – 15 mins daily"],
    nextAppointment: "In 1 week – follow-up",
  },
  "HP-481002": {
    bookingId: "HP-481002",
    observations: "Forward head posture ~4cm. Rounded shoulders with mild right elevation. Thoracic stiffness.",
    treatment: "Postural assessment, thoracic extension mobilisation, scapular retraction training, ergonomic workstation review.",
    progress: "Baseline established. Patient engaged and compliant with ergonomic changes.",
    exercises: ["Chin Tucks – 3×10", "Wall Angels – 2×10", "Doorway Pec Stretch – 2×40s"],
    nextAppointment: "In 1 week – Back & Neck session",
  },
  "HP-480311": {
    bookingId: "HP-480311",
    observations: "Initial assessment. Acute-on-chronic lower back pain after prolonged sitting. No neurological deficits. Positive SLR at 60° on the right.",
    treatment: "Full musculoskeletal assessment, education on pain neuroscience, gentle mobilisation, heat therapy.",
    progress: "Treatment plan agreed: 2 sessions per week for 4 weeks.",
    exercises: ["Pelvic Tilts – 3×10", "Knee Rolls – 2×15", "Walking – 10 mins daily"],
    nextAppointment: "In 1 week – follow-up",
  },
};

const patientNames = ["Ananya Rao", "Vikram Singh", "Meena Pillai", "Rahul Desai", "Sunita Joshi", "Farhan Ali", "Lakshmi Menon", "Tom Fernandez", "Divya Krishnan", "Karthik Reddy", "Neelam Shah", "Ishaan Gupta"];
const statuses: BookingStatus[] = ["Completed", "Completed", "Confirmed", "In Progress", "Completed", "Cancelled", "Pending", "Completed", "En Route", "Completed", "Confirmed", "Completed", "Cancelled", "Completed"];
const methods: PaymentMethod[] = ["UPI", "Card", "Cash", "UPI"];
const approved = ["p1", "p2", "p3", "p4", "p5", "p6"];
const prices = [900, 1200, 1400, 1000, 1600, 1100, 800, 950];

const generated: Booking[] = Array.from({ length: 34 }, (_, i) => {
  const status = statuses[i % statuses.length];
  const sIdx = (i * 3) % 8;
  const base = prices[sIdx];
  const payment: PaymentStatus =
    status === "Cancelled" ? (i % 2 ? "Refunded" : "Failed") : status === "Pending" || status === "Confirmed" ? "Pending" : "Paid";
  const offset = status === "Completed" || status === "Cancelled" ? -(i % 24) - 1 : (i % 5);
  return {
    id: `HP-${483000 + i * 7}`,
    patientId: `u${(i % 10) + 2}`,
    patientName: patientNames[i % patientNames.length],
    physioId: status === "Pending" && i % 2 === 0 ? null : approved[(i * 5) % approved.length],
    serviceId: `s${sIdx + 1}`,
    date: isoDay(offset),
    time: ["09:00 AM", "10:30 AM", "12:00 PM", "03:00 PM", "05:30 PM", "07:00 PM"][i % 6],
    durationMin: [60, 45][i % 2],
    status,
    payment,
    method: methods[i % methods.length],
    amount: Math.round(base * 1.18),
    address: `${10 + i}, MG Road Lane ${i % 7 + 1}, Bengaluru`,
  };
});

export const allBookings: Booking[] = [...clientBookings, ...generated];
