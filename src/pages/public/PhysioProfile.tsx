import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Clock, Globe, MapPin, Stethoscope } from "lucide-react";
import { Avatar, Photo, Rating, Stars, EmptyState } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { useDataStore } from "@/store/useDataStore";
import { useBookNow } from "@/hooks/useBookNow";
import { inr } from "@/utils/format";

export default function PhysioProfile({ back }: { back: string }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const physio = useDataStore((s) => s.physios.find((p) => p.id === id));
  const reviews = useDataStore((s) => s.reviews).filter((r) => r.physioId === id && r.status === "published");
  const bookNow = useBookNow();

  if (!physio)
    return (
      <div className="mx-auto max-w-xl px-5 py-20">
        <EmptyState icon={<Stethoscope className="h-5 w-5" />} title="Physiotherapist not found" action={<Button onClick={() => navigate(back)}>Back to directory</Button>} />
      </div>
    );

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 md:px-8">
      <Link to={back} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-forest">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <div className="grid gap-10 lg:grid-cols-[340px_1fr]">
        <div>
          <Photo src={physio.image} alt={physio.name} className="aspect-[4/4.6] rounded-2xl" imgClassName="object-top" />
          <div className="surface mt-4 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">Consultation fee</span>
              <span className="num text-2xl">{inr(physio.fee)}</span>
            </div>
            <p className="mt-0.5 text-xs text-muted">per session · taxes extra</p>
            <Button full size="lg" className="mt-4" disabled={!physio.online && false} onClick={() => bookNow({ physioId: physio.id })}>
              Book {physio.name.split(" ")[1]}
            </Button>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><Clock className="h-3.5 w-3.5" /> Next available: {physio.availability}</p>
          </div>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[34px]">{physio.name}</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-xs font-bold text-forest"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>
          </div>
          <p className="mt-1 text-muted">{physio.qualification} · {physio.specialisation}</p>
          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm">
            <Rating value={physio.rating} count={physio.sessions} />
            <span className="inline-flex items-center gap-1 text-muted"><MapPin className="h-4 w-4" /> {physio.distance} km away · {physio.city}</span>
            <span className="inline-flex items-center gap-1 text-muted"><Globe className="h-4 w-4" /> {physio.languages.join(", ")}</span>
          </div>
          <div className="mt-8 grid grid-cols-3 divide-x divide-line border-y border-line py-5 text-center">
            <div><div className="num text-2xl">{physio.experience}</div><div className="text-xs text-muted">Years experience</div></div>
            <div><div className="num text-2xl">{physio.sessions.toLocaleString()}</div><div className="text-xs text-muted">Sessions completed</div></div>
            <div><div className="num text-2xl">{physio.rating}</div><div className="text-xs text-muted">Average rating</div></div>
          </div>
          <h3 className="mt-8 text-lg">About</h3>
          <p className="mt-2 leading-relaxed text-ink/80">{physio.bio}</p>
          <h3 className="mt-8 text-lg">Registration</h3>
          <p className="mt-2 text-sm text-muted">Council registration no. <span className="num text-ink">{physio.regNo}</span> · verified by Home Physio</p>
          <h3 className="mt-8 text-lg">Patient reviews</h3>
          {reviews.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No published reviews yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {reviews.map((r) => (
                <li key={r.id} className="flex gap-3 py-4">
                  <Avatar name={r.patient} size={36} />
                  <div>
                    <div className="flex items-center gap-2"><span className="text-sm font-semibold">{r.patient}</span><Stars value={r.rating} /></div>
                    <p className="mt-1 text-sm text-ink/80">{r.comment}</p>
                    <p className="mt-1 text-xs text-muted">{r.service} · {r.date}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
