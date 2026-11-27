import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Download, MapPin, Navigation, Stethoscope } from "lucide-react";
import { Avatar, Badge, Photo, ProgressBar, Skeleton, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { AreaTrend } from "@/components/charts/ChartKit";
import { BookingDetailModal } from "@/components/client/BookingDetail";
import { useDataStore } from "@/store/useDataStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useFakeLoading } from "@/hooks";
import { recoveryProgress } from "@/data/mockAnalytics";
import { exercises } from "@/data/mockContent";
import { sessionReports } from "@/data/mockBookings";
import { formatDate, greeting } from "@/utils/format";
import { toast } from "@/store/useToastStore";
import { downloadSessionReport } from "@/utils/files";
import type { Booking } from "@/types";

export default function Overview() {
  const loading = useFakeLoading(550);
  const user = useAuthStore((s) => s.user);
  const bookings = useDataStore((s) => s.bookings).filter((b) => b.patientId === "u-alex");
  const physios = useDataStore((s) => s.physios);
  const services = useDataStore((s) => s.services);
  const [detail, setDetail] = useState<Booking | null>(null);

  const upcoming = bookings.filter((b) => !["Completed", "Cancelled"].includes(b.status)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const completed = bookings.filter((b) => b.status === "Completed").sort((a, b) => b.date.localeCompare(a.date));
  const physio = physios.find((p) => p.id === upcoming?.physioId);
  const service = services.find((s) => s.id === upcoming?.serviceId);
  const firstName = (user?.name ?? "Alex").split(" ")[0];

  if (loading)
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-60 lg:col-span-2" /><Skeleton className="h-60" /></div>
        <div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-72 lg:col-span-2" /><Skeleton className="h-72" /></div>
      </div>
    );

  const activities = [
    { t: "Session completed with Dr. Priya Nair", d: "4 days ago" },
    { t: "Exercise plan updated — 2 new exercises", d: "4 days ago" },
    { t: "Posture assessment score improved to 82", d: "1 week ago" },
    { t: "Payment of ₹1,062 received via UPI", d: "1 week ago" },
  ];

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-[28px] md:text-[34px]">{greeting()}, {firstName}</h1>
        <p className="mt-1 text-muted">You’re 84% of the way through your lower back recovery plan. Keep going.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="surface overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-6 py-3.5">
            <span className="eyebrow">Upcoming appointment</span>
            {upcoming && <Badge tone={statusTone(upcoming.status)} dot>{upcoming.status}</Badge>}
          </div>
          {upcoming ? (
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar src={physio?.image} name={physio?.name ?? "—"} size={60} />
                <div>
                  <h3 className="text-xl">{physio?.name ?? "Awaiting assignment"}</h3>
                  <p className="text-sm text-muted">{physio?.qualification} · {service?.title}</p>
                </div>
              </div>
              <dl className="mt-6 grid gap-5 sm:grid-cols-3">
                <div><dt className="text-xs text-muted">Date & time</dt><dd className="mt-1 flex items-center gap-1.5 font-display text-[15px] font-bold"><CalendarDays className="h-4 w-4 text-forest" />{formatDate(upcoming.date, { day: "numeric", month: "short" })}, {upcoming.time}</dd></div>
                <div><dt className="text-xs text-muted">Service</dt><dd className="mt-1 flex items-center gap-1.5 font-display text-[15px] font-bold"><Stethoscope className="h-4 w-4 text-forest" />{service?.title}</dd></div>
                <div><dt className="text-xs text-muted">Location</dt><dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold"><MapPin className="h-4 w-4 shrink-0 text-forest" />Indiranagar, Bengaluru</dd></div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Button variant="soft" onClick={() => setDetail(upcoming)}>View Details</Button>
                {upcoming.status === "En Route" && (
                  <Button to={`/app/track/${upcoming.id}`} leftIcon={<Navigation className="h-4 w-4" />}>Track Physiotherapist</Button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center"><p className="text-muted">No upcoming appointments.</p><Button to="/app/book" className="mt-4">Book a Session</Button></div>
          )}
        </section>

        <section className="surface p-6">
          <div className="eyebrow">Active treatment plan</div>
          <h3 className="mt-3 text-xl">Lower Back Rehabilitation</h3>
          <p className="mt-1 text-sm text-muted">Week 6 of 8 · Dr. Priya Nair</p>
          <ProgressBar value={75} className="mt-5 h-2" />
          <div className="mt-2 flex justify-between text-xs text-muted"><span>75% complete</span><span>9 of 12 sessions</span></div>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex justify-between"><span className="text-muted">Pain score</span><b className="num">2/10</b></li>
            <li className="flex justify-between"><span className="text-muted">Next review</span><b className="num">in 3 days</b></li>
          </ul>
        </section>

        <section className="surface p-6 lg:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-lg">Recovery progress</h3>
            <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-semibold text-forest">+52 pts in 8 weeks</span>
          </div>
          <p className="mb-4 text-sm text-muted">Functional recovery score based on your mobility assessments.</p>
          <AreaTrend data={recoveryProgress} xKey="week" series={[{ key: "score", name: "Recovery score" }]} yDomain={[0, 100]} height={240} />
        </section>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <div className="surface p-6">
            <div className="text-[13px] font-medium text-muted">Total sessions</div>
            <div className="num mt-2 text-[40px] leading-none">12</div>
            <p className="mt-2 text-xs text-muted">{completed.length} completed in the last 30 days</p>
          </div>
          <div className="surface p-6">
            <div className="text-[13px] font-medium text-muted">Recovery progress</div>
            <div className="num mt-2 text-[40px] leading-none">84<span className="text-xl text-muted">%</span></div>
            <ProgressBar value={84} className="mt-3" tone="success" />
          </div>
        </div>

        <section className="surface p-6">
          <h3 className="mb-4 text-lg">Recent activity</h3>
          <ol className="relative space-y-5 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-line">
            {activities.map((a) => (
              <li key={a.t} className="relative pl-6 text-sm"><span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2 border-forest bg-white" /><div className="font-medium">{a.t}</div><div className="text-xs text-muted">{a.d}</div></li>
            ))}
          </ol>
        </section>

        <section className="surface p-6">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-lg">Recommended exercises</h3><Link to="/app/exercises" className="text-[13px] font-bold text-forest hover:underline">All</Link></div>
          <ul className="space-y-3">
            {exercises.slice(0, 3).map((e) => (
              <li key={e.id} className="flex items-center gap-3">
                <Photo src={e.image} alt={e.title} className="h-14 w-16 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{e.title}</div><div className="text-xs text-muted">{e.duration} · {e.reps}</div></div>
                <ArrowRight className="h-4 w-4 text-muted" />
              </li>
            ))}
          </ul>
        </section>

        <section className="surface p-6">
          <h3 className="mb-4 text-lg">Recent session reports</h3>
          <ul className="divide-y divide-line">
            {completed.filter((c) => sessionReports[c.id]).slice(0, 3).map((c) => {
              const p = physios.find((x) => x.id === c.physioId);
              return (
                <li key={c.id} className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0"><div className="truncate text-sm font-semibold">{services.find((s) => s.id === c.serviceId)?.title}</div><div className="text-xs text-muted">{formatDate(c.date)} · {p?.name}</div></div>
                  <button
                    aria-label="Download report"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line text-forest hover:bg-sage"
                    onClick={async () => {
                      const r = sessionReports[c.id];
                      await downloadSessionReport({ bookingId: c.id, patient: c.patientName, physio: p?.name ?? "", service: services.find((s) => s.id === c.serviceId)?.title ?? "", date: formatDate(c.date), duration: `${c.durationMin} min`, observations: r.observations, treatment: r.treatment, progress: r.progress, exercises: r.exercises, next: r.nextAppointment });
                      toast("Sample report downloaded");
                    }}
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <BookingDetailModal booking={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
