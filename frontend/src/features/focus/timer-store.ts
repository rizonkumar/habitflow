import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TimerMode = "focus" | "break";
export type TimerStatus = "idle" | "running" | "paused";

type TimerState = {
  mode: TimerMode;
  status: TimerStatus;
  plannedMinutes: number;
  /** When the running timer reaches zero (epoch ms). */
  endsAt: number | null;
  /** Time left while paused (ms). */
  remainingMs: number | null;
  /** When this focus block first started (ISO). */
  startedAt: string | null;
  /** Milliseconds actually spent focusing, excluding pauses. */
  elapsedBeforePauseMs: number;
  runningSince: number | null;
  todoId: string | null;
  label: string;
  setPlan: (minutes: number) => void;
  setMode: (mode: TimerMode, minutes: number) => void;
  setTarget: (target: { todoId: string | null; label?: string }) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

const idle = {
  status: "idle" as const,
  endsAt: null,
  remainingMs: null,
  startedAt: null,
  elapsedBeforePauseMs: 0,
  runningSince: null,
};

/**
 * The focus timer. It stores absolute end times rather than ticking a
 * counter, so it stays correct across navigation, background tabs and reloads.
 */
export const useTimer = create<TimerState>()(
  persist(
    (set, get) => ({
      mode: "focus",
      plannedMinutes: 25,
      todoId: null,
      label: "",
      ...idle,
      setPlan: (plannedMinutes) => set({ plannedMinutes, ...idle }),
      setMode: (mode, minutes) => set({ mode, plannedMinutes: minutes, ...idle }),
      setTarget: ({ todoId, label = "" }) => set({ todoId, label }),
      start: () => {
        const state = get();
        const now = Date.now();
        const remaining = state.remainingMs ?? state.plannedMinutes * 60_000;
        set({
          status: "running",
          endsAt: now + remaining,
          remainingMs: null,
          startedAt: state.startedAt ?? new Date(now).toISOString(),
          runningSince: now,
        });
      },
      pause: () => {
        const state = get();
        if (state.status !== "running" || !state.endsAt) return;
        const now = Date.now();
        set({
          status: "paused",
          remainingMs: Math.max(0, state.endsAt - now),
          endsAt: null,
          elapsedBeforePauseMs: state.elapsedBeforePauseMs + (now - (state.runningSince ?? now)),
          runningSince: null,
        });
      },
      reset: () => set({ ...idle }),
    }),
    { name: "habitflow-timer" },
  ),
);

/** Minutes focused so far in the current block. */
export const focusedMinutes = (state: TimerState, now = Date.now()) => {
  const running = state.status === "running" && state.runningSince ? now - state.runningSince : 0;
  return Math.floor((state.elapsedBeforePauseMs + running) / 60_000);
};
