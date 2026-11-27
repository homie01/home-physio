import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div>
      <div className="relative mb-3 h-1 overflow-hidden rounded-full bg-line sm:hidden">
        <motion.div className="h-full bg-forest" animate={{ width: `${((current + 1) / steps.length) * 100}%` }} transition={{ duration: 0.4, ease: "easeOut" }} />
      </div>
      <p className="mb-1 text-xs font-semibold text-muted sm:hidden">Step {current + 1} of {steps.length} · {steps[current]}</p>
      <ol className="relative hidden items-center sm:flex">
        {steps.map((s, i) => (
          <li key={s} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
            <div className="flex items-center gap-2.5">
              <span className={cn("grid h-8 w-8 place-items-center rounded-full border font-display text-[13px] font-bold transition-colors duration-300", i < current ? "border-forest bg-forest text-white" : i === current ? "border-forest bg-white text-forest" : "border-line bg-white text-muted")}>
                {i < current ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn("text-[13px] font-semibold", i <= current ? "text-ink" : "text-muted")}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <span className="relative mx-4 h-px flex-1 bg-line">
                <motion.span className="absolute inset-y-0 left-0 bg-forest" initial={false} animate={{ width: i < current ? "100%" : "0%" }} transition={{ duration: 0.4 }} style={{ height: 1 }} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
