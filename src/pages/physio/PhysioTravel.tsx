import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, Navigation, Radio } from "lucide-react";
import { MockMap } from "@/components/tracking/MockMap";
import { Avatar } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { useSimulatedTrip } from "@/hooks";
import { usePhysioStore } from "@/store/usePhysioStore";
import { useDataStore } from "@/store/useDataStore";
import { PHYSIO_JOB_ROUTE } from "@/data/mockTracking";
import { toast } from "@/store/useToastStore";

export default function PhysioTravel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = usePhysioStore((s) => s.jobs.find((j) => j.id === id));
  const setStatus = usePhysioStore((s) => s.setStatus);
  const updateBooking = useDataStore((s) => s.updateBooking);
  const trip = useSimulatedTrip({ route: PHYSIO_JOB_ROUTE, seconds: 40, totalMinutes: 14, totalKm: job?.distanceKm ?? 4.2 });
  const told = useRef(false);

  useEffect(() => {
    if (job?.bookingId) updateBooking(job.bookingId, { status: "En Route" });
  }, [job?.bookingId, updateBooking]);

  useEffect(() => {
    if (trip.arrived && !told.current) {
      told.current = true;
      setStatus(id!, "arrived");
      toast("You’ve reached the destination", "success");
    }
  }, [trip.arrived, id, setStatus]);

  if (!job) return null;

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="relative min-h-[400px] flex-1">
        <MockMap
          className="absolute inset-0"
          route={trip.remaining}
          travelled={trip.travelled}
          markers={[
            { id: "o", pos: PHYSIO_JOB_ROUTE[0], kind: "origin" },
            { id: "d", pos: PHYSIO_JOB_ROUTE[PHYSIO_JOB_ROUTE.length - 1], kind: "patient", label: job.patient.name.split(" ")[0] },
            { id: "me", pos: trip.point, kind: "physio" },
          ]}
          simulatedLabel="Simulated navigation"
        />
        <button onClick={() => navigate(`/physio/job/${job.id}`)} aria-label="Back" className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white shadow-lift"><ChevronLeft className="h-6 w-6" /></button>
        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-3.5 py-2.5 text-xs font-semibold text-white shadow-lift">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-mint" /></span>
          <Radio className="h-3.5 w-3.5" /> Location Sharing Active
        </motion.div>
      </div>

      <div className="relative z-10 -mt-6 rounded-t-3xl border-t border-line bg-white p-5 pb-6 shadow-pop">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <div className="grid grid-cols-2 divide-x divide-line text-center">
          <div><div className="text-xs font-semibold uppercase tracking-wider text-muted">ETA</div><div className="num mt-1 text-[32px] leading-none">{trip.etaMin}<span className="text-base text-muted"> min</span></div></div>
          <div><div className="text-xs font-semibold uppercase tracking-wider text-muted">Distance</div><div className="num mt-1 text-[32px] leading-none">{trip.distanceKm.toFixed(1)}<span className="text-base text-muted"> km</span></div></div>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-canvas p-3">
          <Avatar name={job.patient.name} size={42} />
          <div className="min-w-0 flex-1"><div className="truncate font-display text-sm font-bold">{job.patient.name} · {job.service}</div><div className="truncate text-xs text-muted">{job.address}</div></div>
        </div>
        {trip.arrived ? (
          <Button size="lg" full className="mt-4" onClick={() => navigate(`/physio/arrival/${job.id}`)}>I’ve Arrived · Enter OTP</Button>
        ) : (
          <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
            <Button size="lg" variant="soft" disabled leftIcon={<Navigation className="h-4 w-4" />}>Navigating to patient…</Button>
            <Button size="lg" variant="ghost" onClick={trip.skip}>Skip</Button>
          </div>
        )}
        <p className="mt-3 text-center text-[11px] text-muted">Route, ETA and location sharing are simulated in this demo.</p>
      </div>
    </div>
  );
}
