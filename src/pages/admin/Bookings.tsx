import { useMemo, useState } from "react";
import { Ban, CalendarX, Eye, UserPlus } from "lucide-react";
import { Avatar, Badge, EmptyState, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { Pagination } from "@/components/common/misc";
import { SearchInput, SelectField } from "@/components/forms/Fields";
import { AdminTitle, Card, IconBtn, TableWrap, Td, Th, rowCls } from "@/components/admin/AdminUI";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { downloadCsv } from "@/utils/files";
import { formatDate, inr } from "@/utils/format";
import type { Booking } from "@/types";

type SortKey = "id" | "date" | "amount";

export default function AdminBookings() {
  const bookings = useDataStore((s) => s.bookings);
  const physios = useDataStore((s) => s.physios);
  const services = useDataStore((s) => s.services);
  const update = useDataStore((s) => s.updateBooking);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);
  const [view, setView] = useState<Booking | null>(null);
  const [assign, setAssign] = useState<Booking | null>(null);
  const [assignId, setAssignId] = useState("");
  const [cancel, setCancel] = useState<Booking | null>(null);
  const size = 10;

  const pName = (id: string | null) => physios.find((p) => p.id === id)?.name;
  const sName = (id: string) => services.find((s) => s.id === id)?.title ?? "";

  const rows = useMemo(() => {
    const l = bookings.filter((b) => (status === "all" || b.status === status) && (payment === "all" || b.payment === payment) && `${b.id} ${b.patientName} ${pName(b.physioId) ?? ""} ${sName(b.serviceId)}`.toLowerCase().includes(q.toLowerCase()));
    return [...l].sort((a, b) => {
      const d = sort.key === "amount" ? a.amount - b.amount : String(a[sort.key]).localeCompare(String(b[sort.key]));
      return sort.dir === "asc" ? d : -d;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, q, status, payment, sort, physios, services]);

  const pageRows = rows.slice((page - 1) * size, page * size);
  const toggleSort = (k: string) => setSort((s) => (s.key === k ? { key: s.key, dir: s.dir === "asc" ? "desc" : "asc" } : { key: k as SortKey, dir: "desc" }));
  const reset = () => { setQ(""); setStatus("all"); setPayment("all"); setPage(1); };
  const live = (b: Booking) => !["Completed", "Cancelled"].includes(b.status);

  return (
    <div>
      <AdminTitle title="Bookings" subtitle={`${bookings.length} total bookings`} action={<Button variant="soft" onClick={() => { downloadCsv("bookings.csv", rows.map((b) => ({ ID: b.id, Patient: b.patientName, Physio: pName(b.physioId) ?? "Unassigned", Service: sName(b.serviceId), Date: b.date, Amount: b.amount, Payment: b.payment, Status: b.status }))); toast("Bookings exported"); }}>Export CSV</Button>} />
      <Card flush>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search ID, patient, physio, service…" className="w-72" />
          <SelectField value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} wrapperClassName="w-40" aria-label="Booking status"><option value="all">All statuses</option>{["Pending", "Confirmed", "En Route", "In Progress", "Completed", "Cancelled"].map((s) => <option key={s}>{s}</option>)}</SelectField>
          <SelectField value={payment} onChange={(e) => { setPayment(e.target.value); setPage(1); }} wrapperClassName="w-40" aria-label="Payment status"><option value="all">All payments</option>{["Paid", "Pending", "Refunded", "Failed"].map((s) => <option key={s}>{s}</option>)}</SelectField>
          {(q || status !== "all" || payment !== "all") && <Button variant="ghost" size="sm" onClick={reset}>Clear</Button>}
        </div>
        {rows.length === 0 ? <div className="p-6"><EmptyState icon={<CalendarX className="h-5 w-5" />} title="No bookings match" text="Adjust your search or filters." action={<Button variant="soft" onClick={reset}>Clear filters</Button>} /></div> : (
          <>
            <TableWrap minWidth={1080}>
              <thead><tr><Th label="Booking ID" k="id" sort={sort} onSort={toggleSort} /><Th label="Patient" /><Th label="Physiotherapist" /><Th label="Service" /><Th label="Date" k="date" sort={sort} onSort={toggleSort} /><Th label="Amount" k="amount" sort={sort} onSort={toggleSort} /><Th label="Payment" /><Th label="Status" /><Th label="Actions" /></tr></thead>
              <tbody>
                {pageRows.map((b) => (
                  <tr key={b.id} className={rowCls}>
                    <Td className="num">{b.id}</Td>
                    <Td className="font-semibold">{b.patientName}</Td>
                    <Td>{pName(b.physioId) ?? <Badge tone="amber">Unassigned</Badge>}</Td>
                    <Td className="text-muted">{sName(b.serviceId)}</Td>
                    <Td className="whitespace-nowrap">{formatDate(b.date, { day: "numeric", month: "short" })}, <span className="text-muted">{b.time}</span></Td>
                    <Td className="num">{inr(b.amount)}</Td>
                    <Td><Badge tone={statusTone(b.payment)}>{b.payment}</Badge></Td>
                    <Td><Badge tone={statusTone(b.status)} dot>{b.status}</Badge></Td>
                    <Td>
                      <div className="flex gap-1.5">
                        <IconBtn label="View details" onClick={() => setView(b)}><Eye className="h-4 w-4" /></IconBtn>
                        <IconBtn label="Assign physiotherapist" disabled={!live(b)} onClick={() => { setAssign(b); setAssignId(b.physioId ?? ""); }}><UserPlus className="h-4 w-4" /></IconBtn>
                        <IconBtn label="Cancel booking" tone="danger" disabled={!live(b)} onClick={() => setCancel(b)}><Ban className="h-4 w-4" /></IconBtn>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pagination page={page} pageSize={size} total={rows.length} onChange={setPage} />
          </>
        )}
      </Card>

      <Modal open={!!view} onClose={() => setView(null)} title={`Booking ${view?.id}`} footer={<Button onClick={() => setView(null)}>Close</Button>}>
        {view && (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[["Patient", view.patientName], ["Physiotherapist", pName(view.physioId) ?? "Unassigned"], ["Service", sName(view.serviceId)], ["Schedule", `${formatDate(view.date)} · ${view.time}`], ["Duration", `${view.durationMin} min`], ["Amount", inr(view.amount)], ["Payment", `${view.method} · ${view.payment}`], ["Status", view.status]].map(([k, v]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>)}
            <div className="col-span-2"><dt className="text-xs text-muted">Address</dt><dd className="mt-0.5 font-semibold">{view.address}</dd></div>
          </dl>
        )}
      </Modal>

      <Modal open={!!assign} onClose={() => setAssign(null)} title="Assign physiotherapist" description={assign ? `Booking ${assign.id} · ${sName(assign.serviceId)}` : ""} footer={<><Button variant="soft" onClick={() => setAssign(null)}>Cancel</Button><Button disabled={!assignId} onClick={() => { if (assign) { update(assign.id, { physioId: assignId, status: assign.status === "Pending" ? "Confirmed" : assign.status }); toast(`Assigned to ${pName(assignId)}`); } setAssign(null); }}>Assign</Button></>}>
        <ul className="space-y-2">
          {physios.filter((p) => p.status === "approved").map((p) => (
            <li key={p.id}><label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${assignId === p.id ? "border-forest bg-sage/50" : "border-line"}`}><input type="radio" name="assign" className="accent-forest" checked={assignId === p.id} onChange={() => setAssignId(p.id)} /><Avatar src={p.image} name={p.name} size={34} /><span className="flex-1 text-sm"><b>{p.name}</b><span className="block text-xs text-muted">{p.specialisation} · {p.distance} km</span></span><Badge tone={p.online ? "green" : "gray"}>{p.online ? "Online" : "Offline"}</Badge></label></li>
          ))}
        </ul>
      </Modal>

      <Modal open={!!cancel} onClose={() => setCancel(null)} size="sm" title="Cancel this booking?" footer={<><Button variant="soft" onClick={() => setCancel(null)}>Keep booking</Button><Button variant="danger" onClick={() => { if (cancel) { update(cancel.id, { status: "Cancelled", payment: cancel.payment === "Paid" ? "Refunded" : cancel.payment }); toast(`Booking ${cancel.id} cancelled`, "warning"); } setCancel(null); }}>Cancel booking</Button></>}>
        <p className="text-sm text-muted">The patient and physiotherapist will be notified. Paid bookings are marked for refund.</p>
      </Modal>
    </div>
  );
}
