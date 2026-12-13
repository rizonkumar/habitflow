"use client";

import { startOfDay, subDays } from "date-fns";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { dayKey, formatMinutes, formatTime } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Kbd } from "@/components/ui/kbd";
import { PageContainer, PageHeader, Panel } from "@/components/ui/page";
import { ProgressRing } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { useMounted } from "@/hooks/use-mounted";
import { useSession } from "@/features/auth/session-store";
import { useExport } from "@/features/insights/api";
import { useTodos } from "@/features/todos/api";
import { FocusWeek } from "@/features/dashboard/focus-week";
import { useDeleteFocusSession, useFocusSessions, useLogFocusSession } from "./api";
import { focusedMinutes, useTimer, type TimerMode } from "./timer-store";

const FREE = "free";

const format = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

/** Re-render every second while the timer runs. */
const useNow = (active: boolean) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);
  return now;
};

const Timer = () => {
  const prefs = useSession((state) => state.user?.preferences);
  const timer = useTimer();
  const log = useLogFocusSession();
  const params = useSearchParams();
  const { data: todos = [] } = useTodos({ status: "todo" });
  const mounted = useMounted();
  const now = useNow(timer.status === "running");

  const focusLength = prefs?.focusMinutes ?? 25;
  const breakLength = prefs?.breakMinutes ?? 5;

  // Deep link from a task: /focus?task=<id>
  const requested = params.get("task");
  useEffect(() => {
    if (requested && timer.status === "idle") timer.setTarget({ todoId: requested });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested]);

  const remaining =
    timer.status === "running" && timer.endsAt
      ? timer.endsAt - now
      : (timer.remainingMs ?? timer.plannedMinutes * 60_000);

  const finish = useCallback(
    (completed: boolean) => {
      const state = useTimer.getState();
      const minutes = completed ? state.plannedMinutes : focusedMinutes(state);
      if (state.mode === "focus" && state.startedAt && minutes >= 1) {
        log.mutate(
          {
            todoId: state.todoId,
            label: state.todoId ? "" : state.label,
            startedAt: state.startedAt,
            endedAt: new Date().toISOString(),
            plannedMinutes: state.plannedMinutes,
            focusedMinutes: Math.min(minutes, state.plannedMinutes),
            completed,
          },
          {
            onSuccess: () =>
              toast.success(completed ? "Focus session complete" : "Session logged", {
                description: `${formatMinutes(minutes)} of focus. ${completed ? "Take a short break." : ""}`,
              }),
          },
        );
      }
      if (completed && state.mode === "focus") state.setMode("break", breakLength);
      else if (completed) state.setMode("focus", focusLength);
      else state.reset();
    },
    [log, breakLength, focusLength],
  );

  // Reaching zero ends the block, even if it happened while the tab was hidden.
  useEffect(() => {
    if (timer.status === "running" && remaining <= 0) finish(true);
  }, [timer.status, remaining, finish]);

  useEffect(() => {
    if (timer.status !== "running") return;
    const previous = document.title;
    document.title = `${format(remaining)} · ${timer.mode === "focus" ? "Focus" : "Break"}`;
    return () => {
      document.title = previous;
    };
  }, [remaining, timer.status, timer.mode]);

  useHotkeys({
    " ": () => (timer.status === "running" ? timer.pause() : timer.start()),
    s: () => timer.status !== "idle" && finish(false),
  });

  const total = timer.plannedMinutes * 60_000;
  const selectedTodo = todos.find((todo) => todo.id === timer.todoId);
  const locked = timer.status !== "idle";

  return (
    <Panel className="overflow-hidden" bodyClassName="p-0">
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-14">
        <div className="justify-self-center">
          <ProgressRing
            value={mounted ? total - remaining : 0}
            max={total}
            size={248}
            stroke={6}
            label={`${timer.mode === "focus" ? "Focus" : "Break"} progress`}
            className={timer.mode === "focus" ? "stroke-accent" : "stroke-success"}
          >
            <span className="grid justify-items-center gap-1">
              <span className="text-[60px] leading-none font-semibold tracking-[-0.05em] tabular-nums" aria-live="off">
                {mounted ? format(remaining) : "--:--"}
              </span>
              <span className="text-xs text-fg-muted">
                {timer.mode === "focus" ? "Focus" : "Break"} · {timer.plannedMinutes} min
              </span>
            </span>
          </ProgressRing>
        </div>

        <div className="grid gap-6">
          <div className="grid gap-2">
            <p className="text-xs font-medium text-fg-muted">Mode</p>
            <Segmented
              aria-label="Mode"
              value={timer.mode}
              onValueChange={(mode: TimerMode) => timer.setMode(mode, mode === "focus" ? focusLength : breakLength)}
              options={[
                { value: "focus", label: "Focus" },
                { value: "break", label: "Break" },
              ]}
            />
          </div>
          <div className="grid gap-2">
            <p className="text-xs font-medium text-fg-muted">Length</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Length in minutes">
              {(timer.mode === "focus" ? [15, 25, 50, 90] : [5, 10, 15]).map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  role="radio"
                  aria-checked={timer.plannedMinutes === minutes}
                  disabled={locked}
                  onClick={() => timer.setPlan(minutes)}
                  className={cn(
                    "h-8 min-w-12 rounded-md border px-2.5 text-sm tabular-nums transition-colors disabled:opacity-50",
                    timer.plannedMinutes === minutes
                      ? "border-transparent bg-primary text-primary-fg"
                      : "border-border-strong text-fg-muted hover:bg-surface-2",
                  )}
                >
                  {minutes}m
                </button>
              ))}
            </div>
          </div>
          {timer.mode === "focus" && (
            <div className="grid gap-2">
              <label htmlFor="focus-task" className="text-xs font-medium text-fg-muted">
                Working on
              </label>
              <Select
                id="focus-task"
                disabled={locked}
                value={timer.todoId ?? FREE}
                onValueChange={(value) => timer.setTarget({ todoId: value === FREE ? null : value })}
                options={[
                  { value: FREE, label: "No specific task" },
                  ...todos.map((todo) => ({ value: todo.id, label: todo.title })),
                ]}
              />
              {locked && selectedTodo && <p className="text-xs text-fg-subtle">Locked while the timer runs.</p>}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-6">
            {timer.status === "running" ? (
              <Button variant="primary" size="lg" icon="pause" onClick={timer.pause}>
                Pause
              </Button>
            ) : (
              <Button variant="primary" size="lg" icon="play" onClick={timer.start}>
                {timer.status === "paused" ? "Resume" : timer.mode === "focus" ? "Start focus" : "Start break"}
              </Button>
            )}
            {locked && (
              <Button size="lg" icon="stop" onClick={() => finish(false)} loading={log.isPending}>
                {timer.mode === "focus" ? "Stop and log" : "Skip break"}
              </Button>
            )}
            <span className="ml-auto hidden items-center gap-3 text-xs text-fg-subtle sm:flex">
              <span className="flex items-center gap-1.5">
                <Kbd keys={["Space"]} /> start/pause
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd keys={["S"]} /> stop
              </span>
            </span>
          </div>
        </div>
      </div>
    </Panel>
  );
};

