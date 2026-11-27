export const recoveryProgress = [
  { week: "W1", score: 32, pain: 7 },
  { week: "W2", score: 41, pain: 6 },
  { week: "W3", score: 48, pain: 6 },
  { week: "W4", score: 57, pain: 5 },
  { week: "W5", score: 63, pain: 4 },
  { week: "W6", score: 71, pain: 3 },
  { week: "W7", score: 76, pain: 3 },
  { week: "W8", score: 84, pain: 2 },
];

export const postureHistory = [
  { date: "Nov", score: 64 },
  { date: "Dec", score: 69 },
  { date: "Jan", score: 72 },
  { date: "Feb", score: 77 },
  { date: "Mar", score: 82 },
];

export const weeklyExercise = [
  { day: "Mon", done: 5, total: 6 },
  { day: "Tue", done: 6, total: 6 },
  { day: "Wed", done: 4, total: 6 },
  { day: "Thu", done: 6, total: 6 },
  { day: "Fri", done: 3, total: 6 },
  { day: "Sat", done: 5, total: 6 },
  { day: "Sun", done: 2, total: 6 },
];

export const revenueSeries = [
  { m: "Oct", revenue: 412000, commission: 82400 },
  { m: "Nov", revenue: 468000, commission: 93600 },
  { m: "Dec", revenue: 455000, commission: 91000 },
  { m: "Jan", revenue: 531000, commission: 106200 },
  { m: "Feb", revenue: 598000, commission: 119600 },
  { m: "Mar", revenue: 674000, commission: 134800 },
  { m: "Apr", revenue: 742000, commission: 148400 },
];

export const bookingTrends = [
  { d: "Mon", bookings: 54, cancelled: 4 },
  { d: "Tue", bookings: 61, cancelled: 5 },
  { d: "Wed", bookings: 58, cancelled: 3 },
  { d: "Thu", bookings: 72, cancelled: 6 },
  { d: "Fri", bookings: 80, cancelled: 5 },
  { d: "Sat", bookings: 94, cancelled: 7 },
  { d: "Sun", bookings: 67, cancelled: 4 },
];

export const serviceDistribution = [
  { name: "Back & Neck", value: 28 },
  { name: "Sports Injury", value: 16 },
  { name: "Post-Surgery", value: 14 },
  { name: "Elderly Care", value: 13 },
  { name: "Neuro Rehab", value: 9 },
  { name: "Other", value: 20 },
];

export const physioPerformance = [
  { name: "P. Nair", sessions: 142, rating: 4.9 },
  { name: "A. Mehta", sessions: 128, rating: 4.8 },
  { name: "D. Fernandes", sessions: 119, rating: 4.8 },
  { name: "S. Khan", sessions: 96, rating: 4.9 },
  { name: "R. Iyer", sessions: 84, rating: 4.7 },
  { name: "M. Kapoor", sessions: 77, rating: 5.0 },
];

export const physioEarningsWeek = [
  { d: "Mon", amount: 3200 },
  { d: "Tue", amount: 4100 },
  { d: "Wed", amount: 2700 },
  { d: "Thu", amount: 4800 },
  { d: "Fri", amount: 3900 },
  { d: "Sat", amount: 5200 },
  { d: "Sun", amount: 1800 },
];

export const physioPayouts = [
  { id: "PO-1042", date: "28 Mar 2025", amount: 18400, status: "Paid" },
  { id: "PO-1031", date: "21 Mar 2025", amount: 21250, status: "Paid" },
  { id: "PO-1019", date: "14 Mar 2025", amount: 17900, status: "Paid" },
  { id: "PO-1007", date: "07 Mar 2025", amount: 19600, status: "Paid" },
];

export const postureMetrics = [
  { key: "shoulder", label: "Shoulder Alignment", score: 78, note: "Mild right shoulder elevation (≈1.2cm)", tone: "warning" as const },
  { key: "spine", label: "Spine Alignment", score: 85, note: "Neutral curvature with slight thoracic flexion", tone: "success" as const },
  { key: "pelvic", label: "Pelvic Alignment", score: 88, note: "Balanced pelvic tilt", tone: "success" as const },
  { key: "head", label: "Head Position", score: 74, note: "Slight forward head posture (≈3cm)", tone: "warning" as const },
  { key: "symmetry", label: "Body Symmetry", score: 84, note: "Overall symmetry appears balanced", tone: "success" as const },
];

export const postureInsights = [
  { tone: "warning" as const, text: "Slight forward head posture detected." },
  { tone: "warning" as const, text: "Mild shoulder asymmetry indicated." },
  { tone: "success" as const, text: "Overall alignment appears balanced." },
  { tone: "success" as const, text: "Pelvic position looks stable in both views." },
];

export const postureRecs = {
  exercises: ["Chin tucks – 3 × 10", "Scapular retraction – 3 × 12", "Wall angels – 2 × 10", "Bird-dog – 3 × 30s"],
  stretches: ["Doorway pec stretch – 2 × 40s", "Upper trapezius stretch – 2 × 30s", "Hip flexor stretch – 2 × 45s", "Thoracic extension over chair – 2 × 8"],
  tips: ["Raise your screen to eye level", "Stand and move every 45 minutes", "Keep elbows at 90° while typing", "Sleep with a supportive pillow height"],
};
