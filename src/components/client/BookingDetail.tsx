import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Clock, Download, FileText, MapPin, Navigation, Wallet } from "lucide-react";
import { Modal } from "@/components/common/Overlay";
import { Avatar, Badge, statusTone } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { sessionReports } from "@/data/mockBookings";
import { downloadSessionReport } from "@/utils/files";
import { formatDate, inr } from "@/utils/format";
import type { Booking, BookingStatus } from "@/types";

const flow: BookingStatus[] = ["Confirmed", "En Route", "In Progress", "Completed"];

export function BookingDetailModal({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  const navigate = useNavigate();
  const physio = useDataStore((s) => s.physios.find((p) => p.id === booking?.physioId));
  const service = useDataStore((s) => s.services.find((s) => s.id === booking?.serviceId));
  const update = useDataStore((s) => s.updateBooking);
  const [busy, setBusy] = useState(false);
  if (!booking) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const report = sessionReports[booking.id];
  const live = booking.status !== "Completed" && booking.status !== "Cancelled";
  const idx = flow.indexOf(booking.status);

  const download = async () => {
    setBusy(true);
    await downloadSessionReport({
      bookingId: booking.id,
      patient: booking.patientName,
      physio: physio?.name ?? "Unassigned",
      service: service?.title ?? "Physiotherapy",
      date: formatDate(booking.date),
      duration: `${booking.durationMin} min`,
      observations: report?.observations ?? "Session report will be available after your appointment.",
      treatment: report?.treatment ?? "—",
      progress: report?.progress ?? "—",
      exercises: report?.exercises ?? ["—"],
      next: report?.nextAppointment ?? "—",
    });
    setBusy(false);
    toast("Sample report downloaded");
  };

  const cancel = () => {
    update(booking.id, { status: "Cancelled", payment: booking.payment === "Paid" ? "Refunded" : booking.payment });
    toast("Booking cancelled. Any payment will be refunded.", "warning");
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={service?.title ?? "Appointment"}
      description={`Booking ${booking.id}`}
      footer={
        <>
          {live && <Button variant="soft" onClick={cancel}>Cancel booking</Button>}
          {booking.status === "En Route" && (
            <Button leftIcon={<Navigation className="h-4 w-4" />} onClick={() => navigate(`/app/track/${booking.id}`)}>Track Physiotherapist</Button>
          )}
          {booking.status === "Completed" && (
            <Button leftIcon={<Download className="h-4 w-4" />} loading={busy} onClick={download}>Download Report</Button>
          )}
          {!live && booking.status !== "Completed" && <Button onClick={onClose}>Close</Button>}
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar src={physio?.image} name={physio?.name ?? "Unassigned"} size={52} />
            <div>
              <div className="font-display font-bold">{physio?.name ?? "Awaiting assignment"}</div>
              <div className="text-sm text-muted">{physio?.qualification}</div>
            </div>
            <Badge tone={statusTone(booking.status)} dot className="ml-auto">{booking.status}</Badge>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex gap-2.5"><CalendarDays className="mt-0.5 h-4 w-4 text-forest" /><div><dt className="text-muted">Date</dt><dd className="font-semibold">{formatDate(booking.date, { weekday: "long", day: "numeric", month: "long" })}</dd></div></div>
            <div className="flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 text-forest" /><div><dt className="text-muted">Time & duration</dt><dd className="font-semibold">{booking.time} · {booking.durationMin} min</dd></div></div>
            <div className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 text-forest" /><div><dt className="text-muted">Location</dt><dd className="font-semibold">{booking.address}</dd></div></div>
            <div className="flex gap-2.5"><Wallet className="mt-0.5 h-4 w-4 text-forest" /><div><dt className="text-muted">Payment</dt><dd className="font-semibold">{inr(booking.amount)} · {booking.method} · {booking.payment}</dd></div></div>
          </dl>
        </div>
        <div>
          {booking.status !== "Cancelled" && (
            <div className="mb-5 rounded-lg border border-line p-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Booking status</div>
              <ol className="flex items-center gap-1">
                {flow.map((f, i) => (
                  <li key={f} className="flex-1"><div className={`h-1.5 rounded-full ${i <= idx ? "bg-forest" : "bg-line"}`} /><div className={`mt-1 text-[11px] font-semibold ${i <= idx ? "text-forest" : "text-muted"}`}>{f}</div></li>
                ))}
              </ol>
              {live && idx < flow.length - 1 && (
                <Button size="sm" variant="secondary" className="mt-3" onClick={() => { update(booking.id, { status: flow[idx + 1] }); toast(`Status updated to “${flow[idx + 1]}” (demo)`, "info"); onClose(); }}>
                  Demo: advance to {flow[idx + 1]}
                </Button>
              )}
            </div>
          )}
          {report ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 font-display font-bold"><FileText className="h-4 w-4 text-forest" /> Session report</div>
              <div><div className="text-xs font-bold uppercase tracking-wider text-muted">Observations</div><p>{report.observations}</p></div>
              <div><div className="text-xs font-bold uppercase tracking-wider text-muted">Treatment performed</div><p>{report.treatment}</p></div>
              <div><div className="text-xs font-bold uppercase tracking-wider text-muted">Progress notes</div><p>{report.progress}</p></div>
              <div><div className="text-xs font-bold uppercase tracking-wider text-muted">Recommended exercises</div><ul className="list-inside list-disc">{report.exercises.map((e) => <li key={e}>{e}</li>)}</ul></div>
              <div><div className="text-xs font-bold uppercase tracking-wider text-muted">Next appointment</div><p>{report.nextAppointment}</p></div>
            </div>
          ) : (
            <div className="rounded-lg bg-canvas p-4 text-sm text-muted">
              {booking.status === "Cancelled" ? "This session was cancelled. No report is available." : booking.status === "Completed" ? "A report was not recorded for this session." : "Your physiotherapist will add a detailed session report after the visit."}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
