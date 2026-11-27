import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Dumbbell, NotebookPen, ShieldCheck, Square } from "lucide-react";
import { Avatar, Badge, Photo } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { TextAreaField } from "@/components/forms/Fields";
import { MobileHeader, OtpInput } from "@/components/physio/Mobile";
import { DEMO_ARRIVAL_OTP, usePhysioStore } from "@/store/usePhysioStore";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { exercises } from "@/data/mockContent";
import { hms, inr, mmss } from "@/utils/format";
import { cn } from "@/utils/cn";

/* ---------------- Arrival OTP ---------------- */
export function PhysioArrival() {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = usePhysioStore((s) => s.jobs.find((j) => j.id === id));
  const startSession = usePhysioStore((s) => s.startSession);
  const updateBooking = useDataStore((s) => s.updateBooking);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (otp.every(Boolean)) {
      if (otp.join("") === DEMO_ARRIVAL_OTP) {
        setVerified(true);
        setError(false);
      } else {
        setError(true);
        toast("Incorrect OTP. Please try again.", "danger");
        setTimeout(() => { setOtp(["", "", "", ""]); setError(false); }, 600);
      }
    }
  }, [otp]);

  if (!job) return null;
  return (
    <div className="flex flex-1 flex-col">
      <MobileHeader back={`/physio/job/${job.id}`} title="Arrival verification" />
      <div className="flex flex-1 flex-col items-center px-6 pt-10 text-center">
        <motion.div key={String(verified)} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("grid h-16 w-16 place-items-center rounded-full", verified ? "bg-forest text-white" : "bg-sage text-forest")}>
          {verified ? <CheckCircle2 className="h-8 w-8" /> : <ShieldCheck className="h-8 w-8" />}
        </motion.div>
        <h2 className="mt-6 text-[26px]">{verified ? "Arrival verified" : "Enter Patient Arrival OTP"}</h2>
        <p className="mt-2 max-w-xs text-sm text-muted">{verified ? `${job.patient.name} has confirmed your arrival. You can now begin the session.` : `Ask ${job.patient.name.split(" ")[0]} for the 4-digit code shown in their app.`}</p>
        <div className="mt-8"><OtpInput value={otp} onChange={setOtp} error={error} disabled={verified} /></div>
        {!verified && <p className="mt-6 rounded-lg bg-sage px-3 py-2 text-xs text-forest">Demo OTP: <b className="num">1234</b></p>}
      </div>
      <div className="p-5">
        {verified ? (
          <Button size="lg" full onClick={() => { startSession(job.id); if (job.bookingId) updateBooking(job.bookingId, { status: "In Progress" }); navigate(`/physio/session/${job.id}`); }}>Start Session</Button>
        ) : (
          <Button size="lg" full variant="soft" onClick={() => setOtp(["1", "2", "3", "4"])}>Autofill demo OTP</Button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Active session ---------------- */
export function PhysioSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, sessionStart, notes, assigned, saveNote, assignExercises, completeSession } = usePhysioStore();
  const updateBooking = useDataStore((s) => s.updateBooking);
  const job = jobs.find((j) => j.id === id);
  const [now, setNow] = useState(Date.now());
  const [noteOpen, setNoteOpen] = useState(false);
  const [exOpen, setExOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [draft, setDraft] = useState(notes[id ?? ""] ?? "");
  const [picked, setPicked] = useState<string[]>(assigned[id ?? ""] ?? []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!job) return null;
  const seconds = Math.max(0, Math.floor((now - (sessionStart[job.id] ?? now)) / 1000));
  const assignedList = exercises.filter((e) => (assigned[job.id] ?? []).includes(e.id));

  const end = () => {
    completeSession(job.id, seconds);
    if (job.bookingId) updateBooking(job.bookingId, { status: "Completed" });
    navigate(`/physio/done/${job.id}`);
  };

  return (
    <div className="pb-28">
      <MobileHeader title="Active session" right={<Badge tone="blue" dot>In session</Badge>} />
      <div className="px-4 pt-4">
        <div className="rounded-2xl bg-forest p-6 text-center text-white">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-mint">Session timer</div>
          <div className="num mt-2 text-[52px] leading-none tracking-tight">{hms(seconds)}</div>
          <div className="mt-2 text-[13px] text-white/70">{job.service}</div>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
          <Avatar name={job.patient.name} size={48} />
          <div className="flex-1"><div className="font-display font-bold">{job.patient.name}</div><div className="text-[13px] text-muted">{job.patient.age} yrs · {job.service}</div></div>
        </div>

        <section className="mt-3 rounded-2xl border border-line bg-white p-4">
          <div className="mb-2 flex items-center justify-between"><h3 className="text-[15px]">Treatment notes</h3><button onClick={() => { setDraft(notes[job.id] ?? ""); setNoteOpen(true); }} className="text-[13px] font-bold text-forest">{notes[job.id] ? "Edit" : "Add"}</button></div>
          <p className={cn("text-sm", notes[job.id] ? "text-ink/85" : "text-muted")}>{notes[job.id] || "No notes yet. Tap “Add Notes” to record observations and treatment."}</p>
        </section>
        <section className="mt-3 rounded-2xl border border-line bg-white p-4">
          <div className="mb-2 flex items-center justify-between"><h3 className="text-[15px]">Exercise assignment</h3><button onClick={() => { setPicked(assigned[job.id] ?? []); setExOpen(true); }} className="text-[13px] font-bold text-forest">Assign</button></div>
          {assignedList.length === 0 ? <p className="text-sm text-muted">No exercises assigned yet.</p> : (
            <ul className="space-y-2.5">{assignedList.map((e) => <li key={e.id} className="flex items-center gap-3"><Photo src={e.image} alt={e.title} className="h-11 w-14 rounded-md" /><div className="text-sm"><div className="font-semibold">{e.title}</div><div className="text-xs text-muted">{e.reps}</div></div></li>)}</ul>
          )}
        </section>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-2 border-t border-line bg-white/95 p-4 backdrop-blur">
        <Button variant="soft" leftIcon={<NotebookPen className="h-4 w-4" />} onClick={() => { setDraft(notes[job.id] ?? ""); setNoteOpen(true); }}>Notes</Button>
        <Button variant="soft" leftIcon={<Dumbbell className="h-4 w-4" />} onClick={() => setExOpen(true)}>Exercises</Button>
        <Button variant="danger" leftIcon={<Square className="h-3.5 w-3.5 fill-current" />} onClick={() => setEndOpen(true)}>End</Button>
      </div>

      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Treatment notes" footer={<><Button variant="soft" onClick={() => setNoteOpen(false)}>Cancel</Button><Button onClick={() => { saveNote(job.id, draft.trim()); setNoteOpen(false); toast("Notes saved"); }}>Save notes</Button></>}>
        <TextAreaField label="Observations & treatment performed" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="e.g. Reduced paraspinal tightness; performed soft tissue release…" rows={6} />
      </Modal>
      <Modal open={exOpen} onClose={() => setExOpen(false)} title="Assign exercises" description="Selected exercises appear in the patient’s plan." footer={<><Button variant="soft" onClick={() => setExOpen(false)}>Cancel</Button><Button onClick={() => { assignExercises(job.id, picked); setExOpen(false); toast(`${picked.length} exercises assigned`); }}>Assign {picked.length || ""}</Button></>}>
        <ul className="space-y-2">
          {exercises.map((e) => { const on = picked.includes(e.id); return (
            <li key={e.id}><button onClick={() => setPicked(on ? picked.filter((x) => x !== e.id) : [...picked, e.id])} className={cn("flex w-full items-center gap-3 rounded-xl border p-2.5 text-left", on ? "border-forest bg-sage/50" : "border-line")}>
              <Photo src={e.image} alt={e.title} className="h-12 w-16 rounded-md" /><div className="flex-1"><div className="text-sm font-semibold">{e.title}</div><div className="text-xs text-muted">{e.reps} · {e.difficulty}</div></div>
              <span className={cn("grid h-5 w-5 place-items-center rounded border", on ? "border-forest bg-forest text-white" : "border-line")}>{on && <CheckCircle2 className="h-3.5 w-3.5" />}</span>
            </button></li>
          ); })}
        </ul>
      </Modal>
      <Modal open={endOpen} onClose={() => setEndOpen(false)} size="sm" title="End this session?" footer={<><Button variant="soft" onClick={() => setEndOpen(false)}>Keep going</Button><Button variant="danger" onClick={end}>End session</Button></>}>
        <p className="text-sm text-muted">Session duration so far is <b className="num text-ink">{mmss(seconds)}</b>. Notes and exercises will be shared with the patient in their report.</p>
      </Modal>
    </div>
  );
}

/* ---------------- Completed ---------------- */
export function PhysioDone() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, notes, assigned, sessionSeconds } = usePhysioStore();
  const job = jobs.find((j) => j.id === id);
  if (!job) return null;
  return (
    <div className="flex flex-1 flex-col items-center px-6 pb-8 pt-16 text-center">
      <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 240, damping: 16 }} className="grid h-20 w-20 place-items-center rounded-full bg-forest text-white"><CheckCircle2 className="h-10 w-10" /></motion.div>
      <h2 className="mt-6 text-[28px]">Session completed</h2>
      <p className="mt-2 max-w-xs text-sm text-muted">Great work. The session report has been shared with {job.patient.name.split(" ")[0]}.</p>
      <div className="mt-8 w-full divide-y divide-line rounded-2xl border border-line bg-white text-left">
        {[["Patient", job.patient.name], ["Service", job.service], ["Duration", sessionSeconds[job.id] !== undefined ? mmss(sessionSeconds[job.id]) + " min" : "—"], ["Notes", notes[job.id] ? "Recorded" : "None"], ["Exercises assigned", String((assigned[job.id] ?? []).length)], ["Earnings", inr(job.earnings)]].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-3 text-sm"><span className="text-muted">{k}</span><span className="num max-w-[60%] truncate text-right font-sans font-semibold">{v}</span></div>
        ))}
      </div>
      <div className="mt-auto w-full pt-8"><Button size="lg" full onClick={() => navigate("/physio")}>Back to home</Button></div>
    </div>
  );
}
