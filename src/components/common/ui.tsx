import { useState, type ReactNode } from "react";
import { Star, Check } from "lucide-react";
import { cn } from "@/utils/cn";
import { initials } from "@/utils/format";

/* ---------- Logo ---------- */
export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-[19px] font-bold tracking-tight", light ? "text-white" : "text-ink", className)}>
      <span className={cn("grid h-8 w-8 place-items-center rounded-lg", light ? "bg-white text-forest" : "bg-forest text-white")}>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11.5 12 4l9 7.5" />
          <path d="M12 19.5c-3.2-2.2-5-3.9-5-6a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 2.1-1.8 3.8-5 6Z" />
        </svg>
      </span>
      Home Physio
    </span>
  );
}

/* ---------- Photo with fallback ---------- */
export function Photo({ src, alt, className, imgClassName }: { src: string; alt: string; className?: string; imgClassName?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-sage", className)}>
      {!failed && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn("h-full w-full object-cover", imgClassName)} />
      )}
    </div>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ src, name, size = 40, className, ring }: { src?: string; name: string; size?: number; className?: string; ring?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-sage font-display text-[13px] font-bold text-forest", ring && "ring-2 ring-white", className)}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {src && !failed ? <img src={src} alt={name} onError={() => setFailed(true)} className="h-full w-full object-cover object-top" /> : initials(name)}
    </span>
  );
}

/* ---------- Badge ---------- */
type Tone = "green" | "amber" | "red" | "gray" | "blue" | "mint";
const tones: Record<Tone, string> = {
  green: "bg-sage text-success",
  mint: "bg-mint/50 text-forest",
  amber: "bg-[#FBF1DE] text-[#A8731F]",
  red: "bg-[#FBE9E9] text-[#B94646]",
  gray: "bg-[#EFF2F0] text-muted",
  blue: "bg-[#E6F0F6] text-[#2F6A8C]",
};
export function Badge({ tone = "gray", children, dot, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export const statusTone = (s: string): Tone => {
  switch (s) {
    case "Completed": case "Paid": case "approved": case "Active": case "Resolved": case "published": case "Online": return "green";
    case "En Route": case "In Progress": case "In Progress ": return "blue";
    case "Confirmed": case "Open": return "mint";
    case "Pending": case "pending": case "flagged": case "Medium": case "Processing": return "amber";
    case "Cancelled": case "Failed": case "rejected": case "suspended": case "High": case "hidden": return "red";
    default: return "gray";
  }
};

/* ---------- Rating ---------- */
export function Rating({ value, count, size = 14 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
      <Star className="fill-warning text-warning" style={{ width: size, height: size }} />
      <span className="num">{value.toFixed(1)}</span>
      {count !== undefined && <span className="font-normal text-muted">({count.toLocaleString()})</span>}
    </span>
  );
}

export function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={cn("h-3.5 w-3.5", i < value ? "fill-warning text-warning" : "text-line")} />
      ))}
    </span>
  );
}

/* ---------- Toggle ---------- */
export function Toggle({ checked, onChange, label, size = "md" }: { checked: boolean; onChange: (v: boolean) => void; label?: string; size?: "md" | "lg" }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative shrink-0 rounded-full transition-colors duration-200", checked ? "bg-forest" : "bg-[#CBD6D0]", size === "lg" ? "h-8 w-14" : "h-6 w-11")}
    >
      <span className={cn("absolute top-0.5 rounded-full bg-white shadow transition-all duration-200", size === "lg" ? "h-7 w-7" : "h-5 w-5", checked ? (size === "lg" ? "left-[26px]" : "left-[22px]") : "left-0.5")} />
    </button>
  );
}

/* ---------- Progress ---------- */
export function ProgressBar({ value, tone = "forest", className }: { value: number; tone?: "forest" | "warning" | "success"; className?: string }) {
  const color = tone === "warning" ? "bg-warning" : tone === "success" ? "bg-success" : "bg-forest";
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-sage", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", color)} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

/* ---------- Skeleton / empty ---------- */
export const Skeleton = ({ className }: { className?: string }) => <div className={cn("skeleton", className)} />;

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-sage text-forest">{icon}</div>
      <h3 className="text-base">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------- Section heading ---------- */
export function PageHeader({ title, subtitle, action, eyebrow }: { title: string; subtitle?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="eyebrow mb-1.5">{eyebrow}</div>}
        <h1 className="text-[26px] md:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------- Segmented tabs ---------- */
export function Segmented<T extends string>({ options, value, onChange, className }: { options: readonly T[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn("inline-flex max-w-full overflow-x-auto rounded-lg border border-line bg-white p-0.5 hide-scrollbar", className)}>
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={cn("whitespace-nowrap rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition-colors", value === o ? "bg-forest text-white" : "text-muted hover:text-ink")}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/* ---------- Stat ---------- */
export function Stat({ label, value, hint, icon, className }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div className={cn("surface p-5", className)}>
      <div className="flex items-center justify-between text-muted">
        <span className="text-[13px] font-medium">{label}</span>
        {icon && <span className="text-forest">{icon}</span>}
      </div>
      <div className="num mt-2 text-[28px] leading-none text-ink">{value}</div>
      {hint && <div className="mt-2 text-xs text-muted">{hint}</div>}
    </div>
  );
}

/* ---------- Checklist item ---------- */
export function CheckRow({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-ink">
      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-sage text-forest">
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
      {children}
    </li>
  );
}

export function Disclaimer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-lg border border-[#F0DFBC] bg-[#FDF8EC] px-4 py-3 text-[13px] leading-relaxed text-[#7A5A1F]", className)}>{children}</div>;
}
