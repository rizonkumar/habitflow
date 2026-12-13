"use client";

import { addDays, format, startOfDay } from "date-fns";
import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { dayKey, formatMinutes } from "@/lib/dates";
import type { FocusSession } from "@/lib/types";

/** Focused minutes for each of the last seven days, as quiet vertical bars. */
export const FocusWeek = ({ sessions, className }: { sessions: FocusSession[]; className?: string }) => {
  const days = useMemo(() => {
    const today = startOfDay(new Date());
    const totals = new Map<string, number>();
    for (const session of sessions) {
      const key = dayKey(new Date(session.startedAt));
      totals.set(key, (totals.get(key) ?? 0) + session.focusedMinutes);
    }
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(today, index - 6);
      return { date, minutes: totals.get(dayKey(date)) ?? 0, today: index === 6 };
    });
  }, [sessions]);
  const max = Math.max(60, ...days.map((day) => day.minutes));
  const total = days.reduce((sum, day) => sum + day.minutes, 0);

  return (
    <figure className={cn("grid gap-3", className)}>
      <figcaption className="flex items-baseline justify-between">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{formatMinutes(total)}</span>
        <span className="text-xs text-fg-muted">last 7 days</span>
      </figcaption>
      <div className="grid h-28 grid-cols-7 items-end gap-2" role="list" aria-label="Focus minutes per day">
        {days.map((day) => (
          <div
            key={day.date.toISOString()}
            role="listitem"
            className="grid h-full grid-rows-[1fr_auto] gap-1.5"
            aria-label={`${format(day.date, "EEEE")}: ${formatMinutes(day.minutes)}`}
          >
            <div className="flex items-end" title={formatMinutes(day.minutes)}>
              <div
                className={cn("w-full rounded-sm", day.today ? "bg-accent" : "bg-fg/15 dark:bg-fg/20")}
                style={{ height: `${Math.max(day.minutes ? 6 : 2, (day.minutes / max) * 100)}%` }}
              />
            </div>
            <span className={cn("text-center text-2xs text-fg-subtle", day.today && "font-medium text-fg")}>
              {format(day.date, "EEEEE")}
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
};
