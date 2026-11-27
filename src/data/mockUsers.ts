import type { Patient, Role, SavedAddress } from "@/types";
import { IMG } from "@/utils/images";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  title: string;
}

export const demoUsers: Record<Role, DemoUser> = {
  patient: { id: "u-alex", name: "Alex Morgan", email: "alex.morgan@example.com", role: "patient", avatar: IMG.alex, title: "Patient" },
  physio: { id: "p1", name: "Dr. Priya Nair", email: "priya.nair@homephysio.in", role: "physio", avatar: IMG.p1, title: "Physiotherapist" },
  admin: { id: "u-admin", name: "Neha Rao", email: "neha.rao@homephysio.in", role: "admin", avatar: IMG.p3, title: "Operations Lead" },
};

export const savedAddresses: SavedAddress[] = [
  { id: "a1", label: "Home", full: "42, Lakeview Residency, 5th Cross, Indiranagar", unit: "Flat 304", landmark: "Opp. Metro Station", city: "Bengaluru", pincode: "560038", pin: { x: 86, y: 22 } },
  { id: "a2", label: "Office", full: "WeWork Galaxy, Residency Road", unit: "Floor 6", landmark: "Near Brigade Tower", city: "Bengaluru", pincode: "560025", pin: { x: 48, y: 46 } },
  { id: "a3", label: "Other", full: "17, Green Meadows, Whitefield Main Road", unit: "Villa 17", landmark: "Behind Forum Mall", city: "Bengaluru", pincode: "560066", pin: { x: 24, y: 74 } },
];

export const medicalProfile = {
  age: 34,
  gender: "Male",
  height: "178 cm",
  weight: "76 kg",
  blood: "O+",
  conditions: ["Lower back pain (L4–L5)", "Mild forward head posture"],
  allergies: ["Penicillin"],
  medications: ["Ibuprofen 400mg (as needed)"],
  emergency: { name: "Jordan Morgan", relation: "Spouse", phone: "+91 98765 43210" },
  goals: ["Pain-free sitting for 8+ hours", "Return to weekend cycling"],
};

export const mockPatients: Patient[] = [
  { id: "u-alex", name: "Alex Morgan", email: "alex.morgan@example.com", city: "Bengaluru", sessions: 12, joined: "Jan 2025", condition: "Lower back pain", status: "Active" },
  { id: "u2", name: "Ananya Rao", email: "ananya.rao@example.com", city: "Bengaluru", sessions: 8, joined: "Feb 2025", condition: "Frozen shoulder", status: "Active" },
  { id: "u3", name: "Vikram Singh", email: "vikram.s@example.com", city: "Bengaluru", sessions: 15, joined: "Dec 2024", condition: "ACL reconstruction", status: "Active" },
  { id: "u4", name: "Meena Pillai", email: "meena.p@example.com", city: "Bengaluru", sessions: 22, joined: "Oct 2024", condition: "Post hip replacement", status: "Active" },
  { id: "u5", name: "Rahul Desai", email: "rahul.d@example.com", city: "Bengaluru", sessions: 3, joined: "Mar 2025", condition: "Cervical spondylosis", status: "Active" },
  { id: "u6", name: "Sunita Joshi", email: "sunita.j@example.com", city: "Bengaluru", sessions: 1, joined: "Mar 2025", condition: "Knee osteoarthritis", status: "Inactive" },
  { id: "u7", name: "Farhan Ali", email: "farhan.a@example.com", city: "Bengaluru", sessions: 9, joined: "Jan 2025", condition: "Ankle sprain", status: "Active" },
  { id: "u8", name: "Lakshmi Menon", email: "lakshmi.m@example.com", city: "Bengaluru", sessions: 30, joined: "Aug 2024", condition: "Parkinson's rehab", status: "Active" },
  { id: "u9", name: "Tom Fernandez", email: "tom.f@example.com", city: "Bengaluru", sessions: 5, joined: "Feb 2025", condition: "Tennis elbow", status: "Active" },
  { id: "u10", name: "Divya Krishnan", email: "divya.k@example.com", city: "Bengaluru", sessions: 2, joined: "Mar 2025", condition: "Posture correction", status: "Inactive" },
];
