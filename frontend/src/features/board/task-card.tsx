import { memo } from "react";
import { cn } from "@/lib/cn";
import type { BoardTask, ProjectMember } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { DueLabel } from "@/components/ui/due-label";
import { PriorityIcon } from "@/components/ui/priority";

type TaskCardProps = {
  task: BoardTask;
  assignee?: ProjectMember;
  dragging?: boolean;
  done?: boolean;
};

export const TaskCard = memo(function TaskCard({ task, assignee, dragging, done }: TaskCardProps) {
  return (
    <div
      className={cn(
        "grid gap-2.5 rounded-md border bg-surface p-3 text-left transition-[border-color,box-shadow] duration-150",
        dragging ? "rotate-[1deg] border-border-strong shadow-overlay" : "border-border hover:border-border-strong",
      )}
    >
      <p className={cn("text-sm leading-5 text-pretty", done && "text-fg-muted line-through decoration-fg-subtle/60")}>
        {task.title}
      </p>
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex h-5 items-center rounded-sm bg-surface-3 px-1.5 text-2xs text-fg-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <PriorityIcon priority={task.priority} />
        {task.dueDate && <DueLabel value={task.dueDate} done={done} />}
        <span className="ml-auto">
          {assignee ? (
            <Avatar name={assignee.name} size="xs" />
          ) : (
            <span className="block size-5 rounded-full border border-dashed border-border-strong" title="Unassigned" />
          )}
        </span>
      </div>
    </div>
  );
});
