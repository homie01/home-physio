import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Headset, Info, MapPinOff, Phone, ShieldCheck, TrafficCone } from "lucide-react";
import { MockMap } from "@/components/tracking/MockMap";
import { Avatar, Badge, EmptyState, Rating } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { useSimulatedTrip } from "@/hooks";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { TIMELINE_STAGES, TRACK_ROUTE, TRIP } from "@/data/mockTracking";
import { cn } from "@/utils/cn";
import { DEMO_ARRIVAL_OTP } from "@/store/usePhysioStore";

export default function Tracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const booking = useDataStore((s) => s.bookings.find((b) => b.id === id));
  const physio = useDataStore((s) => s.physios.find((p) => p.id === booking?.physioId));
  const service = useDataStore((s) => s.services.find((s) => s.id === booking?.serviceId));
  const update = useDataStore((s) => s.updateBooking);
  const trip = useSimulatedTrip({ route: TRACK_ROUTE, seconds: TRIP.demoSeconds, totalMinutes: TRIP.totalMinutes, totalKm: TRIP.totalKm, initial: 0.04 });
  const [started, setStarted] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const notified = useRef(false);

  useEffect(() => {
    if (trip.arrived && !notified.current) {
      notified.current = true;
      toast("Your physiotherapist has arrived", "success");
    }
  }, [trip.arrived]);

  if (!booking || !physio)
    return <EmptyState icon={<MapPinOff className="h-5 w-5" />} title="Booking not found" text="We couldn’t find live tracking for this booking." action={<Button to="/app/appointments">My Appointments</Button>} />;

  const stage = started ? 4 : trip.arrived ? 3 : 2;

  if (trip.arrived) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl py-6 text-center">
        <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest text-white">
          <Check className="h-8 w-8" strokeWidth={3} />
        </motion.div>
        <h1 className="mt-6 text-[30px]">{started ? "Your session has started" : "Your physiotherapist has arrived"}</h1>
        <p className="mt-2 text-muted">{physio.name} is at your door. {started ? "Wishing you a productive session." : "Share the code below to securely begin your session."}</p>
        <div className="surface mt-8 p-8">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Arrival OTP</div>
          <div className="mt-4 flex justify-center gap-3">
            {DEMO_ARRIVAL_OTP.split("").map((d, i) => (
              <motion.span key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }} className="num grid h-16 w-14 place-items-center rounded-xl border border-line bg-canvas text-[32px]">{d}</motion.span>
            ))}
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-[13px] text-muted"><ShieldCheck className="h-4 w-4 text-forest" /> Only share this code with {physio.name.split(" ")[1]} when they are at your door.</p>
        </div>
        <p className="mt-4 text-xs text-muted">Demo OTP — in production this code is unique to each booking.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!started ? (
            <Button size="lg" onClick={() => { setStarted(true); update(booking.id, { status: "In Progress" }); toast("Session started", "success"); }}>Simulate: physio verified OTP</Button>
          ) : (
            <Button size="lg" onClick={() => navigate("/app/appointments")}>Go to appointments</Button>
          )}
          <Button size="lg" variant="soft" onClick={() => setSupportOpen(true)}>Contact support</Button>
        </div>
        <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
      </motion.div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/app/appointments" className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-forest"><ArrowLeft className="h-4 w-4" /> Appointments</Link>
          <h1 className="text-[26px] md:text-[30px]">Live tracking</h1>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[#F0DFBC] bg-[#FDF8EC] px-3 py-2 text-[13px] text-[#7A5A1F]"><Info className="h-4 w-4 shrink-0" /> Map, location and ETA are simulated for this demo.</div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[7fr_3fr]">
        <div className="surface relative overflow-hidden">
          <MockMap
            className="h-[420px] md:h-[600px]"
            route={trip.remaining}
            travelled={trip.travelled}
            markers={[
              { id: "o", pos: TRACK_ROUTE[0], kind: "origin", label: TRIP.startLabel },
              { id: "d", pos: TRACK_ROUTE[TRACK_ROUTE.length - 1], kind: "patient", label: "Your location" },
              { id: "p", pos: trip.point, kind: "physio" },
            ]}
            overlay={
              <>
                <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center gap-3">
                  <div className="rounded-xl bg-white px-4 py-3 shadow-lift">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Arriving in</div>
                    <div className="num text-[30px] leading-none"><AnimatePresence mode="popLayout"><motion.span key={trip.etaMin} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block">{trip.etaMin}</motion.span></AnimatePresence> <span className="text-base text-muted">min</span></div>
                  </div>
                  <div className="rounded-xl bg-white px-4 py-3 shadow-lift">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Distance left</div>
                    <div className="num text-[30px] leading-none">{trip.distanceKm.toFixed(1)} <span className="text-base text-muted">km</span></div>
                  </div>
                  {trip.traffic && <div className="flex items-center gap-1.5 rounded-lg bg-[#FDF8EC] px-3 py-2 text-xs font-semibold text-[#7A5A1F] shadow-soft"><TrafficCone className="h-4 w-4" /> Traffic ahead · ETA adjusted</div>}
                </div>
                <div className="absolute bottom-3 right-3"><Button size="sm" variant="soft" onClick={trip.skip}>Skip to arrival (demo)</Button></div>
              </>
            }
          />
        </div>

        <aside className="surface flex flex-col p-5">
          <div className="flex items-center gap-3">
            <Avatar src={physio.image} name={physio.name} size={56} />
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[17px]">{physio.name}</h3>
              <p className="truncate text-[13px] text-muted">{physio.qualification}</p>
              <Rating value={physio.rating} />
            </div>
            <button onClick={() => setCallOpen(true)} aria-label="Call physiotherapist" className="grid h-11 w-11 place-items-center rounded-full bg-forest text-white transition-colors hover:bg-forest-dark"><Phone className="h-[18px] w-[18px]" /></button>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
            <div><dt className="text-xs text-muted">Booking ID</dt><dd className="num mt-0.5">{booking.id}</dd></div>
            <div><dt className="text-xs text-muted">Status</dt><dd className="mt-0.5"><Badge tone="blue" dot>En Route</Badge></dd></div>
            <div className="col-span-2"><dt className="text-xs text-muted">Service</dt><dd className="mt-0.5 font-semibold">{service?.title} · {booking.time}</dd></div>
          </dl>
          <ol className="mt-5 space-y-0">
            {TIMELINE_STAGES.map((s, i) => {
              const done = i < stage;
              const current = i === stage;
              return (
                <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < TIMELINE_STAGES.length - 1 && <span className={cn("absolute left-[11px] top-6 h-[calc(100%-12px)] w-px", done ? "bg-forest" : "bg-line")} />}
                  <span className={cn("relative z-10 grid h-6 w-6 place-items-center rounded-full border-2 transition-colors", done ? "border-forest bg-forest text-white" : current ? "border-forest bg-white" : "border-line bg-white")}>
                    {done ? <Check className="h-3 w-3" strokeWidth={3.5} /> : current ? <span className="h-2 w-2 animate-pulse rounded-full bg-forest" /> : null}
                  </span>
                  <span className={cn("pt-0.5 text-sm", done || current ? "font-semibold text-ink" : "text-muted")}>{s}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 grid grid-cols-2 gap-2.5 pt-1 lg:mt-auto">
            <Button variant="outline" leftIcon={<Phone className="h-4 w-4" />} onClick={() => setCallOpen(true)}>Call</Button>
            <Button variant="soft" leftIcon={<Headset className="h-4 w-4" />} onClick={() => setSupportOpen(true)}>Support</Button>
          </div>
        </aside>
      </div>

      <Modal open={callOpen} onClose={() => setCallOpen(false)} size="sm" title="Call physiotherapist" footer={<><Button variant="soft" onClick={() => setCallOpen(false)}>Cancel</Button><Button leftIcon={<Phone className="h-4 w-4" />} onClick={() => { setCallOpen(false); toast(`Calling ${physio.name}… (simulated)`, "info"); }}>Call {physio.phone}</Button></>}>
        <p className="text-sm text-muted">Your number is masked for privacy. This is a simulated call — no phone call will be placed.</p>
      </Modal>
      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
}

function SupportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title="Contact support" footer={<><Button variant="soft" onClick={onClose}>Close</Button><Button onClick={() => { onClose(); toast("Support request sent. We’ll reach out shortly.", "success"); }}>Request a call back</Button></>}>
      <p className="text-sm text-muted">Our care team is available 7 days a week, 7am–10pm. Need help with this visit? Request a call back and we’ll get in touch within minutes.</p>
    </Modal>
  );
}
