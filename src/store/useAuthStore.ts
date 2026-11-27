import { create } from "zustand";
import { persist } from "zustand/middleware";
import { demoUsers, type DemoUser } from "@/data/mockUsers";
import type { Role } from "@/types";

interface AuthState {
  user: DemoUser | null;
  login: (role: Role) => DemoUser;
  logout: () => void;
}

/** Demo-only role switcher. Replace `login` with a real auth call later. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (role) => {
        const user = demoUsers[role];
        set({ user });
        return user;
      },
      logout: () => set({ user: null }),
    }),
    { name: "homephysio-auth" }
  )
);

export const homeForRole = (role: Role) =>
  role === "patient" ? "/app" : role === "physio" ? "/physio" : "/admin";
