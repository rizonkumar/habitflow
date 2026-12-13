"use client";

import { memo } from "react";
import { cn } from "@/lib/cn";
import type { Project, Todo } from "@/lib/types";
import { CompleteCheck } from "@/components/ui/checkbox";
import { DueLabel } from "@/components/ui/due-label";
import { Icon } from "@/components/ui/icon";
import { PriorityIcon } from "@/components/ui/priority";
import { Tooltip } from "@/components/ui/tooltip";
import { recurrenceLabel } from "./schema";

type TodoRowProps = {
  todo: Todo;
  project?: Project;
  onToggle: (todo: Todo, done: boolean) => void;
  onOpen?: (todo: Todo) => void;
  /** Hide the due date when the group already says it (e.g. "Today"). */
  hideDue?: boolean;
  dense?: boolean;
};

/** One task on a line: check, priority, title, then its metadata on the right. */
export const TodoRow = memo(function TodoRow({ todo, project, onToggle, onOpen, hideDue, dense }: TodoRowProps) {
  const done = todo.status === "completed";
  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 px-3 transition-colors duration-100 hover:bg-surface-2/70",
        dense ? "h-9" : "min-h-10 py-1.5",
      )}
    >
      <CompleteCheck
        checked={done}
        onCheckedChange={(next) => onToggle(todo, next)}
        label={`Mark “${todo.title}” ${done ? "not done" : "done"}`}
        className="relative z-10"
      />
      <PriorityIcon priority={todo.priority} className="hidden sm:block" />
      <button
        type="button"
        onClick={() => onOpen?.(todo)}
        className={cn(
          "min-w-0 flex-1 truncate text-left text-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-none",
          done ? "text-fg-subtle line-through decoration-fg-subtle/60" : "text-fg",
        )}
      >
        {todo.title}
      </button>
      <div className="pointer-events-none relative flex shrink-0 items-center gap-2.5">
        {todo.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="hidden h-5 items-center rounded-sm border border-border px-1.5 text-2xs text-fg-muted md:inline-flex"
          >
            {tag}
          </span>
        ))}
        {todo.recurrence && (
          <Tooltip content={recurrenceLabel(todo.recurrence)}>
            <span className="pointer-events-auto text-fg-subtle">
              <Icon name="repeat" size={14} label={recurrenceLabel(todo.recurrence)} />
            </span>
          </Tooltip>
        )}
        {project && (
          <span className="hidden font-mono text-2xs text-fg-subtle sm:inline" title={project.name}>
            {project.key}
          </span>
        )}
        {todo.dueDate && !hideDue && <DueLabel value={todo.dueDate} done={done} />}
      </div>
    </div>
  );
});
