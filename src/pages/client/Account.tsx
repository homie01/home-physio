import { useState } from "react";
import { useForm } from "react-hook-form";
import { Bell, CheckCheck, Download, Pencil, Receipt } from "lucide-react";
import { Badge, EmptyState, PageHeader, Segmented, Toggle, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { SelectField, TextField, TextAreaField } from "@/components/forms/Fields";
import { useDataStore } from "@/store/useDataStore";
import { useAuthStore } from "@/store/useAuthStore";
import { toast } from "@/store/useToastStore";
import { medicalProfile } from "@/data/mockUsers";
import { downloadCsv } from "@/utils/files";
import { cn } from "@/utils/cn";
import { formatDate, inr } from "@/utils/format";

/* ---------------- Medical profile ---------------- */
export function MedicalProfile() {
  const [profile, setProfile] = useState(medicalProfile);
  const [open, setOpen] = useState(false);
  const { register, handleSubmit } = useForm({ defaultValues: { height: profile.height, weight: profile.weight, conditions: profile.conditions.join(", "), allergies: profile.allergies.join(", "), medications: profile.medications.join(", ") } });
  const save = handleSubmit((v) => {
    setProfile({ ...profile, height: v.height, weight: v.weight, conditions: v.conditions.split(",").map((s) => s.trim()).filter(Boolean), allergies: v.allergies.split(",").map((s) => s.trim()).filter(Boolean), medications: v.medications.split(",").map((s) => s.trim()).filter(Boolean) });
    setOpen(false);
    toast("Medical profile updated");
  });
  const chip = (t: string) => <span key={t} className="rounded-full bg-sage px-3 py-1 text-[13px] font-medium text-forest">{t}</span>;
  return (
    <div>
      <PageHeader title="Medical profile" subtitle="Shared securely with your assigned physiotherapist before each visit." action={<Button variant="soft" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => setOpen(true)}>Edit profile</Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="surface p-6 lg:col-span-1">
          <h3 className="mb-4 text-lg">Basics</h3>
          <dl className="grid grid-cols-2 gap-y-4 text-sm">
            {[["Age", profile.age], ["Gender", profile.gender], ["Height", profile.height], ["Weight", profile.weight], ["Blood group", profile.blood]].map(([k, v]) => (<div key={k as string}><dt className="text-xs text-muted">{k}</dt><dd className="num mt-0.5">{v}</dd></div>))}
          </dl>
        </section>
        <section className="surface p-6 lg:col-span-2">
          <h3 className="mb-4 text-lg">Clinical information</h3>
          <div className="space-y-5">
            <div><div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Conditions</div><div className="flex flex-wrap gap-2">{profile.conditions.map(chip)}</div></div>
            <div><div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Allergies</div><div className="flex flex-wrap gap-2">{profile.allergies.map(chip)}</div></div>
            <div><div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Medications</div><div className="flex flex-wrap gap-2">{profile.medications.map(chip)}</div></div>
          </div>
        </section>
        <section className="surface p-6">
          <h3 className="mb-4 text-lg">Recovery goals</h3>
          <ul className="space-y-2.5 text-sm">{profile.goals.map((g) => <li key={g} className="flex gap-2"><CheckCheck className="mt-0.5 h-4 w-4 text-forest" />{g}</li>)}</ul>
        </section>
        <section className="surface p-6 lg:col-span-2">
          <h3 className="mb-4 text-lg">Emergency contact</h3>
          <p className="text-sm"><b>{profile.emergency.name}</b> · {profile.emergency.relation}</p>
          <p className="num mt-1 text-sm text-muted">{profile.emergency.phone}</p>
        </section>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Edit medical profile" footer={<><Button variant="soft" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Save changes</Button></>}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-4"><TextField label="Height" {...register("height")} /><TextField label="Weight" {...register("weight")} /></div>
          <TextAreaField label="Conditions (comma separated)" {...register("conditions")} />
          <TextField label="Allergies" {...register("allergies")} />
          <TextField label="Medications" {...register("medications")} />
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- Payments ---------------- */
export function Payments() {
  const bookings = useDataStore((s) => s.bookings).filter((b) => b.patientId === "u-alex");
  const services = useDataStore((s) => s.services);
  const rows = [...bookings].sort((a, b) => b.date.localeCompare(a.date));
  const paid = rows.filter((r) => r.payment === "Paid").reduce((s, r) => s + r.amount, 0);
  const refunded = rows.filter((r) => r.payment === "Refunded").reduce((s, r) => s + r.amount, 0);
  const pending = rows.filter((r) => r.payment === "Pending").reduce((s, r) => s + r.amount, 0);
  return (
    <div>
      <PageHeader title="Payment history" subtitle="Receipts for all your sessions." action={<Button variant="soft" leftIcon={<Download className="h-4 w-4" />} onClick={() => { downloadCsv("homephysio-payments.csv", rows.map((r) => ({ Date: r.date, Booking: r.id, Service: services.find((s) => s.id === r.serviceId)?.title ?? "", Method: r.method, Amount: r.amount, Status: r.payment }))); toast("Payments exported as CSV"); }}>Export CSV</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Total paid", paid], ["Refunded", refunded], ["Pending", pending]].map(([l, v]) => (<div key={l as string} className="surface p-5"><div className="text-[13px] text-muted">{l}</div><div className="num mt-1 text-[26px]">{inr(v as number)}</div></div>))}
      </div>
      {rows.length === 0 ? <EmptyState icon={<Receipt className="h-5 w-5" />} title="No payments yet" /> : (
        <div className="surface overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-line text-left text-xs uppercase tracking-wider text-muted"><th className="px-5 py-3 font-semibold">Date</th><th className="px-3 py-3 font-semibold">Booking</th><th className="px-3 py-3 font-semibold">Service</th><th className="px-3 py-3 font-semibold">Method</th><th className="px-3 py-3 text-right font-semibold">Amount</th><th className="px-5 py-3 font-semibold">Status</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (<tr key={r.id} className="hover:bg-canvas"><td className="px-5 py-3.5">{formatDate(r.date)}</td><td className="num px-3 py-3.5">{r.id}</td><td className="px-3 py-3.5">{services.find((s) => s.id === r.serviceId)?.title}</td><td className="px-3 py-3.5">{r.method}</td><td className="num px-3 py-3.5 text-right">{inr(r.amount)}</td><td className="px-5 py-3.5"><Badge tone={statusTone(r.payment)}>{r.payment}</Badge></td></tr>))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Notifications ---------------- */
export function Notifications() {
  const list = useDataStore((s) => s.notifications);
  const markRead = useDataStore((s) => s.markRead);
  const markAll = useDataStore((s) => s.markAllRead);
  const [f, setF] = useState<"All" | "Unread">("All");
  const shown = f === "All" ? list : list.filter((n) => !n.read);
  return (
    <div>
      <PageHeader title="Notifications" action={<Button variant="soft" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={() => { markAll(); toast("All notifications marked as read", "info"); }}>Mark all as read</Button>} />
      <Segmented options={["All", "Unread"] as const} value={f} onChange={setF} className="mb-5" />
      {shown.length === 0 ? <EmptyState icon={<Bell className="h-5 w-5" />} title="You’re all caught up" text="No unread notifications." /> : (
        <ul className="surface divide-y divide-line">
          {shown.map((n) => (
            <li key={n.id}><button onClick={() => markRead(n.id)} className={cn("flex w-full items-start gap-4 px-6 py-4 text-left hover:bg-canvas", !n.read && "bg-sage/30")}>
              <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-line" : "bg-forest")} />
              <span className="flex-1"><span className="block font-display text-[15px] font-bold">{n.title}</span><span className="block text-sm text-muted">{n.body}</span></span>
              <span className="shrink-0 text-xs text-muted">{n.time}</span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Settings ---------------- */
export function Settings() {
  const user = useAuthStore((s) => s.user);
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({ defaultValues: { name: user?.name ?? "", email: user?.email ?? "", phone: "+91 98765 43210", language: "English" } });
  const [prefs, setPrefs] = useState({ push: true, email: true, sms: false, reminders: true });
  const rows: [keyof typeof prefs, string, string][] = [["push", "Push notifications", "Arrival alerts and appointment updates"], ["email", "Email summaries", "Receipts and session reports"], ["sms", "SMS alerts", "Booking confirmations by text message"], ["reminders", "Exercise reminders", "Daily nudges for your exercise plan"]];
  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account and notification preferences." />
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit(() => toast("Profile saved"))} className="surface space-y-4 p-6">
          <h3 className="text-lg">Personal details</h3>
          <TextField label="Full name" error={errors.name?.message} {...register("name", { required: "Name is required" })} />
          <TextField label="Email" type="email" error={errors.email?.message} {...register("email", { required: "Email is required", pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email" } })} />
          <TextField label="Phone" {...register("phone", { required: "Phone is required" })} error={errors.phone?.message} />
          <SelectField label="Language" {...register("language")}><option>English</option><option>हिन्दी</option><option>ಕನ್ನಡ</option></SelectField>
          <Button type="submit" disabled={!isDirty}>Save changes</Button>
        </form>
        <div className="surface p-6">
          <h3 className="mb-2 text-lg">Notifications</h3>
          <ul className="divide-y divide-line">
            {rows.map(([k, t, d]) => (<li key={k} className="flex items-center justify-between gap-4 py-4"><div><div className="text-sm font-semibold">{t}</div><div className="text-xs text-muted">{d}</div></div><Toggle checked={prefs[k]} onChange={(v) => { setPrefs({ ...prefs, [k]: v }); toast(`${t} ${v ? "enabled" : "disabled"}`, "info"); }} label={t} /></li>))}
          </ul>
        </div>
      </div>
    </div>
  );
}
