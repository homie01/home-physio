import { Link } from "react-router-dom";
import { BadgeCheck, Clock, MapPin } from "lucide-react";
import { Photo, Rating } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import type { Physio } from "@/types";
import { inr } from "@/utils/format";

export function PhysioCard({ p, to }: { p: Physio; to: string }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <Link to={to} className="relative block">
        <Photo src={p.image} alt={p.name} className="aspect-[4/4.4]" imgClassName="object-top transition-transform duration-700 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-forest shadow-soft">
          <BadgeCheck className="h-3.5 w-3.5" /> Verified
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[17px]">{p.name}</h3>
            <p className="mt-0.5 text-[13px] text-muted">{p.qualification}</p>
          </div>
          <Rating value={p.rating} />
        </div>
        <p className="mt-3 inline-flex w-fit rounded-md bg-sage px-2 py-0.5 text-xs font-semibold text-forest">{p.specialisation}</p>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3 text-center">
          <div>
            <dt className="text-[11px] text-muted">Experience</dt>
            <dd className="num text-sm">{p.experience} yrs</dd>
          </div>
          <div>
            <dt className="text-[11px] text-muted">Sessions</dt>
            <dd className="num text-sm">{p.sessions.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-muted">Fee</dt>
            <dd className="num text-sm">{inr(p.fee)}</dd>
          </div>
        </dl>
        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {p.distance} km away</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {p.availability}</span>
        </div>
        <Button to={to} variant="soft" full className="mt-4">
          View Profile
        </Button>
      </div>
    </article>
  );
}
