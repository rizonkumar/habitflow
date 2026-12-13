"use client";

import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { dayKey, toDate } from "@/lib/dates";
import type { Todo } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { useProjects } from "@/features/projects/api";
import { useToggleTodo, useTodos } from "@/features/todos/api";
import { InlineComposer } from "@/features/todos/inline-composer";
import { TodoRow } from "@/features/todos/todo-row";
import { TodoSheet } from "@/features/todos/todo-sheet";

const WEEK = { weekStartsOn: 1 } as const;
const MAX_CHIPS = 3;

const dueAt = (day: Date) => {
  const date = new Date(day);
  date.setHours(18, 0, 0, 0);
  return date.toISOString();
};

/** A month of tasks by due date. Click a day to see it and add to it. */
export const CalendarView = () => {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(() => new Date());
  const [openId, setOpenId] = useState<string | null>(null);
  const gridStart = startOfWeek(startOfMonth(month), WEEK);
  const gridEnd = endOfWeek(endOfMonth(month), WEEK);

  const todos = useTodos({ from: gridStart.toISOString(), to: addDays(gridEnd, 1).toISOString() });
  const { data: projects = [] } = useProjects();
  const toggle = useToggleTodo();
  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const byDay = useMemo(() => {
    const map = new Map<string, Todo[]>();
    for (const todo of todos.data ?? []) {
      if (!todo.dueDate) continue;
      const key = dayKey(toDate(todo.dueDate));
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(todo);
    }
    for (const list of map.values())
      list.sort((a, b) => Number(a.status === "completed") - Number(b.status === "completed"));
    return map;
  }, [todos.data]);

  const days: Date[] = [];
  for (let day = gridStart; day <= gridEnd; day = addDays(day, 1)) days.push(day);

  const go = (delta: number) => setMonth((current) => addMonths(current, delta));
  const goToday = () => {
    setMonth(startOfMonth(new Date()));
    setSelected(new Date());
  };
  useHotkeys({ arrowleft: () => go(-1), arrowright: () => go(1) });

  const selectedTodos = byDay.get(dayKey(selected)) ?? [];
  const openTodo = (todos.data ?? []).find((todo) => todo.id === openId) ?? null;

  return (
    <PageContainer wide>
      <PageHeader
        title={format(month, "MMMM yyyy")}
        description="Tasks by due date. Use ← and → to change month."
        actions={
          <div className="flex items-center gap-1">
            <Button size="sm" onClick={goToday}>
              Today
            </Button>
            <IconButton icon="arrowLeft" label="Previous month" onClick={() => go(-1)} shortcut={["←"]} />
            <IconButton icon="arrowRight" label="Next month" onClick={() => go(1)} shortcut={["→"]} />
          </div>
        }
      />

      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="grid grid-cols-7 border-b border-border bg-surface-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
              <div key={name} className="px-2 py-1.5 text-2xs font-medium tracking-wide text-fg-subtle uppercase">
                <span className="sm:hidden">{name[0]}</span>
                <span className="hidden sm:inline">{name}</span>
              </div>
            ))}
          </div>
          {todos.isError ? (
            <ErrorState error={todos.error} onRetry={() => todos.refetch()} retrying={todos.isFetching} />
          ) : (
            <div className="grid grid-cols-7" role="grid" aria-label={format(month, "MMMM yyyy")}>
              {days.map((day, index) => {
                const list = byDay.get(dayKey(day)) ?? [];
                const inMonth = isSameMonth(day, month);
                const active = isSameDay(day, selected);
                return (
                  <div
                    key={day.toISOString()}
                    role="gridcell"
                    aria-selected={active}
                    className={cn(
                      "relative min-h-16 border-border p-1 sm:min-h-28 sm:p-1.5",
                      index % 7 !== 6 && "border-r",
                      index < days.length - 7 && "border-b",
                      !inMonth && "bg-surface-2/50",
                      active && "bg-accent-soft/50",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(day)}
                      aria-label={`${format(day, "EEEE, MMMM d")}, ${list.length} tasks`}
                      className="absolute inset-0 focus-visible:outline-offset-[-2px]"
                    />
                    <span
                      className={cn(
                        "pointer-events-none relative inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                        isToday(day)
                          ? "bg-accent font-semibold text-accent-fg"
                          : inMonth
                            ? "text-fg"
                            : "text-fg-subtle",
                      )}
                    >
                      {format(day, "d")}
                    </span>
                    {todos.isPending ? (
                      index % 3 === 0 && <Skeleton className="mt-1 hidden h-4 sm:block" />
                    ) : (
                      <>
                        <ul className="pointer-events-none relative mt-1 hidden gap-0.5 sm:grid">
                          {list.slice(0, MAX_CHIPS).map((todo) => (
                            <li
                              key={todo.id}
                              className={cn(
                                "flex h-5 items-center gap-1.5 truncate rounded-sm px-1 text-2xs",
                                todo.status === "completed" ? "text-fg-subtle line-through" : "bg-surface-3 text-fg",
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 shrink-0 rounded-full",
                                  todo.priority === "high" ? "bg-accent" : "bg-fg-subtle/60",
                                )}
                              />
                              <span className="truncate">{todo.title}</span>
                            </li>
                          ))}
                          {list.length > MAX_CHIPS && (
                            <li className="px-1 text-2xs text-fg-muted">+{list.length - MAX_CHIPS} more</li>
                          )}
                        </ul>
                        {list.length > 0 && (
                          <span className="pointer-events-none relative mt-1 flex gap-0.5 sm:hidden">
                            {list.slice(0, 4).map((todo) => (
                              <span
                                key={todo.id}
                                className={cn(
                                  "size-1.5 rounded-full",
                                  todo.status === "completed" ? "bg-fg-subtle/50" : "bg-accent",
                                )}
                              />
                            ))}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <aside className="self-start overflow-hidden rounded-lg border border-border bg-surface xl:sticky xl:top-6">
          <header className="flex h-11 items-center justify-between border-b border-border px-4">
            <h2 className="text-sm font-medium">{isToday(selected) ? "Today" : format(selected, "EEEE, MMM d")}</h2>
            <span className="text-xs text-fg-muted tabular-nums">{selectedTodos.length} tasks</span>
          </header>
          {selectedTodos.length === 0 ? (
            <EmptyState compact icon="calendar" title="Nothing due" description="Add a task for this day below." />
          ) : (
            <ul className="divide-y divide-border/70">
              {selectedTodos.map((todo) => (
                <li key={todo.id}>
                  <TodoRow
                    dense
                    hideDue
                    todo={todo}
                    project={todo.projectId ? projectById.get(todo.projectId) : undefined}
                    onToggle={(t, done) => toggle.mutate({ id: t.id, done })}
                    onOpen={(t) => setOpenId(t.id)}
                  />
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-border">
            <InlineComposer
              key={dayKey(selected)}
              placeholder={`Add to ${format(selected, "MMM d")}`}
              defaults={{ dueDate: dueAt(selected) }}
            />
          </div>
        </aside>
      </div>
      <TodoSheet todo={openTodo} onClose={() => setOpenId(null)} />
    </PageContainer>
  );
};
