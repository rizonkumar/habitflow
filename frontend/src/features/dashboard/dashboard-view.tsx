"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, startOfDay, subDays } from "date-fns";
import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { dayKey, formatMinutes, greeting } from "@/lib/dates";
import type { Habit, Todo } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { StatStrip } from "@/components/ui/stat-strip";
import { PageContainer, Panel } from "@/components/ui/page";
import { ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { TickGrid, TickLegend } from "@/components/ui/tick-grid";
import { useUi } from "@/components/layout/ui-store";
import { useSession } from "@/features/auth/session-store";
import { useFocusSessions } from "@/features/focus/api";
import { useCheckIn, useHabits } from "@/features/habits/api";
import { HABIT_ICONS, hue } from "@/features/habits/meta";
import { useHeatmap, useStreak } from "@/features/insights/api";
import { useProjects } from "@/features/projects/api";
import { useToggleTodo, useTodos } from "@/features/todos/api";
import { InlineComposer } from "@/features/todos/inline-composer";
import { TodoRow } from "@/features/todos/todo-row";
import { groupOpenTodos } from "@/features/todos/grouping";
import { FocusWeek } from "./focus-week";
import { useMounted } from "@/hooks/use-mounted";

const todayIso = () => {
  const date = new Date();
  date.setHours(18, 0, 0, 0);
  return date.toISOString();
};

const TodayStats = ({ todos, habits }: { todos?: Todo[]; habits?: Habit[] }) => {
  const streak = useStreak();
  const weekFrom = useMemo(() => startOfDay(subDays(new Date(), 6)).toISOString(), []);
  const focus = useFocusSessions(weekFrom);
  const today = dayKey();
  const dueToday = todos
    ? groupOpenTodos(todos)
        .filter((g) => g.id === "overdue" || g.id === "today")
        .reduce((n, g) => n + g.todos.length, 0)
    : null;
  const focusToday = focus.data
    ?.filter((s) => dayKey(new Date(s.startedAt)) === today)
    .reduce((n, s) => n + s.focusedMinutes, 0);
  const habitsDone = habits?.filter((h) => h.doneDays.includes(today)).length;

  const stats = [
    {
      label: "Day streak",
      value: streak.data?.currentStreak,
      detail: streak.data ? `Best ${streak.data.longestStreak}` : null,
      icon: "streak" as const,
      tint: "var(--accent)",
    },
    { label: "Due today", value: dueToday, detail: "including overdue" },
    { label: "Habits today", value: habits ? `${habitsDone}/${habits.length}` : undefined, detail: "checked in" },
    {
      label: "Focus today",
      value: focusToday === undefined ? undefined : formatMinutes(focusToday),
      detail: `${focus.data?.filter((s) => dayKey(new Date(s.startedAt)) === today).length ?? 0} sessions`,
    },
  ];

  return <StatStrip items={stats} />;
};

const TodayTasks = () => {
  const todos = useTodos({ status: "todo" });
  const { data: projects = [] } = useProjects();
  const toggle = useToggleTodo();
  const router = useRouter();
  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const groups = useMemo(
    () => groupOpenTodos(todos.data ?? []).filter((group) => group.id === "overdue" || group.id === "today"),
    [todos.data],
  );
  const count = groups.reduce((n, g) => n + g.todos.length, 0);

  return (
    <Panel
      title="Today"
      actions={
        <Link href="/todos" className="text-xs text-fg-muted hover:text-fg">
          All tasks →
        </Link>
      }
      bodyClassName="p-0"
      className="overflow-hidden"
    >
      {todos.isPending ? (
        <div className="grid gap-3 p-4">
          {[60, 45, 70, 50].map((w) => (
            <Skeleton key={w} className="h-4" style={{ width: `${w}%` }} />
          ))}
        </div>
      ) : todos.isError ? (
        <ErrorState compact error={todos.error} onRetry={() => todos.refetch()} />
      ) : count === 0 ? (
        <EmptyState
          compact
          icon="check"
          title="Nothing due today"
          description="Enjoy it, or pull something forward from later."
        />
      ) : (
        <ul className="divide-y divide-border/70">
          {groups.flatMap((group) =>
            group.todos.map((todo) => (
              <li key={todo.id}>
                <TodoRow
                  dense
                  todo={todo}
                  project={todo.projectId ? projectById.get(todo.projectId) : undefined}
                  onToggle={(t, done) => toggle.mutate({ id: t.id, done })}
                  onOpen={(t) => router.push(`/todos?task=${t.id}`)}
                  hideDue={group.id === "today"}
                />
              </li>
            )),
          )}
        </ul>
      )}
      <div className="border-t border-border">
        <InlineComposer placeholder="Add a task for today" defaults={{ dueDate: todayIso() }} />
      </div>
    </Panel>
  );
};

const HabitsToday = ({ habits }: { habits: ReturnType<typeof useHabits> }) => {
  const checkIn = useCheckIn();
  const today = dayKey();
  return (
    <Panel
      title="Habits"
      actions={
        <Link href="/habits" className="text-xs text-fg-muted hover:text-fg">
          Manage →
        </Link>
      }
      bodyClassName="p-2"
    >
      {habits.isPending ? (
        <div className="grid gap-2 p-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </div>
      ) : habits.isError ? (
        <ErrorState compact error={habits.error} onRetry={() => habits.refetch()} />
      ) : !habits.data?.length ? (
        <EmptyState
          compact
          icon="habits"
          title="No habits yet"
          action={
            <Button size="sm" asChild>
              <Link href="/habits?new=1">Add a habit</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-0.5">
          {habits.data.map((habit) => {
            const done = habit.doneDays.includes(today);
            return (
              <li key={habit.id}>
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={() => checkIn.mutate({ id: habit.id, day: today, done: !done })}
                  className="flex h-10 w-full items-center gap-3 rounded-md px-2 text-left transition-colors hover:bg-surface-2"
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-md border transition-colors",
                      done ? "border-transparent text-white" : "border-border-strong text-fg-subtle",
                    )}
                    style={done ? { backgroundColor: hue(habit.color) } : undefined}
                  >
                    <Icon name={done ? "check" : HABIT_ICONS[habit.icon]} size={13} strokeWidth={done ? 2.4 : 1.6} />
                  </span>
                  <span className={cn("flex-1 truncate text-sm", done && "text-fg-muted")}>{habit.name}</span>
                  <span className="flex items-center gap-1 text-xs text-fg-muted tabular-nums">
                    <Icon name="streak" size={12} className={habit.streak.current ? "text-accent" : "text-fg-subtle"} />
                    {habit.streak.current}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
};

const Activity = () => {
  const heatmap = useHeatmap(53 * 7);
  const total = heatmap.data?.reduce((sum, day) => sum + day.count, 0) ?? 0;
  const activeDays = heatmap.data?.filter((day) => day.count > 0).length ?? 0;
  return (
    <Panel title="Activity" actions={<TickLegend />}>
      {heatmap.isPending ? (
        <Skeleton className="h-[101px] w-full" />
      ) : heatmap.isError ? (
        <ErrorState compact error={heatmap.error} onRetry={() => heatmap.refetch()} />
      ) : (
        <>
          <div className="flex justify-end overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_32px)]">
            <TickGrid
              cells={heatmap.data}
              label={`${total} things done over the last year`}
              className="w-max shrink-0"
            />
          </div>
          <p className="mt-3 text-xs text-fg-muted">
            <span className="font-medium text-fg tabular-nums">{total}</span> things done across{" "}
            <span className="font-medium text-fg tabular-nums">{activeDays}</span> active days in the last year,
            counting tasks, habit check-ins, focus sessions and health logs.
          </p>
        </>
      )}
    </Panel>
  );
};

const FocusPanel = () => {
  const from = useMemo(() => startOfDay(subDays(new Date(), 6)).toISOString(), []);
  const focus = useFocusSessions(from);
  return (
    <Panel
      title="Focus"
      actions={
        <Link href="/focus" className="text-xs text-fg-muted hover:text-fg">
          Start →
        </Link>
      }
    >
      {focus.isPending ? (
        <Skeleton className="h-40" />
      ) : focus.isError ? (
        <ErrorState compact error={focus.error} onRetry={() => focus.refetch()} />
      ) : (
        <FocusWeek sessions={focus.data} />
      )}
    </Panel>
  );
};

const ProjectsPanel = () => {
  const projects = useProjects();
  return (
    <Panel
      title="Projects"
      actions={
        <Link href="/projects" className="text-xs text-fg-muted hover:text-fg">
          All →
        </Link>
      }
      bodyClassName="p-2"
    >
      {projects.isPending ? (
        <div className="grid gap-2 p-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : projects.isError ? (
        <ErrorState compact error={projects.error} onRetry={() => projects.refetch()} />
      ) : !projects.data.length ? (
        <EmptyState
          compact
          icon="board"
          title="No projects"
          action={
            <Button size="sm" asChild>
              <Link href="/projects?new=1">New project</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-0.5">
          {projects.data.slice(0, 5).map((project) => (
            <li key={project.id}>
              <Link href={`/projects/${project.id}`} className="grid gap-2 rounded-md px-2 py-2.5 hover:bg-surface-2">
                <span className="flex items-center gap-2 text-sm">
                  <span className="font-mono text-2xs text-fg-subtle">{project.key}</span>
                  <span className="flex-1 truncate">{project.name}</span>
                  <span className="text-xs text-fg-muted tabular-nums">
                    {project.doneCount}/{project.taskCount}
                  </span>
                </span>
                <ProgressBar
                  value={project.doneCount ?? 0}
                  max={project.taskCount ?? 0}
                  label={`${project.name} progress`}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};

export const DashboardView = () => {
  const user = useSession((state) => state.user);
  const mounted = useMounted();
  const todos = useTodos({ status: "todo" });
  const habits = useHabits();
  const setPaletteOpen = useUi((state) => state.setPaletteOpen);

  return (
    <PageContainer wide>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1">
          <p className="font-mono text-xs text-fg-subtle">{mounted ? format(new Date(), "EEEE, MMMM d") : " "}</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {mounted ? greeting() : "Hello"}, {user?.name.split(" ")[0]}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="hidden items-center gap-2 text-xs text-fg-subtle hover:text-fg-muted sm:flex"
        >
          Jump anywhere with <Kbd keys={["mod", "K"]} />
        </button>
      </header>

      <div className="mt-6 grid gap-4">
        <TodayStats todos={todos.data} habits={habits.data} />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-4">
            <TodayTasks />
            <Activity />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <HabitsToday habits={habits} />
            <FocusPanel />
            <ProjectsPanel />
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
