import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Camera, RotateCcw, Shirt, Square, User2, Users } from "lucide-react";
import { UploadZone, type UploadedImage } from "@/components/forms/UploadZone";
import { Button } from "@/components/common/Button";
import { Badge, Disclaimer, ProgressBar, Segmented } from "@/components/common/ui";
import { LineTrend } from "@/components/charts/ChartKit";
import { useBookNow } from "@/hooks/useBookNow";
import { postureHistory, postureInsights, postureMetrics, postureRecs } from "@/data/mockAnalytics";
import { IMG } from "@/utils/images";

const DISCLAIMER = "This is an illustrative, AI-assisted wellness assessment and is not a medical diagnosis. Consult a qualified physiotherapist for clinical evaluation.";

const guide = [
  { icon: User2, t: "Stand naturally." },
  { icon: Shirt, t: "Wear comfortable fitted clothing." },
  { icon: Users, t: "Keep the entire body visible." },
  { icon: Square, t: "Use a plain background." },
  { icon: Camera, t: "Capture front and side views." },
];

const phases = ["Detecting body landmarks…", "Measuring shoulder & pelvic levels…", "Estimating spinal curvature…", "Preparing your illustrative report…"];

function ScoreRing({ score }: { score: number }) {
  const circle = useRef<SVGCircleElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const R = 70;
  const C = 2 * Math.PI * R;
  useEffect(() => {
    const o = { v: 0 };
    const t = gsap.to(o, {
      v: score, duration: 1.6, ease: "power2.out",
      onUpdate: () => {
        circle.current?.setAttribute("stroke-dashoffset", String(C - (C * o.v) / 100));
        if (num.current) num.current.textContent = String(Math.round(o.v));
      },
    });
    return () => { t.kill(); };
  }, [score, C]);
  return (
    <div className="relative h-44 w-44">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <circle cx="90" cy="90" r={R} fill="none" stroke="#E8F1EC" strokeWidth="12" />
        <circle ref={circle} cx="90" cy="90" r={R} fill="none" stroke="#176B55" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div><span ref={num} className="num text-[44px] leading-none">0</span><span className="num text-lg text-muted">/100</span><div className="mt-1 text-xs font-semibold text-muted">Posture score</div></div>
      </div>
    </div>
  );
}

function Silhouette() {
  return (
    <svg viewBox="0 0 260 400" className="mx-auto h-[420px] w-full max-w-[300px]">
      <line x1="100" y1="10" x2="100" y2="395" stroke="#B9DDC8" strokeDasharray="4 5" />
      <g fill="#E8F1EC" stroke="#B9DDC8" strokeWidth="2" strokeLinejoin="round">
        <circle cx="100" cy="48" r="23" />
        <path d="M90 68h20v14H90z" />
        <path d="M52 104q8-22 38-24h20q30 2 38 24l4 66q0 6-6 6h-6l-4-44-4 70H68l-4-70-4 44h-6q-6 0-6-6z" />
        <path d="M68 202h64l-4 178h-20l-8-120-8 120H72z" />
      </g>
      <path d="M100 82 C 96 120, 104 150, 100 200" fill="none" stroke="#176B55" strokeWidth="2" strokeDasharray="3 4" />
      <line x1="62" y1="101" x2="138" y2="95" stroke="#D99B3D" strokeWidth="2" />
      <line x1="74" y1="202" x2="126" y2="202" stroke="#27845B" strokeWidth="2" />
      {[[62, 101, "#D99B3D"], [138, 95, "#D99B3D"], [104, 48, "#D99B3D"], [100, 140, "#27845B"], [74, 202, "#27845B"], [126, 202, "#27845B"]].map(([x, y, c], i) => (
        <g key={i}><circle cx={x as number} cy={y as number} r="9" fill={c as string} opacity="0.2" /><circle cx={x as number} cy={y as number} r="4.5" fill={c as string} stroke="#fff" strokeWidth="1.5" /></g>
      ))}
      <g fontSize="9.5" fontWeight="600" fill="#172B25" fontFamily="Roboto, 'DM Sans', sans-serif">
        <text x="150" y="42">Head +3 cm</text>
        <text x="150" y="92">R shoulder ↑1.2 cm</text>
        <text x="152" y="144">Spine: neutral</text>
        <text x="140" y="206">Pelvis: level</text>
      </g>
    </svg>
  );
}

