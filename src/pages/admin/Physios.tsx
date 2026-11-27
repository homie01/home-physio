import { useMemo, useState } from "react";
import { BadgeCheck, Ban, Check, Eye, FileText, ShieldAlert, X } from "lucide-react";
import { Avatar, Badge, EmptyState, Rating, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Drawer } from "@/components/common/Overlay";
import { SearchInput, SelectField } from "@/components/forms/Fields";
import { AdminTitle, Card, IconBtn, TableWrap, Td, Th, rowCls } from "@/components/admin/AdminUI";
import { Pagination } from "@/components/common/misc";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import type { Physio } from "@/types";

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function DocPreview({ title, meta }: { title: string; meta: string }) {
  return (
    <figure className="overflow-hidden rounded-lg border border-line">
      <div className="relative aspect-[4/3] bg-[#F8F6EF] p-4">
        <div className="h-full rounded border border-[#E4DECC] bg-white p-3">
          <div className="mx-auto h-2 w-1/2 rounded bg-[#E4DECC]" />
          <div className="mx-auto mt-2 h-1.5 w-2/3 rounded bg-[#EFEADB]" />
          <div className="mt-4 space-y-1.5">{[90, 80, 86, 60, 72].map((w, i) => <div key={i} className="h-1.5 rounded bg-[#F1EEE2]" style={{ width: `${w}%` }} />)}</div>
          <div className="absolute bottom-6 right-6 grid h-10 w-10 place-items-center rounded-full border-2 border-forest/40 text-forest/60"><BadgeCheck className="h-5 w-5" /></div>
        </div>
      </div>
      <figcaption className="flex items-center gap-2 border-t border-line px-3 py-2 text-xs"><FileText className="h-3.5 w-3.5 text-forest" /><span className="font-semibold">{title}</span><span className="ml-auto text-muted">{meta}</span></figcaption>
    </figure>
  );
}

