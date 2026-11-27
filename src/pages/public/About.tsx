import { HeartHandshake, Home, ShieldCheck } from "lucide-react";
import { Photo } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { useBookNow } from "@/hooks/useBookNow";
import { IMG } from "@/utils/images";

export default function About() {
  const bookNow = useBookNow();
  const values = [
    { icon: ShieldCheck, t: "Clinical rigour", d: "Every physiotherapist passes registration, background and clinical-skills checks before their first visit." },
    { icon: Home, t: "Care where life happens", d: "Treatment in your own home improves comfort, adherence and the way exercises fit into your routine." },
    { icon: HeartHandshake, t: "Human first", d: "Technology should make care feel simpler and warmer — never colder." },
  ];
  return (
    <div>
      <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-16 md:px-8 lg:grid-cols-2 lg:py-24">
        <div>
          <div className="eyebrow mb-3">About us</div>
          <h1 className="text-[38px] leading-[1.1] md:text-[50px]">We believe good physiotherapy shouldn’t need a commute.</h1>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-muted">Home Physio was founded by physiotherapists and product designers who saw patients abandoning recovery plans because getting to a clinic was hard. We built a platform that brings verified, personalised care to the patient — with the transparency and convenience people expect from modern services.</p>
          <div className="mt-8"><Button size="lg" onClick={() => bookNow()}>Book a Session</Button></div>
        </div>
        <Photo src={IMG.about} alt="Physiotherapist guiding a patient through a stretching exercise" className="aspect-[4/3.4] rounded-2xl" />
      </section>
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-3">
          {values.map((v) => (
            <div key={v.t}>
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-sage text-forest"><v.icon className="h-5 w-5" /></span>
              <h3 className="mt-5 text-xl">{v.t}</h3>
              <p className="mt-2 text-muted">{v.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
