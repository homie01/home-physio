import { useState } from "react";
import { Check, Play, Timer, Repeat } from "lucide-react";
import { Avatar, Badge, PageHeader, Photo } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { Bars } from "@/components/charts/ChartKit";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { exercises } from "@/data/mockContent";
import { weeklyExercise } from "@/data/mockAnalytics";
import { cn } from "@/utils/cn";
import type { Exercise } from "@/types";

const diffTone = { Easy: "green", Moderate: "amber", Challenging: "red" } as const;

export default function Exercises() {
  const done = useDataStore((s) => s.completedExercises);
  const toggle = useDataStore((s) => s.toggleExercise);
  const physios = useDataStore((s) => s.physios);
  const [video, setVideo] = useState<Exercise | null>(null);
  const pct = Math.round((done.length / exercises.length) * 100);
  const R = 34;
  const C = 2 * Math.PI * R;

  const assigners = Array.from(new Set(exercises.map((e) => e.assignedBy))).map((id) => ({ p: physios.find((p) => p.id === id)!, n: exercises.filter((e) => e.assignedBy === id).length }));

  const mark = (e: Exercise) => {
    const was = done.includes(e.id);
    toggle(e.id);
    toast(was ? "Marked as not completed" : `Nice work — “${e.title}” completed`, was ? "info" : "success");
  };

  return (
    <div>
      <PageHeader title="Exercise plans" subtitle="Your personalised rehabilitation programme, updated after every session." />
      <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_1.4fr_1fr]">
        <div className="surface flex items-center gap-5 p-6">
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90"><circle cx="40" cy="40" r={R} fill="none" stroke="#E8F1EC" strokeWidth="7" /><circle cx="40" cy="40" r={R} fill="none" stroke="#176B55" strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C - (C * pct) / 100} style={{ transition: "stroke-dashoffset .7s ease" }} /></svg>
            <div className="num absolute inset-0 grid place-items-center text-xl">{pct}%</div>
          </div>
          <div><div className="text-[13px] font-medium text-muted">Today’s progress</div><div className="num mt-1 text-2xl">{done.length}/{exercises.length}</div><div className="text-xs text-muted">exercises completed</div></div>
        </div>
        <div className="surface p-5">
          <div className="mb-1 text-[13px] font-medium text-muted">Weekly completion</div>
          <Bars data={weeklyExercise} xKey="day" series={[{ key: "done", name: "Completed", color: "#176B55" }]} height={110} />
        </div>
        <div className="surface p-6">
          <div className="text-[13px] font-medium text-muted">Assigned by your physiotherapists</div>
          <ul className="mt-3 space-y-3">
            {assigners.map(({ p, n }) => (
              <li key={p.id} className="flex items-center gap-3"><Avatar src={p.image} name={p.name} size={36} /><div className="flex-1 text-sm"><div className="font-semibold">{p.name}</div><div className="text-xs text-muted">{n} exercises</div></div></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {exercises.map((e) => {
          const isDone = done.includes(e.id);
          const by = physios.find((p) => p.id === e.assignedBy);
          return (
            <article key={e.id} className={cn("surface overflow-hidden transition-all", isDone && "ring-1 ring-mint")}>
              <div className="relative">
                <Photo src={e.image} alt={e.title} className="aspect-[16/10]" />
                <button onClick={() => setVideo(e)} aria-label={`Preview video for ${e.title}`} className="absolute inset-0 grid place-items-center bg-ink/10 transition-colors hover:bg-ink/25">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-forest shadow-lift"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
                </button>
                <Badge tone={diffTone[e.difficulty]} className="absolute left-3 top-3 bg-white/95">{e.difficulty}</Badge>
              </div>
              <div className="p-5">
                <h3 className="text-[17px]">{e.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{e.description}</p>
                <div className="mt-4 flex gap-5 text-[13px] text-ink"><span className="inline-flex items-center gap-1.5"><Timer className="h-4 w-4 text-forest" />{e.duration}</span><span className="inline-flex items-center gap-1.5"><Repeat className="h-4 w-4 text-forest" />{e.reps}</span></div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <span className="text-xs text-muted">By {by?.name.replace("Dr. ", "Dr ")}</span>
                  <Button size="sm" variant={isDone ? "secondary" : "primary"} leftIcon={isDone ? <Check className="h-4 w-4" strokeWidth={3} /> : undefined} onClick={() => mark(e)}>{isDone ? "Completed" : "Mark as Completed"}</Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Modal open={!!video} onClose={() => setVideo(null)} title={video?.title} size="lg">
        <div className="grid aspect-video place-items-center rounded-xl bg-ink text-center text-white">
          <div><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white/15"><Play className="ml-1 h-7 w-7 fill-white" /></span><p className="mt-4 font-display font-semibold">Video preview placeholder</p><p className="mt-1 text-sm text-white/60">Guided demonstration video will play here.</p></div>
        </div>
        <p className="mt-4 text-sm text-muted">{video?.description}</p>
      </Modal>
    </div>
  );
}
