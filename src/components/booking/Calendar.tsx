import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { localIso } from "@/utils/format";

export function Calendar({ value, onChange, maxDays = 60 }: { value: string | null; onChange: (iso: string) => void; maxDays?: number }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const max = new Date(today);
  max.setDate(max.getDate() + maxDays);
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= max;

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-[15px]">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h4>
        <div className="flex gap-1">
          <button disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month" className="grid h-8 w-8 place-items-center rounded-md border border-line hover:bg-sage disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button disabled={!canNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month" className="grid h-8 w-8 place-items-center rounded-md border border-line hover:bg-sage disabled:opacity-40">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="py-1">{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const iso = localIso(d);
          const disabled = d < today || d > max;
          const selected = value === iso;
          const isToday = d.getTime() === today.getTime();
          return (
            <button
              key={i}
              disabled={disabled}
              onClick={() => onChange(iso)}
              aria-pressed={selected}
              className={cn(
                "num grid aspect-square place-items-center rounded-lg text-sm transition-colors",
                selected ? "bg-forest text-white" : disabled ? "text-muted/40" : "hover:bg-sage",
                isToday && !selected && "ring-1 ring-forest/40"
              )}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
