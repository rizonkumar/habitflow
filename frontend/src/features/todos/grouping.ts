import { differenceInCalendarDays, format, isThisYear } from "date-fns";
import { toDate } from "@/lib/dates";
import type { Priority, Todo } from "@/lib/types";

export type TodoGroup = { id: string; label: string; todos: Todo[]; tone?: "danger" | "accent" };

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

const byDueThenPriority = (a: Todo, b: Todo) =>
  (a.dueDate ?? "").localeCompare(b.dueDate ?? "") || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

/** Open todos by when they're due: overdue, today, tomorrow, this week, later, no date. */
export const groupOpenTodos = (todos: Todo[], now = new Date()): TodoGroup[] => {
  const buckets: TodoGroup[] = [
    { id: "overdue", label: "Overdue", todos: [], tone: "danger" },
    { id: "today", label: "Today", todos: [], tone: "accent" },
    { id: "tomorrow", label: "Tomorrow", todos: [] },
    { id: "week", label: "Next 7 days", todos: [] },
    { id: "later", label: "Later", todos: [] },
    { id: "none", label: "No date", todos: [] },
  ];
  const find = (id: string) => buckets.find((bucket) => bucket.id === id)!;
  for (const todo of todos) {
    if (!todo.dueDate) {
      find("none").todos.push(todo);
      continue;
    }
    const days = differenceInCalendarDays(toDate(todo.dueDate), now);
    const id = days < 0 ? "overdue" : days === 0 ? "today" : days === 1 ? "tomorrow" : days <= 7 ? "week" : "later";
    find(id).todos.push(todo);
  }
  for (const bucket of buckets) bucket.todos.sort(byDueThenPriority);
  return buckets.filter((bucket) => bucket.todos.length > 0);
};

/** Completed todos by the day they were finished, newest first. */
export const groupCompletedTodos = (todos: Todo[], now = new Date()): TodoGroup[] => {
  const groups = new Map<string, TodoGroup>();
  const sorted = [...todos].sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
  for (const todo of sorted) {
    const date = toDate(todo.completedAt ?? todo.updatedAt);
    const days = differenceInCalendarDays(now, date);
    const label =
      days === 0 ? "Today" : days === 1 ? "Yesterday" : format(date, isThisYear(date) ? "EEEE, MMM d" : "MMM d, yyyy");
    const key = format(date, "yyyy-MM-dd");
    if (!groups.has(key)) groups.set(key, { id: key, label, todos: [] });
    groups.get(key)!.todos.push(todo);
  }
  return [...groups.values()];
};
