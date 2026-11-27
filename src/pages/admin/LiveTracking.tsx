import { useEffect, useState } from "react";
import { Clock, Navigation, Phone, Radio } from "lucide-react";
import { MockMap, type MarkerKind } from "@/components/tracking/MockMap";
import { Avatar, Badge } from "@/components/common/ui";
import { AdminTitle, Card, KPI } from "@/components/admin/AdminUI";
import { Button } from "@/components/common/Button";
import { useDataStore } from "@/store/useDataStore";
import { adminLive, adminLivePos, type AdminLiveState } from "@/data/mockTracking";
import { toast } from "@/store/useToastStore";
import { cn } from "@/utils/cn";
import type { Point } from "@/types";

const kind: Record<AdminLiveState, MarkerKind> = { online: "online", "en-route": "en-route", "in-session": "busy", offline: "offline" };
const labels: Record<AdminLiveState, string> = { online: "Online", "en-route": "En route", "in-session": "In session", offline: "Offline" };
const tone = { online: "green", "en-route": "blue", "in-session": "amber", offline: "gray" } as const;

export default function LiveTracking() {
  const physios = useDataStore((s) => s.physios);
  const [pos, setPos] = useState<Record<string, Point>>(adminLivePos);
  const [stamp, setStamp] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string>("p1");
  const [, force] = useState(0);

  useEffect(() => {
    const move = setInterval(() => {
      setPos((prev) => {
        const next = { ...prev };
        adminLive.filter((a) => a.state === "en-route").forEach((a) => {
          const p = prev[a.physioId];
          next[a.physioId] = { x: Math.min(92, Math.max(8, p.x + (Math.random() - 0.4) * 2.6)), y: Math.min(92, Math.max(8, p.y + (Math.random() - 0.5) * 2.2)) };
        });
        return next;
      });
      setStamp((s) => { const n = { ...s }; adminLive.filter((a) => a.state === "en-route").forEach((a) => (n[a.physioId] = Date.now())); return n; });
    }, 2500);
    const tick = setInterval(() => force((x) => x + 1), 1000);
    return () => { clearInterval(move); clearInterval(tick); };
  }, []);

  const entries = adminLive.map((a) => ({ ...a, physio: physios.find((p) => p.id === a.physioId)! })).filter((e) => e.physio);
  const sel = entries.find((e) => e.physioId === selected) ?? entries[0];
  const updated = (e: (typeof entries)[number]) => (stamp[e.physioId] ? `${Math.max(0, Math.round((Date.now() - stamp[e.physioId]) / 1000))} sec ago` : e.updated);
  const count = (s: AdminLiveState) => entries.filter((e) => e.state === s).length;

  return (
    <div>
      <AdminTitle title="Live tracking" subtitle="Simulated real-time fleet view. All positions and timestamps are mock data." action={<Badge tone="amber"><Radio className="h-3.5 w-3.5" /> Simulated</Badge>} />
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KPI label="Online physiotherapists" value={count("online") + count("en-route") + count("in-session")} hint="available or active" />
        <KPI label="En route" value={count("en-route")} hint="heading to patients" />
        <KPI label="Active appointments" value={count("in-session")} hint="sessions in progress" />
        <KPI label="Offline" value={count("offline")} hint="not accepting" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
          <MockMap
            className="h-[460px] lg:h-[620px]"
            zoomTo={sel ? pos[sel.physioId] : null}
            zoom={1.7}
            markers={entries.map((e) => ({ id: e.physioId, pos: pos[e.physioId], kind: kind[e.state], label: e.physio.name.replace("Dr. ", ""), selected: e.physioId === selected, onClick: () => setSelected(e.physioId) }))}
            overlay={
              <div className="absolute right-3 top-3 space-y-1.5 rounded-lg bg-white/95 p-3 text-xs shadow-soft">
                {(Object.keys(labels) as AdminLiveState[]).map((s) => <div key={s} className="flex items-center gap-2"><span className={cn("h-2.5 w-2.5 rounded-full", s === "online" ? "bg-success" : s === "en-route" ? "bg-forest" : s === "in-session" ? "bg-warning" : "bg-[#9AA8A1]")} />{labels[s]}</div>)}
              </div>
            }
          />
        </div>
        <div className="flex flex-col gap-4">
          {sel && (
            <Card>
              <div className="flex items-center gap-3">
                <Avatar src={sel.physio.image} name={sel.physio.name} size={52} />
                <div className="min-w-0 flex-1"><div className="truncate font-display font-bold">{sel.physio.name}</div><div className="truncate text-xs text-muted">{sel.physio.specialisation}</div></div>
                <Badge tone={tone[sel.state]} dot>{labels[sel.state]}</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-muted">Booking</dt><dd className="num">{sel.bookingId ?? "—"}</dd></div>
                <div><dt className="text-xs text-muted">Speed</dt><dd className="num">{sel.speed ?? "—"}</dd></div>
                <div className="col-span-2 flex items-center gap-1.5 text-xs text-muted"><Clock className="h-3.5 w-3.5" /> Location updated {updated(sel)}</div>
              </dl>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button size="sm" variant="soft" leftIcon={<Phone className="h-3.5 w-3.5" />} onClick={() => toast(`Calling ${sel.physio.name}… (simulated)`, "info")}>Call</Button>
                <Button size="sm" variant="soft" leftIcon={<Navigation className="h-3.5 w-3.5" />} onClick={() => toast("Map re-centred", "info")}>Focus</Button>
              </div>
            </Card>
          )}
          <Card title="Active physiotherapists" flush className="flex-1">
            <ul className="max-h-[320px] divide-y divide-line overflow-y-auto">
              {entries.map((e) => (
                <li key={e.physioId}>
                  <button onClick={() => setSelected(e.physioId)} className={cn("flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-canvas", e.physioId === selected && "bg-sage/50")}>
                    <Avatar src={e.physio.image} name={e.physio.name} size={34} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{e.physio.name}</span><span className="block text-xs text-muted">{updated(e)}</span></span>
                    <Badge tone={tone[e.state]}>{labels[e.state]}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
