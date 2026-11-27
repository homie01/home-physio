import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BadgeCheck, FileCheck2, LogOut, Wallet } from "lucide-react";
import { Avatar, Badge, Toggle } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { Bars } from "@/components/charts/ChartKit";
import { MobileHeader } from "@/components/physio/Mobile";
import { useAuthStore } from "@/store/useAuthStore";
import { usePhysioStore } from "@/store/usePhysioStore";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { physioEarningsWeek, physioPayouts } from "@/data/mockAnalytics";
import { inr } from "@/utils/format";

export function PhysioEarnings() {
  const extra = usePhysioStore((s) => s.extraEarnings);
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [paidOut, setPaidOut] = useState(0);
  const gross = 68450 + extra;
  const commission = Math.round(gross * 0.2);
  const available = Math.max(0, gross - commission - 41000 - paidOut);
  const weekly = physioEarningsWeek.reduce((s, d) => s + d.amount, 0) + extra;
  return (
    <div>
      <MobileHeader title="Earnings" />
      <div className="space-y-4 px-4 pb-6 pt-4">
        <div className="rounded-2xl bg-forest p-5 text-white">
          <div className="text-[13px] text-white/70">Available for payout</div>
          <div className="num mt-1 text-[38px] leading-none">{inr(available)}</div>
          <Button variant="soft" className="mt-4" disabled={available === 0} leftIcon={<Wallet className="h-4 w-4" />} onClick={() => setPayoutOpen(true)}>Request payout</Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[["Total earnings", inr(328900 + extra)], ["This week", inr(weekly)], ["This month", inr(gross)], ["Commission (20%)", "−" + inr(commission)]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-line bg-white p-4"><div className="text-xs text-muted">{l}</div><div className="num mt-1.5 text-xl">{v}</div></div>
          ))}
        </div>
        <section className="rounded-2xl border border-line bg-white p-4">
          <h3 className="mb-2 text-[15px]">This week</h3>
          <Bars data={physioEarningsWeek} xKey="d" series={[{ key: "amount", name: "Earnings", color: "#176B55" }]} fmt={(v) => (v >= 1000 ? v / 1000 + "k" : String(v))} height={190} />
        </section>
        <section className="rounded-2xl border border-line bg-white p-4">
          <h3 className="mb-1 text-[15px]">Payout history</h3>
          <ul className="divide-y divide-line">
            {physioPayouts.map((p) => (<li key={p.id} className="flex items-center justify-between py-3 text-sm"><div><div className="num">{p.id}</div><div className="text-xs text-muted">{p.date}</div></div><div className="text-right"><div className="num">{inr(p.amount)}</div><Badge tone="green">{p.status}</Badge></div></li>))}
          </ul>
        </section>
      </div>
      <Modal open={payoutOpen} onClose={() => setPayoutOpen(false)} size="sm" title="Request payout" footer={<><Button variant="soft" onClick={() => setPayoutOpen(false)}>Cancel</Button><Button onClick={() => { setPaidOut((p) => p + available); setPayoutOpen(false); toast(`Payout of ${inr(available)} requested`); }}>Confirm</Button></>}>
        <p className="text-sm text-muted">{inr(available)} will be transferred to your registered bank account ending <b className="num text-ink">4821</b> within 1–2 business days.</p>
      </Modal>
    </div>
  );
}

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function PhysioProfile() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const physio = useDataStore((s) => s.physios.find((p) => p.id === "p1"))!;
  const [avail, setAvail] = useState<Record<string, boolean>>({ Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: false });
  const [cert, setCert] = useState<string | null>(null);
  const certs = ["MPT Degree Certificate", "Council Registration Certificate", "Manual Therapy Level 2"];
  const rows = [["Qualification", physio.qualification], ["Registration number", physio.regNo], ["Experience", `${physio.experience} years`], ["City", physio.city], ["Languages", physio.languages.join(", ")]];
  return (
    <div>
      <MobileHeader title="Profile" />
      <div className="space-y-4 px-4 pb-6 pt-4">
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
          <Avatar src={user?.avatar} name={user?.name ?? ""} size={64} />
          <div className="flex-1"><div className="font-display text-lg font-bold">{user?.name}</div><div className="text-[13px] text-muted">{user?.email}</div><Badge tone="green" className="mt-1.5"><BadgeCheck className="h-3.5 w-3.5" /> Verified</Badge></div>
        </div>
        <section className="divide-y divide-line rounded-2xl border border-line bg-white px-4">
          {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4 py-3 text-sm"><span className="text-muted">{k}</span><span className="text-right font-semibold">{v}</span></div>))}
        </section>
        <section className="rounded-2xl border border-line bg-white p-4">
          <h3 className="mb-3 text-[15px]">Specialisations</h3>
          <div className="flex flex-wrap gap-2">{["Back & Neck Pain", "Posture Correction", "Orthopaedic", "Manual Therapy"].map((s) => <span key={s} className="rounded-full bg-sage px-3 py-1 text-[13px] font-medium text-forest">{s}</span>)}</div>
        </section>
        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="mb-2 flex items-center justify-between"><h3 className="text-[15px]">Certificates</h3><Badge tone="green">Verification: Approved</Badge></div>
          <ul className="divide-y divide-line">{certs.map((c) => (<li key={c}><button onClick={() => setCert(c)} className="flex w-full items-center gap-3 py-3 text-left text-sm"><FileCheck2 className="h-5 w-5 text-forest" /><span className="flex-1 font-medium">{c}</span><span className="text-[13px] font-bold text-forest">View</span></button></li>))}</ul>
        </section>
        <section className="rounded-2xl border border-line bg-white p-4">
          <h3 className="mb-1 text-[15px]">Weekly availability</h3>
          <p className="mb-2 text-xs text-muted">9:00 AM – 7:00 PM on selected days</p>
          <ul className="divide-y divide-line">{days.map((d) => (<li key={d} className="flex items-center justify-between py-3 text-sm"><span className="font-semibold">{d}</span><div className="flex items-center gap-3"><span className="text-xs text-muted">{avail[d] ? "9:00 AM – 7:00 PM" : "Unavailable"}</span><Toggle checked={avail[d]} onChange={(v) => { setAvail({ ...avail, [d]: v }); toast(`${d} ${v ? "available" : "unavailable"}`, "info"); }} label={d} /></div></li>))}</ul>
        </section>
        <Button variant="soft" size="lg" full leftIcon={<LogOut className="h-4 w-4" />} onClick={() => { logout(); navigate("/"); }}>Log out</Button>
      </div>
      <Modal open={!!cert} onClose={() => setCert(null)} title={cert ?? ""}>
        <div className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-mint bg-sage/50 text-center"><div><FileCheck2 className="mx-auto h-10 w-10 text-forest" /><p className="mt-2 font-display text-sm font-bold">Document preview</p><p className="text-xs text-muted">Mock certificate · verified on 12 Jan 2025</p></div></div>
      </Modal>
    </div>
  );
}
