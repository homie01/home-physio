import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock, Navigation, Quote, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Photo, Stars } from "@/components/common/ui";
import { CountUp } from "@/components/common/misc";
import { Modal } from "@/components/common/Overlay";
import { PhysioCard } from "@/components/client/PhysioCard";
import { useDataStore } from "@/store/useDataStore";
import { useBookNow } from "@/hooks/useBookNow";
import { steps, testimonials, whyChoose } from "@/data/mockContent";
import { IMG } from "@/utils/images";
import { cn } from "@/utils/cn";
import { inr } from "@/utils/format";
import type { Service } from "@/types";

function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const bookNow = useBookNow();
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-in", { y: 26, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });
      gsap.from(".hero-photo", { opacity: 0, scale: 1.05, duration: 1.3, ease: "power2.out" });
      gsap.from(".hero-card", { y: 20, opacity: 0, duration: 0.8, delay: 0.9, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-16 pt-12 md:px-8 lg:grid-cols-[1.02fr_1fr] lg:pb-24 lg:pt-20">
      <div>

        <h1 className="hero-in text-[40px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-[54px] lg:text-[62px]">
          Expert Physiotherapy. <span className="text-forest">Delivered to Your Door.</span>
        </h1>
        <p className="hero-in mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
          Personalised physiotherapy sessions at home, delivered by verified professionals. Recover comfortably with expert care wherever you are.
        </p>
        <div className="hero-in mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={() => bookNow()} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Book a Physiotherapist
          </Button>
          <Button size="lg" variant="soft" onClick={() => (pathname === "/" ? document.getElementById("services")?.scrollIntoView({ behavior: "smooth" }) : navigate("/"))}>
            Explore Services
          </Button>
        </div>
        <p className="hero-in mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-muted">
          <ShieldCheck className="h-4 w-4 text-forest" />
          Verified Physiotherapists <span className="text-mint">•</span> Personalised Care <span className="text-mint">•</span> Convenient Home Visits
        </p>
      </div>
      <div className="relative">
        <div className="hero-photo overflow-hidden rounded-[22px]">
          <Photo src={IMG.hero} alt="Physiotherapist guiding a patient through a rehabilitation exercise at home" className="aspect-[5/5.2] lg:aspect-[5/5.6]" imgClassName="object-[50%_30%]" />
        </div>

      </div>
    </section>
  );
}

