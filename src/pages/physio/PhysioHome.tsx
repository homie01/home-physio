import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BellRing, CalendarCheck2, CheckCircle2, Clock, IndianRupee, MapPin, Stethoscope, TrendingUp } from "lucide-react";
import { Avatar, Toggle } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { JobCard } from "@/components/physio/Mobile";
import { useAuthStore } from "@/store/useAuthStore";
import { REQUEST_WINDOW_MS, usePhysioStore, type PhysioJob } from "@/store/usePhysioStore";
import { useCountdown } from "@/hooks";
import { toast } from "@/store/useToastStore";
import { greeting, inr, isoDay } from "@/utils/format";
import { cn } from "@/utils/cn";

function RequestCard({ job }: { job: PhysioJob }) {
  const navigate = useNavigate();
  const { accept, reject, expire } = usePhysioStore();
  const left = useCountdown(job.expiresAt);
  useEffect(() => {
    if (job.status === "request" && job.expiresAt && left === 0) expire(job.id);
  }, [left, job, expire]);
  const pct = (left * 1000 * 100) / REQUEST_WINDOW_MS;
  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-2xl border border-forest/25 bg-white shadow-lift">
      <div className="flex items-center justify-between bg-forest px-4 py-2.5 text-white">
        <span className="flex items-center gap-2 font-display text-sm font-bold"><BellRing className="h-4 w-4" /> New booking request</span>
        <span className="num rounded-full bg-white/15 px-2.5 py-0.5 text-sm">0:{String(left).padStart(2, "0")}</span>
      </div>
      <div className="h-1 bg-sage"><div className="h-full bg-warning transition-[width] duration-500 ease-linear" style={{ width: `${pct}%` }} /></div>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <Avatar name={job.patient.name} size={46} />
          <div className="flex-1"><div className="font-display text-base font-bold">{job.patient.name}</div><div className="text-[13px] text-muted">{job.service}</div></div>
          <div className="text-right"><div className="num text-xl text-forest">{inr(job.earnings)}</div><div className="text-[11px] text-muted">est. earnings</div></div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
          <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" /><div><dt className="text-muted">Location</dt><dd className="font-semibold leading-snug">{job.address.split(",").slice(-2).join(",").trim()}</dd></div></div>
          <div className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-forest" /><div><dt className="text-muted">Appointment</dt><dd className="font-semibold">Today, {job.time}</dd></div></div>
          <div className="col-span-2 text-muted"><span className="num text-ink">{job.distanceKm} km</span> from your current location</div>
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="soft" size="lg" onClick={() => { reject(job.id); toast("Request rejected", "info"); }}>Reject</Button>
          <Button size="lg" onClick={() => { accept(job.id); toast("Booking accepted", "success"); navigate(`/physio/job/${job.id}`); }}>Accept</Button>
        </div>
      </div>
    </motion.section>
  );
}

export default function PhysioHome() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { online, toggleOnline, jobs, extraEarnings, newRequest } = usePhysioStore();
  const request = jobs.find((j) => j.status === "request");
  const expired = jobs.find((j) => j.status === "expired");
  const today = jobs.filter((j) => j.date === isoDay(0) && ["accepted", "traveling", "arrived", "session", "completed"].includes(j.status));
  const completedToday = today.filter((j) => j.status === "completed").length + 4;
  const earnToday = 2400 + extraEarnings;

  return (
    <div className="px-4 pb-6 pt-5">
      <div className="mb-5 flex items-center gap-3">
        <Avatar src={user?.avatar} name={user?.name ?? "Priya"} size={46} />
        <div className="flex-1"><div className="text-[13px] text-muted">{greeting()}</div><div className="font-display text-xl font-bold leading-tight">{user?.name}</div></div>
      </div>

      <section className={cn("mb-5 flex items-center justify-between rounded-2xl p-5 transition-colors duration-300", online ? "bg-forest text-white" : "bg-white text-ink ring-1 ring-line")}>
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold"><span className={cn("h-2.5 w-2.5 rounded-full", online ? "bg-mint" : "bg-muted")} />{online ? "You’re Online" : "You’re Offline"}</div>
          <p className={cn("mt-1 text-[13px]", online ? "text-white/75" : "text-muted")}>{online ? "Receiving booking requests nearby" : "Go online to receive requests"}</p>
        </div>
        <Toggle checked={online} onChange={() => { toggleOnline(); toast(online ? "You’re now offline" : "You’re now online", "info"); }} size="lg" label="Availability" />
      </section>

      <section className="mb-5 grid grid-cols-2 gap-3">
        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-line bg-white p-4">
          <div><div className="text-[13px] text-muted">Today’s earnings</div><div className="num mt-1 text-[32px] leading-none">{inr(earnToday)}</div></div>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-sage text-forest"><IndianRupee className="h-5 w-5" /></span>
        </div>
        {[
          { l: "Appointments", v: today.length + 3, i: CalendarCheck2 },
          { l: "Completed", v: completedToday, i: CheckCircle2 },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl border border-line bg-white p-4"><s.i className="h-[18px] w-[18px] text-forest" /><div className="num mt-3 text-2xl leading-none">{s.v}</div><div className="mt-1 text-xs text-muted">{s.l} today</div></div>
        ))}
        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-line bg-white p-4">
          <div><div className="text-[13px] text-muted">This month</div><div className="num mt-1 text-2xl leading-none">{inr(68450 + extraEarnings)}</div></div>
          <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-xs font-bold text-success"><TrendingUp className="h-3.5 w-3.5" /> 12%</span>
        </div>
      </section>

      <h2 className="mb-3 font-display text-lg font-bold">Booking requests</h2>
      {!online ? (
        <div className="rounded-2xl border border-dashed border-line bg-white/60 p-6 text-center text-sm text-muted">You’re offline. Switch on availability to start receiving requests.</div>
      ) : request ? (
        <RequestCard key={request.id} job={request} />
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-white/60 p-6 text-center">
          <Stethoscope className="mx-auto h-6 w-6 text-forest" />
          <p className="mt-2 text-sm font-semibold">{expired ? "The last request expired" : "No pending requests"}</p>
          <p className="mt-0.5 text-xs text-muted">We’ll notify you as soon as a patient nearby books.</p>
          <Button size="sm" variant="outline" className="mt-4" onClick={() => { newRequest(); toast("New request received (simulated)", "info"); }}>Simulate new request</Button>
        </div>
      )}

      <h2 className="mb-3 mt-7 font-display text-lg font-bold">Today’s schedule</h2>
      <div className="space-y-3">
        {today.length === 0 && <p className="text-sm text-muted">No appointments scheduled for today.</p>}
        {today.map((j) => <JobCard key={j.id} job={j} onClick={() => navigate(`/physio/job/${j.id}`)} />)}
      </div>
    </div>
  );
}
