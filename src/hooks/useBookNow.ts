import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { useBookingDraft } from "@/store/useBookingDraft";

/** Starts the booking flow, routing guests through the demo login first. */
export function useBookNow() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const set = useBookingDraft((s) => s.set);
  const reset = useBookingDraft((s) => s.reset);
  return (opts?: { serviceId?: string; physioId?: string }) => {
    reset();
    if (opts?.serviceId) set({ serviceId: opts.serviceId, step: 1 });
    if (opts?.physioId) set({ physioId: opts.physioId, assignMode: "choose" });
    if (user?.role === "patient") navigate("/app/book");
    else navigate("/login?role=patient&next=/app/book");
  };
}
