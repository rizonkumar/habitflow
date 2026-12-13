"use client";

import { useMemo } from "react";
import { cn } from "@/lib/cn";
import type { Project, Todo } from "@/lib/types";
import { Skeleton, LoadingRegion } from "@/components/ui/skeleton";
import { TodoRow } from "./todo-row";
import type { TodoGroup } from "./grouping";
import { useToggleTodo } from "./api";

type TodoGroupsProps = {
  groups: TodoGroup[];
  projects: Project[];
  onOpen: (todo: Todo) => void;
};

/** Grouped task rows with sticky group headers and counts. */
export const TodoGroups = ({ groups, projects, onOpen }: TodoGroupsProps) => {
  const toggle = useToggleTodo();
  const projectById = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);
  const onToggle = (todo: Todo, done: boolean) => toggle.mutate({ id: todo.id, done });

  return (
    <div className="grid gap-px">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`group-${group.id}`}>
          <h2
            id={`group-${group.id}`}
            className="sticky top-12 z-10 flex h-8 items-center gap-2 border-y border-border bg-surface-2 px-3 text-xs font-medium lg:top-0"
          >
            <span
              className={cn(group.tone === "danger" && "text-danger", group.tone === "accent" && "text-accent-strong")}
            >
              {group.label}
            </span>
            <span className="text-fg-subtle tabular-nums">{group.todos.length}</span>
          </h2>
          <ul className="divide-y divide-border/70">
            {group.todos.map((todo) => (
              <li key={todo.id}>
                <TodoRow
                  todo={todo}
                  project={todo.projectId ? projectById.get(todo.projectId) : undefined}
                  onToggle={onToggle}
                  onOpen={onOpen}
                  hideDue={group.id === "today"}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export const TodoListSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <LoadingRegion label="Loading tasks">
    <div className="h-8 border-y border-border bg-surface-2" />
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex h-10 items-center gap-3 border-b border-border/70 px-3">
        <Skeleton className="size-4 rounded-full" />
        <Skeleton className="h-3" style={{ width: `${30 + ((index * 17) % 45)}%` }} />
        <Skeleton className="ml-auto h-3 w-14" />
      </div>
    ))}
  </LoadingRegion>
);
