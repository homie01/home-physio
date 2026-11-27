import type { AppNotification, Exercise } from "@/types";
import { IMG } from "@/utils/images";

export const testimonials = [
  { name: "Ananya Rao", treatment: "Back & Neck Pain", rating: 5, quote: "I was dreading another clinic waiting room. Priya came to my home, assessed my posture and had me moving comfortably within three sessions." },
  { name: "Vikram Singh", treatment: "Sports Injury Rehabilitation", rating: 5, quote: "Eight months after my ACL surgery I'm back on the pitch. The structured plan and in-app exercises kept me on track." },
  { name: "Meena Pillai", treatment: "Elderly Care Physiotherapy", rating: 5, quote: "My mother is 78 and nervous about leaving the house. Dr. Kapoor's visits transformed her confidence and balance." },
  { name: "Rahul Desai", treatment: "Orthopaedic Physiotherapy", rating: 4, quote: "Transparent pricing, a verified professional and live tracking so I knew exactly when to expect him. Very reassuring." },
];

export const steps = [
  { title: "Choose Your Treatment", text: "Select from eight specialist physiotherapy services tailored to your condition." },
  { title: "Book Your Appointment", text: "Pick a verified physiotherapist, a date and a time that suits you." },
  { title: "Track Your Physiotherapist", text: "Follow arrival in real time and verify with a secure four-digit code." },
  { title: "Start Your Recovery", text: "Receive guided treatment, a personalised exercise plan and progress reports." },
];

export const whyChoose = [
  { title: "Certified Professionals", text: "Every physiotherapist is council-registered, background-checked and re-verified annually." },
  { title: "Treatment at Your Home", text: "Skip the commute. Recover in the comfort and privacy of your own space." },
  { title: "Real-Time Arrival Tracking", text: "Know exactly when your physiotherapist will arrive, with secure arrival verification." },
  { title: "Transparent Pricing", text: "Clear per-session pricing with taxes shown up front. No hidden fees, ever." },
];

export const exercises: Exercise[] = [
  { id: "e1", title: "Cat–Camel Mobilisation", description: "On hands and knees, slowly alternate between arching and rounding your spine to ease lumbar stiffness.", duration: "5 min", reps: "2 × 12", difficulty: "Easy", image: IMG.ex1, category: "Mobility", assignedBy: "p1" },
  { id: "e2", title: "Standing Chest Opener", description: "Interlace hands behind your back and gently lift to open the chest and counter rounded shoulders.", duration: "3 min", reps: "3 × 30s", difficulty: "Easy", image: IMG.ex2, category: "Stretching", assignedBy: "p1" },
  { id: "e3", title: "Bird-Dog Hold", description: "Extend opposite arm and leg while keeping the pelvis level to build deep core stability.", duration: "8 min", reps: "3 × 30s each side", difficulty: "Moderate", image: IMG.ex3, category: "Core", assignedBy: "p1" },
  { id: "e4", title: "Band Row", description: "Pull a resistance band toward your ribs, squeezing shoulder blades together without shrugging.", duration: "6 min", reps: "3 × 12", difficulty: "Moderate", image: IMG.ex4, category: "Strength", assignedBy: "p6" },
  { id: "e5", title: "Band Shoulder External Rotation", description: "Elbow tucked at 90°, rotate outward against light band resistance to strengthen the rotator cuff.", duration: "6 min", reps: "3 × 15", difficulty: "Challenging", image: IMG.ex5, category: "Strength", assignedBy: "p1" },
  { id: "e6", title: "Seated Spinal Twist", description: "Sit tall and rotate gently from the mid-back, using your hand on the opposite knee for support.", duration: "4 min", reps: "2 × 8 each side", difficulty: "Easy", image: IMG.ex6, category: "Mobility", assignedBy: "p6" },
];

export const seedNotifications: AppNotification[] = [
  { id: "n1", title: "Your physiotherapist is on the way", body: "Dr. Priya Nair is en route. ETA 12 minutes.", time: "Just now", read: false, tone: "info" },
  { id: "n2", title: "Session report available", body: "Your report from 4 days ago is ready to download.", time: "2 days ago", read: false, tone: "success" },
  { id: "n3", title: "Exercise reminder", body: "You have 3 exercises left in today's plan.", time: "Today, 8:00 AM", read: false, tone: "warning" },
  { id: "n4", title: "Payment received", body: "₹1,062 paid via UPI for booking HP-481733.", time: "4 days ago", read: true, tone: "success" },
];

export const faqs = [
  { q: "Are your physiotherapists verified?", a: "Yes. Every professional is council-registered and passes document, background and clinical interviews before approval." },
  { q: "How does arrival verification work?", a: "You receive a four-digit code in the app. Share it with your physiotherapist on arrival to securely start the session." },
  { q: "Can I reschedule or cancel?", a: "You can reschedule or cancel up to two hours before your appointment from the My Appointments page." },
];

export const timeSlots = {
  Morning: ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "11:30 AM"],
  Afternoon: ["12:30 PM", "01:30 PM", "03:00 PM", "04:00 PM"],
  Evening: ["05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"],
} as const;

/** Slots shown as unavailable in the demo calendar. */
export const unavailableSlots = ["09:00 AM", "01:30 PM", "06:00 PM"];
