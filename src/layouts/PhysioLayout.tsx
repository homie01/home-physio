import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { CalendarCheck, Home, UserRound, Wallet } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { useAuthStore } from "@/store/useAuthStore";

const tabs = [
  { to: "/physio", label: "Home", icon: Home, end: true },
  { to: "/physio/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/physio/earnings", label: "Earnings", icon: Wallet },
  { to: "/physio/profile", label: "Profile", icon: UserRound },
];

export default function PhysioLayout() {
  const { pathname } = useLocation();
  const logout = useAuthStore((s) => s.logout);
  const showNav = tabs.some((t) => t.to === pathname);
  return (
    <div className="min-h-screen bg-[#EDF2EF] md:flex md:flex-col md:items-center md:justify-center md:py-6">
      <div className="mb-4 hidden w-[430px] items-center justify-between text-xs text-muted md:flex">
        <span className="font-semibold">Physiotherapist app · mobile preview</span>
        <Link to="/" onClick={logout} className="font-semibold text-forest hover:underline">
          Exit demo
        </Link>
      </div>
      <div className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-canvas md:h-[860px] md:max-h-[calc(100vh-90px)] md:rounded-[36px] md:border-[6px] md:border-ink md:shadow-pop">
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={cn("flex min-h-full flex-col", showNav && "pb-24")}>
            <Outlet />
          </motion.div>
        </div>
        {showNav && (
          <nav className="absolute inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur">
            {tabs.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className="relative flex flex-col items-center gap-0.5 py-1.5">
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="physio-tab" className="absolute -top-1.5 h-0.5 w-8 rounded-full bg-forest" />}
                    <t.icon className={cn("h-[22px] w-[22px]", isActive ? "text-forest" : "text-muted")} strokeWidth={isActive ? 2.3 : 1.8} />
                    <span className={cn("text-[11px] font-semibold", isActive ? "text-forest" : "text-muted")}>{t.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
