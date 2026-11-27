import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarX } from "lucide-react";
import { EmptyState, Segmented } from "@/components/common/ui";
import { JobCard, MobileHeader } from "@/components/physio/Mobile";
import { usePhysioStore } from "@/store/usePhysioStore";

const tabs = ["Upcoming", "Completed", "Requests"] as const;

export default function PhysioBookings() {
  const navigate = useNavigate();
  const jobs = usePhysioStore((s) => s.jobs);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Upcoming");
  const list = jobs.filter((j) =>
    tab === "Upcoming" ? ["accepted", "traveling", "arrived", "session"].includes(j.status) : tab === "Completed" ? j.status === "completed" : ["request", "expired", "rejected"].includes(j.status)
  );
  return (
    <div>
      <MobileHeader title="Bookings" />
      <div className="px-4 pb-6 pt-4">
        <Segmented options={tabs} value={tab} onChange={setTab} className="mb-4 w-full [&>button]:flex-1" />
        {list.length === 0 ? (
          <EmptyState icon={<CalendarX className="h-5 w-5" />} title={`No ${tab.toLowerCase()} bookings`} text="New bookings will appear here." />
        ) : (
          <div className="space-y-3">{list.map((j) => <JobCard key={j.id} job={j} onClick={() => navigate(`/physio/job/${j.id}`)} />)}</div>
        )}
      </div>
    </div>
  );
}
