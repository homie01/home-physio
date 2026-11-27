import type { Coupon, PackagePlan, Review, Ticket, Transaction } from "@/types";
import { allBookings } from "./mockBookings";

export const mockTransactions: Transaction[] = allBookings.slice(0, 26).map((b, i) => ({
  id: `TX-${90210 + i * 3}`,
  bookingId: b.id,
  patient: b.patientName,
  method: b.method,
  amount: b.amount,
  commission: Math.round(b.amount * 0.2),
  status: b.payment === "Paid" ? "Paid" : b.payment === "Refunded" ? "Refunded" : b.payment === "Failed" ? "Failed" : "Pending",
  date: b.date,
}));

export const mockPackages: PackagePlan[] = [
  { id: "pk1", name: "Starter – 5 Sessions", sessions: 5, price: 4275, discount: 5, validityDays: 60, description: "Ideal for acute injuries and short-term recovery plans.", enabled: true },
  { id: "pk2", name: "Recovery – 10 Sessions", sessions: 10, price: 8100, discount: 10, validityDays: 120, description: "Our most popular plan for sustained rehabilitation.", enabled: true },
  { id: "pk3", name: "Post-Surgery Rehab Plan", sessions: 16, price: 20160, discount: 10, validityDays: 180, description: "Custom protocol aligned with your surgeon's guidance.", enabled: true, custom: true },
  { id: "pk4", name: "Elderly Wellness Plan", sessions: 12, price: 10800, discount: 10, validityDays: 150, description: "Balance, strength and falls-prevention programme.", enabled: false, custom: true },
];

export const mockCoupons: Coupon[] = [
  { id: "c1", code: "WELCOME20", description: "20% off your first session", discount: "20%", uses: 412, limit: 1000, expiry: "30 Jun 2025", enabled: true },
  { id: "c2", code: "RECOVER10", description: "₹100 off on 10-session packages", discount: "₹100", uses: 128, limit: 500, expiry: "31 May 2025", enabled: true },
  { id: "c3", code: "SENIOR15", description: "15% off elderly care sessions", discount: "15%", uses: 76, limit: 300, expiry: "31 Dec 2025", enabled: true },
  { id: "c4", code: "SPRING25", description: "Seasonal 25% promotion", discount: "25%", uses: 300, limit: 300, expiry: "31 Mar 2025", enabled: false },
];

export const mockReviews: Review[] = [
  { id: "r1", patient: "Ananya Rao", physioId: "p1", service: "Back & Neck Pain", rating: 5, comment: "Priya was punctual, thorough and explained every exercise clearly. My back feels better than it has in years.", date: "2 days ago", status: "published" },
  { id: "r2", patient: "Vikram Singh", physioId: "p2", service: "Sports Injury", rating: 5, comment: "Arjun's ACL programme is brilliant. Tracking his arrival was very convenient.", date: "4 days ago", status: "published" },
  { id: "r3", patient: "Rahul Desai", physioId: "p4", service: "Orthopaedic", rating: 3, comment: "Good treatment but arrived 20 minutes late without notice.", date: "5 days ago", status: "flagged" },
  { id: "r4", patient: "Meena Pillai", physioId: "p5", service: "Elderly Care", rating: 5, comment: "Dr. Kapoor is wonderfully patient with my mother. Highly recommend.", date: "1 week ago", status: "published" },
  { id: "r5", patient: "Anonymous", physioId: "p6", service: "Post-Surgery", rating: 1, comment: "This is spam content with a promotional link. Visit cheap-deals.example now!", date: "1 week ago", status: "flagged" },
  { id: "r6", patient: "Farhan Ali", physioId: "p3", service: "Neuro Rehab", rating: 4, comment: "Very knowledgeable. Wish the booking slots were more flexible on weekends.", date: "2 weeks ago", status: "published" },
];

export const mockTickets: Ticket[] = [
  { id: "SUP-2041", subject: "Unable to reschedule appointment", requester: "Ananya Rao", role: "Patient", priority: "Medium", status: "Open", created: "1 hr ago", message: "I tried rescheduling my Friday session but the calendar doesn't show any evening slots.", replies: [] },
  { id: "SUP-2040", subject: "Payout not received for last week", requester: "Dr. Arjun Mehta", role: "Physiotherapist", priority: "High", status: "In Progress", created: "3 hr ago", message: "Last week's payout is showing as processing for 5 days.", replies: ["We're checking with our payments partner and will update you today."] },
  { id: "SUP-2038", subject: "Refund for cancelled session", requester: "Alex Morgan", role: "Patient", priority: "Low", status: "Resolved", created: "Yesterday", message: "I cancelled HP-480655 and would like confirmation of the refund.", replies: ["Refund of ₹1,121 initiated to your original payment method."] },
  { id: "SUP-2036", subject: "Update registration certificate", requester: "Dr. Sara Khan", role: "Physiotherapist", priority: "Medium", status: "Open", created: "Yesterday", message: "My council registration has been renewed. Where can I upload the new certificate?", replies: [] },
  { id: "SUP-2033", subject: "Physiotherapist arrived late", requester: "Rahul Desai", role: "Patient", priority: "High", status: "Open", created: "2 days ago", message: "Arrival ETA said 10 minutes but the physiotherapist took 35.", replies: [] },
];
