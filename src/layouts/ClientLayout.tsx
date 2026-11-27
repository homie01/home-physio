import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CalendarCheck, CalendarPlus, CreditCard, Dumbbell, HeartPulse, LayoutDashboard, LogOut, Menu, ScanLine, Search, Settings, X } from "lucide-react";
import { Logo, Avatar } from "@/components/common/ui";
import { SidebarNav, type NavItem } from "@/components/common/Sidebar";
import { NotificationBell, PageTransition } from "@/components/common/misc";
import { useAuthStore } from "@/store/useAuthStore";
import { useDataStore } from "@/store/useDataStore";

const items: NavItem[] = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/book", label: "Book a Session", icon: CalendarPlus },
  { to: "/app/appointments", label: "My Appointments", icon: CalendarCheck },
  { to: "/app/find", label: "Find Physiotherapist", icon: Search },
  { to: "/app/medical", label: "Medical Profile", icon: HeartPulse },
  { to: "/app/payments", label: "Payment History", icon: CreditCard },
  { to: "/app/notifications", label: "Notifications", icon: Bell },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const unread = useDataStore((s) => s.notifications.filter((n) => !n.read).length);
  const withBadge = items.map((i) => (i.to === "/app/notifications" ? { ...i, badge: unread || undefined } : i));
  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="mb-8 px-3 pt-1">
        <Logo />
      </Link>
      <SidebarNav items={withBadge} id="client" onNavigate={onNavigate} />
      <button
        onClick={() => {
          logout();
          navigate("/");
        }}
        className="mt-auto flex h-10 items-center gap-3 rounded-lg px-3 font-display text-sm font-semibold text-muted transition-colors hover:bg-[#FBE9E9] hover:text-danger"
      >
        <LogOut className="h-[18px] w-[18px]" /> Logout
      </button>
    </div>
  );
}

export default function ClientLayout() {
  const [open, setOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-line bg-white p-4 lg:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-[280px] bg-white p-4 shadow-pop" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-md p-1 text-muted hover:bg-sage">
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-canvas/85 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="lg:hidden">
              <Logo className="text-base" />
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/app/book" className="hidden rounded-lg bg-forest px-4 py-2 font-display text-sm font-semibold text-white transition-colors hover:bg-forest-dark sm:block">
              Book a Session
            </Link>
            <NotificationBell />
            <Link to="/app/settings" className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-sage/60">
              <Avatar src={user?.avatar} name={user?.name ?? "Alex Morgan"} size={36} />
              <span className="hidden text-left leading-tight md:block">
                <span className="block font-display text-[13px] font-bold">{user?.name}</span>
                <span className="block text-xs text-muted">Patient</span>
              </span>
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1180px] px-4 py-7 md:px-8 md:py-9">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
