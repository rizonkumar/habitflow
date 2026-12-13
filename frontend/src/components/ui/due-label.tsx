import { cn } from "@/lib/cn";
import { dueState, formatDue } from "@/lib/dates";
import { Icon } from "./icon";

/** Due date in words, red when overdue, accented when due today. */
export const DueLabel = ({ value, done, className }: { value: string; done?: boolean; className?: string }) => {
  const state = done ? "later" : dueState(value);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs whitespace-nowrap tabular-nums",
        state === "overdue" ? "text-danger" : state === "today" ? "text-accent-strong" : "text-fg-muted",
        className,
      )}
    >
      <Icon name="calendar" size={12} />
      {formatDue(value)}
    </span>
  );
};
