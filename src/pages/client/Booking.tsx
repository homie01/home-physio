import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, CreditCard, Landmark, LocateFixed, MapPin, Smartphone, Sparkles, Wallet } from "lucide-react";
import { Stepper } from "@/components/booking/Stepper";
import { Calendar } from "@/components/booking/Calendar";
import { MockMap } from "@/components/tracking/MockMap";
import { Avatar, Badge, PageHeader, Photo, Rating } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { TextField } from "@/components/forms/Fields";
import { useBookingDraft, type AddressDraft } from "@/store/useBookingDraft";
import { useDataStore } from "@/store/useDataStore";
import { useAuthStore } from "@/store/useAuthStore";
import { savedAddresses } from "@/data/mockUsers";
import { timeSlots, unavailableSlots } from "@/data/mockContent";
import { bookingId, formatDate, inr } from "@/utils/format";
import { cn } from "@/utils/cn";
import { toast } from "@/store/useToastStore";
import type { PaymentMethod, Physio } from "@/types";

const STEPS = ["Service", "Physiotherapist", "Schedule", "Location", "Summary"];

const slotPassed = (date: string | null, time: string) => {
  if (!date) return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (date !== today) return false;
  const [hm, ap] = time.split(" ");
  let [h] = hm.split(":").map(Number);
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return h <= now.getHours();
};

