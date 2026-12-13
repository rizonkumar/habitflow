import { cn } from "@/lib/cn";
import type { Priority } from "@/lib/types";

const LEVEL: Record<Priority, number> = { low: 1, medium: 2, high: 3 };
export const PRIORITY_LABEL: Record<Priority, string> = { low: "Low", medium: "Medium", high: "High" };

/** Signal bars: one, two or three filled. High priority bars take the accent. */
export const PriorityIcon = ({ priority, className }: { priority: Priority; className?: string }) => (
  <svg
    viewBox="0 0 14 14"
    width={14}
    height={14}
    role="img"
    aria-label={`${PRIORITY_LABEL[priority]} priority`}
    className={cn("shrink-0", className)}
  >
    {[0, 1, 2].map((bar) => (
      <rect
        key={bar}
        x={1.5 + bar * 4.25}
        y={9 - bar * 3}
        width={2.75}
        height={4 + bar * 3}
        rx={0.8}
        className={
          bar < LEVEL[priority] ? (priority === "high" ? "fill-accent" : "fill-fg-muted") : "fill-border-strong"
        }
      />
    ))}
  </svg>
);

export const PRIORITY_OPTIONS = (["high", "medium", "low"] as const).map((value) => ({
  value,
  label: PRIORITY_LABEL[value],
  prefix: <PriorityIcon priority={value} />,
}));
