import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, Receipt } from "lucide-react";
import { Badge, EmptyState, Segmented, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Pagination } from "@/components/common/misc";
import { SearchInput } from "@/components/forms/Fields";
import { AdminTitle, Card, KPI, TableWrap, Td, Th, rowCls } from "@/components/admin/AdminUI";
import { AreaTrend } from "@/components/charts/ChartKit";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { revenueSeries } from "@/data/mockAnalytics";
import { downloadCsv, downloadTablePdf } from "@/utils/files";
import { formatDate, inr } from "@/utils/format";
import { cn } from "@/utils/cn";

/* ---------------- Payments ---------------- */
export function AdminPayments() {
  const tx = useDataStore((s) => s.transactions);
  const [q, setQ] = useState("");
  const [f, setF] = useState<"All" | "Paid" | "Pending" | "Refunded" | "Failed">("All");
  const [page, setPage] = useState(1);
  const size = 9;
  const rows = useMemo(() => tx.filter((t) => (f === "All" || t.status === f) && `${t.id} ${t.bookingId} ${t.patient}`.toLowerCase().includes(q.toLowerCase())), [tx, q, f]);
  const gross = tx.filter((t) => t.status === "Paid").reduce((s, t) => s + t.amount, 0);
  const commission = tx.filter((t) => t.status === "Paid").reduce((s, t) => s + t.commission, 0);
  const refunds = tx.filter((t) => t.status === "Refunded").reduce((s, t) => s + t.amount, 0);
  return (
    <div>
      <AdminTitle title="Payments" subtitle="Transactions, commission and payouts." action={<Button variant="soft" leftIcon={<Download className="h-4 w-4" />} onClick={() => { downloadCsv("transactions.csv", rows.map((t) => ({ ID: t.id, Booking: t.bookingId, Patient: t.patient, Method: t.method, Amount: t.amount, Commission: t.commission, Status: t.status, Date: t.date }))); toast("Transactions exported"); }}>Export</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KPI label="Total Transactions" value={tx.length} hint="this period" />
        <KPI label="Gross Revenue" value={inr(gross)} delta="9.4%" />
        <KPI label="Platform Commission" value={inr(commission)} hint="20% take rate" />
        <KPI label="Physio Payouts" value={inr(gross - commission)} hint="owed / paid" />
        <KPI label="Refunds" value={inr(refunds)} up={false} hint="processed" />
      </div>
      <Card title="Revenue vs commission" className="mb-5"><AreaTrend data={revenueSeries} xKey="m" series={[{ key: "revenue", name: "Revenue" }, { key: "commission", name: "Commission", color: "#D99B3D" }]} fmt={(v) => "₹" + (v / 1000).toFixed(0) + "k"} height={200} /></Card>
      <Card flush>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search transaction, booking, patient…" className="w-72" />
          <Segmented options={["All", "Paid", "Pending", "Refunded", "Failed"] as const} value={f} onChange={(v) => { setF(v); setPage(1); }} />
        </div>
        {rows.length === 0 ? <div className="p-6"><EmptyState icon={<Receipt className="h-5 w-5" />} title="No transactions found" /></div> : (
          <>
            <TableWrap minWidth={860}>
              <thead><tr><Th label="Transaction" /><Th label="Booking" /><Th label="Patient" /><Th label="Method" /><Th label="Amount" /><Th label="Commission" /><Th label="Date" /><Th label="Status" /></tr></thead>
              <tbody>
                {rows.slice((page - 1) * size, page * size).map((t) => (
                  <tr key={t.id} className={rowCls}><Td className="num">{t.id}</Td><Td className="num text-muted">{t.bookingId}</Td><Td className="font-semibold">{t.patient}</Td><Td>{t.method}</Td><Td className="num">{inr(t.amount)}</Td><Td className="num text-muted">{inr(t.commission)}</Td><Td>{formatDate(t.date, { day: "numeric", month: "short" })}</Td><Td><Badge tone={statusTone(t.status)} dot>{t.status}</Badge></Td></tr>
                ))}
              </tbody>
            </TableWrap>
            <Pagination page={page} pageSize={size} total={rows.length} onChange={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Reports ---------------- */
export function AdminReports() {
  const { bookings, physios, services, transactions } = useDataStore();
  const [active, setActive] = useState("revenue");
  const sName = (id: string) => services.find((s) => s.id === id)?.title ?? "";
  const pName = (id: string | null) => physios.find((p) => p.id === id)?.name ?? "Unassigned";

  const reports = useMemo(() => ({
    revenue: { title: "Revenue report", desc: "Monthly gross revenue and commission", rows: revenueSeries.map((r) => ({ Month: r.m, Revenue: r.revenue, Commission: r.commission, "Net payouts": r.revenue - r.commission })) },
    bookings: { title: "Bookings report", desc: "All bookings with status and value", rows: bookings.map((b) => ({ ID: b.id, Patient: b.patientName, Service: sName(b.serviceId), Date: b.date, Status: b.status, Amount: b.amount })) },
    performance: { title: "Physiotherapist performance", desc: "Sessions, ratings and fees", rows: physios.map((p) => ({ Name: p.name, Specialisation: p.specialisation, Sessions: p.sessions, Rating: p.rating, Fee: p.fee, Status: p.status })) },
    patients: { title: "Patient activity", desc: "Booking activity per patient", rows: Object.entries(bookings.reduce<Record<string, number>>((m, b) => ({ ...m, [b.patientName]: (m[b.patientName] ?? 0) + 1 }), {})).map(([name, n]) => ({ Patient: name, Bookings: n, "Last service": sName(bookings.find((b) => b.patientName === name)!.serviceId) })) },
    payments: { title: "Payments report", desc: "Transactions and settlement status", rows: transactions.map((t) => ({ ID: t.id, Booking: t.bookingId, Method: t.method, Amount: t.amount, Commission: t.commission, Status: t.status })) },
    cancellations: { title: "Cancellations report", desc: "Cancelled bookings and refunds", rows: bookings.filter((b) => b.status === "Cancelled").map((b) => ({ ID: b.id, Patient: b.patientName, Physio: pName(b.physioId), Service: sName(b.serviceId), Date: b.date, Refund: b.payment })) },
  }), [bookings, physios, services, transactions]);

  const cur = reports[active as keyof typeof reports] as { title: string; desc: string; rows: Record<string, string | number>[] };
  const headers = cur.rows[0] ? Object.keys(cur.rows[0]) : [];

  return (
    <div>
      <AdminTitle title="Reports" subtitle="Export-ready operational and financial reports." />
      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {Object.entries(reports).map(([k, r]) => (
            <button key={k} onClick={() => setActive(k)} className={cn("flex w-full items-start gap-3 rounded-xl border bg-white p-4 text-left transition-all", active === k ? "border-forest ring-1 ring-forest" : "border-line hover:border-mint")}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sage text-forest"><FileSpreadsheet className="h-[18px] w-[18px]" /></span>
              <span><span className="block font-display text-sm font-bold">{r.title}</span><span className="block text-xs text-muted">{r.desc}</span><span className="num mt-1 block text-xs text-forest">{r.rows.length} rows</span></span>
            </button>
          ))}
        </div>
        <Card title={cur.title} subtitle={`Preview · ${cur.rows.length} rows`} flush action={<div className="flex gap-2"><Button size="sm" variant="soft" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={() => { downloadCsv(`${active}-report.csv`, cur.rows); toast("CSV exported"); }}>CSV</Button><Button size="sm" leftIcon={<FileText className="h-3.5 w-3.5" />} onClick={async () => { await downloadTablePdf(cur.title, cur.rows); toast("PDF exported"); }}>PDF</Button></div>}>
          {cur.rows.length === 0 ? <div className="p-6"><EmptyState icon={<FileText className="h-5 w-5" />} title="No data for this report" /></div> : (
            <TableWrap minWidth={620}>
              <thead><tr>{headers.map((h) => <Th key={h} label={h} />)}</tr></thead>
              <tbody>{cur.rows.slice(0, 8).map((r, i) => <tr key={i} className={rowCls}>{headers.map((h) => <Td key={h} className={typeof r[h] === "number" ? "num" : ""}>{typeof r[h] === "number" && /revenue|commission|amount|net|fee/i.test(h) ? inr(r[h] as number) : String(r[h])}</Td>)}</tr>)}</tbody>
            </TableWrap>
          )}
        </Card>
      </div>
    </div>
  );
}