export default function Posture() {
  const [front, setFront] = useState<UploadedImage | null>(null);
  const [side, setSide] = useState<UploadedImage | null>(null);
  const [phase, setPhase] = useState<"upload" | "analysing" | "results">("upload");
  const [progress, setProgress] = useState(0);
  const [recTab, setRecTab] = useState<"Exercises" | "Stretching" | "Tips">("Exercises");
  const bookNow = useBookNow();

  useEffect(() => {
    if (phase !== "analysing") return;
    setProgress(0);
    const id = setInterval(() => setProgress((p) => {
      if (p >= 100) { clearInterval(id); setTimeout(() => setPhase("results"), 350); return 100; }
      return p + 2.5;
    }), 100);
    return () => clearInterval(id);
  }, [phase]);

  const sample = () => { setFront({ url: IMG.samplePosture, name: "sample-front.jpg" }); setSide({ url: IMG.samplePosture, name: "sample-side.jpg" }); };

  if (phase === "results")
    return (
      <div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><div className="eyebrow mb-1.5">Illustrative result</div><h1 className="text-[28px] md:text-[32px]">Your posture assessment</h1></div>
          <Button variant="soft" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={() => { setPhase("upload"); }}>New assessment</Button>
        </div>
        <Disclaimer className="mb-6"><b>Important:</b> {DISCLAIMER} The findings below are mock demo data.</Disclaimer>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="surface flex flex-col items-center p-6">
            <ScoreRing score={82} />
            <Badge tone="green" className="mt-3">Good alignment</Badge>
            <p className="mt-3 max-w-xs text-center text-sm text-muted">Your overall alignment looks balanced, with a few areas that may benefit from targeted movement.</p>
            <div className="mt-4 w-full border-t border-line pt-4"><Silhouette /></div>
          </div>
          <div className="space-y-6">
            <div className="surface p-6">
              <h3 className="mb-5 text-lg">Alignment breakdown</h3>
              <ul className="space-y-5">
                {postureMetrics.map((m, i) => (
                  <motion.li key={m.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                    <div className="mb-1.5 flex items-center justify-between text-sm"><span className="font-semibold">{m.label}</span><span className="num">{m.score}</span></div>
                    <ProgressBar value={m.score} tone={m.tone} className="h-2" />
                    <p className="mt-1 text-xs text-muted">{m.note}</p>
                  </motion.li>
                ))}
              </ul>
            </div>
            <div className="surface p-6">
              <h3 className="mb-4 text-lg">AI insights <span className="ml-1 text-xs font-medium text-muted">(illustrative)</span></h3>
              <ul className="space-y-3">
                {postureInsights.map((i) => (
                  <li key={i.text} className="flex items-start gap-2.5 text-sm">
                    {i.tone === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />}
                    {i.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="surface p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg">Recommendations</h3><Segmented options={["Exercises", "Stretching", "Tips"] as const} value={recTab} onChange={setRecTab} /></div>
            <ul className="divide-y divide-line">
              {(recTab === "Exercises" ? postureRecs.exercises : recTab === "Stretching" ? postureRecs.stretches : postureRecs.tips).map((r) => (
                <li key={r} className="flex items-center gap-3 py-3 text-sm"><span className="h-1.5 w-1.5 rounded-full bg-forest" />{r}</li>
              ))}
            </ul>
            <Button className="mt-4" variant="outline" onClick={() => bookNow({ serviceId: "s7" })}>Book a posture correction session</Button>
          </div>
          <div className="surface p-6">
            <h3 className="text-lg">Posture history</h3>
            <p className="mb-3 text-sm text-muted">Compared with your previous assessments (+18 pts since November).</p>
            <LineTrend data={postureHistory} xKey="date" series={[{ key: "score", name: "Posture score" }]} yDomain={[50, 100]} />
          </div>
        </div>
        <Disclaimer className="mt-6">{DISCLAIMER}</Disclaimer>
      </div>
    );

  return (
    <div>
      <div className="mx-auto mb-8 max-w-3xl text-center">
        <div className="eyebrow mb-3">AI-assisted posture analysis</div>
        <h1 className="text-[32px] md:text-[42px]">Understand Your Posture. Improve Your Movement.</h1>
        <p className="mx-auto mt-4 max-w-2xl text-[16px] text-muted">Upload your posture photos to receive an illustrative assessment of your body alignment and movement patterns.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <UploadZone label="Front View" hint="JPG or PNG, up to 10MB" value={front} onChange={setFront} scanning={phase === "analysing"} />
            <UploadZone label="Side View" hint="JPG or PNG, up to 10MB" value={side} onChange={setSide} scanning={phase === "analysing"} />
          </div>
          {phase === "analysing" ? (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm"><span className="font-semibold">{phases[Math.min(3, Math.floor(progress / 26))]}</span><span className="num">{Math.round(progress)}%</span></div>
              <ProgressBar value={progress} className="h-2" />
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="lg" disabled={!front || !side} onClick={() => setPhase("analysing")}>Analyse My Posture</Button>
              <Button size="lg" variant="soft" onClick={sample}>Use sample photos</Button>
              {(!front || !side) && <span className="text-xs text-muted">Upload both views to continue.</span>}
            </div>
          )}
        </div>
        <div className="space-y-5">
          <div className="surface p-6">
            <h3 className="mb-4 text-lg">Photo guidelines</h3>
            <ul className="space-y-3.5">
              {guide.map((g) => (
                <li key={g.t} className="flex items-center gap-3 text-sm"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sage text-forest"><g.icon className="h-4 w-4" /></span>{g.t}</li>
              ))}
            </ul>
          </div>
          <Disclaimer>{DISCLAIMER}</Disclaimer>
        </div>
      </div>
    </div>
  );
}
