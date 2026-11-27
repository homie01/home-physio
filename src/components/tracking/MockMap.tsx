import { useRef, useState, type ReactNode } from "react";
import { Car, Home, MapPin } from "lucide-react";
import type { Point } from "@/types";
import { cn } from "@/utils/cn";
import { initials } from "@/utils/format";

export type MarkerKind = "patient" | "physio" | "origin" | "pin" | "online" | "en-route" | "busy" | "offline";

export interface MapMarker {
  id: string;
  pos: Point;
  kind: MarkerKind;
  label?: string;
  selected?: boolean;
  draggable?: boolean;
  onClick?: () => void;
}

interface Props {
  markers: MapMarker[];
  route?: Point[];
  travelled?: Point[];
  className?: string;
  zoomTo?: Point | null;
  zoom?: number;
  onMarkerDrag?: (id: string, pos: Point) => void;
  overlay?: ReactNode;
  simulatedLabel?: string | false;
}

const MAJOR_X = [10, 34, 62, 86];
const MAJOR_Y = [22, 38, 62, 84];
const MINOR_X = [22, 48, 74, 96];
const MINOR_Y = [10, 50, 72, 94];

const pts = (p: Point[]) => p.map((q) => `${q.x},${q.y}`).join(" ");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const districts = [
  { t: "Indiranagar", x: 78, y: 12 },
  { t: "Koramangala", x: 14, y: 70 },
  { t: "Ulsoor Lake", x: 44, y: 10 },
  { t: "Domlur", x: 66, y: 46 },
  { t: "HSR Layout", x: 40, y: 90 },
  { t: "Cubbon Park", x: 14, y: 30 },
];

