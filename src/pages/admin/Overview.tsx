import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { Avatar, Badge, Skeleton, statusTone } from "@/components/common/ui";
import { AreaTrend, Bars, Donut, chartColors } from "@/components/charts/ChartKit";
import { Card, AdminTitle, KPI, TableWrap, Td, Th, rowCls, IconBtn } from "@/components/admin/AdminUI";
import { Button } from "@/components/common/Button";
import { useDataStore } from "@/store/useDataStore";
import { useFakeLoading } from "@/hooks";
import { toast } from "@/store/useToastStore";
import { bookingTrends, physioPerformance, revenueSeries, serviceDistribution } from "@/data/mockAnalytics";
import { inr } from "@/utils/format";

export default function AdminOverview() {
  const loading = useFakeLoading(500);
  const bookings = useDataStore((s) => s.bookings);
  const physios = useDataStore((s) => s.physios);
  const services = useDataStore((s) => s.services);
  const setStatus = useDataStore((s) => s.setPhysioStatus);
  const pending = physios.filter((p) => p.status === "pending");
  const active = physios.filter((p) => p.status === "approved").length;

  if (loading)
    return (
      <div className="space-y-5"><Skeleton className="h-8 w-60" /><div className="grid grid-cols-2 gap-4 xl:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div><div className="grid gap-5 xl:grid-cols-3"><Skeleton className="h-72 xl:col-span-2" /><Skeleton className="h-72" /></div></div>
    );

  return (
    <div>
      <AdminTitle title="Overview" subtitle="Platform performance across bookings, revenue and operations." action={<Badge tone="mint">Last 30 days</Badge>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <KPI label="Total Bookings" value="12,486" delta="8.2%" hint="vs last month" />
        <KPI label="Total Revenue" value="₹42.8L" delta="12.4%" hint="vs last month" />
        <KPI label="Active Physiotherapists" value={active * 8} delta="5 new" hint="this week" />
        <KPI label="Registered Patients" value="8,932" delta="6.1%" hint="vs last month" />
        <KPI label="Pending Approvals" value={pending.length} up={false} hint="need review" />
        <KPI label="Cancellation Rate" value="6.4%" delta="0.8%" up hint="improved" />
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Revenue overview" subtitle="Gross revenue and platform commission" className="xl:col-span-2">
          <AreaTrend data={revenueSeries} xKey="m" series={[{ key: "revenue", name: "Revenue" }, { key: "commission", name: "Commission", color: "#D99B3D" }]} fmt={(v) => "₹" + (v / 1000).toFixed(0) + "k"} height={270} />
        </Card>
        <Card title="Service distribution" subtitle="Share of completed sessions">
          <Donut data={serviceDistribution} height={190} />
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            {serviceDistribution.map((s, i) => <li key={s.name} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: chartColors[i % chartColors.length] }} /><span className="truncate text-muted">{s.name}</span><b className="num ml-auto">{s.value}%</b></li>)}
          </ul>
        </Card>
        <Card title="Booking trends" subtitle="This week · bookings vs cancellations" className="xl:col-span-2">
          <Bars data={bookingTrends} xKey="d" series={[{ key: "bookings", name: "Bookings", color: "#176B55" }, { key: "cancelled", name: "Cancelled", color: "#D85B5B" }]} height={230} />
        </Card>
        <Card title="Physiotherapist performance" subtitle="Sessions this month">
          <Bars data={physioPerformance} xKey="name" series={[{ key: "sessions", name: "Sessions", color: "#7FB69A" }]} height={230} />
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card title="Recent bookings" flush className="xl:col-span-2" action={<Link to="/admin/bookings" className="text-xs font-bold text-forest hover:underline">View all</Link>}>
          <TableWrap minWidth={560}>
            <thead><tr><Th label="Booking" /><Th label="Patient" /><Th label="Service" /><Th label="Amount" /><Th label="Status" /></tr></thead>
            <tbody>
              {bookings.slice(0, 7).map((b) => (
                <tr key={b.id} className={rowCls}>
                  <Td className="num">{b.id}</Td><Td>{b.patientName}</Td><Td className="text-muted">{services.find((s) => s.id === b.serviceId)?.title}</Td><Td className="num">{inr(b.amount)}</Td><Td><Badge tone={statusTone(b.status)}>{b.status}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
        <Card title="Pending approvals" subtitle={`${pending.length} awaiting review`}>
          {pending.length === 0 ? <p className="py-6 text-center text-sm text-muted">All caught up 🎉 No pending approvals.</p> : (
            <ul className="space-y-4">
              {pending.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <Avatar src={p.image} name={p.name} size={40} />
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.name}</div><div className="truncate text-xs text-muted">{p.qualification}</div></div>
                  <IconBtn label="Approve" tone="success" onClick={() => { setStatus(p.id, "approved"); toast(`${p.name} approved`); }}><Check className="h-4 w-4" /></IconBtn>
                  <IconBtn label="Reject" tone="danger" onClick={() => { setStatus(p.id, "rejected"); toast(`${p.name} rejected`, "warning"); }}><X className="h-4 w-4" /></IconBtn>
                </li>
              ))}
            </ul>
          )}
          <Button to="/admin/physiotherapists" variant="soft" size="sm" full className="mt-5">Open verification queue</Button>
        </Card>
      </div>
    </div>
  );
}
