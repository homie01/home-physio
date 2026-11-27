import { useState } from "react";
import { CalendarX, ChevronRight, Navigation } from "lucide-react";
import { Avatar, Badge, EmptyState, PageHeader, Segmented, Skeleton, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { BookingDetailModal } from "@/components/client/BookingDetail";
import { useDataStore } from "@/store/useDataStore";
import { useFakeLoading } from "@/hooks";
import { formatDate, inr } from "@/utils/format";
import type { Booking } from "@/types";

const tabs = ["Upcoming", "Completed", "Cancelled"] as const;

export default function Appointments() {
  const loading = useFakeLoading(450);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Upcoming");
  const [detail, setDetail] = useState<Booking | null>(null);
  const bookings = useDataStore((s) => s.bookings).filter((b) => b.patientId === "u-alex");
  const physios = useDataStore((s) => s.physios);
  const services = useDataStore((s) => s.services);

  const groups: Record<(typeof tabs)[number], Booking[]> = {
    Upcoming: bookings.filter((b) => !["Completed", "Cancelled"].includes(b.status)).sort((a, b) => a.date.localeCompare(b.date)),
    Completed: bookings.filter((b) => b.status === "Completed").sort((a, b) => b.date.localeCompare(a.date)),
    Cancelled: bookings.filter((b) => b.status === "Cancelled").sort((a, b) => b.date.localeCompare(a.date)),
  };
  const list = groups[tab];

  return (
    <div>
      <PageHeader title="My Appointments" subtitle="Upcoming visits, completed sessions and detailed treatment reports." action={<Button to="/app/book">Book a Session</Button>} />
      <Segmented options={tabs} value={tab} onChange={setTab} className="mb-5" />
      <div className="mb-2 flex gap-5 text-xs text-muted">{tabs.map((t) => <span key={t}>{t}: <b className="num text-ink">{groups[t].length}</b></span>)}</div>

      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={<CalendarX className="h-5 w-5" />} title={`No ${tab.toLowerCase()} sessions`} text="When you have sessions in this category they’ll appear here." action={tab === "Upcoming" ? <Button to="/app/book">Book a Session</Button> : undefined} />
      ) : (
        <div className="surface divide-y divide-line">
          {list.map((b) => {
            const p = physios.find((x) => x.id === b.physioId);
            const s = services.find((x) => x.id === b.serviceId);
            return (
              <div key={b.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 transition-colors hover:bg-canvas md:px-6">
                <div className="flex min-w-[220px] flex-1 items-center gap-3">
                  <Avatar src={p?.image} name={p?.name ?? "—"} size={44} />
                  <div className="min-w-0">
                    <div className="truncate font-display text-[15px] font-bold">{p?.name ?? "Awaiting assignment"}</div>
                    <div className="truncate text-[13px] text-muted">{s?.title}</div>
                  </div>
                </div>
                <div className="w-36 text-sm"><div className="font-semibold">{formatDate(b.date, { day: "numeric", month: "short", year: "numeric" })}</div><div className="text-xs text-muted">{b.time} · {b.durationMin} min</div></div>
                <div className="w-24"><Badge tone={statusTone(b.status)} dot>{b.status}</Badge></div>
                <div className="w-20 text-right"><div className="num text-[15px]">{inr(b.amount)}</div><div className="text-xs text-muted">{b.payment}</div></div>
                <div className="flex items-center gap-2">
                  {b.status === "En Route" && <Button size="sm" to={`/app/track/${b.id}`} leftIcon={<Navigation className="h-3.5 w-3.5" />}>Track</Button>}
                  <Button size="sm" variant="soft" onClick={() => setDetail(b)} rightIcon={<ChevronRight className="h-3.5 w-3.5" />}>{b.status === "Completed" ? "Report" : "Details"}</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <BookingDetailModal booking={detail ? bookings.find((b) => b.id === detail.id) ?? detail : null} onClose={() => setDetail(null)} />
    </div>
  );
}
