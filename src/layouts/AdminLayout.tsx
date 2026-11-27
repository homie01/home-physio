import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, FileBarChart, LayoutDashboard, LifeBuoy, LogOut, MapPinned, Menu, PanelLeftClose, PanelLeftOpen, Package, Percent, Settings, ShoppingBag, Star, Stethoscope, Users, Wallet, X } from "lucide-react";
import { Avatar, Logo } from "@/components/common/ui";
import { SidebarNav, type NavItem } from "@/components/common/Sidebar";
import { NotificationBell, PageTransition } from "@/components/common/misc";
import { useAuthStore } from "@/store/useAuthStore";
import { useDataStore } from "@/store/useDataStore";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const pending = useDataStore((s) => s.physios.filter((p) => p.status === "pending").length);
  const openTickets = useDataStore((s) => s.tickets.filter((t) => t.status === "Open").length);

  const items: NavItem[] = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/admin/physiotherapists", label: "Physiotherapists", icon: Stethoscope, badge: pending || undefined },
    { to: "/admin/patients", label: "Patients", icon: Users },
    { to: "/admin/tracking", label: "Live Tracking", icon: MapPinned },
    { to: "/admin/services", label: "Services", icon: ShoppingBag },
    { to: "/admin/packages", label: "Packages", icon: Package },
    { to: "/admin/payments", label: "Payments", icon: Wallet },
    { to: "/admin/coupons", label: "Coupons", icon: Percent },
    { to: "/admin/reviews", label: "Reviews", icon: Star },
    { to: "/admin/support", label: "Support", icon: LifeBuoy, badge: openTickets || undefined },
    { to: "/admin/reports", label: "Reports", icon: FileBarChart },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const doLogout = () => {
    logout();
    navigate("/");
  };

  const Content = ({ isCollapsed, onNavigate }: { isCollapsed: boolean; onNavigate?: () => void }) => (
    <div className="flex h-full flex-col">
      <Link to="/" className={isCollapsed ? "mb-6 flex justify-center" : "mb-6 px-2"}>
        {isCollapsed ? (
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-forest text-white">
            <Stethoscope className="h-4 w-4" />
          </span>
        ) : (
          <Logo className="text-[17px]" />
        )}
      </Link>
      <div className="flex-1 overflow-y-auto">
        <SidebarNav items={items} id="admin" collapsed={isCollapsed} compact onNavigate={onNavigate} />
      </div>
      <button onClick={doLogout} title="Logout" className={`mt-2 flex h-9 items-center gap-3 rounded-lg px-3 font-display text-[13px] font-semibold text-muted hover:bg-[#FBE9E9] hover:text-danger ${isCollapsed ? "justify-center px-0" : ""}`}>
        <LogOut className="h-[18px] w-[18px]" />
        {!isCollapsed && "Logout"}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7F5]">
      <motion.aside className="fixed inset-y-0 left-0 z-30 hidden border-r border-line bg-white p-3 md:block" animate={{ width: collapsed ? 68 : 232 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
        <Content isCollapsed={collapsed} />
      </motion.aside>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-50 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setMobile(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-[260px] bg-white p-3" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ duration: 0.25 }}>
              <button onClick={() => setMobile(false)} className="absolute right-3 top-4 rounded p-1 text-muted" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
              <Content isCollapsed={false} onNavigate={() => setMobile(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`transition-[padding] duration-300 ${collapsed ? "md:pl-[68px]" : "md:pl-[232px]"}`}>
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-2">
            <button onClick={() => setMobile(true)} aria-label="Open menu" className="grid h-9 w-9 place-items-center rounded-lg border border-line md:hidden">
              <Menu className="h-[18px] w-[18px]" />
            </button>
            <button onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar" className="hidden h-9 w-9 place-items-center rounded-lg text-muted hover:bg-sage md:grid">
              {collapsed ? <PanelLeftOpen className="h-[18px] w-[18px]" /> : <PanelLeftClose className="h-[18px] w-[18px]" />}
            </button>
            <span className="hidden rounded-md bg-sage px-2 py-0.5 text-xs font-bold text-forest sm:block">Admin Console</span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2.5">
              <Avatar src={user?.avatar} name={user?.name ?? "Admin"} size={34} />
              <span className="hidden leading-tight lg:block">
                <span className="block font-display text-[13px] font-bold">{user?.name}</span>
                <span className="block text-xs text-muted">{user?.title}</span>
              </span>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 lg:px-6">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