function ServiceStep() {
  const d = useBookingDraft();
  const services = useDataStore((s) => s.services).filter((s) => s.enabled);
  return (
    <div>
      <h2 className="text-xl">What do you need help with?</h2>
      <p className="mb-5 mt-1 text-sm text-muted">Choose the treatment that best matches your condition.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {services.map((s) => {
          const sel = d.serviceId === s.id;
          return (
            <button key={s.id} onClick={() => d.set({ serviceId: s.id })} className={cn("flex items-center gap-4 rounded-xl border p-3 text-left transition-all", sel ? "border-forest bg-sage/50 ring-1 ring-forest" : "border-line bg-white hover:border-mint")}>
              <Photo src={s.image} alt={s.title} className="h-16 w-20 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[15px] font-bold leading-snug">{s.title}</div>
                <div className="mt-0.5 text-xs text-muted">{s.duration} min · from <span className="num text-ink">{inr(s.price)}</span></div>
              </div>
              <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border", sel ? "border-forest bg-forest text-white" : "border-line")}>{sel && <Check className="h-3 w-3" strokeWidth={3.5} />}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function usePhysioOptions() {
  const d = useBookingDraft();
  const physios = useDataStore((s) => s.physios).filter((p) => p.status === "approved");
  const service = useDataStore((s) => s.services.find((x) => x.id === d.serviceId));
  const options = useMemo(
    () => [...physios].sort((a, b) => Number(b.specialisation === service?.title) - Number(a.specialisation === service?.title) || a.distance - b.distance),
    [physios, service]
  );
  const auto = useMemo(() => [...physios].filter((p) => p.online).sort((a, b) => a.distance - b.distance)[0] ?? physios[0], [physios]);
  return { options, auto, service };
}

function PhysioRow({ p, selected, onSelect, tag }: { p: Physio; selected: boolean; onSelect?: () => void; tag?: string }) {
  return (
    <button onClick={onSelect} disabled={!onSelect} className={cn("flex w-full flex-wrap items-center gap-4 rounded-xl border p-4 text-left transition-all", selected ? "border-forest bg-sage/50 ring-1 ring-forest" : "border-line bg-white hover:border-mint")}>
      <Avatar src={p.image} name={p.name} size={52} />
      <div className="min-w-[160px] flex-1">
        <div className="flex flex-wrap items-center gap-2"><span className="font-display text-[15px] font-bold">{p.name}</span>{tag && <Badge tone="mint">{tag}</Badge>}</div>
        <div className="text-[13px] text-muted">{p.qualification} · {p.experience} yrs</div>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted"><Rating value={p.rating} /> <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{p.distance} km</span> <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.availability}</span></div>
      </div>
      <div className="text-right"><div className="num text-lg">{inr(p.fee)}</div><div className="text-xs text-muted">per session</div></div>
      {onSelect && <span className={cn("grid h-5 w-5 place-items-center rounded-full border", selected ? "border-forest bg-forest text-white" : "border-line")}>{selected && <Check className="h-3 w-3" strokeWidth={3.5} />}</span>}
    </button>
  );
}

function PhysioStep() {
  const d = useBookingDraft();
  const { options, auto } = usePhysioOptions();
  return (
    <div>
      <h2 className="text-xl">Who would you like to see?</h2>
      <p className="mb-5 mt-1 text-sm text-muted">Let us match you with the nearest available professional, or choose your own.</p>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        {[
          { m: "auto" as const, icon: Sparkles, t: "Automatically Assign Nearest Physiotherapist", s: "Fastest option · matched by distance and availability" },
          { m: "choose" as const, icon: MapPin, t: "Choose My Physiotherapist", s: "Browse profiles, ratings and fees" },
        ].map((o) => (
          <button key={o.m} onClick={() => d.set({ assignMode: o.m, physioId: o.m === "auto" ? null : d.physioId })} className={cn("flex gap-3 rounded-xl border p-4 text-left transition-all", d.assignMode === o.m ? "border-forest bg-sage/50 ring-1 ring-forest" : "border-line bg-white hover:border-mint")}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-forest ring-1 ring-line"><o.icon className="h-[18px] w-[18px]" /></span>
            <span><span className="block font-display text-sm font-bold leading-snug">{o.t}</span><span className="mt-0.5 block text-xs text-muted">{o.s}</span></span>
          </button>
        ))}
      </div>
      {d.assignMode === "auto" ? (
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Your match</div>
          {auto && <PhysioRow p={auto} selected tag="Nearest available" />}
        </div>
      ) : (
        <div className="space-y-3">
          {options.map((p, i) => <PhysioRow key={p.id} p={p} selected={d.physioId === p.id} onSelect={() => d.set({ physioId: p.id })} tag={i === 0 ? "Best match" : undefined} />)}
        </div>
      )}
    </div>
  );
}

function ScheduleStep() {
  const d = useBookingDraft();
  return (
    <div>
      <h2 className="text-xl">Pick a date and time</h2>
      <p className="mb-5 mt-1 text-sm text-muted">Appointments are available up to 60 days ahead.</p>
      <div className="grid gap-6 md:grid-cols-[320px_1fr]">
        <Calendar value={d.date} onChange={(date) => d.set({ date, time: null })} />
        <div className="space-y-5">
          {!d.date && <div className="rounded-lg bg-canvas p-4 text-sm text-muted">Select a date to see available time slots.</div>}
          {d.date && (Object.keys(timeSlots) as (keyof typeof timeSlots)[]).map((period) => (
            <div key={period}>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{period}</div>
              <div className="flex flex-wrap gap-2">
                {timeSlots[period].map((t) => {
                  const disabled = unavailableSlots.includes(t) || slotPassed(d.date, t);
                  return (
                    <button key={t} disabled={disabled} onClick={() => d.set({ time: t })} className={cn("num rounded-lg border px-3.5 py-2 text-sm transition-colors", d.time === t ? "border-forest bg-forest text-white" : disabled ? "border-line bg-canvas text-muted/50 line-through" : "border-line bg-white hover:border-forest")}>
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LocationStep() {
  const d = useBookingDraft();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddressDraft>({ defaultValues: d.address });
  const coords = `${(12.9916 - d.pin.y * 0.0005).toFixed(4)}° N, ${(77.5746 + d.pin.x * 0.0007).toFixed(4)}° E`;
  const pick = (id: string) => {
    const a = savedAddresses.find((x) => x.id === id)!;
    const vals = { full: a.full, unit: a.unit, landmark: a.landmark, city: a.city, pincode: a.pincode };
    reset(vals);
    d.set({ savedAddressId: id, address: vals, pin: a.pin });
  };
  return (
    <div>
      <h2 className="text-xl">Where should we visit?</h2>
      <p className="mb-5 mt-1 text-sm text-muted">Choose a saved address or enter a new one, then fine-tune the pin on the map.</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {savedAddresses.map((a) => (
          <button key={a.id} onClick={() => pick(a.id)} className={cn("rounded-lg border px-4 py-2 text-left transition-colors", d.savedAddressId === a.id ? "border-forest bg-sage/60" : "border-line bg-white hover:border-mint")}>
            <div className="font-display text-sm font-bold">{a.label}</div>
            <div className="max-w-[200px] truncate text-xs text-muted">{a.full}</div>
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form id="address-form" onSubmit={handleSubmit((vals) => d.set({ address: vals, step: 4 }))} className="space-y-4">
          <TextField label="Full address" placeholder="Street, area" error={errors.full?.message} {...register("full", { required: "Address is required", minLength: { value: 8, message: "Please enter a complete address" } })} />
          <div className="grid grid-cols-2 gap-4">
            <TextField label="House / Apartment" placeholder="Flat 304" error={errors.unit?.message} {...register("unit", { required: "Required" })} />
            <TextField label="Landmark" placeholder="Near metro" {...register("landmark")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="City" error={errors.city?.message} {...register("city", { required: "Required" })} />
            <TextField label="Pincode" inputMode="numeric" maxLength={6} placeholder="560038" error={errors.pincode?.message} {...register("pincode", { required: "Required", pattern: { value: /^\d{6}$/, message: "Enter a 6-digit pincode" } })} />
          </div>
        </form>
        <div>
          <div className="overflow-hidden rounded-xl border border-line">
            <MockMap className="h-[280px]" markers={[{ id: "pin", pos: d.pin, kind: "pin", draggable: true }]} onMarkerDrag={(_, pos) => d.set({ pin: pos, savedAddressId: null })} simulatedLabel="Simulated map · drag the pin" />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-muted">
            <span className="num">{coords}</span>
            <button type="button" onClick={() => { d.set({ pin: { x: 62, y: 44 } }); toast("Using simulated current location", "info"); }} className="inline-flex items-center gap-1 font-bold text-forest hover:underline"><LocateFixed className="h-3.5 w-3.5" /> Use current location</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryStep({ onConfirm, confirming }: { onConfirm: () => void; confirming: boolean }) {
  const d = useBookingDraft();
  const { auto, service } = usePhysioOptions();
  const physio = useDataStore((s) => s.physios.find((p) => p.id === d.physioId)) ?? auto;
  const price = physio?.fee ?? service?.price ?? 0;
  const tax = Math.round(price * 0.18);
  const total = price + tax;
  const methods: { m: PaymentMethod; icon: typeof Smartphone; label: string; sub: string }[] = [
    { m: "UPI", icon: Smartphone, label: "UPI", sub: "GPay, PhonePe, Paytm" },
    { m: "Card", icon: CreditCard, label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay" },
    { m: "Cash", icon: Wallet, label: "Cash", sub: "Pay after the session" },
  ];
  const rows = [
    ["Service", service?.title],
    ["Physiotherapist", physio?.name],
    ["Date", d.date ? formatDate(d.date, { weekday: "short", day: "numeric", month: "long" }) : "—"],
    ["Time", d.time],
    ["Address", `${d.address.unit}, ${d.address.full}, ${d.address.city} ${d.address.pincode}`],
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h2 className="text-xl">Review your booking</h2>
        <dl className="mt-5 divide-y divide-line rounded-xl border border-line">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 px-4 py-3 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
          ))}
        </dl>
        <div className="mt-5 space-y-2 rounded-xl bg-canvas p-4 text-sm">
          <div className="flex justify-between"><span className="text-muted">Session price</span><span className="num">{inr(price)}</span></div>
          <div className="flex justify-between"><span className="text-muted">Taxes (GST 18%)</span><span className="num">{inr(tax)}</span></div>
          <div className="flex justify-between border-t border-line pt-2 text-base"><span className="font-display font-bold">Total amount</span><span className="num text-xl">{inr(total)}</span></div>
        </div>
      </div>
      <div>
        <h2 className="text-xl">Payment method</h2>
        <p className="mt-1 text-xs text-muted">Frontend simulation — no real payment is processed.</p>
        <div className="mt-4 space-y-2.5">
          {methods.map((x) => (
            <button key={x.m} onClick={() => d.set({ payment: x.m })} className={cn("flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-all", d.payment === x.m ? "border-forest bg-sage/50 ring-1 ring-forest" : "border-line bg-white hover:border-mint")}>
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-forest ring-1 ring-line"><x.icon className="h-[18px] w-[18px]" /></span>
              <span className="flex-1"><span className="block font-display text-sm font-bold">{x.label}</span><span className="block text-xs text-muted">{x.sub}</span></span>
              <span className={cn("h-4 w-4 rounded-full border-2", d.payment === x.m ? "border-forest bg-forest ring-2 ring-inset ring-white" : "border-line")} />
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={d.payment} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
            {d.payment === "UPI" && <TextField label="UPI ID" placeholder="name@bank" defaultValue="alex@okhdfc" />}
            {d.payment === "Card" && <div className="grid grid-cols-2 gap-3"><TextField wrapperClassName="col-span-2" label="Card number" placeholder="4242 4242 4242 4242" /><TextField label="Expiry" placeholder="MM / YY" /><TextField label="CVV" placeholder="•••" type="password" /></div>}
            {d.payment === "Cash" && <div className="flex items-center gap-2 rounded-lg bg-canvas p-3 text-sm text-muted"><Landmark className="h-4 w-4 text-forest" /> Please keep {inr(total)} ready for your physiotherapist.</div>}
          </motion.div>
        </AnimatePresence>
        <Button size="lg" full className="mt-6" loading={confirming} onClick={onConfirm}>Confirm Booking · {inr(total)}</Button>
      </div>
    </div>
  );
}

function Success() {
  const d = useBookingDraft();
  const b = d.confirmed!;
  const physio = useDataStore((s) => s.physios.find((p) => p.id === b.physioId));
  const service = useDataStore((s) => s.services.find((s) => s.id === b.serviceId));
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl text-center">
      <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 240, damping: 16 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest text-white"><CheckCircle2 className="h-8 w-8" /></motion.div>
      <h1 className="mt-6 text-[30px]">Booking confirmed</h1>
      <p className="mt-2 text-muted">A confirmation has been sent to your email. Your physiotherapist will be assigned shortly.</p>
      <div className="surface mt-8 text-left">
        <div className="flex items-center justify-between border-b border-line px-6 py-4"><span className="text-sm text-muted">Booking ID</span><span className="num text-lg tracking-wide">{b.id}</span></div>
        <div className="flex items-center gap-3 px-6 py-4"><Avatar src={physio?.image} name={physio?.name ?? "—"} size={48} /><div><div className="font-display font-bold">{physio?.name}</div><div className="text-sm text-muted">{service?.title}</div></div></div>
        <dl className="grid grid-cols-2 gap-4 border-t border-line px-6 py-4 text-sm">
          <div><dt className="text-xs text-muted">Date</dt><dd className="font-semibold">{formatDate(b.date, { weekday: "short", day: "numeric", month: "short" })}</dd></div>
          <div><dt className="text-xs text-muted">Time</dt><dd className="font-semibold">{b.time}</dd></div>
          <div className="col-span-2"><dt className="text-xs text-muted">Address</dt><dd className="font-semibold">{b.address}</dd></div>
          <div><dt className="text-xs text-muted">Amount</dt><dd className="num">{inr(b.amount)}</dd></div>
          <div><dt className="text-xs text-muted">Payment</dt><dd className="font-semibold">{b.method} · {b.payment}</dd></div>
        </dl>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button size="lg" to="/app/appointments">View my appointments</Button>
        <Button size="lg" variant="soft" onClick={() => d.reset()}>Book another session</Button>
      </div>
    </motion.div>
  );
}

export default function Booking() {
  const d = useBookingDraft();
  const addBooking = useDataStore((s) => s.addBooking);
  const user = useAuthStore((s) => s.user);
  const { auto, service } = usePhysioOptions();
  const [confirming, setConfirming] = useState(false);

  if (d.step === 5 && d.confirmed)
    return <Success />;

  const valid = [!!d.serviceId, d.assignMode === "auto" || !!d.physioId, !!d.date && !!d.time, true, true][d.step];

  const next = () => {
    if (d.step === 1) d.set({ physioId: d.assignMode === "auto" ? auto?.id ?? null : d.physioId, step: 2 });
    else d.set({ step: d.step + 1 });
  };

  const confirm = () => {
    const physioId = d.physioId ?? auto?.id ?? null;
    const physio = useDataStore.getState().physios.find((p) => p.id === physioId);
    const price = physio?.fee ?? service?.price ?? 0;
    setConfirming(true);
    setTimeout(() => {
      const b = {
        id: bookingId(),
        patientId: "u-alex",
        patientName: user?.name ?? "Alex Morgan",
        physioId,
        serviceId: d.serviceId!,
        date: d.date!,
        time: d.time!,
        durationMin: service?.duration ?? 60,
        status: "Confirmed" as const,
        payment: d.payment === "Cash" ? ("Pending" as const) : ("Paid" as const),
        method: d.payment,
        amount: price + Math.round(price * 0.18),
        address: `${d.address.unit}, ${d.address.full}, ${d.address.city} ${d.address.pincode}`,
      };
      addBooking(b);
      d.set({ confirmed: b, step: 5 });
      setConfirming(false);
      toast("Booking confirmed", "success");
    }, 1200);
  };

  return (
    <div>
      <PageHeader title="Book a session" subtitle="Five quick steps to get expert physiotherapy at your door." />
      <div className="surface mb-5 p-5 md:px-8"><Stepper steps={STEPS} current={d.step} /></div>
      <div className="surface p-5 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={d.step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.22 }}>
            {d.step === 0 && <ServiceStep />}
            {d.step === 1 && <PhysioStep />}
            {d.step === 2 && <ScheduleStep />}
            {d.step === 3 && <LocationStep />}
            {d.step === 4 && <SummaryStep onConfirm={confirm} confirming={confirming} />}
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <Button variant="ghost" disabled={d.step === 0} onClick={() => d.set({ step: d.step - 1 })} leftIcon={<ArrowLeft className="h-4 w-4" />}>Back</Button>
          {d.step < 4 && (d.step === 3 ? (
            <Button type="submit" form="address-form" rightIcon={<ArrowRight className="h-4 w-4" />}>Continue</Button>
          ) : (
            <Button disabled={!valid} onClick={next} rightIcon={<ArrowRight className="h-4 w-4" />}>Continue</Button>
          ))}
        </div>
      </div>
    </div>
  );
}