function Stats() {
  const items = [
    { v: 500, s: "+", l: "Successful Sessions" },
    { v: 50, s: "+", l: "Verified Physiotherapists" },
    { v: 4.9, s: "/5", l: "Patient Satisfaction", d: 1 },
  ];
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 divide-line px-5 md:px-8 lg:grid-cols-4 lg:divide-x">
        {items.map((i) => (
          <div key={i.l} className="px-2 py-8 lg:px-8 lg:first:pl-0">
            <div className="num text-[38px] leading-none text-ink">
              <CountUp to={i.v} decimals={i.d ?? 0} suffix={i.s} />
            </div>
            <div className="mt-2 text-sm text-muted">{i.l}</div>
          </div>
        ))}
        <div className="px-2 py-8 lg:px-8">
          <div className="font-display text-[26px] font-semibold leading-tight">Flexible</div>
          <div className="mt-2 text-sm text-muted">Home Appointments, 7 days a week</div>
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ s, onOpen }: { s: Service; onOpen: () => void }) {
  return (
    <article className="group flex flex-col">
      <button onClick={onOpen} className="overflow-hidden rounded-xl">
        <Photo src={s.image} alt={s.title} className="aspect-[4/3]" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" />
      </button>
      <h3 className="mt-4 text-[17px]">{s.title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{s.short}</p>
      <button onClick={onOpen} className="mt-3 inline-flex w-fit items-center gap-1 font-display text-[13px] font-bold text-forest">
        Learn More <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}

function Services() {
  const services = useDataStore((s) => s.services).filter((s) => s.enabled);
  const [active, setActive] = useState<Service | null>(null);
  const bookNow = useBookNow();
  return (
    <section id="services" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-20 md:px-8 lg:py-28">
      <div className="mb-12 grid gap-4 lg:grid-cols-2 lg:items-end">
        <div>
          <div className="eyebrow mb-3">Our services</div>
          <h2 className="text-[34px] md:text-[42px]">Specialist care for every stage of recovery</h2>
        </div>
        <p className="max-w-lg text-[16px] text-muted lg:justify-self-end">From the first ache to full strength, our physiotherapists tailor treatment to your condition, your home and your goals.</p>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s) => (
          <ServiceCard key={s.id} s={s} onOpen={() => setActive(s)} />
        ))}
      </div>
      <Modal
        open={!!active}
        onClose={() => setActive(null)}
        title={active?.title}
        footer={
          <>
            <Button variant="soft" onClick={() => setActive(null)}>Close</Button>
            <Button
              onClick={() => {
                if (active) bookNow({ serviceId: active.id });
                setActive(null);
              }}
            >
              Book this service
            </Button>
          </>
        }
      >
        {active && (
          <div>
            <Photo src={active.image} alt={active.title} className="mb-4 aspect-[16/8] rounded-xl" />
            <p className="text-ink/85">{active.description}</p>
            <div className="mt-4 flex gap-6 text-sm">
              <div><div className="text-muted">Starting from</div><div className="num text-lg">{inr(active.price)}</div></div>
              <div><div className="text-muted">Session length</div><div className="num text-lg">{active.duration} min</div></div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

function How() {
  return (
    <section id="how" className="scroll-mt-20 bg-white">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-20 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="eyebrow mb-3">How it works</div>
          <h2 className="text-[34px] md:text-[42px]">From first tap to full recovery in four steps</h2>
          <Photo src={IMG.homeCare} alt="Patient exercising at home with physiotherapy guidance" className="mt-8 aspect-[4/3] rounded-2xl" />
        </div>
        <ol className="relative">
          <span className="absolute bottom-6 left-[19px] top-6 w-px bg-line" />
          {steps.map((s, i) => (
            <motion.li key={s.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5, delay: i * 0.05 }} className="relative flex gap-6 pb-12 last:pb-0">
              <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-mint bg-sage font-display text-sm font-bold text-forest">{i + 1}</span>
              <div className="pt-1">
                <h3 className="text-[21px]">{s.title}</h3>
                <p className="mt-2 max-w-md text-muted">{s.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="bg-forest text-white">
      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 lg:py-24">
        <div className="mb-12 max-w-2xl">
          <div className="eyebrow mb-3 !text-mint">Why choose us</div>
          <h2 className="text-[34px] !text-white md:text-[42px]">Clinical quality, with the comfort of home</h2>
        </div>
        <div className="grid divide-y divide-white/15 border-y border-white/15 md:grid-cols-2 md:divide-y-0 lg:grid-cols-5 lg:divide-x">
          {whyChoose.map((w, i) => (
            <div key={w.title} className="py-7 md:px-6 md:first:pl-0">
              <div className="num text-sm text-mint">0{i + 1}</div>
              <h3 className="mt-4 text-[18px] !text-white">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{w.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Team() {
  const physios = useDataStore((s) => s.physios).filter((p) => p.status === "approved").slice(0, 4);
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 lg:py-28">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-3">Our physiotherapists</div>
          <h2 className="text-[34px] md:text-[42px]">Meet the people who’ll visit you</h2>
        </div>
        <Button variant="soft" to="/find" rightIcon={<ArrowRight className="h-4 w-4" />}>
          View all physiotherapists
        </Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {physios.map((p) => (
          <PhysioCard key={p.id} p={p} to={`/therapists/${p.id}`} />
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const [i, setI] = useState(0);
  const t = testimonials[i];
  return (
    <section className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1.3fr_1fr] lg:py-28">
        <div>
          <div className="eyebrow mb-3">Patient stories</div>
          <Quote className="mb-5 h-9 w-9 text-mint" strokeWidth={1.5} />
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28 }}>
              <p className="font-display text-[26px] font-semibold leading-[1.35] tracking-tight md:text-[32px]">{t.quote}</p>
              <div className="mt-7 flex items-center gap-3">
                <Stars value={t.rating} />
                <span className="text-sm font-semibold">{t.name}</span>
                <span className="text-sm text-muted">· {t.treatment}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-col gap-2">
          {testimonials.map((x, idx) => (
            <button key={x.name} onClick={() => setI(idx)} className={cn("flex items-center justify-between rounded-xl border px-5 py-4 text-left transition-all", idx === i ? "border-forest bg-sage/60" : "border-line hover:border-mint")}>
              <span>
                <span className="block font-display text-[15px] font-bold">{x.name}</span>
                <span className="block text-[13px] text-muted">{x.treatment}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold"><Star className="h-4 w-4 fill-warning text-warning" /> {x.rating}.0</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  const bookNow = useBookNow();
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
      <div className="grid overflow-hidden rounded-3xl bg-sage lg:grid-cols-2">
        <div className="p-8 md:p-14">
          <h2 className="text-[32px] md:text-[40px]">Ready to move without pain?</h2>
          <p className="mt-4 max-w-md text-muted">Book your first session in under two minutes. Your physiotherapist arrives at the time you choose — and you can track them all the way.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => bookNow()}>Book a Session</Button>
            <Button size="lg" variant="soft" to="/login?role=physio">I'm a physiotherapist</Button>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-muted"><Clock className="h-4 w-4 text-forest" /> Same-day appointments available</div>
        </div>
        <Photo src={IMG.heroAlt} alt="Physiotherapist demonstrating exercises to a patient" className="min-h-[280px]" imgClassName="object-[50%_25%]" />
      </div>
    </section>
  );
}

export default function Landing() {
  const location = useLocation();
  useEffect(() => {
    const id = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80);
  }, [location.state]);
  return (
    <>
      <Hero />
      <Stats />
      <Services />
      <How />
      <Why />
      <Team />
      <Testimonials />
      <CTA />
      <Link to="/about" className="sr-only">About</Link>
    </>
  );
}
