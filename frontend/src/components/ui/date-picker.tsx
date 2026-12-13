"use client";

import { addDays, nextMonday } from "date-fns";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/cn";
import { dueState, formatDue, toDate } from "@/lib/dates";
import { Icon } from "./icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

type DatePickerProps = {
  id?: string;
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  placeholder?: string;
  className?: string;
  size?: "sm" | "md";
};

const QUICK = [
  { label: "Today", date: () => new Date() },
  { label: "Tomorrow", date: () => addDays(new Date(), 1) },
  { label: "Next week", date: () => nextMonday(new Date()) },
];

/** Due date with quick picks. The time is set to 6pm local. */
export const DatePicker = ({
  id,
  value,
  onChange,
  placeholder = "No date",
  className,
  size = "md",
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const selected = value ? toDate(value) : undefined;
  const choose = (date: Date | undefined) => {
    if (date) date.setHours(18, 0, 0, 0);
    onChange(date ? date.toISOString() : null);
    setOpen(false);
  };
  const state = value ? dueState(value) : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          className={cn(
            "inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface px-2.5 text-sm",
            "transition-colors duration-150 hover:border-fg-subtle/60 focus-visible:border-accent",
            size === "sm" ? "h-7 text-xs" : "h-8",
            !value && "text-fg-subtle",
            state === "overdue" && "text-danger",
            className,
          )}
        >
          <Icon name="calendar" size={14} />
          {value ? formatDue(value) : placeholder}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div className="flex gap-1 border-b border-border p-1.5">
          {QUICK.map((quick) => (
            <button
              key={quick.label}
              type="button"
              onClick={() => choose(quick.date())}
              className="h-7 rounded-md px-2 text-xs text-fg-muted hover:bg-surface-2 hover:text-fg"
            >
              {quick.label}
            </button>
          ))}
          {value && (
            <button
              type="button"
              onClick={() => choose(undefined)}
              className="ml-auto h-7 rounded-md px-2 text-xs text-danger hover:bg-danger-soft"
            >
              Clear
            </button>
          )}
        </div>
        <div className="p-2">
          <DayPicker mode="single" selected={selected} onSelect={choose} weekStartsOn={1} defaultMonth={selected} />
        </div>
      </PopoverContent>
    </Popover>
  );
};
