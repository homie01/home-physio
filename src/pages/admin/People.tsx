import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { EyeOff, Flag, Inbox, MessageSquareReply, Send, UserSearch, Check } from "lucide-react";
import { Avatar, Badge, EmptyState, Segmented, Stars, Toggle, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Drawer } from "@/components/common/Overlay";
import { SearchInput, SelectField, TextField } from "@/components/forms/Fields";
import { AdminTitle, Card, TableWrap, Td, Th, rowCls } from "@/components/admin/AdminUI";
import { useDataStore } from "@/store/useDataStore";
import { mockPatients } from "@/data/mockUsers";
import { toast } from "@/store/useToastStore";
import { cn } from "@/utils/cn";
import type { Patient } from "@/types";

/* ---------------- Patients ---------------- */
export function AdminPatients() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Patient | null>(null);
  const rows = mockPatients.filter((p) => (p.name + p.condition + p.email).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <AdminTitle title="Patients" subtitle={`${mockPatients.length} registered patients (sample)`} />
      <Card flush>
        <div className="border-b border-line p-4"><SearchInput value={q} onChange={setQ} placeholder="Search patients…" className="w-72" /></div>
        {rows.length === 0 ? <div className="p-6"><EmptyState icon={<UserSearch className="h-5 w-5" />} title="No patients found" /></div> : (
          <TableWrap minWidth={760}>
            <thead><tr><Th label="Patient" /><Th label="City" /><Th label="Condition" /><Th label="Sessions" /><Th label="Joined" /><Th label="Status" /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className={cn(rowCls, "cursor-pointer")} onClick={() => setSel(p)}>
                  <Td><div className="flex items-center gap-3"><Avatar name={p.name} size={34} /><div><div className="font-semibold">{p.name}</div><div className="text-xs text-muted">{p.email}</div></div></div></Td>
                  <Td>{p.city}</Td><Td className="text-muted">{p.condition}</Td><Td className="num">{p.sessions}</Td><Td>{p.joined}</Td><Td><Badge tone={statusTone(p.status)} dot>{p.status}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
      <Drawer open={!!sel} onClose={() => setSel(null)} title="Patient profile" width="max-w-md">
        {sel && (
          <div>
            <div className="flex items-center gap-4"><Avatar name={sel.name} size={64} /><div><h3 className="text-xl">{sel.name}</h3><p className="text-sm text-muted">{sel.email}</p></div></div>
            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-canvas p-4 text-sm">{[["City", sel.city], ["Joined", sel.joined], ["Sessions", sel.sessions], ["Status", sel.status], ["Condition", sel.condition]].map(([k, v]) => <div key={k as string}><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>)}</dl>
            <p className="mt-5 text-xs text-muted">Clinical details are visible only to assigned physiotherapists. Demo data.</p>
          </div>
        )}
      </Drawer>
    </div>
  );
}

/* ---------------- Reviews ---------------- */
export function AdminReviews() {
  const { reviews, physios, setReviewStatus } = useDataStore();
  const [f, setF] = useState<"All" | "published" | "flagged" | "hidden">("All");
  const list = reviews.filter((r) => f === "All" || r.status === f);
  const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
  return (
    <div>
      <AdminTitle title="Reviews" subtitle="Moderate patient feedback before it reaches physiotherapist profiles." action={<Badge tone="mint">Avg rating {avg}</Badge>} />
      <Segmented options={["All", "published", "flagged", "hidden"] as const} value={f} onChange={setF} className="mb-4" />
      {list.length === 0 ? <EmptyState icon={<Flag className="h-5 w-5" />} title="Nothing here" text="No reviews with this status." /> : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="rounded-xl border border-line bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start gap-4">
                <Avatar name={r.patient} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">{r.patient}</span><Stars value={r.rating} /><Badge tone={statusTone(r.status)} dot>{r.status}</Badge></div>
                  <p className="mt-1.5 text-sm text-ink/85">{r.comment}</p>
                  <p className="mt-1.5 text-xs text-muted">For {physios.find((p) => p.id === r.physioId)?.name} · {r.service} · {r.date}</p>
                </div>
                <div className="flex gap-2">
                  {r.status !== "published" && <Button size="sm" variant="soft" leftIcon={<Check className="h-3.5 w-3.5" />} onClick={() => { setReviewStatus(r.id, "published"); toast("Review published"); }}>Publish</Button>}
                  {r.status !== "flagged" && <Button size="sm" variant="soft" leftIcon={<Flag className="h-3.5 w-3.5" />} onClick={() => { setReviewStatus(r.id, "flagged"); toast("Review flagged", "warning"); }}>Flag</Button>}
                  {r.status !== "hidden" && <Button size="sm" variant="ghost" leftIcon={<EyeOff className="h-3.5 w-3.5" />} onClick={() => { setReviewStatus(r.id, "hidden"); toast("Review hidden", "info"); }}>Hide</Button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Support ---------------- */
export function AdminSupport() {
  const { tickets, replyTicket, updateTicket } = useDataStore();
  const [sel, setSel] = useState(tickets[0]?.id);
  const [f, setF] = useState<"All" | "Open" | "In Progress" | "Resolved">("All");
  const [reply, setReply] = useState("");
  const list = useMemo(() => tickets.filter((t) => f === "All" || t.status === f), [tickets, f]);
  const cur = tickets.find((t) => t.id === sel) ?? list[0];
  return (
    <div>
      <AdminTitle title="Support" subtitle={`${tickets.filter((t) => t.status === "Open").length} open tickets`} />
      <Segmented options={["All", "Open", "In Progress", "Resolved"] as const} value={f} onChange={setF} className="mb-4" />
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card flush>
          {list.length === 0 ? <div className="p-6"><EmptyState icon={<Inbox className="h-5 w-5" />} title="No tickets" /></div> : (
            <ul className="divide-y divide-line">
              {list.map((t) => (
                <li key={t.id}><button onClick={() => setSel(t.id)} className={cn("w-full px-4 py-3.5 text-left hover:bg-canvas", cur?.id === t.id && "bg-sage/50")}>
                  <div className="flex items-center justify-between"><span className="num text-xs text-muted">{t.id}</span><span className="text-xs text-muted">{t.created}</span></div>
                  <div className="mt-1 text-sm font-semibold">{t.subject}</div>
                  <div className="mt-1.5 flex items-center gap-2"><span className="text-xs text-muted">{t.requester}</span><Badge tone={statusTone(t.priority)}>{t.priority}</Badge><Badge tone={statusTone(t.status)}>{t.status}</Badge></div>
                </button></li>
              ))}
            </ul>
          )}
        </Card>
        {cur ? (
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><div className="num text-xs text-muted">{cur.id}</div><h3 className="mt-0.5 text-lg">{cur.subject}</h3><p className="text-xs text-muted">{cur.requester} · {cur.role}</p></div>
              <SelectField aria-label="Ticket status" value={cur.status} onChange={(e) => { updateTicket(cur.id, { status: e.target.value as typeof cur.status }); toast(`Ticket marked ${e.target.value}`, "info"); }} wrapperClassName="w-40"><option>Open</option><option>In Progress</option><option>Resolved</option></SelectField>
            </div>
            <div className="mt-5 space-y-3">
              <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-canvas p-3.5 text-sm">{cur.message}</div>
              {cur.replies.map((r, i) => <div key={i} className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-sage p-3.5 text-sm"><div className="mb-0.5 text-[11px] font-bold text-forest">Support team</div>{r}</div>)}
            </div>
            <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!reply.trim()) return; replyTicket(cur.id, reply.trim()); setReply(""); toast("Reply sent"); }}>
              <TextField aria-label="Reply" wrapperClassName="flex-1" placeholder="Write a reply…" value={reply} onChange={(e) => setReply(e.target.value)} />
              <Button type="submit" leftIcon={<Send className="h-4 w-4" />} disabled={!reply.trim()}>Send</Button>
            </form>
          </Card>
        ) : (
          <EmptyState icon={<MessageSquareReply className="h-5 w-5" />} title="Select a ticket" />
        )}
      </div>
    </div>
  );
}

/* ---------------- Settings ---------------- */
export function AdminSettings() {
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({ defaultValues: { name: "Home Physio", email: "support@homephysio.in", commission: 20, tax: 18 } });
  const [flags, setFlags] = useState({ auto: true, otp: true, tracking: true, maintenance: false });
  const rows: [keyof typeof flags, string, string][] = [["auto", "Auto-assign nearest physiotherapist", "Match new bookings automatically"], ["otp", "Require arrival OTP", "Patients must share a code to start sessions"], ["tracking", "Live location sharing", "Show physiotherapist location to patients"], ["maintenance", "Maintenance mode", "Temporarily pause new bookings"]];
  return (
    <div>
      <AdminTitle title="Settings" subtitle="Platform configuration and operational rules." />
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={handleSubmit(() => toast("Settings saved"))}>
          <Card title="General & pricing">
            <div className="space-y-4">
              <TextField label="Platform name" error={errors.name?.message} {...register("name", { required: "Required" })} />
              <TextField label="Support email" type="email" error={errors.email?.message} {...register("email", { required: "Required" })} />
              <div className="grid grid-cols-2 gap-4"><TextField label="Commission (%)" type="number" {...register("commission", { min: 0, max: 50 })} /><TextField label="Tax / GST (%)" type="number" {...register("tax", { min: 0, max: 30 })} /></div>
              <Button type="submit" disabled={!isDirty}>Save changes</Button>
            </div>
          </Card>
        </form>
        <Card title="Operations">
          <ul className="divide-y divide-line">
            {rows.map(([k, t, d]) => <li key={k} className="flex items-center justify-between gap-4 py-3.5"><div><div className="text-sm font-semibold">{t}</div><div className="text-xs text-muted">{d}</div></div><Toggle checked={flags[k]} onChange={(v) => { setFlags({ ...flags, [k]: v }); toast(`${t} ${v ? "on" : "off"}`, "info"); }} label={t} /></li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}
