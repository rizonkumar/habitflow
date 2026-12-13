import { create } from "zustand";
import type { User } from "@/lib/types";

type SessionStatus = "unknown" | "authenticated" | "anonymous";

type SessionState = {
  status: SessionStatus;
  token: string | null;
  user: User | null;
  setSession: (session: { token: string; user: User }) => void;
  setUser: (user: User) => void;
  clear: () => void;
};

/**
 * The signed-in session. The access token lives in memory only; the refresh
 * token is an httpOnly cookie the API sets, so a page reload restores the
 * session through /auth/refresh without exposing anything to scripts.
 */
export const useSession = create<SessionState>((set) => ({
  status: "unknown",
  token: null,
  user: null,
  setSession: ({ token, user }) => set({ status: "authenticated", token, user }),
  setUser: (user) => set({ user }),
  clear: () => set({ status: "anonymous", token: null, user: null }),
}));
