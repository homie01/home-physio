import type { Service } from "@/types";
import { IMG } from "@/utils/images";

export const mockServices: Service[] = [
  { id: "s1", title: "Back & Neck Pain", short: "Targeted relief for chronic and acute spinal pain through manual therapy and guided movement.", description: "Assessment-led treatment for lower back pain, sciatica, cervical stiffness and desk-related strain.", image: IMG.back, price: 900, duration: 60, enabled: true },
  { id: "s2", title: "Sports Injury Rehabilitation", short: "Structured return-to-play programmes for ligament, muscle and tendon injuries.", description: "Progressive loading, mobility work and sport-specific conditioning to get you back safely.", image: IMG.sports, price: 1200, duration: 60, enabled: true },
  { id: "s3", title: "Post-Surgery Recovery", short: "Safe, paced rehabilitation after joint replacement, fracture fixation or ligament repair.", description: "Coordinated with your surgeon's protocol to restore range of motion, strength and confidence.", image: IMG.surgery, price: 1400, duration: 60, enabled: true },
  { id: "s4", title: "Elderly Care Physiotherapy", short: "Gentle balance, strength and mobility care designed for independent living.", description: "Falls-prevention, gait training and joint care delivered with patience in familiar surroundings.", image: IMG.elderly, price: 1000, duration: 45, enabled: true },
  { id: "s5", title: "Neurological Rehabilitation", short: "Specialist support for stroke, Parkinson's and other neurological conditions.", description: "Task-specific retraining, coordination and functional independence programmes.", image: IMG.neuro, price: 1600, duration: 60, enabled: true },
  { id: "s6", title: "Orthopaedic Physiotherapy", short: "Evidence-based care for shoulders, knees, hips and chronic joint conditions.", description: "Manual therapy, taping and strengthening for osteoarthritis, frozen shoulder and more.", image: IMG.ortho, price: 1100, duration: 60, enabled: true },
  { id: "s7", title: "Posture Correction", short: "Restore healthy alignment with ergonomic coaching and corrective exercise.", description: "Postural assessment, ergonomic advice and a tailored plan for long-term change.", image: IMG.posture, price: 800, duration: 45, enabled: true },
  { id: "s8", title: "Mobility & Strength Recovery", short: "Rebuild everyday movement, flexibility and strength after illness or inactivity.", description: "Graded exercise programmes that rebuild capacity at a pace that suits you.", image: IMG.mobility, price: 950, duration: 45, enabled: true },
];

export const serviceById = (list: Service[], id: string) => list.find((s) => s.id === id);