function MarkerBody({ m, scale }: { m: MapMarker; scale: number }) {
  const common = { transform: `scale(${scale})`, transition: "transform .6s" };
  switch (m.kind) {
    case "patient":
      return (
        <div style={common} className="flex -translate-y-1/2 flex-col items-center">
          <div className="relative grid h-10 w-10 place-items-center rounded-full bg-ink text-white shadow-lift ring-4 ring-white">
            <Home className="h-[18px] w-[18px]" />
          </div>
          {m.label && <span className="mt-1.5 whitespace-nowrap rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-ink shadow-soft">{m.label}</span>}
        </div>
      );
    case "origin":
      return (
        <div style={common} className="flex flex-col items-center">
          <span className="h-3.5 w-3.5 rounded-full border-[3px] border-forest bg-white shadow" />
          {m.label && <span className="mt-1 whitespace-nowrap rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-muted shadow-soft">{m.label}</span>}
        </div>
      );
    case "pin":
      return (
        <div style={common} className="-translate-y-1/2 -mt-5 flex cursor-grab flex-col items-center active:cursor-grabbing">
          <MapPin className="h-10 w-10 fill-danger text-white drop-shadow-lg" strokeWidth={1.6} />
          <span className="-mt-1 h-1.5 w-4 rounded-full bg-ink/20 blur-[1px]" />
        </div>
      );
    case "physio":
      return (
        <div style={common} className="relative text-forest">
          <span className="pulse-ring absolute inset-0 rounded-full" />
          <div className="relative grid h-10 w-10 place-items-center rounded-full bg-forest text-white shadow-lift ring-4 ring-white">
            <Car className="h-[18px] w-[18px]" />
          </div>
        </div>
      );
    default: {
      const color = m.kind === "online" ? "bg-success" : m.kind === "en-route" ? "bg-forest" : m.kind === "busy" ? "bg-warning" : "bg-[#9AA8A1]";
      return (
        <div style={common} className="flex flex-col items-center">
          <div className={cn("relative grid h-9 w-9 place-items-center rounded-full font-display text-[11px] font-bold text-white shadow-lift ring-4 transition-all", color, m.selected ? "ring-mint scale-110" : "ring-white")}>
            {initials(m.label ?? "")}
            {m.kind === "en-route" && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-warning" />}
          </div>
          {m.selected && m.label && <span className="mt-1.5 whitespace-nowrap rounded-md bg-ink px-2 py-0.5 text-[11px] font-semibold text-white shadow-soft">{m.label}</span>}
        </div>
      );
    }
  }
}

export function MockMap({ markers, route, travelled, className, zoomTo, zoom = 1, onMarkerDrag, overlay, simulatedLabel = "Simulated map · demo data" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const z = zoomTo ? zoom : 1;
  const tx = zoomTo ? clamp(50 - zoomTo.x * z, 100 - 100 * z, 0) : 0;
  const ty = zoomTo ? clamp(50 - zoomTo.y * z, 100 - 100 * z, 0) : 0;

  const move = (e: React.PointerEvent) => {
    if (!drag || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    onMarkerDrag?.(drag, { x: clamp(((e.clientX - r.left) / r.width) * 100, 3, 97), y: clamp(((e.clientY - r.top) / r.height) * 100, 6, 97) });
  };

  return (
    <div
      ref={ref}
      className={cn("relative overflow-hidden bg-[#EDF3EE]", drag && "cursor-grabbing", className)}
      style={{ touchAction: markers.some((m) => m.draggable) ? "none" : undefined }}
      onPointerMove={move}
      onPointerUp={() => setDrag(null)}
      onPointerLeave={() => setDrag(null)}
    >
      <div className="absolute inset-0 origin-top-left transition-transform duration-700 ease-out" style={{ transform: `translate(${tx}%, ${ty}%) scale(${z})` }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M0 0 H30 V14 H0Z" fill="#D8EBDF" />
          <rect x="38" y="2" width="14" height="9" rx="3" fill="#D9E9EF" />
          <path d="M66 52 H84 V60 H66Z" fill="#D8EBDF" />
          <path d="M0 74 C20 70 30 80 52 76 S86 88 100 80 V86 C84 94 60 84 40 90 S10 82 0 86Z" fill="#DCEBF1" />
          {[...MINOR_X.map((x) => [x, 0, x, 100]), ...MINOR_Y.map((y) => [0, y, 100, y])].map(([x1, y1, x2, y2], i) => (
            <line key={"mn" + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFFFFF" strokeWidth={3.5} vectorEffect="non-scaling-stroke" />
          ))}
          {[...MAJOR_X.map((x) => [x, 0, x, 100]), ...MAJOR_Y.map((y) => [0, y, 100, y])].map(([x1, y1, x2, y2], i) => (
            <g key={"mj" + i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#DCE6E0" strokeWidth={11} vectorEffect="non-scaling-stroke" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFFFFF" strokeWidth={8} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          <line x1="0" y1="96" x2="100" y2="6" stroke="#F7E9C8" strokeWidth={5} vectorEffect="non-scaling-stroke" opacity="0.7" />
          {travelled && travelled.length > 1 && (
            <polyline points={pts(travelled)} fill="none" stroke="#9BB5A9" strokeWidth={4} strokeDasharray="2 7" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          )}
          {route && route.length > 1 && (
            <>
              <polyline points={pts(route)} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <polyline points={pts(route)} fill="none" stroke="#176B55" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </>
          )}
        </svg>
        {districts.map((d) => (
          <span key={d.t} className="pointer-events-none absolute -translate-x-1/2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9AABA2]" style={{ left: `${d.x}%`, top: `${d.y}%`, transform: `translateX(-50%) scale(${1 / z})` }}>
            {d.t}
          </span>
        ))}
        {markers.map((m) => (
          <div
            key={m.id}
            className={cn("absolute -translate-x-1/2 -translate-y-1/2", m.onClick || m.draggable ? "cursor-pointer" : "pointer-events-none", m.selected && "z-20", m.kind === "pin" && "z-30")}
            style={{ left: `${m.pos.x}%`, top: `${m.pos.y}%`, transition: drag === m.id ? "none" : "left .3s linear, top .3s linear" }}
            onClick={m.onClick}
            onPointerDown={(e) => {
              if (m.draggable) {
                e.preventDefault();
                setDrag(m.id);
              }
            }}
          >
            <MarkerBody m={m} scale={1 / z} />
          </div>
        ))}
      </div>
      {simulatedLabel && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-muted shadow-soft">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" />
          {simulatedLabel}
        </div>
      )}
      {overlay}
    </div>
  );
}
