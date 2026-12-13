"use client";

import { addDays, format, startOfDay } from "date-fns";
import { cn } from "@/lib/cn";
import { dayKey } from "@/lib/dates";
import type { Habit } from "@/lib/types";
import { Icon } from "@/components/ui/icon";
import { hue } from "./meta";
import { useCheckIn } from "./api";

/** The last seven days as tappable ticks. Today is the rightmost, outlined. */
export const WeekStrip = ({ habit, days = 7 }: { habit: Habit; days?: number }) => {
  const checkIn = useCheckIn();
  const today = startOfDay(new Date());
  const done = new Set(habit.doneDays);

  return (
    <ol className="flex items-center gap-1" aria-label={`${habit.name}, last ${days} days`}>
      {Array.from({ length: days }, (_, index) => {
        const date = addDays(today, index - days + 1);
        const key = dayKey(date);
        const checked = done.has(key);
        const isToday = index === days - 1;
        return (
          <li key={key} className="grid justify-items-center gap-1">
            <span className={cn("text-[10px] leading-none text-fg-subtle", isToday && "font-semibold text-fg")}>
              {format(date, "EEEEE")}
            </span>
            <button
              type="button"
              aria-pressed={checked}
              aria-label={`${habit.name} on ${format(date, "EEEE, MMM d")}: ${checked ? "done" : "not done"}`}
              onClick={() => checkIn.mutate({ id: habit.id, day: key, done: !checked })}
              className={cn(
                "flex size-7 items-center justify-center rounded-md border transition-[background-color,border-color,transform] duration-150 active:scale-95",
                checked
                  ? "border-transparent text-white"
                  : "border-border bg-surface-2 text-transparent hover:border-border-strong hover:text-fg-subtle",
                isToday && !checked && "border-fg-subtle/50",
              )}
              style={checked ? { backgroundColor: hue(habit.color) } : undefined}
            >
              <Icon name="check" size={13} strokeWidth={2.4} />
            </button>
          </li>
        );
      })}
    </ol>
  );
};
