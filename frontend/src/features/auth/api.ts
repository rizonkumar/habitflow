"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useTheme } from "next-themes";
import { api, refreshSession } from "@/lib/api";
import type { Theme, User } from "@/lib/types";
import { useSession } from "./session-store";

type AuthResponse = { user: User; token: string };

export type LoginInput = { email: string; password: string };
export type SignupInput = LoginInput & { name: string };

const useStartSession = () => {
  const setSession = useSession((state) => state.setSession);
  const { setTheme } = useTheme();
  return (data: AuthResponse) => {
    setSession(data);
    setTheme(data.user.preferences.theme);
  };
};

export const useLogin = () => {
  const start = useStartSession();
  return useMutation({
    mutationFn: (input: LoginInput) =>
      api<AuthResponse>("/auth/login", { method: "POST", body: input, anonymous: true }),
    onSuccess: start,
    meta: { silent: true },
  });
};

export const useSignup = () => {
  const start = useStartSession();
  return useMutation({
    mutationFn: (input: SignupInput) =>
      api<AuthResponse>("/auth/signup", { method: "POST", body: input, anonymous: true }),
    onSuccess: start,
    meta: { silent: true },
  });
};

export const useLogout = () => {
  const clear = useSession((state) => state.clear);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      clear();
      queryClient.clear();
    },
    meta: { silent: true },
  });
};

export type ProfileInput = { name?: string; preferences?: Partial<User["preferences"]> };

export const useUpdateProfile = () => {
  const setUser = useSession((state) => state.setUser);
  return useMutation({
    mutationFn: (input: ProfileInput) => api<{ user: User }>("/auth/me", { method: "PATCH", body: input }),
    onSuccess: ({ user }) => setUser(user),
  });
};

export const THEME_OPTIONS: { value: Theme; label: string; icon: "sun" | "moon" | "monitor" }[] = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "system", label: "System", icon: "monitor" },
];

/** The theme, applied at once and saved to the profile so it follows the user to other devices. */
export const useThemePreference = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const setUser = useSession((state) => state.setUser);
  const save = useMutation({
    mutationFn: (next: Theme) =>
      api<{ user: User }>("/auth/me", { method: "PATCH", body: { preferences: { theme: next } } }),
    onSuccess: ({ user }) => setUser(user),
    meta: { silent: true },
  });
  return {
    theme: (theme as Theme | undefined) ?? "system",
    resolvedTheme,
    setTheme: (next: Theme) => {
      setTheme(next);
      save.mutate(next);
    },
  };
};

/** On first load, trade the refresh cookie for a session (or learn there is none). */
export const useSessionBootstrap = () => {
  const status = useSession((state) => state.status);
  useEffect(() => {
    if (status === "unknown") void refreshSession();
  }, [status]);
  return status;
};
