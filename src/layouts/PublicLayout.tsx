import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Mail, MapPin, Phone, X } from "lucide-react";
import { Logo } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { useBookNow } from "@/hooks/useBookNow";
import { homeForRole, useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/utils/cn";

export function goToSection(navigate: ReturnType<typeof useNavigate>, pathname: string, id: string) {
  if (pathname === "/") {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    navigate("/", { state: { scrollTo: id } });
  }
}

function Nav() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const bookNow = useBookNow();

  const links = [
    { label: "Home", onClick: () => (pathname === "/" ? window.scrollTo({ top: 0, behavior: "smooth" }) : navigate("/")), active: pathname === "/" },
    { label: "Our Services", onClick: () => goToSection(navigate, pathname, "services") },
    { label: "How It Works", onClick: () => goToSection(navigate, pathname, "how") },
    { label: "Find a Physiotherapist", onClick: () => navigate("/find"), active: pathname.startsWith("/find") || pathname.startsWith("/therapists") },
    { label: "About Us", onClick: () => navigate("/about"), active: pathname === "/about" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-5 md:px-8">
        <Link to="/">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <button key={l.label} onClick={l.onClick} className={cn("rounded-md px-3 py-2 font-display text-[13.5px] font-semibold transition-colors hover:text-forest", l.active ? "text-forest" : "text-ink/75")}>
              {l.label}
            </button>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Button variant="ghost" to={homeForRole(user.role)}>
              My Dashboard
            </Button>
          ) : (
            <Button variant="ghost" to="/login">
              Login
            </Button>
          )}
          <Button onClick={() => bookNow()}>Book a Session</Button>
        </div>
        <button onClick={() => setOpen((o) => !o)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white lg:hidden">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden border-t border-line bg-canvas lg:hidden">
            <div className="flex flex-col gap-1 p-4">
              {links.map((l) => (
                <button
                  key={l.label}
                  onClick={() => {
                    setOpen(false);
                    l.onClick();
                  }}
                  className="rounded-lg px-3 py-3 text-left font-display text-[15px] font-semibold hover:bg-sage"
                >
                  {l.label}
                </button>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button variant="soft" to={user ? homeForRole(user.role) : "/login"}>
                  {user ? "Dashboard" : "Login"}
                </Button>
                <Button
                  onClick={() => {
                    setOpen(false);
                    bookNow();
                  }}
                >
                  Book a Session
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

const SocialSvg = ({ d, label }: { d: string; label: string }) => (
  <a href="#" onClick={(e) => e.preventDefault()} aria-label={label} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:bg-white hover:text-forest">
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  </a>
);

function Footer() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [legal, setLegal] = useState<null | "privacy" | "terms">(null);
  const col = "space-y-2.5 text-sm text-white/70";
  const btn = "text-left transition-colors hover:text-white";
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr] md:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">Expert physiotherapy, delivered to your door by verified professionals across India.</p>
          <div className="mt-5 flex gap-2">
            <SocialSvg label="Instagram" d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01" />
            <SocialSvg label="LinkedIn" d="M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm5 6h4v2c.8-1.4 2.2-2.2 4-2.2 3 0 4 2 4 5V21h-4v-6c0-1.5-.5-2.5-2-2.5S15 13.5 15 15v6h-4z" />
            <SocialSvg label="X" d="M4 4l16 16M20 4 4 20" />
            <SocialSvg label="YouTube" d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Zm7 1.5v5l4.5-2.5Z" />
          </div>
        </div>
        <div>
          <h4 className="mb-4 font-display text-sm font-bold text-white">Company</h4>
          <ul className={col}>
            <li><button className={btn} onClick={() => navigate("/about")}>About</button></li>
            <li><button className={btn} onClick={() => navigate("/find")}>Find a Physiotherapist</button></li>
            <li><button className={btn} onClick={() => goToSection(navigate, pathname, "how")}>How It Works</button></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-sm font-bold text-white">Services</h4>
          <ul className={col}>
            <li><button className={btn} onClick={() => goToSection(navigate, pathname, "services")}>Back & Neck Pain</button></li>
            <li><button className={btn} onClick={() => goToSection(navigate, pathname, "services")}>Sports Rehabilitation</button></li>
            <li><button className={btn} onClick={() => goToSection(navigate, pathname, "services")}>Post-Surgery Recovery</button></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-sm font-bold text-white">For Physiotherapists</h4>
          <ul className={col}>
            <li><button className={btn} onClick={() => navigate("/login?role=physio")}>Join as a Professional</button></li>
            <li><button className={btn} onClick={() => navigate("/login?role=physio")}>Physio App Demo</button></li>
            <li><button className={btn} onClick={() => navigate("/login?role=admin")}>Admin Console</button></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-sm font-bold text-white">Contact</h4>
          <ul className={col}>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> care@homephysio.in</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +91 80 4000 1234</li>
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> 12 Residency Road, Bengaluru 560025</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-[13px] text-white/55 md:px-8">
          <span>© {new Date().getFullYear()} Home Physio Technologies. Demo product — all content is illustrative.</span>
          <div className="flex gap-5">
            <button className={btn} onClick={() => setLegal("privacy")}>Privacy Policy</button>
            <button className={btn} onClick={() => setLegal("terms")}>Terms & Conditions</button>
          </div>
        </div>
      </div>
      <Modal open={!!legal} onClose={() => setLegal(null)} title={legal === "privacy" ? "Privacy Policy" : "Terms & Conditions"} footer={<Button onClick={() => setLegal(null)}>Close</Button>}>
        <div className="space-y-3 text-sm text-ink/80">
          <p>This is placeholder legal copy for the Home Physio demo. In a production product this page would describe how personal and health information is collected, stored and protected, in line with applicable data-protection regulations.</p>
          <p>All content shown in this demo — including bookings, locations, tracking and AI posture findings — is simulated and must not be treated as medical advice.</p>
        </div>
      </Modal>
    </footer>
  );
}

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-canvas">
      <Nav />
      <Outlet />
      <Footer />
    </div>
  );
}
