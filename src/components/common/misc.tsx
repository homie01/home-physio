import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { Bell, CheckCircle2, ChevronLeft, ChevronRight, Info, AlertTriangle, XCircle } from "lucide-react";
import { useToastStore } from "@/store/useToastStore";
import { useDataStore } from "@/store/useDataStore";
import { useClickOutside } from "@/hooks";
import { cn } from "@/utils/cn";
import { Button } from "./Button";

/* ---------- Toast host ---------- */
export function ToastHost() {
  const items = useToastStore((s) => s.items);
  const dismiss = useToastStore((s) => s.dismiss);
  const icons = { success: CheckCircle2, info: Info, warning: AlertTriangle, danger: XCircle };
  const colors = { success: "text-success", info: "text-forest", warning: "text-warning", danger: "text-danger" };
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence>
        {items.map((t) => {
          const Icon = icons[t.tone];
          return (
            <motion.button
              key={t.id}
              onClick={() => dismiss(t.id)}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-left text-sm text-white shadow-pop"
            >
              <Icon className={cn("h-[18px] w-[18px] shrink-0", t.tone === "success" ? "text-mint" : colors[t.tone])} />
              {t.message}
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Page transition ---------- */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const { pathname } = useLocation();
  return (
    <motion.div key={pathname} className={className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/* ---------- GSAP count-up ---------- */
export function CountUp({ to, decimals = 0, prefix = "", suffix = "", duration = 1.4, className }: { to: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { v: 0 };
    const fmt = (v: number) => prefix + v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    el.textContent = fmt(0);
    let tween: gsap.core.Tween | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          tween = gsap.to(obj, { v: to, duration, ease: "power2.out", onUpdate: () => (el.textContent = fmt(obj.v)) });
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, [to, decimals, prefix, suffix, duration]);
  return <span ref={ref} className={className} />;
}

/* ---------- Pagination ---------- */
export function Pagination({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[13px] text-muted">
      <span>
        Showing <b className="num text-ink">{from}–{to}</b> of <b className="num text-ink">{total}</b>
      </span>
      <div className="flex items-center gap-1">
        <Button variant="soft" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="px-2">
          Page <b className="num text-ink">{page}</b> / {pages}
        </span>
        <Button variant="soft" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/* ---------- Notification bell ---------- */
export function NotificationBell({ align = "right" }: { align?: "right" | "left" }) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));
  const notifications = useDataStore((s) => s.notifications);
  const markRead = useDataStore((s) => s.markRead);
  const markAll = useDataStore((s) => s.markAllRead);
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-lg border border-line bg-white text-ink transition-colors hover:bg-sage/60">
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className={cn(
              "fixed inset-x-3 top-[66px] z-50 mx-auto max-w-[380px] overflow-hidden rounded-xl border border-line bg-white shadow-pop sm:absolute sm:inset-x-auto sm:top-auto sm:mx-0 sm:mt-2 sm:w-[360px] sm:max-w-none",
              align === "right" ? "sm:right-0" : "sm:left-0"
            )}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="font-display text-sm font-bold">Notifications</span>
              <button onClick={markAll} className="text-xs font-semibold text-forest hover:underline">Mark all read</button>
            </div>
            <ul className="max-h-[min(20rem,calc(100dvh-6rem))] divide-y divide-line overflow-y-auto">
              {notifications.slice(0, 8).map((n) => (
                <li key={n.id}>
                  <button onClick={() => markRead(n.id)} className={cn("flex w-full gap-3 px-4 py-3 text-left hover:bg-canvas", !n.read && "bg-sage/40")}>
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-forest")} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">{n.title}</span>
                      <span className="block text-[13px] text-muted">{n.body}</span>
                      <span className="mt-0.5 block text-xs text-muted/80">{n.time}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