const Sessions = () => {
  const from = useMemo(() => startOfDay(subDays(new Date(), 13)).toISOString(), []);
  const sessions = useFocusSessions(from);
  const remove = useDeleteFocusSession();
  const exportCsv = useExport();
  const today = dayKey();
  const todays = (sessions.data ?? []).filter((s) => dayKey(new Date(s.startedAt)) === today);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel
        title="Today's sessions"
        actions={
          <Button size="sm" variant="ghost" icon="download" onClick={() => exportCsv.mutate("focus")}>
            Export
          </Button>
        }
        bodyClassName="p-0"
      >
        {sessions.isPending ? (
          <div className="grid gap-3 p-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-5" />
            ))}
          </div>
        ) : sessions.isError ? (
          <ErrorState compact error={sessions.error} onRetry={() => sessions.refetch()} />
        ) : todays.length === 0 ? (
          <EmptyState
            compact
            icon="focus"
            title="No sessions yet today"
            description="Start the timer above. Finished blocks are logged here."
          />
        ) : (
          <ul className="divide-y divide-border/70">
            {todays.map((session) => (
              <li key={session.id} className="group flex h-11 items-center gap-3 px-4">
                <span className={cn("size-2 rounded-full", session.completed ? "bg-accent" : "bg-fg-subtle/50")} />
                <span className="w-24 font-mono text-xs text-fg-muted tabular-nums">
                  {formatTime(session.startedAt)}–{formatTime(session.endedAt)}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">
                  {session.todoTitle ?? (session.label || "Focus")}
                </span>
                <span className="text-xs text-fg-muted tabular-nums">{formatMinutes(session.focusedMinutes)}</span>
                <IconButton
                  icon="delete"
                  label="Delete session"
                  size="sm"
                  tone="danger"
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                  onClick={() => remove.mutate(session.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title="This week">
        {sessions.isPending ? <Skeleton className="h-40" /> : <FocusWeek sessions={sessions.data ?? []} />}
      </Panel>
    </div>
  );
};

export const FocusView = () => (
  <PageContainer>
    <PageHeader title="Focus" description="Pick a task, start the timer, and let everything else wait." />
    <div className="mt-6 grid gap-4">
      <Timer />
      <Sessions />
    </div>
  </PageContainer>
);