export default function AdminPhysios() {
  const physios = useDataStore((s) => s.physios);
  const setStatus = useDataStore((s) => s.setPhysioStatus);
  const [q, setQ] = useState("");
  const [status, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<Physio | null>(null);
  const size = 8;

  const rows = useMemo(() => physios.filter((p) => (status === "all" || p.status === status) && (p.name + p.regNo + p.specialisation).toLowerCase().includes(q.toLowerCase())), [physios, q, status]);
  const pageRows = rows.slice((page - 1) * size, page * size);
  const current = view ? physios.find((p) => p.id === view.id) ?? view : null;

  const act = (p: Physio, s: Physio["status"]) => {
    setStatus(p.id, s);
    toast(`${p.name} ${s === "approved" ? "approved" : s === "rejected" ? "rejected" : "suspended"}`, s === "approved" ? "success" : "warning");
  };

  const Actions = ({ p }: { p: Physio }) => (
    <div className="flex items-center gap-1.5">
      <IconBtn label="View" onClick={() => setView(p)}><Eye className="h-4 w-4" /></IconBtn>
      {(p.status === "pending" || p.status === "rejected" || p.status === "suspended") && <IconBtn label={p.status === "suspended" ? "Reinstate" : "Approve"} tone="success" onClick={() => act(p, "approved")}><Check className="h-4 w-4" /></IconBtn>}
      {p.status === "pending" && <IconBtn label="Reject" tone="danger" onClick={() => act(p, "rejected")}><X className="h-4 w-4" /></IconBtn>}
      {p.status === "approved" && <IconBtn label="Suspend" tone="warning" onClick={() => act(p, "suspended")}><Ban className="h-4 w-4" /></IconBtn>}
    </div>
  );

  return (
    <div>
      <AdminTitle title="Physiotherapists" subtitle="Verify credentials, approve onboarding and manage account status." />
      <Card flush>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name, registration no…" className="w-72" />
          <SelectField value={status} onChange={(e) => { setFilter(e.target.value); setPage(1); }} wrapperClassName="w-44" aria-label="Status">
            <option value="all">All statuses</option><option value="approved">Approved</option><option value="pending">Pending</option><option value="rejected">Rejected</option><option value="suspended">Suspended</option>
          </SelectField>
          <span className="ml-auto text-xs text-muted">{physios.filter((p) => p.status === "pending").length} pending verification</span>
        </div>
        {rows.length === 0 ? <div className="p-6"><EmptyState icon={<ShieldAlert className="h-5 w-5" />} title="No physiotherapists found" /></div> : (
          <>
            <TableWrap minWidth={980}>
              <thead><tr><Th label="Profile" /><Th label="Name" /><Th label="Qualification" /><Th label="Reg. No." /><Th label="Experience" /><Th label="Status" /><Th label="Sessions" /><Th label="Actions" /></tr></thead>
              <tbody>
                {pageRows.map((p) => (
                  <tr key={p.id} className={rowCls}>
                    <Td><Avatar src={p.image} name={p.name} size={36} /></Td>
                    <Td><div className="font-semibold">{p.name}</div><div className="text-xs text-muted">{p.specialisation}</div></Td>
                    <Td className="text-muted">{p.qualification}</Td>
                    <Td className="num">{p.regNo}</Td>
                    <Td className="num">{p.experience} yrs</Td>
                    <Td><Badge tone={statusTone(p.status)} dot>{label(p.status)}</Badge></Td>
                    <Td className="num">{p.sessions.toLocaleString()}</Td>
                    <Td><Actions p={p} /></Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pagination page={page} pageSize={size} total={rows.length} onChange={setPage} />
          </>
        )}
      </Card>

      <Drawer
        open={!!current}
        onClose={() => setView(null)}
        title="Verification review"
        footer={current && (
          <>
            {current.status === "approved" ? <Button variant="soft" leftIcon={<Ban className="h-4 w-4" />} onClick={() => act(current, "suspended")}>Suspend</Button> : <Button variant="soft" onClick={() => act(current, "rejected")}>Reject</Button>}
            {current.status !== "approved" && <Button leftIcon={<Check className="h-4 w-4" />} onClick={() => act(current, "approved")}>{current.status === "suspended" ? "Reinstate" : "Approve"}</Button>}
          </>
        )}
      >
        {current && (
          <div>
            <div className="flex items-center gap-4">
              <Avatar src={current.image} name={current.name} size={68} />
              <div className="flex-1"><h3 className="text-xl">{current.name}</h3><p className="text-sm text-muted">{current.qualification}</p><div className="mt-1.5 flex items-center gap-2"><Badge tone={statusTone(current.status)} dot>{label(current.status)}</Badge><Rating value={current.rating} /></div></div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-canvas p-4 text-sm">
              {[["Registration no.", current.regNo], ["Experience", `${current.experience} years`], ["Specialisation", current.specialisation], ["City", current.city], ["Phone", current.phone], ["Languages", current.languages.join(", ")]].map(([k, v]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>)}
            </dl>
            <h4 className="mb-3 mt-6 text-[15px]">Submitted documents</h4>
            <div className="grid grid-cols-2 gap-3">
              <DocPreview title="Degree certificate" meta="PDF · 1.2 MB" />
              <DocPreview title="Council registration" meta="PDF · 0.8 MB" />
              <DocPreview title="Government ID" meta="JPG · 2.1 MB" />
              <DocPreview title="Experience letter" meta="PDF · 0.5 MB" />
            </div>
            <h4 className="mb-3 mt-6 text-[15px]">Verification checklist</h4>
            <ul className="space-y-2 text-sm">
              {[["Identity verified", true], ["Qualification matches registry", true], ["Registration number active", current.status !== "rejected"], ["Background check", current.status === "approved"]].map(([t, ok]) => (
                <li key={t as string} className="flex items-center gap-2.5"><span className={`grid h-5 w-5 place-items-center rounded-full ${ok ? "bg-sage text-success" : "bg-[#FBF1DE] text-warning"}`}>{ok ? <Check className="h-3 w-3" strokeWidth={3} /> : <span className="text-[10px] font-bold">!</span>}</span>{t as string}<span className="ml-auto text-xs text-muted">{ok ? "Passed" : "Pending"}</span></li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-muted">Document previews are mock placeholders for demonstration.</p>
          </div>
        )}
      </Drawer>
    </div>
  );
}
