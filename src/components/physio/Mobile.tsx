import { useRef, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Clock, MapPin } from "lucide-react";
import { Avatar, Badge } from "@/components/common/ui";
import { cn } from "@/utils/cn";
import { formatDay, inr } from "@/utils/format";
import type { JobStatus, PhysioJob } from "@/store/usePhysioStore";

export function MobileHeader({ title, back, right, transparent }: { title?: string; back?: string | true; right?: ReactNode; transparent?: boolean }) {
  const navigate = useNavigate();
  return (
    <div className={cn("sticky top-0 z-20 flex h-14 items-center gap-2 px-4 backdrop-blur", transparent ? "bg-transparent" : "border-b border-line bg-canvas/90")}>
      {back && (
        <button onClick={() => (back === true ? navigate(-1) : navigate(back))} aria-label="Back" className="-ml-2 grid h-10 w-10 place-items-center rounded-full hover:bg-sage">
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      <h1 className="flex-1 truncate font-display text-[17px] font-bold">{title}</h1>
      {right}
    </div>
  );
}

export const jobTone = (s: JobStatus) =>
  s === "completed" ? "green" : s === "request" ? "amber" : s === "rejected" || s === "expired" ? "red" : s === "accepted" ? "mint" : "blue";
export const jobLabel: Record<JobStatus, string> = { request: "New request", accepted: "Accepted", traveling: "On the way", arrived: "Arrived", session: "In session", completed: "Completed", rejected: "Rejected", expired: "Expired" };

export function JobCard({ job, onClick }: { job: PhysioJob; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full rounded-2xl border border-line bg-white p-4 text-left shadow-soft transition-transform active:scale-[0.99]">
      <div className="flex items-start gap-3">
        <Avatar name={job.patient.name} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="truncate font-display text-[15px] font-bold">{job.patient.name}</div>
            <Badge tone={jobTone(job.status)}>{jobLabel[job.status]}</Badge>
          </div>
          <div className="truncate text-[13px] text-muted">{job.service}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[13px]">
        <span className="inline-flex items-center gap-1.5 text-muted"><Clock className="h-3.5 w-3.5" />{formatDay(job.date)}, {job.time}</span>
        <span className="inline-flex items-center gap-1 text-muted"><MapPin className="h-3.5 w-3.5" />{job.distanceKm} km</span>
        <span className="num text-ink">{inr(job.earnings)}</span>
      </div>
    </button>
  );
}

export function OtpInput({ value, onChange, error, disabled }: { value: string[]; onChange: (v: string[]) => void; error?: boolean; disabled?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (i: number, d: string) => {
    const next = [...value];
    next[i] = d;
    onChange(next);
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 3) refs.current[i + 1]?.focus();
  };
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4).split("");
    if (!digits.length) return;
    e.preventDefault();
    onChange([0, 1, 2, 3].map((i) => digits[i] ?? ""));
    refs.current[Math.min(digits.length, 3)]?.focus();
  };
  return (
    <div className={cn("flex justify-center gap-3", error && "animate-[shake_0.35s]")}>
      <style>{`@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`}</style>
      {value.map((v, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={v}
          disabled={disabled}
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            set(i, d);
            if (d && i < 3) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={onPaste}
          className={cn("num h-16 w-14 rounded-xl border-2 bg-white text-center text-[28px] outline-none transition-colors focus:border-forest", error ? "border-danger" : v ? "border-forest" : "border-line")}
        />
      ))}
    </div>
  );
}
