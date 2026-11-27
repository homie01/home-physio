import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/utils/cn";

export function Card({ title, subtitle, action, children, className, flush }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cn("rounded-xl border border-line bg-white shadow-soft", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
          <div>
            {title && <h3 className="text-[15px]">{title}</h3>}
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function AdminTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[24px]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{action}</div>
    </div>
  );
}

export function KPI({ label, value, delta, up = true, hint }: { label: string; value: ReactNode; delta?: string; up?: boolean; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
      <div className="text-xs font-medium text-muted">{label}</div>
      <div className="num mt-1.5 text-[26px] leading-none">{value}</div>
      <div className="mt-2 flex items-center gap-1.5 text-xs">
        {delta && (
          <span className={cn("inline-flex items-center gap-0.5 font-bold", up ? "text-success" : "text-danger")}>
            {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {delta}
          </span>
        )}
        {hint && <span className="text-muted">{hint}</span>}
      </div>
    </div>
  );
}

export function Th({ label, k, sort, onSort, className }: { label: string; k?: string; sort?: { key: string; dir: "asc" | "desc" }; onSort?: (k: string) => void; className?: string }) {
  const active = sort?.key === k;
  return (
    <th className={cn("whitespace-nowrap px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-muted", className)}>
      {k && onSort ? (
        <button onClick={() => onSort(k)} className={cn("inline-flex items-center gap-1 uppercase hover:text-ink", active && "text-ink")}>
          {label}
          {active ? sort?.dir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" /> : <ArrowUpDown className="h-3 w-3 opacity-50" />}
        </button>
      ) : (
        label
      )}
    </th>
  );
}

export const Td = ({ children, className }: { children: ReactNode; className?: string }) => <td className={cn("px-4 py-3 align-middle text-[13.5px]", className)}>{children}</td>;

export function TableWrap({ children, minWidth = 860 }: { children: ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export const rowCls = "border-t border-line transition-colors hover:bg-canvas/70";

export function IconBtn({ label, onClick, children, tone = "default", disabled }: { label: string; onClick: () => void; children: ReactNode; tone?: "default" | "success" | "danger" | "warning"; disabled?: boolean }) {
  const t = { default: "hover:bg-sage hover:text-forest", success: "hover:bg-sage text-success", danger: "hover:bg-[#FBE9E9] text-danger", warning: "hover:bg-[#FBF1DE] text-warning" }[tone];
  return (
    <button title={label} aria-label={label} disabled={disabled} onClick={onClick} className={cn("grid h-8 w-8 place-items-center rounded-md border border-line bg-white text-muted transition-colors disabled:opacity-40", t)}>
      {children}
    </button>
  );
}

export function useSort(initial: { key: string; dir: "asc" | "desc" }) {
  // lightweight helper kept here to avoid duplicating sort toggling logic
  return initial;
}
