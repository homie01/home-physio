import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Stethoscope, User } from "lucide-react";
import { Logo } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { TextField } from "@/components/forms/Fields";
import { homeForRole, useAuthStore } from "@/store/useAuthStore";
import { demoUsers } from "@/data/mockUsers";
import { cn } from "@/utils/cn";
import { IMG } from "@/utils/images";
import type { Role } from "@/types";

const roles: { role: Role; title: string; text: string; icon: typeof User }[] = [
  { role: "patient", title: "Patient", text: "Book sessions, track arrival, follow recovery plans.", icon: User },
  { role: "physio", title: "Physiotherapist", text: "Mobile app for requests, travel, sessions and earnings.", icon: Stethoscope },
  { role: "admin", title: "Administrator", text: "Operations, approvals, payments and analytics.", icon: ShieldCheck },
];

interface Form {
  email: string;
  password: string;
}

export default function Login() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const initial = (params.get("role") as Role) || "patient";
  const [role, setRole] = useState<Role>(roles.some((r) => r.role === initial) ? initial : "patient");
  const [loading, setLoading] = useState(false);
  const next = params.get("next");

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<Form>({
    defaultValues: { email: demoUsers[initial]?.email ?? demoUsers.patient.email, password: "demo-password" },
  });

  const pick = (r: Role) => {
    setRole(r);
    setValue("email", demoUsers[r].email);
  };

  const onSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      login(role);
      navigate(role === "patient" && next ? next : homeForRole(role));
    }, 600);
  };

  return (
    <div className="grid h-dvh overflow-hidden lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden h-full lg:block">
        <img src={IMG.hero} alt="Physiotherapist guiding a patient through a rehabilitation exercise" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white">
          <p className="font-display text-3xl font-semibold leading-snug tracking-tight">“Recovery is easier when expert care comes to you.”</p>
          <p className="mt-3 text-sm text-white/75">Verified physiotherapists · Personalised care · Convenient home visits</p>
        </div>
      </div>

      <div className="flex h-full flex-col overflow-hidden px-5 py-4 sm:px-10 sm:py-6 lg:px-12">
        <Link to="/" className="shrink-0 self-start">
          <Logo />
        </Link>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mx-auto my-auto w-full max-w-[440px]">
          <div className="eyebrow mb-1">Demo access</div>
          <h1 className="text-[24px] sm:text-[28px]">Welcome to Home Physio</h1>
          <p className="mt-1.5 text-[13.5px] leading-snug text-muted">Choose a role to explore each experience. No real authentication is used — credentials are pre-filled.</p>

          <div className="mt-4 grid gap-2">
            {roles.map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => pick(r.role)}
                className={cn("flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all", role === r.role ? "border-forest bg-sage/60 shadow-soft" : "border-line bg-white hover:border-mint")}
              >
                <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", role === r.role ? "bg-forest text-white" : "bg-sage text-forest")}>
                  <r.icon className="h-4 w-4" />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-[14px] font-bold leading-tight">{r.title}</span>
                  <span className="block text-[12.5px] leading-snug text-muted">{r.text}</span>
                </span>
                <span className={cn("h-4 w-4 shrink-0 rounded-full border-2", role === r.role ? "border-forest bg-forest ring-2 ring-inset ring-white" : "border-line")} />
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
            <TextField label="Email" type="email" className="h-9" error={errors.email?.message} {...register("email", { required: "Email is required", pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email" } })} />
            <TextField label="Password" type="password" className="h-9" error={errors.password?.message} {...register("password", { required: "Password is required", minLength: { value: 4, message: "At least 4 characters" } })} />
            <Button type="submit" size="md" full className="h-11" loading={loading} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Continue as {roles.find((r) => r.role === role)?.title}
            </Button>
          </form>
          <p className="mt-3 text-center text-xs text-muted">Frontend demo · all data is mock data and resets on refresh.</p>
        </motion.div>
      </div>
    </div>
  );
}
