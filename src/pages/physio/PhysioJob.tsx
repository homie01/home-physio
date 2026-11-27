import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, FileText, MapPin, MessageSquare, Navigation, Phone, Stethoscope } from "lucide-react";
import { Avatar, Badge, EmptyState } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { MobileHeader, jobLabel, jobTone } from "@/components/physio/Mobile";
import { usePhysioStore } from "@/store/usePhysioStore";
import { toast } from "@/store/useToastStore";
import { formatDate, inr } from "@/utils/format";

export default function PhysioJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = usePhysioStore((s) => s.jobs.find((j) => j.id === id));
  const { setStatus, accept } = usePhysioStore();
  const [contact, setContact] = useState(false);
  if (!job) return <div className="p-6"><MobileHeader back="/physio/bookings" title="Booking" /><EmptyState icon={<Stethoscope className="h-5 w-5" />} title="Booking not found" /></div>;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`;
  const Section = ({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) => (
    <div className="flex gap-3 py-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sage text-forest"><Icon className="h-[18px] w-[18px]" /></span><div className="min-w-0"><div className="text-xs font-semibold text-muted">{label}</div><div className="mt-0.5 text-[15px] font-medium leading-snug">{children}</div></div></div>
  );

  const cta = () => {
    switch (job.status) {
      case "request": return <Button size="lg" full onClick={() => { accept(job.id); toast("Booking accepted"); }}>Accept request</Button>;
      case "accepted": return <Button size="lg" full leftIcon={<Navigation className="h-[18px] w-[18px]" />} onClick={() => { setStatus(job.id, "traveling"); navigate(`/physio/travel/${job.id}`); }}>Start Travel</Button>;
      case "traveling": return <Button size="lg" full onClick={() => navigate(`/physio/travel/${job.id}`)}>Resume travel</Button>;
      case "arrived": return <Button size="lg" full onClick={() => navigate(`/physio/arrival/${job.id}`)}>Verify arrival OTP</Button>;
      case "session": return <Button size="lg" full onClick={() => navigate(`/physio/session/${job.id}`)}>Return to session</Button>;
      case "completed": return <Button size="lg" full variant="soft" onClick={() => navigate(`/physio/done/${job.id}`)}>View session summary</Button>;
      default: return null;
    }
  };

  return (
    <div className="flex-1 pb-28">
      <MobileHeader back="/physio/bookings" title="Booking details" right={<Badge tone={jobTone(job.status)}>{jobLabel[job.status]}</Badge>} />
      <div className="px-4 pt-4">
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
          <Avatar name={job.patient.name} size={56} />
          <div className="flex-1"><div className="font-display text-lg font-bold">{job.patient.name}</div><div className="text-[13px] text-muted">{job.patient.age} yrs · Booking {job.id}</div></div>
          <div className="text-right"><div className="num text-lg text-forest">{inr(job.earnings)}</div><div className="text-[11px] text-muted">earnings</div></div>
        </div>
        <div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white px-4">
          <Section icon={Stethoscope} label="Service type">{job.service}</Section>
          <Section icon={CalendarDays} label="Appointment schedule">{formatDate(job.date, { weekday: "long", day: "numeric", month: "short" })} · {job.time}</Section>
          <Section icon={MapPin} label="Address"><span>{job.address}</span><span className="mt-0.5 block text-[13px] font-normal text-muted">{job.landmark} · {job.distanceKm} km away</span></Section>
          <Section icon={Phone} label="Contact"><span className="num">{job.patient.phone}</span></Section>
          <Section icon={FileText} label="Special notes"><span className="font-normal text-ink/80">{job.notes}</span></Section>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button variant="soft" size="lg" href={mapsUrl} leftIcon={<MapPin className="h-4 w-4" />}>Open in Maps</Button>
          <Button variant="soft" size="lg" leftIcon={<Phone className="h-4 w-4" />} onClick={() => setContact(true)}>Contact</Button>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 p-4 backdrop-blur">{cta()}</div>

      <Modal open={contact} onClose={() => setContact(false)} size="sm" title={`Contact ${job.patient.name.split(" ")[0]}`}>
        <div className="grid gap-3">
          <Button size="lg" leftIcon={<Phone className="h-4 w-4" />} onClick={() => { setContact(false); toast("Calling patient… (simulated)", "info"); }}>Call {job.patient.phone}</Button>
          <Button size="lg" variant="soft" leftIcon={<MessageSquare className="h-4 w-4" />} onClick={() => { setContact(false); toast("Message sent: “I’m on my way.” (simulated)", "info"); }}>Send “I’m on my way”</Button>
        </div>
      </Modal>
    </div>
  );
}
